import type { Worksheet } from "exceljs";
import { AbortedError, yieldToMain } from "@/lib/async";
import { formatDateDdMmYyyy } from "@/lib/format";
import { parsePastedTableAsync, readTextFile, type ParseTableOptions } from "./parse-table";
import type { ParsedTable } from "./types";

export class UnsupportedFileError extends Error {}

const MAX_ROWS = 5000;
const MAX_COLUMNS = 60;
/** Rows read per yield when extracting an .xlsx sheet. */
const ROW_CHUNK = 400;

function toCellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return formatDateDdMmYyyy(value);
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.text === "string") return record.text;
    if (record.result !== undefined) return toCellText(record.result);
    if (Array.isArray(record.richText)) {
      return record.richText
        .map((part) => (part && typeof part === "object" && "text" in part ? String(part.text) : ""))
        .join("");
    }
  }
  return String(value);
}

export type WorkbookSheetInfo = {
  name: string;
  /** Raw row count as reported by ExcelJS (capped when reading). */
  rowCount: number;
  columnCount: number;
};

export type LoadedWorkbook = {
  sheets: WorkbookSheetInfo[];
  readSheet: (sheetName: string, options?: ParseTableOptions) => Promise<ParsedTable>;
};

/** Read one worksheet into a header row + data rows (client-side). */
async function extractSheet(
  sheet: Worksheet,
  options: ParseTableOptions,
  signal?: AbortSignal,
): Promise<ParsedTable> {
  const rows: string[][] = [];
  const lastRow = Math.min(sheet.rowCount, MAX_ROWS + 1);
  const lastColumn = Math.min(sheet.columnCount, MAX_COLUMNS);

  for (let rowIndex = 1; rowIndex <= lastRow; rowIndex += 1) {
    if (signal?.aborted) throw new AbortedError();

    const row = sheet.getRow(rowIndex);
    const cells: string[] = [];
    for (let colIndex = 1; colIndex <= lastColumn; colIndex += 1) {
      cells.push(toCellText(row.getCell(colIndex).value).trim());
    }
    rows.push(cells);

    if (rowIndex % ROW_CHUNK === 0 && rowIndex < lastRow) {
      options.onProgress?.(rowIndex, lastRow);
      await yieldToMain();
    }
  }
  options.onProgress?.(lastRow, lastRow);

  // Drop empty rows before the header and after the last data row only.
  const isEmpty = (row: string[]) => row.every((cell) => !cell);
  while (rows.length && isEmpty(rows[rows.length - 1])) rows.pop();
  while (rows.length && isEmpty(rows[0])) rows.shift();

  if (!rows.length) return { headers: [], rows: [], droppedEmptyColumns: 0 };

  // Reuse the pasted-table logic for consistent padding/empty-column handling.
  const width = Math.max(...rows.map((row) => row.length));
  const keep: number[] = [];
  for (let col = 0; col < width; col += 1) {
    if (rows.some((row) => (row[col] ?? "").trim() !== "")) keep.push(col);
  }
  const compact = rows.map((row) => keep.map((col) => row[col] ?? ""));
  const [headers, ...dataRows] = compact;

  return {
    headers,
    rows: dataRows,
    droppedEmptyColumns: width - keep.length,
  };
}

/**
 * Load an .xlsx workbook in memory and expose its sheets. Each sheet is parsed
 * lazily on demand so multi-sheet files stay fast and only the chosen sheet is
 * cleaned with the user's options.
 */
export async function loadWorkbookFile(file: File): Promise<LoadedWorkbook> {
  const ExcelJS = (await import("exceljs")).default;
  const buffer = await file.arrayBuffer();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer as unknown as ArrayBuffer);

  const sheets: WorkbookSheetInfo[] = workbook.worksheets.map((sheet) => ({
    name: sheet.name,
    rowCount: sheet.rowCount,
    columnCount: sheet.columnCount,
  }));
  if (!sheets.length) throw new UnsupportedFileError("empty");

  return {
    sheets,
    readSheet: async (sheetName, options = {}) => {
      const sheet = workbook.worksheets.find((candidate) => candidate.name === sheetName);
      if (!sheet) throw new UnsupportedFileError("missing-sheet");
      return extractSheet(sheet, options, options.signal);
    },
  };
}

/** Read the first sheet of an .xlsx workbook (client-side, no upload). */
export async function readTableFromFile(
  file: File,
  options: ParseTableOptions = {},
): Promise<ParsedTable> {
  const name = file.name.toLowerCase();

  if (name.endsWith(".csv") || name.endsWith(".txt") || name.endsWith(".tsv")) {
    const text = await readTextFile(file);
    const table = await parsePastedTableAsync(text, options);
    // Drop the raw text as soon as it has been parsed.
    return table;
  }

  if (!name.endsWith(".xlsx") && !name.endsWith(".xlsm")) {
    throw new UnsupportedFileError("unsupported");
  }

  const loaded = await loadWorkbookFile(file);
  return loaded.readSheet(loaded.sheets[0].name, options);
}

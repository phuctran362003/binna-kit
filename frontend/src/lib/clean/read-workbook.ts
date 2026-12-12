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

  const ExcelJS = (await import("exceljs")).default;
  const buffer = await file.arrayBuffer();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer as unknown as ArrayBuffer);

  const sheet = workbook.worksheets[0];
  if (!sheet) throw new UnsupportedFileError("empty");

  const rows: string[][] = [];
  const lastRow = Math.min(sheet.rowCount, MAX_ROWS + 1);
  const lastColumn = Math.min(sheet.columnCount, MAX_COLUMNS);

  for (let rowIndex = 1; rowIndex <= lastRow; rowIndex += 1) {
    if (options.signal?.aborted) throw new AbortedError();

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

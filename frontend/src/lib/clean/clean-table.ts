import { forEachInChunks, type ChunkOptions } from "@/lib/async";
import {
  convertLegacyText,
  hasUnicodeVietnamese,
  scoreTcvn3,
  scoreVni,
} from "./font-converter";
import {
  collapseSpaces,
  detectColumnKind,
  normalizeDate,
  normalizePersonName,
  normalizePhoneNumber,
  normalizeTaxId,
  type ColumnKind,
} from "./normalize";
import type {
  CellChange,
  ChangeKind,
  CleanOptions,
  CleanTableInput,
  CleanTableResult,
} from "./types";

function isRowEmpty(row: string[]): boolean {
  return row.every((cell) => !String(cell ?? "").trim());
}

/**
 * Detect a legacy charset by scoring every cell. Unicode cells score 0, so a
 * table with Unicode headers and legacy data still gets converted correctly.
 */
function detectTableCharset(input: CleanTableInput): "tcvn3" | "vni" | null {
  let tcvn3 = 0;
  let vni = 0;

  for (const row of [input.headers, ...input.rows]) {
    for (const cell of row) {
      const text = String(cell ?? "");
      if (!text) continue;
      tcvn3 += scoreTcvn3(text);
      vni += scoreVni(text);
    }
  }

  if (tcvn3 >= 6 && tcvn3 >= vni) return "tcvn3";
  if (vni >= 6 && vni > tcvn3) return "vni";
  return null;
}

function normalizeColumnValue(value: string, kind: ColumnKind): string {
  switch (kind) {
    case "name":
      return normalizePersonName(value);
    case "phone":
      return normalizePhoneNumber(value);
    case "tax-id":
      return normalizeTaxId(value);
    case "date":
      return normalizeDate(value) ?? value;
    default:
      return value;
  }
}

const KIND_LABEL: Record<Exclude<ChangeKind, "font" | "spaces">, ChangeKind> = {
  name: "name",
  phone: "phone",
  "tax-id": "tax-id",
  date: "date",
};

type CleanContext = {
  options: CleanOptions;
  charset: "tcvn3" | "vni" | null;
  headers: string[];
  kinds: ColumnKind[];
  changes: CellChange[];
};

function convertCellText(
  value: string,
  charset: "tcvn3" | "vni" | null,
  options: CleanOptions,
): { text: string; kind: ChangeKind | null } {
  const original = String(value ?? "");
  let text = original;

  if (charset && !hasUnicodeVietnamese(text)) {
    text = convertLegacyText(text, charset);
  }
  if (options.trimSpaces) {
    text = collapseSpaces(text);
  }

  if (text === original) return { text, kind: null };
  const kind: ChangeKind = charset && !hasUnicodeVietnamese(original) ? "font" : "spaces";
  return { text, kind };
}

/** Header + column kinds + charset detection, shared by sync and async cleaning. */
function createContext(input: CleanTableInput, options: CleanOptions): CleanContext {
  const charset = options.convertFont ? detectTableCharset(input) : null;

  // 1. Font + spaces on the header row.
  const headers = input.headers.map(
    (header) => convertCellText(header, charset, options).text,
  );

  // 2. Column kinds come from the converted headers.
  const kinds = headers.map((header) => detectColumnKind(header));

  return { options, charset, headers, kinds, changes: [] };
}

/** Clean one row; pushes any cell changes into `ctx.changes`. */
function cleanRow(row: string[], rowIndex: number, ctx: CleanContext): string[] {
  const width = Math.max(ctx.headers.length, row.length);
  const nextRow: string[] = [];

  for (let col = 0; col < width; col += 1) {
    const original = String(row[col] ?? "");
    const step = convertCellText(original, ctx.charset, ctx.options);
    let next = step.text;
    let kind = step.kind;
    const columnKind = ctx.kinds[col] ?? "text";

    if (next.trim()) {
      const normalized = normalizeColumnValue(next, columnKind);
      if (normalized !== next) {
        next = normalized;
        kind = KIND_LABEL[columnKind as Exclude<ChangeKind, "font" | "spaces">] ?? kind;
      }
    }

    if (next !== original && kind) {
      ctx.changes.push({ row: rowIndex, col, before: original, after: next, kind });
    }
    nextRow.push(next);
  }

  // Keep every row the same width as the header.
  if (nextRow.length > ctx.headers.length) nextRow.length = ctx.headers.length;
  while (nextRow.length < ctx.headers.length) nextRow.push("");

  return nextRow;
}

function buildResult(ctx: CleanContext, rows: string[][], removedRows: number): CleanTableResult {
  const changedRows = new Set(ctx.changes.map((change) => change.row));

  return {
    headers: ctx.headers,
    rows,
    changes: ctx.changes,
    charset: ctx.charset,
    removedRows,
    changedCellCount: ctx.changes.length,
    changedRowCount: changedRows.size,
  };
}

function dataRowsFor(input: CleanTableInput, options: CleanOptions): {
  rows: string[][];
  removedRows: number;
} {
  const rows = options.removeEmptyRows
    ? input.rows.filter((row) => !isRowEmpty(row))
    : input.rows;
  return { rows, removedRows: input.rows.length - rows.length };
}

/**
 * Clean a simple table (header row + data rows) in one pass.
 * Headers keep their meaning: they are font-converted and trimmed, but never
 * name/phone/tax/date normalised.
 */
export function cleanTable(input: CleanTableInput, options: CleanOptions): CleanTableResult {
  const { rows: originalRows, removedRows } = dataRowsFor(input, options);
  const ctx = createContext(input, options);
  const rows = originalRows.map((row, rowIndex) => cleanRow(row, rowIndex, ctx));
  return buildResult(ctx, rows, removedRows);
}

export type CleanTableAsyncOptions = ChunkOptions;

/**
 * Same result as `cleanTable`, but it yields between chunks so cleaning a large
 * pasted sheet keeps the page responsive (and lets the caller cancel it).
 */
export async function cleanTableAsync(
  input: CleanTableInput,
  options: CleanOptions,
  asyncOptions: CleanTableAsyncOptions = {},
): Promise<CleanTableResult> {
  const { rows: originalRows, removedRows } = dataRowsFor(input, options);
  const ctx = createContext(input, options);
  const rows: string[][] = new Array(originalRows.length);

  await forEachInChunks(
    originalRows,
    (row, rowIndex) => {
      rows[rowIndex] = cleanRow(row, rowIndex, ctx);
    },
    { chunkSize: 250, ...asyncOptions },
  );

  return buildResult(ctx, rows, removedRows);
}

/** Build TSV (header + cleaned rows) for one-click paste into Excel. */
export function cleanTableToTsv(result: CleanTableResult): string {
  const escape = (cell: string) => cell.replace(/[\t\r\n]+/g, " ");
  return [result.headers, ...result.rows]
    .map((row) => row.map(escape).join("\t"))
    .join("\r\n");
}

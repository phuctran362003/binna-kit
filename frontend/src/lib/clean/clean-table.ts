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

/**
 * Clean a simple table (header row + data rows) in one pass.
 * Headers keep their meaning: they are font-converted and trimmed, but never
 * name/phone/tax/date normalised.
 */
export function cleanTable(input: CleanTableInput, options: CleanOptions): CleanTableResult {
  const originalRows = options.removeEmptyRows
    ? input.rows.filter((row) => !isRowEmpty(row))
    : input.rows;
  const removedRows = input.rows.length - originalRows.length;

  const charset = options.convertFont ? detectTableCharset(input) : null;
  const changes: CellChange[] = [];

  const convertText = (value: string): { text: string; kind: ChangeKind | null } => {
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
  };

  // 1. Font + spaces on the header row.
  const headers = input.headers.map((header) => convertText(header).text);

  // 2. Column kinds come from the converted headers.
  const kinds = headers.map((header) => detectColumnKind(header));

  const rows = originalRows.map((row, rowIndex) => {
    const width = Math.max(headers.length, row.length);
    const nextRow: string[] = [];

    for (let col = 0; col < width; col += 1) {
      const original = String(row[col] ?? "");
      const step = convertText(original);
      let next = step.text;
      let kind = step.kind;
      const columnKind = kinds[col] ?? "text";

      if (next.trim()) {
        const normalized = normalizeColumnValue(next, columnKind);
        if (normalized !== next) {
          next = normalized;
          kind = KIND_LABEL[columnKind as Exclude<ChangeKind, "font" | "spaces">] ?? kind;
        }
      }

      if (next !== original && kind) {
        changes.push({ row: rowIndex, col, before: original, after: next, kind });
      }
      nextRow.push(next);
    }

    return nextRow;
  });

  // Keep every row the same width as the header.
  const normalizedRows = rows.map((row) => {
    const copy = row.slice(0, headers.length);
    while (copy.length < headers.length) copy.push("");
    return copy;
  });

  const changedRows = new Set(changes.map((change) => change.row));

  return {
    headers,
    rows: normalizedRows,
    changes,
    charset,
    removedRows,
    changedCellCount: changes.length,
    changedRowCount: changedRows.size,
  };
}

/** Build TSV (header + cleaned rows) for one-click paste into Excel. */
export function cleanTableToTsv(result: CleanTableResult): string {
  const escape = (cell: string) => cell.replace(/[\t\r\n]+/g, " ");
  return [result.headers, ...result.rows]
    .map((row) => row.map(escape).join("\t"))
    .join("\r\n");
}

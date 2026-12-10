/**
 * Vietnamese-friendly formatting and parsing helpers.
 * Pure functions only (no DOM access) so they are easy to unit test.
 */

/** Strip Vietnamese diacritics and separators. "Tên" -> "ten", "TgTTTBSo" -> "tgtttbso". */
export function normalizeKey(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[\s_\-.:/]/g, "");
}

const VND_FORMATTER = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 0,
});

/** 12500000 -> "12.500.000" */
export function formatVnd(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  return VND_FORMATTER.format(Math.round(value));
}

export function formatNumberOrDash(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return formatVnd(value);
}

export function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

/** Format a Date (local time) as DD/MM/YYYY. */
export function formatDateDdMmYyyy(date: Date | null | undefined): string {
  if (!date || Number.isNaN(date.getTime())) return "";
  return `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export function toIsoDate(date: Date | null | undefined): string {
  if (!date || Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/**
 * Parse the many date shapes found in e-invoices:
 * "2023-05-10", "2023-05-10T08:30:00", "20230510", "10/05/2023", "10-05-2023".
 * Returns null when the value cannot be understood.
 */
export function parseDateValue(value: unknown): Date | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === "number") {
    // Excel serial date fallback (days since 1899-12-30).
    if (value > 20000 && value < 80000) {
      const ms = Math.round((value - 25569) * 86400000);
      const date = new Date(ms);
      return Number.isNaN(date.getTime()) ? null : date;
    }
    return null;
  }
  if (value === null || value === undefined) return null;

  const raw = String(value).trim();
  if (!raw) return null;

  // YYYY-MM-DD (optionally with time / timezone)
  const iso = raw.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (iso) {
    const date = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
    return Number.isNaN(date.getTime()) ? null : date;
  }

  // YYYYMMDD
  const compact = raw.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (compact) {
    const date = new Date(Number(compact[1]), Number(compact[2]) - 1, Number(compact[3]));
    return Number.isNaN(date.getTime()) ? null : date;
  }

  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = raw.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
  if (dmy) {
    const date = new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const fallback = new Date(raw);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

/**
 * Parse amounts written by Vietnamese accounting software:
 * "1100000", "1.100.000", "1,100,000", "1100000.00", "1.100.000,50", "1,100,000.50".
 */
export function parseMoneyValue(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;

  let text = String(value).trim();
  if (!text) return null;

  const negative = /^[-–]/.test(text) || /^\(.*\)$/.test(text);
  text = text.replace(/[^\d.,]/g, "");
  if (!text) return null;

  let normalized: string;
  const groupedDots = /^\d{1,3}(\.\d{3})+$/.test(text);
  const groupedCommas = /^\d{1,3}(,\d{3})+$/.test(text);

  if (groupedDots) {
    normalized = text.replace(/\./g, "");
  } else if (groupedCommas) {
    normalized = text.replace(/,/g, "");
  } else {
    const lastComma = text.lastIndexOf(",");
    const lastDot = text.lastIndexOf(".");
    if (lastComma === -1 && lastDot === -1) {
      normalized = text;
    } else if (lastComma > lastDot) {
      // Comma is the decimal separator, dots are thousands separators.
      normalized = text.replace(/\./g, "").replace(",", ".");
    } else {
      // Dot is the decimal separator, commas are thousands separators.
      normalized = text.replace(/,/g, "");
    }
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) return null;
  return negative ? -parsed : parsed;
}

/** Replace tabs/newlines so a value can be pasted into a single Excel cell. */
export function toSingleLineCell(value: string): string {
  return value.replace(/[\t\r\n]+/g, " ").trim();
}

/** Build tab-separated text (pastes cleanly into Excel / Google Sheets). */
export function buildTsv(rows: string[][]): string {
  return rows
    .map((row) => row.map((cell) => toSingleLineCell(cell)).join("\t"))
    .join("\r\n");
}

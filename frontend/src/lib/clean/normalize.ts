/** Cell value normalizers used by the Excel cleaning tool (pure functions). */

export function collapseSpaces(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

/** "trÇn v¨n an" style inputs are lower-cased then title-cased per word. */
export function normalizePersonName(value: string): string {
  const cleaned = collapseSpaces(value);
  if (!cleaned) return cleaned;

  return cleaned
    .split(" ")
    .map((word) => {
      const lower = word.toLocaleLowerCase("vi-VN");
      return lower.charAt(0).toLocaleUpperCase("vi-VN") + lower.slice(1);
    })
    .join(" ");
}

/**
 * "0912345678" -> "0912 345 678"; "+84912345678" / "84912345678" -> "0912 345 678".
 * Unrecognised values are returned untouched so nothing is destroyed.
 */
export function normalizePhoneNumber(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;

  let digits = trimmed.replace(/[^\d+]/g, "");

  if (digits.startsWith("+84")) {
    digits = `0${digits.slice(3)}`;
  } else if (digits.startsWith("84") && digits.length >= 11) {
    digits = `0${digits.slice(2)}`;
  } else if (digits.startsWith("+")) {
    return trimmed;
  }

  if (!/^\d+$/.test(digits)) return trimmed;

  // Excel stores phone numbers as numbers and drops the leading 0.
  if (digits.length === 9 && /^[235789]/.test(digits)) {
    digits = `0${digits}`;
  }

  if (digits.length === 10) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 11) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 9) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  return trimmed;
}

/** 10-digit or 13-digit Vietnamese tax codes, formatted "0123456789-001". */
export function normalizeTaxId(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;

  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 13) return `${digits.slice(0, 10)}-${digits.slice(10)}`;
  return trimmed;
}

const DAY_FIRST = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/;
const YEAR_FIRST = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T\s].*)?$/;
const COMPACT = /^(\d{4})(\d{2})(\d{2})$/;
const SHORT_YEAR = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2})$/;

function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

function buildDate(day: number, month: number, year: number): string | null {
  if (year < 100) year += year > 50 ? 1900 : 2000;
  if (year < 1900 || year > 2100) return null;
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return `${pad2(day)}/${pad2(month)}/${year}`;
}

/**
 * Accepts "12/05/1990", "1990-05-12", "19900512", "12.5.90", "2024/3/8 00:00".
 * Returns null when the value is not a recognisable date.
 */
export function normalizeDate(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  let match = trimmed.match(DAY_FIRST);
  if (match) return buildDate(Number(match[1]), Number(match[2]), Number(match[3]));

  match = trimmed.match(YEAR_FIRST);
  if (match) return buildDate(Number(match[3]), Number(match[2]), Number(match[1]));

  match = trimmed.match(COMPACT);
  if (match) return buildDate(Number(match[3]), Number(match[2]), Number(match[1]));

  match = trimmed.match(SHORT_YEAR);
  if (match) return buildDate(Number(match[1]), Number(match[2]), Number(match[3]));

  return null;
}

function normalizeKey(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export type ColumnKind = "name" | "phone" | "tax-id" | "date" | "text";

/** Guess what a column contains from its header. */
export function detectColumnKind(header: string): ColumnKind {
  const key = normalizeKey(header);
  if (!key) return "text";

  if (key.includes("masothue") || key === "mst" || key.includes("taxcode") || key.includes("taxid")) {
    return "tax-id";
  }
  if (
    key.includes("dienthoai") ||
    key.includes("sodienthoai") ||
    key === "sdt" ||
    key.includes("didong") ||
    key.includes("mobile") ||
    key.includes("phone") ||
    key.includes("tel")
  ) {
    return "phone";
  }
  if (key.includes("ngay") && !key.includes("ngaycong") && !key.includes("songay")) {
    return "date";
  }
  if (key.includes("date") || key.includes("ngaysinh") || key.includes("birthday")) {
    return "date";
  }
  // Company/product names are not person names: do not title-case them.
  if (
    key.includes("congty") ||
    key.includes("donvi") ||
    key.includes("cuahang") ||
    key.includes("hanghoa") ||
    key.includes("sanpham") ||
    key.includes("dichvu") ||
    key.includes("nhanhieu")
  ) {
    return "text";
  }
  if (key.includes("ten") || key === "ho" || key.includes("hoten") || key.includes("fullname")) {
    return "name";
  }
  return "text";
}

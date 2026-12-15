/**
 * Read numbers as Vietnamese / English words for accounting documents
 * (phiếu thu, phiếu chi, hợp đồng, hóa đơn).
 *
 * Pure functions only: no DOM, no React. All amounts are read with the
 * standard accounting conventions used in Vietnamese offices.
 */

export type Language = "vi" | "en";
export type CurrencyCode = "vnd" | "usd" | "eur";

export type ReadAmountOptions = {
  language: Language;
  currency: CurrencyCode;
  /** Write the first letter in upper case, e.g. "Một trăm...". */
  capitalize?: boolean;
  /** Append "chẵn" for round VND amounts ("... đồng chẵn"). */
  appendEven?: boolean;
};

const VI_DIGITS = [
  "không",
  "một",
  "hai",
  "ba",
  "bốn",
  "năm",
  "sáu",
  "bảy",
  "tám",
  "chín",
];

const VI_GROUP_SCALE = ["", "nghìn", "triệu"];

const EN_ONES = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];

const EN_TENS = [
  "",
  "",
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "sixty",
  "seventy",
  "eighty",
  "ninety",
];

const EN_GROUP_SCALE = [
  "",
  "thousand",
  "million",
  "billion",
  "trillion",
  "quadrillion",
];

/** Read a 0..999 group. `full` forces "không trăm" for middle groups. */
function readViTriple(value: number, full: boolean): string {
  const hundred = Math.floor(value / 100);
  const lastTwo = value % 100;
  const tens = Math.floor(lastTwo / 10);
  const unit = lastTwo % 10;
  const parts: string[] = [];

  if (hundred > 0) {
    parts.push(`${VI_DIGITS[hundred]} trăm`);
  } else if (full) {
    parts.push("không trăm");
  }

  if (tens > 1) {
    parts.push(`${VI_DIGITS[tens]} mươi`);
  } else if (tens === 1) {
    parts.push("mười");
  } else if (unit > 0 && (hundred > 0 || full)) {
    parts.push("lẻ");
  }

  if (unit > 0) {
    if (tens > 1 && unit === 1) {
      parts.push("mốt");
    } else if (tens > 1 && unit === 4) {
      parts.push("tư");
    } else if (tens > 0 && unit === 5) {
      parts.push("lăm");
    } else {
      parts.push(VI_DIGITS[unit]);
    }
  }

  return parts.join(" ");
}

function readViInteger(value: number): string {
  if (value === 0) return VI_DIGITS[0];

  const groups: number[] = [];
  let remaining = value;
  while (remaining > 0) {
    groups.push(remaining % 1000);
    remaining = Math.floor(remaining / 1000);
  }

  const parts: string[] = [];
  for (let index = groups.length - 1; index >= 0; index -= 1) {
    const group = groups[index];
    if (group === 0) continue;
    const isLeading = parts.length === 0;
    const text = readViTriple(group, !isLeading);
    if (!text) continue;

    const scale =
      index % 3 === 0
        ? "tỷ".repeat(Math.floor(index / 3))
        : `${VI_GROUP_SCALE[index % 3]} ${"tỷ".repeat(Math.floor(index / 3))}`.trim();

    parts.push(scale ? `${text} ${scale}` : text);
  }

  return parts.join(" ");
}

function readEnTriple(value: number): string {
  const hundred = Math.floor(value / 100);
  const lastTwo = value % 100;
  const parts: string[] = [];

  if (hundred > 0) {
    parts.push(`${EN_ONES[hundred]} hundred`);
  }

  if (lastTwo > 0) {
    if (lastTwo < 20) {
      parts.push(EN_ONES[lastTwo]);
    } else {
      const tens = Math.floor(lastTwo / 10);
      const unit = lastTwo % 10;
      parts.push(unit ? `${EN_TENS[tens]}-${EN_ONES[unit]}` : EN_TENS[tens]);
    }
  }

  return parts.join(" ");
}

function readEnInteger(value: number): string {
  if (value === 0) return EN_ONES[0];

  const groups: number[] = [];
  let remaining = value;
  while (remaining > 0) {
    groups.push(remaining % 1000);
    remaining = Math.floor(remaining / 1000);
  }

  const parts: string[] = [];
  for (let index = groups.length - 1; index >= 0; index -= 1) {
    const group = groups[index];
    if (group === 0) continue;
    const scale = EN_GROUP_SCALE[index] ?? "";
    const text = readEnTriple(group);
    parts.push(scale ? `${text} ${scale}` : text);
  }

  return parts.join(" ");
}

/** Read the decimal digits one by one: 0.25 -> "phẩy hai lăm"? No: "phẩy hai mươi lăm". */
function splitAmount(amount: number): { integerPart: number; decimals: string } {
  const safe = Math.abs(amount);
  const fixed = safe.toFixed(6).replace(/0+$/, "").replace(/\.$/, "");
  const [integerText, decimalText = ""] = fixed.split(".");
  return { integerPart: Number(integerText || "0"), decimals: decimalText };
}

/** Read only the integer part: 1250000 -> "một triệu hai trăm năm mươi nghìn". */
export function readVietnameseInteger(value: number): string {
  if (!Number.isFinite(value)) return "";
  const rounded = Math.trunc(Math.abs(value));
  const text = readViInteger(rounded);
  return value < 0 ? `âm ${text}` : text;
}

export function readEnglishInteger(value: number): string {
  if (!Number.isFinite(value)) return "";
  const rounded = Math.trunc(Math.abs(value));
  const text = readEnInteger(rounded);
  return value < 0 ? `negative ${text}` : text;
}

/** Read a full amount including decimals (if any). */
export function readVietnameseNumber(amount: number): string {
  if (!Number.isFinite(amount)) return "";
  const negative = amount < 0;
  const { integerPart, decimals } = splitAmount(amount);
  let text = readViInteger(integerPart);

  if (decimals) {
    // "phẩy" followed by the decimal digits read as a normal number.
    const decimalNumber = Number(decimals);
    text += ` phẩy ${readViInteger(decimalNumber)}`;
  }

  return negative ? `âm ${text}` : text;
}

export function readEnglishNumber(amount: number): string {
  if (!Number.isFinite(amount)) return "";
  const negative = amount < 0;
  const { integerPart, decimals } = splitAmount(amount);
  let text = readEnInteger(integerPart);

  if (decimals) {
    const digitNames = decimals.split("").map((digit) => EN_ONES[Number(digit)] ?? digit);
    text += ` point ${digitNames.join(" ")}`;
  }

  return negative ? `negative ${text}` : text;
}

const CURRENCY_LABELS: Record<Language, Record<CurrencyCode, string>> = {
  vi: {
    vnd: "đồng",
    usd: "đô la Mỹ",
    eur: "euro",
  },
  en: {
    vnd: "Vietnamese dong",
    usd: "US dollars",
    eur: "euros",
  },
};

/**
 * Full accounting sentence:
 * 1250000 + vi + vnd -> "một triệu hai trăm năm mươi nghìn đồng"
 */
export function amountToWords(amount: number, options: ReadAmountOptions): string {
  if (!Number.isFinite(amount)) return "";

  const { language, currency, capitalize = false, appendEven = false } = options;
  const { decimals } = splitAmount(amount);

  const base =
    language === "vi" ? readVietnameseNumber(amount) : readEnglishNumber(amount);
  if (!base) return "";

  let sentence = `${base} ${CURRENCY_LABELS[language][currency]}`;

  if (appendEven && language === "vi" && !decimals) {
    sentence += " chẵn";
  }

  if (capitalize && sentence.length > 0) {
    sentence = sentence.charAt(0).toLocaleUpperCase("vi-VN") + sentence.slice(1);
  }

  return sentence;
}

/* ------------------------------------------------------------------ */
/* Excel-style input helpers                                           */
/* ------------------------------------------------------------------ */

/**
 * Split a half-typed/half-pasted amount into integer and decimal digits.
 *
 * Rules (Vietnamese money input, so "." groups thousands and "," starts the
 * decimals):
 * - "1.234.567" / "1.234.567,50" -> thousands groups, optional comma decimals.
 * - A dot is a decimal separator only when 1–2 digits follow it; with 3+ digits
 *   the user is still typing the integer part, so "1.000" + "0" becomes
 *   "10.000" instead of turning into a decimal part.
 * - A trailing separator is remembered so the user can keep typing decimals.
 */
function splitAmountInput(cleaned: string): {
  integerDigits: string;
  decimalDigits: string;
  trailingSeparator: boolean;
} {
  // "1.234.567" or US-style "1,234,567": one separator type used purely for groups.
  const groupedOnly =
    /^\d{1,3}(?:\.\d{3})+$/.test(cleaned) || /^\d{1,3}(?:,\d{3})+$/.test(cleaned);
  if (groupedOnly) {
    return { integerDigits: cleaned, decimalDigits: "", trailingSeparator: false };
  }

  const lastComma = cleaned.lastIndexOf(",");
  const lastDot = cleaned.lastIndexOf(".");
  const lastSeparator = Math.max(lastComma, lastDot);
  if (lastSeparator === -1) {
    return { integerDigits: cleaned, decimalDigits: "", trailingSeparator: false };
  }

  const after = cleaned.slice(lastSeparator + 1);
  if (!after) {
    return {
      integerDigits: cleaned.slice(0, lastSeparator),
      decimalDigits: "",
      trailingSeparator: true,
    };
  }

  const isDecimal = lastComma > lastDot || after.length <= 2;
  if (!isDecimal) {
    return { integerDigits: cleaned, decimalDigits: "", trailingSeparator: false };
  }

  return {
    integerDigits: cleaned.slice(0, lastSeparator),
    decimalDigits: after,
    trailingSeparator: false,
  };
}

/**
 * Format a numeric string with Vietnamese thousand separators while keeping an
 * optional decimal part: "1234567,5" -> "1.234.567,5".
 * Returns an empty string for input without digits.
 */
export function formatAmountInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const negative = trimmed.startsWith("-");
  const cleaned = trimmed.replace(/[^\d.,]/g, "");
  if (!cleaned) return "";

  const { integerDigits, decimalDigits, trailingSeparator } = splitAmountInput(cleaned);

  const digits = integerDigits.replace(/[.,]/g, "").replace(/^0+(?=\d)/, "");
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const sign = negative ? "-" : "";

  if (decimalDigits) return `${sign}${grouped},${decimalDigits.slice(0, 4)}`;
  if (trailingSeparator && digits) return `${sign}${grouped},`;
  return `${sign}${grouped}`;
}

/** Format a real number (already parsed) without guessing separators. */
export function formatAmountValue(value: number): string {
  if (!Number.isFinite(value)) return "";
  const negative = value < 0;
  const fixed = Math.abs(value)
    .toFixed(4)
    .replace(/0+$/, "")
    .replace(/\.$/, "");
  const [integerPart, decimalPart] = fixed.split(".");
  const grouped = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${negative ? "-" : ""}${decimalPart ? `${grouped},${decimalPart}` : grouped}`;
}

/** Parse a formatted amount back into a number. */
export function parseAmountInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const negative = trimmed.startsWith("-");
  const cleaned = trimmed.replace(/[^\d.,]/g, "");
  if (!cleaned) return null;

  const { integerDigits, decimalDigits } = splitAmountInput(cleaned);
  const digits = integerDigits.replace(/[.,]/g, "");
  const normalized = decimalDigits ? `${digits || "0"}.${decimalDigits}` : digits;

  const value = Number(normalized);
  if (!Number.isFinite(value)) return null;
  return negative ? -value : value;
}

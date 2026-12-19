import { readVietnameseInteger } from "../number-to-words";
import { CURRENCY_MAP, type CurrencyCode } from "./currencies";

/**
 * Vietnamese reading (phiên âm) of converted currency amounts.
 * Pure functions only: no DOM, no React.
 */

const VI_DIGIT_WORDS = [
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

const CURRENCY_WORDS: Record<CurrencyCode, string> = {
  VND: "đồng",
  USD: "đô la Mỹ",
  EUR: "euro",
  JPY: "yên Nhật",
  KRW: "won Hàn Quốc",
  CNY: "nhân dân tệ",
  GBP: "bảng Anh",
  AUD: "đô la Úc",
  SGD: "đô la Singapore",
  THB: "baht Thái",
  TWD: "đô la Đài Loan",
  HKD: "đô la Hồng Kông",
  CAD: "đô la Canada",
  MYR: "ringgit Malaysia",
  CHF: "franc Thụy Sĩ",
};

export type ReadCurrencyOptions = {
  /** Upper-case the first letter, e.g. "Chín tỷ...". */
  capitalize?: boolean;
  /** Append the spoken currency name ("đồng", "đô la Mỹ"...). Default true. */
  includeCurrency?: boolean;
};

/** Spoken currency name in Vietnamese, e.g. VND -> "đồng". */
export function currencyWord(code: CurrencyCode): string {
  return CURRENCY_WORDS[code];
}

/**
 * Read an amount in a given currency as Vietnamese words:
 * 9380339786 VND -> "chín tỷ ba trăm ba mươi tám triệu ba trăm ba mươi chín nghìn bảy trăm tám mươi sáu đồng"
 *
 * The amount is rounded to the currency's usual number of decimals first so
 * the reading always matches what `formatMoney` shows on screen.
 */
export function readCurrencyAmount(
  amount: number,
  code: CurrencyCode,
  options: ReadCurrencyOptions = {},
): string {
  if (!Number.isFinite(amount)) return "";
  const { capitalize = false, includeCurrency = true } = options;

  const decimals = CURRENCY_MAP[code].decimals;
  const rounded = Number(amount.toFixed(decimals));
  const negative = rounded < 0;
  const abs = Math.abs(rounded);

  const integerWords = readVietnameseInteger(Math.trunc(abs));

  let decimalDigits = "";
  if (decimals > 0 && abs < 1e21) {
    const fixed = abs.toFixed(decimals);
    const fraction = fixed.split(".")[1] ?? "";
    decimalDigits = fraction.replace(/0+$/, "");
  }

  const parts = [integerWords];
  if (decimalDigits) {
    const spokenDigits = decimalDigits
      .split("")
      .map((digit) => VI_DIGIT_WORDS[Number(digit)] ?? digit)
      .join(" ");
    parts.push(`phẩy ${spokenDigits}`);
  }

  let text = parts.join(" ");
  if (negative) text = `âm ${text}`;
  if (includeCurrency) text = `${text} ${CURRENCY_WORDS[code]}`;

  if (capitalize && text.length > 0) {
    text = text.charAt(0).toLocaleUpperCase("vi-VN") + text.slice(1);
  }

  return text;
}

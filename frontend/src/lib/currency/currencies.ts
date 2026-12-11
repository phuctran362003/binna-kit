/**
 * Supported currencies for the free, browser-only currency converter.
 *
 * `fallbackPerUsd` is a bundled reference rate so the tool still works fully
 * offline. It is NOT a live rate and must be shown with a clear disclaimer.
 */

export type CurrencyCode =
  | "VND"
  | "USD"
  | "EUR"
  | "JPY"
  | "KRW"
  | "CNY"
  | "GBP"
  | "AUD"
  | "SGD"
  | "THB"
  | "TWD"
  | "HKD"
  | "CAD"
  | "MYR"
  | "CHF";

export type CurrencyInfo = {
  code: CurrencyCode;
  name: string;
  symbol: string;
  /** Number of decimals commonly used for this currency. */
  decimals: number;
  /** Bundled reference rate: how many units equal 1 USD. */
  fallbackPerUsd: number;
};

export const CURRENCIES: CurrencyInfo[] = [
  { code: "VND", name: "Việt Nam Đồng", symbol: "₫", decimals: 0, fallbackPerUsd: 26300 },
  { code: "USD", name: "Đô la Mỹ", symbol: "$", decimals: 2, fallbackPerUsd: 1 },
  { code: "EUR", name: "Euro", symbol: "€", decimals: 2, fallbackPerUsd: 0.92 },
  { code: "JPY", name: "Yên Nhật", symbol: "¥", decimals: 0, fallbackPerUsd: 155 },
  { code: "KRW", name: "Won Hàn Quốc", symbol: "₩", decimals: 0, fallbackPerUsd: 1380 },
  { code: "CNY", name: "Nhân dân tệ", symbol: "¥", decimals: 2, fallbackPerUsd: 7.25 },
  { code: "GBP", name: "Bảng Anh", symbol: "£", decimals: 2, fallbackPerUsd: 0.78 },
  { code: "AUD", name: "Đô la Úc", symbol: "A$", decimals: 2, fallbackPerUsd: 1.55 },
  { code: "SGD", name: "Đô la Singapore", symbol: "S$", decimals: 2, fallbackPerUsd: 1.34 },
  { code: "THB", name: "Baht Thái", symbol: "฿", decimals: 2, fallbackPerUsd: 34 },
  { code: "TWD", name: "Đô la Đài Loan", symbol: "NT$", decimals: 2, fallbackPerUsd: 32.5 },
  { code: "HKD", name: "Đô la Hồng Kông", symbol: "HK$", decimals: 2, fallbackPerUsd: 7.8 },
  { code: "CAD", name: "Đô la Canada", symbol: "C$", decimals: 2, fallbackPerUsd: 1.4 },
  { code: "MYR", name: "Ringgit Malaysia", symbol: "RM", decimals: 2, fallbackPerUsd: 4.4 },
  { code: "CHF", name: "Franc Thụy Sĩ", symbol: "Fr", decimals: 2, fallbackPerUsd: 0.88 },
];

export const CURRENCY_MAP: Record<CurrencyCode, CurrencyInfo> = CURRENCIES.reduce(
  (map, currency) => {
    map[currency.code] = currency;
    return map;
  },
  {} as Record<CurrencyCode, CurrencyInfo>,
);

export const DEFAULT_FROM: CurrencyCode = "USD";
export const DEFAULT_TO: CurrencyCode = "VND";

export function isCurrencyCode(value: string): value is CurrencyCode {
  return value in CURRENCY_MAP;
}

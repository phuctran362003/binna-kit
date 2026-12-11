import {
  CURRENCIES,
  CURRENCY_MAP,
  type CurrencyCode,
  type CurrencyInfo,
} from "./currencies";

/**
 * Currency conversion math and formatting — 100% client-side, no network.
 *
 * The converter ships with a reference rate table (units per 1 USD) and lets
 * users type the bank rate they must use. BinnaKit never calls an exchange
 * rate API, so the tool is free, private and works offline; the reference
 * table is a fallback, not a live feed.
 */

export type RatesPerUsd = Record<CurrencyCode, number>;

export const STATIC_RATES: RatesPerUsd = CURRENCIES.reduce((rates, currency) => {
  rates[currency.code] = currency.fallbackPerUsd;
  return rates;
}, {} as RatesPerUsd);

/** Date the bundled reference rates were last reviewed. */
export const STATIC_RATE_DATE = "01/12/2026";

/* ------------------------------------------------------------------ */
/* Conversion & formatting                                             */
/* ------------------------------------------------------------------ */

/** How many units of `to` equal 1 unit of `from`. */
export function unitsPer(from: CurrencyCode, to: CurrencyCode, rates: RatesPerUsd): number {
  const fromRate = rates[from];
  const toRate = rates[to];
  if (!fromRate || !toRate) return Number.NaN;
  return toRate / fromRate;
}

export function convertAmount(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  rates: RatesPerUsd,
): number {
  return amount * unitsPer(from, to, rates);
}

const MONEY_FORMATTERS = new Map<string, Intl.NumberFormat>();

function moneyFormatter(decimals: number): Intl.NumberFormat {
  const key = String(decimals);
  const existing = MONEY_FORMATTERS.get(key);
  if (existing) return existing;
  const formatter = new Intl.NumberFormat("vi-VN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  MONEY_FORMATTERS.set(key, formatter);
  return formatter;
}

/** Format an amount with Vietnamese separators, e.g. 26300 -> "26.300". */
export function formatMoney(value: number, code: CurrencyCode): string {
  if (!Number.isFinite(value)) return "—";
  const info: CurrencyInfo = CURRENCY_MAP[code];
  return moneyFormatter(info.decimals).format(value);
}

/** Format a rate: big values get 2 decimals, tiny values keep up to 6. */
export function formatRate(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  const maxDecimals = abs >= 100 ? 2 : abs >= 1 ? 4 : 6;
  return new Intl.NumberFormat("vi-VN", { maximumFractionDigits: maxDecimals }).format(value);
}

/** Parse a rate typed by the user ("26.300", "26.300,5", "0,000038"). */
export function parseRateInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const cleaned = trimmed.replace(/[^\d.,]/g, "");
  if (!cleaned) return null;

  const groupedDots = /^\d{1,3}(\.\d{3})+$/.test(cleaned);
  const groupedCommas = /^\d{1,3}(,\d{3})+$/.test(cleaned);
  let normalized: string;

  if (groupedDots) {
    normalized = cleaned.replace(/\./g, "");
  } else if (groupedCommas) {
    normalized = cleaned.replace(/,/g, "");
  } else {
    const lastComma = cleaned.lastIndexOf(",");
    const lastDot = cleaned.lastIndexOf(".");
    if (lastComma === -1 && lastDot === -1) {
      normalized = cleaned;
    } else if (lastComma > lastDot) {
      normalized = cleaned.replace(/\./g, "").replace(",", ".");
    } else {
      normalized = cleaned.replace(/,/g, "");
    }
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

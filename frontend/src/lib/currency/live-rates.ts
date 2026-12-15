import { CURRENCIES, type CurrencyCode } from "./currencies";
import { STATIC_RATES, type RatesPerUsd } from "./rates";

/**
 * Live reference-rate lookup used by the currency converter.
 *
 * Only the rate table is fetched — never the user's amount or files. Two free,
 * key-less, CORS-enabled providers are tried in order and the bundled
 * `STATIC_RATES` table fills any missing currency, so the tool keeps working
 * when the network is blocked.
 */

export type LiveRateTable = {
  rates: RatesPerUsd;
  /** ISO date (YYYY-MM-DD) the provider published the table. */
  updatedIso: string;
  /** Human label in Vietnamese format, e.g. 14/12/2026. */
  updatedLabel: string;
  sourceName: string;
  sourceUrl: string;
};

type Provider = {
  name: string;
  url: string;
  website: string;
  parse: (payload: unknown) => { perUsd: Record<string, number>; date: string } | null;
};

const TIMEOUT_MS = 8000;
const CACHE_TTL_MS = 30 * 60 * 1000;

function toRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function pickNumber(source: Record<string, unknown>, code: string): number {
  const raw = source[code] ?? source[code.toLowerCase()] ?? source[code.toUpperCase()];
  const value = typeof raw === "number" ? raw : Number(raw);
  return Number.isFinite(value) && value > 0 ? value : Number.NaN;
}

const PROVIDERS: Provider[] = [
  {
    // Static CDN mirror of the open currency-api dataset (daily updates, no key).
    name: "currency-api",
    website: "https://github.com/fawazahmed0/exchange-api",
    url: "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json",
    parse: (payload) => {
      const root = toRecord(payload);
      const usd = toRecord(root?.usd);
      if (!root || !usd) return null;
      return {
        perUsd: usd as Record<string, number>,
        date: typeof root.date === "string" ? root.date : "",
      };
    },
  },
  {
    // Open endpoint of exchangerate-api (free tier, no key, daily updates).
    name: "open.er-api.com",
    website: "https://www.exchangerate-api.com",
    url: "https://open.er-api.com/v6/latest/USD",
    parse: (payload) => {
      const root = toRecord(payload);
      if (!root || root.result !== "success") return null;
      const rates = toRecord(root.rates);
      if (!rates) return null;
      const updated =
        typeof root.time_last_update_utc === "string" ? Date.parse(root.time_last_update_utc) : Number.NaN;
      return {
        perUsd: rates as Record<string, number>,
        date: Number.isFinite(updated) ? new Date(updated).toISOString().slice(0, 10) : "",
      };
    },
  },
];

/** ISO date string -> "dd/mm/yyyy". Returns "" when the date is unusable. */
export function formatUpdatedLabel(iso: string): string {
  if (!iso) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return "";
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function buildRates(perUsd: Record<string, number>): RatesPerUsd {
  const rates = { ...STATIC_RATES };
  for (const currency of CURRENCIES) {
    const value = pickNumber(perUsd, currency.code);
    if (Number.isFinite(value)) rates[currency.code as CurrencyCode] = value;
  }
  return rates;
}

function hasEnoughRates(rates: RatesPerUsd): boolean {
  let live = 0;
  for (const currency of CURRENCIES) {
    if (rates[currency.code] !== STATIC_RATES[currency.code]) live += 1;
  }
  return live >= 3;
}

async function fetchJson(url: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal, cache: "no-store", mode: "cors" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

let cache: { value: LiveRateTable; expiresAt: number } | null = null;
let pending: Promise<LiveRateTable | null> | null = null;

async function loadFromProviders(): Promise<LiveRateTable | null> {
  for (const provider of PROVIDERS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const payload = await fetchJson(provider.url, controller.signal);
      const parsed = provider.parse(payload);
      if (!parsed) continue;
      const rates = buildRates(parsed.perUsd);
      if (!hasEnoughRates(rates)) continue;
      return {
        rates,
        updatedIso: parsed.date,
        updatedLabel: formatUpdatedLabel(parsed.date),
        sourceName: provider.name,
        sourceUrl: provider.website,
      };
    } catch {
      // Try the next provider; the caller falls back to the bundled table.
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

/**
 * Fetch the latest rate table. Never throws: returns `null` when every
 * provider fails so the caller can keep using the bundled table.
 */
export async function fetchLiveRates(force = false): Promise<LiveRateTable | null> {
  if (!force && cache && cache.expiresAt > Date.now()) return cache.value;
  if (pending) return pending;

  pending = loadFromProviders()
    .then((value) => {
      if (value) cache = { value, expiresAt: Date.now() + CACHE_TTL_MS };
      return value;
    })
    .finally(() => {
      pending = null;
    });

  return pending;
}

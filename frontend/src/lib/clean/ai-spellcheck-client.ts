/**
 * Optional AI spellcheck call (POST /api/spellcheck).
 *
 * Only used after the user explicitly turns on the AI switch and clicks scan.
 * Never throws and never exposes technical details to the UI: any network,
 * configuration or parsing problem resolves to `{ ok: false }` so the caller
 * can safely fall back to the client-side scan.
 */

import {
  AI_SPELLCHECK_ENDPOINT,
  type AiSuggestionItem,
  type AiSpellcheckRequest,
} from "./spellcheck";

const REQUEST_TIMEOUT_MS = 12_000;

export type AiScanFailureReason = "config" | "network" | "server" | "invalid";

export type AiScanOutcome =
  | { ok: true; items: AiSuggestionItem[] }
  | { ok: false; reason: AiScanFailureReason };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(record: Record<string, unknown>, keys: string[]): string | undefined {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return undefined;
}

function extractRawItems(data: unknown): unknown[] | null {
  if (Array.isArray(data)) return data;
  if (!isRecord(data)) return null;
  for (const key of ["items", "suggestions", "results", "corrections"]) {
    const value = data[key];
    if (Array.isArray(value)) return value;
  }
  return null;
}

function parseSuggestionItems(rawItems: unknown[]): AiSuggestionItem[] {
  const items: AiSuggestionItem[] = [];

  for (const raw of rawItems) {
    if (!isRecord(raw)) continue;
    const suggestion =
      readString(raw, ["suggestion", "corrected", "replacement", "correction", "suggested"]) ??
      undefined;
    if (!suggestion) continue;

    items.push({
      id: readString(raw, ["id"]),
      column: readString(raw, ["column", "columnName", "context"]),
      text: readString(raw, ["text", "original", "phrase", "before"]),
      suggestion,
      reason: readString(raw, ["reason", "note", "explanation"]),
    });
  }

  return items;
}

export async function requestAiSpellcheck(
  request: AiSpellcheckRequest,
): Promise<AiScanOutcome> {
  if (typeof fetch !== "function") return { ok: false, reason: "network" };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    let response: Response;
    try {
      response = await fetch(AI_SPELLCHECK_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
        signal: controller.signal,
      });
    } catch {
      return { ok: false, reason: "network" };
    } finally {
      clearTimeout(timer);
    }

    if (!response.ok) {
      if ([401, 403, 404, 405, 503].includes(response.status)) {
        return { ok: false, reason: "config" };
      }
      return { ok: false, reason: "server" };
    }

    let data: unknown;
    try {
      data = await response.json();
    } catch {
      return { ok: false, reason: "invalid" };
    }

    const rawItems = extractRawItems(data);
    if (!rawItems) return { ok: false, reason: "invalid" };

    return { ok: true, items: parseSuggestionItems(rawItems) };
  } catch {
    return { ok: false, reason: "network" };
  }
}

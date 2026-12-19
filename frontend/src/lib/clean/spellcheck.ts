/**
 * Rule-based spelling checks, review-apply helpers and the privacy-filtered
 * AI request builder for the Excel cleaning tool. Pure functions only.
 */

import { normalizeKey } from "@/lib/format";
import { detectColumnKind } from "./normalize";
import type {
  AiSpellcheckItem,
  CleanOptions,
  CleanTableResult,
  ReviewCandidate,
  ReviewDecision,
} from "./types";
import {
  isTonePlacementVariant,
  normalizeTonePlacement,
  toAccentKey,
} from "./vietnamese-tone";

export const AI_SPELLCHECK_ENDPOINT = "/api/spellcheck";
export const MAX_AI_ITEMS = 80;
const MAX_PHRASE_LENGTH = 160;

const SENSITIVE_PATTERNS: readonly RegExp[] = [
  /luong/,
  /salary/,
  /thunhap/,
  /income/,
  /phucap/,
  /allowance/,
  /bonus/,
  /sotien/,
  /amount/,
  /dongia/,
  /price/,
  /tongtien/,
  /thanhtien/,
  /^tien/,
  /nganhang/,
  /bank/,
  /sotaikhoan/,
  /stk/,
  /taikhoan/,
  /account/,
  /sdt/,
  /dienthoai/,
  /phone/,
  /mobile/,
  /mst/,
  /masothue/,
  /tax/,
  /cccd/,
  /cmnd/,
  /cancuoc/,
  /passport/,
  /email/,
];

/** Columns that must never be sent to the optional AI endpoint. */
export function isSensitiveColumn(header: string): boolean {
  const kind = detectColumnKind(header);
  if (kind === "phone" || kind === "tax-id" || kind === "date") return true;

  const key = normalizeKey(header);
  if (!key) return false;
  return SENSITIVE_PATTERNS.some((pattern) => pattern.test(key));
}

function isAccentColumn(header: string): boolean {
  if (isSensitiveColumn(header)) return false;
  const kind = detectColumnKind(header);
  return kind === "text" || kind === "name";
}

function cellKey(row: number, col: number): string {
  return `${row}:${col}`;
}

function normalizeText(text: string, options: CleanOptions): string {
  if (!options.normalizeTonePlacement) return text;
  return normalizeTonePlacement(text, options.toneStyle);
}

type AccentEntry = {
  row: number;
  raw: string;
  normalized: string;
};

/**
 * Step 1 (client-side, rule-based):
 *  - tone-position mismatches against the chosen old/new style
 *  - suspicious accent mistakes: cells in the same text column that become
 *    identical once diacritics are stripped, yet differ in tone marks
 * Returns at most one suggestion per cell.
 */
export function findSpellCandidates(
  headers: string[],
  rows: string[][],
  options: CleanOptions,
): ReviewCandidate[] {
  const candidates = new Map<string, ReviewCandidate>();

  // 1. Tone placement (all text cells, including company names and addresses).
  if (options.normalizeTonePlacement) {
    rows.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        const raw = String(cell ?? "");
        if (!raw.trim()) return;
        const normalized = normalizeTonePlacement(raw, options.toneStyle);
        if (normalized === raw) return;
        const id = cellKey(rowIndex, colIndex);
        candidates.set(id, {
          id,
          row: rowIndex,
          col: colIndex,
          before: raw,
          after: normalized,
          kind: "tone-position",
        });
      });
    });
  }

  // 2. Accent-insensitive hidden key grouping per text column.
  if (options.detectSuspiciousAccents) {
    headers.forEach((header, colIndex) => {
      if (!isAccentColumn(header)) return;

      const groups = new Map<string, AccentEntry[]>();
      rows.forEach((row, rowIndex) => {
        const raw = String(row[colIndex] ?? "");
        if (!raw.trim() || raw.length > MAX_PHRASE_LENGTH) return;
        if (!/\p{L}/u.test(raw)) return;

        const normalized = normalizeText(raw, options);
        const key = toAccentKey(normalized);
        if (key.length < 2) return;

        const list = groups.get(key) ?? [];
        list.push({ row: rowIndex, raw, normalized });
        groups.set(key, list);
      });

      groups.forEach((entries) => {
        if (entries.length < 2) return;

        // Canonical spelling: most frequent variant, earliest row breaks ties.
        const stats = new Map<string, { count: number; firstRow: number }>();
        entries.forEach((entry) => {
          const current = stats.get(entry.normalized);
          if (current) {
            current.count += 1;
          } else {
            stats.set(entry.normalized, { count: 1, firstRow: entry.row });
          }
        });
        if (stats.size < 2) return;

        let canonical = "";
        let canonicalCount = -1;
        let canonicalFirstRow = Number.POSITIVE_INFINITY;
        stats.forEach((value, variant) => {
          if (
            value.count > canonicalCount ||
            (value.count === canonicalCount && value.firstRow < canonicalFirstRow)
          ) {
            canonical = variant;
            canonicalCount = value.count;
            canonicalFirstRow = value.firstRow;
          }
        });

        entries.forEach((entry) => {
          if (entry.normalized === canonical) return;
          // "Hòa" vs "Hoà" is only tone placement, not a different diacritic.
          if (isTonePlacementVariant(entry.normalized, canonical)) return;

          const id = cellKey(entry.row, colIndex);
          candidates.set(id, {
            id,
            row: entry.row,
            col: colIndex,
            before: entry.raw,
            after: canonical,
            kind: "accent",
            note: `Trùng không dấu với dòng ${canonicalFirstRow + 2}`,
          });
        });
      });
    });
  }

  return Array.from(candidates.values()).sort((a, b) => a.row - b.row || a.col - b.col);
}

/** Apply only the suggestions the user explicitly accepted. */
export function applyReviewDecisions(
  result: CleanTableResult,
  candidates: ReviewCandidate[],
  decisions: Readonly<Record<string, ReviewDecision | undefined>>,
): CleanTableResult {
  const accepted = candidates.filter((candidate) => decisions[candidate.id] === "accepted");
  if (!accepted.length) return result;

  const rows = result.rows.map((row) => row.slice());
  const changes = result.changes.map((change) => ({ ...change }));
  const changeByCell = new Map<string, number>();
  changes.forEach((change, index) => {
    changeByCell.set(cellKey(change.row, change.col), index);
  });

  for (const candidate of accepted) {
    const targetRow = rows[candidate.row];
    if (!targetRow) continue;
    const current = String(targetRow[candidate.col] ?? "");
    if (current === candidate.after) continue;

    targetRow[candidate.col] = candidate.after;
    const key = cellKey(candidate.row, candidate.col);
    const existingIndex = changeByCell.get(key);
    if (existingIndex !== undefined) {
      changes[existingIndex] = { ...changes[existingIndex], after: candidate.after };
    } else {
      changeByCell.set(key, changes.length);
      changes.push({
        row: candidate.row,
        col: candidate.col,
        before: candidate.before,
        after: candidate.after,
        kind: candidate.kind,
      });
    }
  }

  const changedRows = new Set(changes.map((change) => change.row));
  return {
    ...result,
    rows,
    changes,
    changedCellCount: changes.length,
    changedRowCount: changedRows.size,
  };
}

export type AiSpellcheckRequest = {
  items: AiSpellcheckItem[];
};

/**
 * Build the minimal payload for POST /api/spellcheck: only suspicious phrases
 * from step 1 plus their column name. Sensitive columns are always excluded.
 */
export function buildAiSpellcheckPayload(
  headers: string[],
  candidates: ReviewCandidate[],
  maxItems: number = MAX_AI_ITEMS,
): AiSpellcheckRequest {
  const items: AiSpellcheckItem[] = [];
  const seen = new Set<string>();

  for (const candidate of candidates) {
    if (items.length >= maxItems) break;
    if (candidate.kind === "ai") continue;
    const header = headers[candidate.col] ?? "";
    if (isSensitiveColumn(header)) continue;
    if (candidate.before.length > MAX_PHRASE_LENGTH) continue;
    if (/\d{6,}/.test(candidate.before)) continue;
    if (candidate.before === candidate.after) continue;

    const column = header.trim() || `Cột ${candidate.col + 1}`;
    const dedupeKey = `${column}|${candidate.before}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    items.push({
      id: candidate.id,
      column,
      text: candidate.before,
      suggestion: candidate.after,
      kind: candidate.kind,
    });
  }

  return { items };
}

export type AiSuggestionItem = {
  id?: string;
  column?: string;
  text?: string;
  suggestion: string;
  reason?: string;
};

/**
 * Merge server suggestions back into the local list, keeping one suggestion
 * per cell. Unmatched server items are ignored.
 */
export function mergeAiSuggestions(
  headers: string[],
  candidates: ReviewCandidate[],
  items: AiSuggestionItem[],
): ReviewCandidate[] {
  if (!items.length) return candidates;

  const byId = new Map<string, AiSuggestionItem>();
  const byColumnText = new Map<string, AiSuggestionItem>();
  for (const item of items) {
    if (!item.suggestion.trim()) continue;
    if (item.id) byId.set(item.id, item);
    if (item.column !== undefined && item.text !== undefined) {
      byColumnText.set(`${item.column}|${item.text}`, item);
    }
  }

  return candidates.map((candidate) => {
    const header = headers[candidate.col] ?? "";
    if (isSensitiveColumn(header)) return candidate;

    const item =
      byId.get(candidate.id) ??
      byColumnText.get(`${header}|${candidate.before}`) ??
      byColumnText.get(`${header.trim() || `Cột ${candidate.col + 1}`}|${candidate.before}`);
    if (!item) return candidate;

    const suggestion = item.suggestion.trim();
    if (!suggestion || suggestion === candidate.before) return candidate;

    return {
      ...candidate,
      after: suggestion,
      kind: "ai",
      note: item.reason?.trim() ? item.reason.trim().slice(0, 120) : "Gợi ý từ AI (máy chủ)",
    };
  });
}

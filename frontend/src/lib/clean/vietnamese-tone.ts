/**
 * Vietnamese tone-mark placement normalisation (pure functions).
 *
 * Vietnamese has two widely used conventions for placing the tone mark on
 * open syllables with "oa", "oe", "uy":
 *   - old style: hòa, thúy, khỏe, tỏa, xóa  (mark on the first vowel)
 *   - new style: hoà, thuỷ, khoẻ, toả, xoá  (mark on the main vowel)
 *
 * Excel treats those strings as different values, which breaks Remove
 * Duplicates, VLOOKUP, XLOOKUP and SUMIFS. This module rewrites every word to
 * one chosen convention without touching the letters themselves.
 */

import type { TonePlacementStyle } from "./types";

const TONE_MARKS = new Set(["\u0300", "\u0301", "\u0303", "\u0309", "\u0323"]);
const VOWELS = new Set(["a", "ă", "â", "e", "ê", "i", "o", "ô", "ơ", "u", "ư", "y"]);
const QUALITY_VOWELS = ["ơ", "ư", "â", "ê", "ô", "ă"] as const;

type Unit = {
  /** Base letter (with quality marks such as ă/â/ê/ô/ơ/ư) in NFC, no tone. */
  char: string;
  isVowel: boolean;
  tone: string;
};

function isCombiningMark(char: string): boolean {
  const code = char.codePointAt(0) ?? 0;
  return code >= 0x0300 && code <= 0x036f;
}

function parseUnits(word: string): Unit[] {
  const chars = Array.from(word.normalize("NFD"));
  const units: Unit[] = [];

  for (let index = 0; index < chars.length; index += 1) {
    const base = chars[index];
    let tone = "";
    let qualityMarks = "";

    while (index + 1 < chars.length && isCombiningMark(chars[index + 1])) {
      const mark = chars[index + 1];
      if (TONE_MARKS.has(mark)) {
        if (!tone) tone = mark;
      } else {
        qualityMarks += mark;
      }
      index += 1;
    }

    const composed = (base + qualityMarks).normalize("NFC");
    units.push({
      char: composed,
      isVowel: VOWELS.has(composed.toLowerCase()),
      tone,
    });
  }

  return units;
}

/** Find the contiguous vowel cluster that carries (or should carry) the tone. */
function findVowelRun(units: Unit[], toneIndex: number): { start: number; end: number } | null {
  if (toneIndex < 0 || !units[toneIndex]?.isVowel) {
    // Fall back to the first vowel run in the word.
    toneIndex = units.findIndex((unit) => unit.isVowel);
    if (toneIndex < 0) return null;
  }

  let start = toneIndex;
  let end = toneIndex;
  while (start > 0 && units[start - 1].isVowel) start -= 1;
  while (end + 1 < units.length && units[end + 1].isVowel) end += 1;

  // "qu" and "gi" are consonant onsets: the u/i belongs to the onset, not the
  // vowel nucleus ("quý", "quà", "già", "giữ"), unless no vowel follows it.
  const first = units[0]?.char.toLowerCase();
  const second = units[1]?.char.toLowerCase();
  if (start === 1 && units.length >= 3 && units[2].isVowel) {
    if ((first === "q" && second === "u") || (first === "g" && second === "i")) {
      start = 2;
    }
  }

  return { start, end };
}

function pickTargetOffset(
  units: Unit[],
  start: number,
  end: number,
  closed: boolean,
  style: TonePlacementStyle,
): number {
  const run = units.slice(start, end + 1).map((unit) => unit.char.toLowerCase());

  for (const quality of QUALITY_VOWELS) {
    const offset = run.indexOf(quality);
    if (offset >= 0) return start + offset;
  }

  if (run.length >= 3) {
    // "oai", "oay", "uay"... the tone sits on the middle a/e.
    const middle = run.findIndex((char) => char === "a" || char === "e");
    if (middle >= 0) return start + middle;
    return start + 1;
  }

  if (run.length === 2) {
    const pair = run.join("");
    if (pair === "oa" || pair === "oe" || pair === "uy") {
      if (closed) return start + 1;
      return style === "old" ? start : start + 1;
    }
    return start;
  }

  return start;
}

function normalizeWord(word: string, style: TonePlacementStyle): string {
  const units = parseUnits(word);
  if (!units.length) return word;

  const toneIndex = units.findIndex((unit) => unit.tone !== "");
  if (toneIndex < 0) return word;

  const tone = units[toneIndex].tone;
  const run = findVowelRun(units, toneIndex);
  if (!run) return word;

  const closed = run.end + 1 < units.length && !units[run.end + 1].isVowel;
  const target = pickTargetOffset(units, run.start, run.end, closed, style);

  let output = "";
  units.forEach((unit, index) => {
    output += unit.char;
    if (index === target) output += tone;
  });

  return output.normalize("NFC");
}

/** Rewrite a text to one consistent Vietnamese tone-mark placement style. */
export function normalizeTonePlacement(text: string, style: TonePlacementStyle): string {
  if (!text) return text;
  return text.replace(/\p{L}[\p{L}\p{M}]*/gu, (word) => normalizeWord(word, style));
}

/** Remove every Vietnamese diacritic (tone + vowel marks, đ -> d). */
export function stripVietnameseAccents(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

/**
 * Accent-insensitive hidden key used to spot two rows whose names only differ
 * by tone marks: "Nguyễn Văn Đỗ" and "Nguyễn Văn Đổ" -> "nguyen van do".
 */
export function toAccentKey(text: string): string {
  return stripVietnameseAccents(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** True when two strings differ only by old/new tone-mark placement. */
export function isTonePlacementVariant(a: string, b: string): boolean {
  if (a === b) return true;
  return normalizeTonePlacement(a, "old") === normalizeTonePlacement(b, "old");
}

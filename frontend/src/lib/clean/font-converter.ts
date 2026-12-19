import { TCVN3_TO_UNICODE } from "./fonts/tcvn3-map";
import { VNI_TO_UNICODE } from "./fonts/vni-map";

export type LegacyCharset = "tcvn3" | "vni";

type Lookup = {
  map: Map<string, string>;
  maxLength: number;
};

function createLookup(entries: ReadonlyArray<readonly [string, string]>): Lookup {
  const map = new Map<string, string>();
  let maxLength = 1;
  for (const [source, target] of entries) {
    if (!source) continue;
    map.set(source, target);
    maxLength = Math.max(maxLength, source.length);
  }
  return { map, maxLength };
}

const TCVN3_LOOKUP = createLookup(TCVN3_TO_UNICODE);
const VNI_LOOKUP = createLookup(VNI_TO_UNICODE);

/**
 * Greedy longest-match replacement. A single pass prevents converted characters
 * from being converted again (e.g. "ô" -> "ơ" -> ...).
 */
function replaceWithLookup(text: string, lookup: Lookup): string {
  let result = "";
  let index = 0;

  while (index < text.length) {
    let matched = false;
    const maxLength = Math.min(lookup.maxLength, text.length - index);

    for (let length = maxLength; length >= 1; length -= 1) {
      const chunk = text.slice(index, index + length);
      const target = lookup.map.get(chunk);
      if (target !== undefined) {
        result += target;
        index += length;
        matched = true;
        break;
      }
    }

    if (!matched) {
      result += text[index];
      index += 1;
    }
  }

  return result;
}

/**
 * Characters that almost never appear in normal Unicode Vietnamese text but are
 * very common in TCVN3 output. Each match scores 3 points.
 * "×" and "÷" are intentionally excluded: they are ordinary maths symbols in
 * Unicode text but mean "ì" and "ữ" in TCVN3.
 */
const TCVN3_STRUCTURAL = /[µ¸¶·¹¨»¼½¾ÆÇËÐÎÏÑªÖØÜÞß¬øþ¡¢§£¤¥¦«]/g;
/** Characters that may be legitimate but still hint at TCVN3. */
const TCVN3_HINTS = /[ñïîëûü©®]/g;

/**
 * Glyphs that only exist in Unicode Vietnamese. TCVN3 and VNI cannot produce
 * them, so their presence proves the text is already Unicode (or mixed).
 */
const UNICODE_MARKERS =
  /[\u1EA0-\u1EF9\u0102\u0103\u0110\u0111\u01A0\u01A1\u01AF\u01B0\u0300-\u0323]/;

export function hasUnicodeVietnamese(text: string): boolean {
  return UNICODE_MARKERS.test(text);
}

/**
 * VNI writes diacritics as a base letter followed by a marker letter.
 * "oá", "oà" and "oã" are deliberately left out: they are normal Unicode
 * spellings in the new tone style (hoà, xoá, hoãn), so counting them as VNI
 * made pure Unicode sheets look like legacy VNI text.
 */
const VNI_STRONG =
  /[aA][êÊâÂéÉèÈúÚüÜëË]|[eE][âÂáÁàÀåÅãÃäÄ]|[oO][âÂåÅäÄ]|[ôÔöÖ][ùÙøØûÛõÕïÏ]|[ñÑ]|[uUyY][øØùÙûÛõÕïÏ]|[aAeEoOuUyY][øØùÙûÛõÕïÏ]/g;

function countMatches(text: string, pattern: RegExp): number {
  const matches = text.match(new RegExp(pattern.source, "g"));
  return matches ? matches.length : 0;
}

export function scoreTcvn3(text: string): number {
  if (hasUnicodeVietnamese(text)) return 0;
  return countMatches(text, TCVN3_STRUCTURAL) * 3 + countMatches(text, TCVN3_HINTS);
}

export function scoreVni(text: string): number {
  if (hasUnicodeVietnamese(text)) return 0;
  return countMatches(text, VNI_STRONG) * 2;
}

/** Decide the legacy charset of a whole pasted table (null when it is Unicode). */
export function detectLegacyCharset(text: string): LegacyCharset | null {
  const tcvn3Score = scoreTcvn3(text);
  const vniScore = scoreVni(text);

  if (tcvn3Score < 3 && vniScore < 3) return null;
  return tcvn3Score >= vniScore ? "tcvn3" : "vni";
}

/**
 * TCVN3 uses a soft hyphen (U+00AD) for "ư". When files are copied around that
 * glyph is often turned into an ASCII hyphen, so recover the common cases:
 * "H-¬ng" (Hương), "t- t-ëng" (tư tưởng). Hyphens inside dates, numbers and
 * normal hyphenated names ("NguyÔn-V¨n") are left alone.
 */
function preprocessTcvn3Hyphen(text: string): string {
  return text.replace(
    /(?<=[A-Za-z])-(?=[ \u00AC\u00A5\u00AA\u00A1\u00A8\u00A7\u00A3\u00A4\u00C6])/g,
    "\u00AD",
  );
}

export function convertLegacyText(text: string, charset: LegacyCharset): string {
  if (!text) return text;
  const prepared = charset === "tcvn3" ? preprocessTcvn3Hyphen(text) : text;
  return replaceWithLookup(prepared, charset === "tcvn3" ? TCVN3_LOOKUP : VNI_LOOKUP);
}

/**
 * Convert a single cell without touching Unicode text.
 * Short cells that only contain ambiguous characters stay unchanged; the table
 * level detection in clean-sheet.ts handles those cases.
 */
export function convertLegacyCell(text: string): string {
  if (!text) return text;
  if (hasUnicodeVietnamese(text)) return text;

  const tcvn3Score = scoreTcvn3(text);
  const vniScore = scoreVni(text);

  if (tcvn3Score >= 3 && tcvn3Score >= vniScore) {
    return convertLegacyText(text, "tcvn3");
  }
  if (vniScore >= 2 && vniScore > tcvn3Score) {
    return convertLegacyText(text, "vni");
  }
  return text;
}

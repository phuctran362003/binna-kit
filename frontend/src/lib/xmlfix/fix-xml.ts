import { XMLValidator } from "fast-xml-parser";
import type { XmlFixOptions, XmlFixResult, XmlFixStats } from "./types";

const PREDEFINED_ENTITIES = new Set(["amp", "lt", "gt", "quot", "apos"]);

/** Common HTML named entities that are invalid in XML but appear in real-world files. */
const HTML_ENTITY_CODES: Record<string, number> = {
  nbsp: 160,
  copy: 169,
  reg: 174,
  trade: 8482,
  hellip: 8230,
  ndash: 8211,
  mdash: 8212,
  lsquo: 8216,
  rsquo: 8217,
  ldquo: 8220,
  rdquo: 8221,
  bull: 8226,
  middot: 183,
  deg: 176,
  euro: 8364,
  times: 215,
  divide: 247,
};

const INVALID_XML_CHARS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g;
const NUMERIC_ENTITY = /^&#(?:x[0-9a-fA-F]+|\d+);/;
const NAMED_ENTITY = /^&([A-Za-z][A-Za-z0-9]*);/;

const VALIDATION_MESSAGES: { pattern: RegExp; text: string }[] = [
  { pattern: /expected closing tag .* instead of/i, text: "Thẻ đóng không khớp với thẻ mở tương ứng" },
  { pattern: /closing tag .* is expected/i, text: "Thẻ đóng chưa khớp với thẻ mở tương ứng" },
  { pattern: /unclosed tag/i, text: "Thiếu thẻ đóng" },
  { pattern: /unpaired tag/i, text: "Có thẻ mở hoặc thẻ đóng đứng riêng lẻ" },
  { pattern: /missed value|without value/i, text: "Thuộc tính thiếu giá trị hoặc thiếu dấu nháy" },
  { pattern: /expected '='/i, text: "Thuộc tính thiếu dấu “=”" },
  { pattern: /multiple root tags/i, text: "File có nhiều hơn một thẻ gốc" },
  { pattern: /invalid space after '<'/i, text: "Có dấu “<” thừa hoặc viết sai thẻ" },
  { pattern: /unexpected end/i, text: "File bị thiếu thẻ đóng ở cuối" },
  { pattern: /invalid tag|invalid name/i, text: "Tên thẻ hoặc ký tự trong thẻ không hợp lệ" },
  { pattern: /entity|reference/i, text: "Còn ký tự & hoặc entity chưa đúng chuẩn XML" },
  { pattern: /unexpected|invalid/i, text: "Có ký tự hoặc thẻ đặt sai vị trí" },
];

function isNameStart(char: string): boolean {
  if (!char) return false;
  return /[A-Za-z_:]/.test(char) || char.charCodeAt(0) >= 0x80;
}

type ValidationOutcome = { valid: boolean; issue: string | null };

function describeValidationError(err: {
  code?: string;
  msg?: string;
  line?: number;
  col?: number;
}): string {
  const message = err.msg ?? "";
  const match = VALIDATION_MESSAGES.find((item) => item.pattern.test(message));
  const detail = match ? match.text : "Cấu trúc XML chưa hợp lệ";
  const where =
    typeof err.line === "number" && err.line > 0
      ? `dòng ${err.line}${typeof err.col === "number" && err.col > 0 ? `, cột ${err.col}` : ""}`
      : "không xác định được vị trí";
  return `${detail} (${where}).`;
}

function validateXml(xml: string): ValidationOutcome {
  if (!xml.trim()) {
    return { valid: false, issue: "Nội dung XML đang trống." };
  }
  try {
    const result = XMLValidator.validate(xml);
    if (result === true) return { valid: true, issue: null };
    return { valid: false, issue: describeValidationError(result.err ?? {}) };
  } catch {
    return {
      valid: false,
      issue: "Chưa kiểm tra được cấu trúc XML này. Bạn xem lại file gốc giúp mình nhé.",
    };
  }
}

/** Find the end (exclusive) of an opening/closing tag, respecting quoted attribute values. */
function scanTagEnd(input: string, start: number): number {
  let quote = "";
  for (let i = start + 1; i < input.length; i += 1) {
    const char = input[i];
    if (quote) {
      if (char === quote) quote = "";
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === ">") {
      return i + 1;
    }
  }
  return -1;
}

/** Find the end (exclusive) of a `<!DOCTYPE ...>` / `<!...>` declaration. */
function scanDeclaration(input: string, start: number): number {
  let quote = "";
  let brackets = 0;
  for (let i = start + 2; i < input.length; i += 1) {
    const char = input[i];
    if (quote) {
      if (char === quote) quote = "";
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === "[") {
      brackets += 1;
      continue;
    }
    if (char === "]") {
      brackets = Math.max(0, brackets - 1);
      continue;
    }
    if (char === ">" && brackets === 0) return i + 1;
  }
  return -1;
}

type Scanner = {
  stats: XmlFixStats;
  escapeGreaterThan: boolean;
};

/**
 * Read a `&...;` sequence starting at `index` and return the safe replacement.
 * Valid XML entities stay untouched, HTML entities become numeric, bare `&` is escaped.
 */
function readEntity(
  input: string,
  index: number,
  scanner: Scanner,
): { text: string; length: number } {
  const rest = input.slice(index, index + 64);

  const numeric = NUMERIC_ENTITY.exec(rest);
  if (numeric) return { text: numeric[0], length: numeric[0].length };

  const named = NAMED_ENTITY.exec(rest);
  if (named) {
    const name = named[1];
    if (PREDEFINED_ENTITIES.has(name)) {
      return { text: named[0], length: named[0].length };
    }
    const code = HTML_ENTITY_CODES[name.toLowerCase()];
    if (code !== undefined) {
      scanner.stats.convertedHtmlEntities += 1;
      return { text: `&#${code};`, length: named[0].length };
    }
    // Unknown named entity is invalid in XML: keep the visible text, escape the ampersand.
    scanner.stats.escapedAmpersands += 1;
    return { text: `&amp;${name};`, length: named[0].length };
  }

  scanner.stats.escapedAmpersands += 1;
  return { text: "&amp;", length: 1 };
}

/** Sanitize the inside of a tag (including quoted attribute values). */
function fixTagContent(rawTag: string, scanner: Scanner): string {
  const { stats, escapeGreaterThan } = scanner;
  let out = "";
  let quote = "";
  let quoteBuffer = "";

  const flushQuoteBuffer = () => {
    out += quoteBuffer;
    quoteBuffer = "";
  };

  for (let i = 0; i < rawTag.length; i += 1) {
    const char = rawTag[i];

    if (quote) {
      if (char === quote) {
        out += quoteBuffer + char;
        quoteBuffer = "";
        quote = "";
        continue;
      }
      if (char === "&") {
        const entity = readEntity(rawTag, i, scanner);
        quoteBuffer += entity.text;
        i += entity.length - 1;
        continue;
      }
      if (char === "<") {
        stats.escapedLessThan += 1;
        quoteBuffer += "&lt;";
        continue;
      }
      if (char === ">" && escapeGreaterThan) {
        stats.escapedGreaterThan += 1;
        quoteBuffer += "&gt;";
        continue;
      }
      quoteBuffer += char;
      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      out += char;
      continue;
    }
    if (char === "&") {
      const entity = readEntity(rawTag, i, scanner);
      out += entity.text;
      i += entity.length - 1;
      continue;
    }
    out += char;
  }

  if (quoteBuffer) out += quoteBuffer;
  return out;
}

function fixXmlDeclaration(declaration: string, stats: XmlFixStats): string {
  if (!/^<\?xml[\s?]/i.test(declaration)) return declaration;
  return declaration.replace(
    /(\bencoding\s*=\s*)(["'])([^"']*)\2/i,
    (match, prefix: string, _quote: string, encoding: string) => {
      if (encoding.toLowerCase() === "utf-8") return match;
      stats.updatedEncodingDeclaration = true;
      return `${prefix}"UTF-8"`;
    },
  );
}

/**
 * Fix special characters (&, <, >) that break XML parsers without double-escaping
 * existing entities, CDATA sections, comments or processing instructions.
 */
export function fixXmlCharacters(input: string, options: XmlFixOptions = {}): XmlFixResult {
  const escapeGreaterThan = options.escapeGreaterThan ?? true;
  const stats: XmlFixStats = {
    escapedAmpersands: 0,
    escapedLessThan: 0,
    escapedGreaterThan: 0,
    convertedHtmlEntities: 0,
    removedInvalidChars: 0,
    updatedEncodingDeclaration: false,
  };
  const scanner: Scanner = { stats, escapeGreaterThan };

  let source = input;
  if (source.charCodeAt(0) === 0xfeff) source = source.slice(1);
  source = source.replace(INVALID_XML_CHARS, () => {
    stats.removedInvalidChars += 1;
    return "";
  });

  let out = "";
  let i = 0;

  while (i < source.length) {
    const char = source[i];

    if (char === "<") {
      if (source.startsWith("<!--", i)) {
        const end = source.indexOf("-->", i + 4);
        const stop = end === -1 ? source.length : end + 3;
        out += source.slice(i, stop);
        i = stop;
        continue;
      }

      if (source.startsWith("<![CDATA[", i)) {
        const end = source.indexOf("]]>", i + 9);
        const stop = end === -1 ? source.length : end + 3;
        out += source.slice(i, stop);
        i = stop;
        continue;
      }

      if (source.startsWith("<?", i)) {
        const end = source.indexOf("?>", i + 2);
        const stop = end === -1 ? source.length : end + 2;
        out += fixXmlDeclaration(source.slice(i, stop), stats);
        i = stop;
        continue;
      }

      if (source.startsWith("<!", i)) {
        const stop = scanDeclaration(source, i);
        if (stop === -1) {
          out += source.slice(i);
          break;
        }
        out += source.slice(i, stop);
        i = stop;
        continue;
      }

      const next = source[i + 1] ?? "";
      const startsTag = next === "/" ? isNameStart(source[i + 2] ?? "") : isNameStart(next);

      if (startsTag) {
        const stop = scanTagEnd(source, i);
        if (stop === -1) {
          // Unclosed tag: keep the rest untouched, validator will point out the problem.
          out += source.slice(i);
          break;
        }
        out += fixTagContent(source.slice(i, stop), scanner);
        i = stop;
        continue;
      }

      // Stray "<" in text content (e.g. "đơn giá < 100.000đ").
      stats.escapedLessThan += 1;
      out += "&lt;";
      i += 1;
      continue;
    }

    if (char === "&") {
      const entity = readEntity(source, i, scanner);
      out += entity.text;
      i += entity.length;
      continue;
    }

    if (char === ">" && escapeGreaterThan) {
      stats.escapedGreaterThan += 1;
      out += "&gt;";
      i += 1;
      continue;
    }

    out += char;
    i += 1;
  }

  const before = validateXml(source);
  const after = validateXml(out);
  const totalFixes =
    stats.escapedAmpersands +
    stats.escapedLessThan +
    stats.escapedGreaterThan +
    stats.convertedHtmlEntities +
    stats.removedInvalidChars;
  const changed = out !== input;

  return {
    original: input,
    fixed: out,
    changed,
    stats,
    totalFixes,
    validBefore: before.valid,
    validAfter: after.valid,
    issueBefore: before.issue,
    issueAfter: after.issue,
  };
}

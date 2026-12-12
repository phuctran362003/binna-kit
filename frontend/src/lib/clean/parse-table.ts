import { yieldToMain } from "@/lib/async";
import type { ParsedTable } from "./types";

/** Count delimiters outside quotes on the first few lines. */
function countDelimiter(line: string, delimiter: string): number {
  let count = 0;
  let inQuotes = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"') {
      if (inQuotes && line[index + 1] === '"') {
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (!inQuotes && char === delimiter) {
      count += 1;
    }
  }
  return count;
}

export function detectDelimiter(text: string): string {
  const sample = text
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .slice(0, 10)
    .join("\n");

  const candidates = ["\t", ";", ","];
  let best = "\t";
  let bestScore = 0;

  for (const candidate of candidates) {
    const score = countDelimiter(sample, candidate);
    if (score > bestScore) {
      best = candidate;
      bestScore = score;
    }
  }

  return bestScore > 0 ? best : "\t";
}

/** RFC-4180 style parser: handles quotes, escaped quotes and newlines in cells. */
function parseWithDelimiter(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += char;
      }
      continue;
    }

    if (char === '"' && cell === "") {
      inQuotes = true;
      continue;
    }

    if (char === delimiter) {
      row.push(cell);
      cell = "";
      continue;
    }

    if (char === "\n") {
      row.push(cell.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    cell += char;
  }

  row.push(cell.replace(/\r$/, ""));
  rows.push(row);
  return rows;
}

export type ParseTableOptions = {
  onProgress?: (done: number, total: number) => void;
  signal?: AbortSignal;
};

/**
 * Same RFC-4180 parser as the sync version, but it yields between 64k-character
 * chunks so a long CSV export never freezes the page.
 */
async function parseWithDelimiterAsync(
  text: string,
  delimiter: string,
  options: ParseTableOptions = {},
): Promise<string[][]> {
  const CHUNK = 64 * 1024;
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;
  let nextYield = CHUNK;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += char;
      }
    } else if (char === '"' && cell === "") {
      inQuotes = true;
    } else if (char === delimiter) {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }

    if (index + 1 >= nextYield && index + 1 < text.length) {
      if (options.signal?.aborted) return rows;
      options.onProgress?.(index + 1, text.length);
      nextYield = index + 1 + CHUNK;
      await yieldToMain();
    }
  }

  row.push(cell.replace(/\r$/, ""));
  rows.push(row);
  options.onProgress?.(text.length, text.length);
  return rows;
}

/** Shared padding / empty-column handling for both the sync and async parsers. */
function finishTable(allRows: string[][]): ParsedTable {
  const normalized = allRows.map((row) => row.map((cell) => cell.replace(/\r/g, "")));

  // Keep blank rows in the middle (the cleaner can remove them on request),
  // but drop empty lines before the header and after the last data row.
  const isEmpty = (row: string[]) => row.every((cell) => !cell.trim());
  let start = 0;
  let end = normalized.length;
  while (start < end && isEmpty(normalized[start])) start += 1;
  while (end > start && isEmpty(normalized[end - 1])) end -= 1;
  const rawRows = normalized.slice(start, end);

  if (!rawRows.length) {
    return { headers: [], rows: [], droppedEmptyColumns: 0 };
  }

  const width = Math.max(...rawRows.map((row) => row.length));
  const padded = rawRows.map((row) => {
    const copy = row.slice();
    while (copy.length < width) copy.push("");
    return copy;
  });

  // Drop columns that are empty on every row.
  const keep: number[] = [];
  for (let col = 0; col < width; col += 1) {
    if (padded.some((row) => (row[col] ?? "").trim() !== "")) keep.push(col);
  }

  const compact = padded.map((row) => keep.map((col) => row[col] ?? ""));
  const [headers, ...rows] = compact;

  return {
    headers,
    rows,
    droppedEmptyColumns: width - keep.length,
  };
}

/** Turn pasted Excel text into a header row + data rows. */
export function parsePastedTable(text: string): ParsedTable {
  const delimiter = detectDelimiter(text);
  return finishTable(parseWithDelimiter(text, delimiter));
}

/**
 * Async version for big pasted blocks / CSV files. The delimiter is detected
 * from a small sample, then the text is parsed in yielding chunks.
 */
export async function parsePastedTableAsync(
  text: string,
  options: ParseTableOptions = {},
): Promise<ParsedTable> {
  const delimiter = detectDelimiter(text);
  const rows = await parseWithDelimiterAsync(text, delimiter, options);
  return finishTable(rows);
}

/** Decode a text file, falling back to Windows-1252 for legacy font exports. */
export async function readTextFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer).replace(/^\uFEFF/, "");
  } catch {
    return new TextDecoder("windows-1252").decode(buffer).replace(/^\uFEFF/, "");
  }
}

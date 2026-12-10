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

/** Turn pasted Excel text into a header row + data rows. */
export function parsePastedTable(text: string): ParsedTable {
  const delimiter = detectDelimiter(text);
  const allRows = parseWithDelimiter(text, delimiter).map((row) =>
    row.map((cell) => cell.replace(/\r/g, "")),
  );

  // Keep blank rows in the middle (the cleaner can remove them on request),
  // but drop empty lines before the header and after the last data row.
  const isEmpty = (row: string[]) => row.every((cell) => !cell.trim());
  let start = 0;
  let end = allRows.length;
  while (start < end && isEmpty(allRows[start])) start += 1;
  while (end > start && isEmpty(allRows[end - 1])) end -= 1;
  const rawRows = allRows.slice(start, end);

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

/** Decode a text file, falling back to Windows-1252 for legacy font exports. */
export async function readTextFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer).replace(/^\uFEFF/, "");
  } catch {
    return new TextDecoder("windows-1252").decode(buffer).replace(/^\uFEFF/, "");
  }
}

import { forEachInChunks, type ChunkOptions } from "@/lib/async";
import { amountToWords, formatAmountInput, parseAmountInput } from "@/lib/number-to-words";
import type { ReadAmountOptions } from "@/lib/number-to-words";
import { buildTsv } from "@/lib/format";

export type WordRow = {
  /** 1-based line number, shown as "Dòng 1". */
  lineNumber: number;
  /** What the user pasted, cleaned up for display. */
  raw: string;
  amount: number | null;
  words: string;
};

export type ConvertLinesResult = {
  rows: WordRow[];
  validCount: number;
  invalidCount: number;
  total: number;
};

/**
 * Convert a pasted column (one amount per line) into words.
 * Lines can be plain numbers or contain labels ("Tiền lương 15.000.000").
 */
export function convertAmountLines(
  text: string,
  options: ReadAmountOptions,
): ConvertLinesResult {
  const lines = text.split(/\r?\n/);
  const rows: WordRow[] = [];
  let total = 0;

  lines.forEach((line, index) => {
    const raw = line.trim();
    if (!raw) return;

    const amount = parseAmountInput(raw);
    if (amount === null) {
      rows.push({ lineNumber: index + 1, raw, amount: null, words: "" });
      return;
    }

    total += amount;
    rows.push({
      lineNumber: index + 1,
      raw,
      amount,
      words: amountToWords(amount, options),
    });
  });

  return {
    rows,
    validCount: rows.filter((row) => row.amount !== null).length,
    invalidCount: rows.filter((row) => row.amount === null).length,
    total,
  };
}

/**
 * Same output as `convertAmountLines`, but it yields between chunks so a long
 * pasted column (thousands of lines) never freezes the page.
 */
export async function convertAmountLinesAsync(
  text: string,
  options: ReadAmountOptions,
  asyncOptions: ChunkOptions = {},
): Promise<ConvertLinesResult> {
  const lines = text.split(/\r?\n/);
  const rows: WordRow[] = [];
  let total = 0;
  let validCount = 0;
  let invalidCount = 0;

  await forEachInChunks(
    lines,
    (line, index) => {
      const raw = line.trim();
      if (!raw) return;

      const amount = parseAmountInput(raw);
      if (amount === null) {
        invalidCount += 1;
        rows.push({ lineNumber: index + 1, raw, amount: null, words: "" });
        return;
      }

      validCount += 1;
      total += amount;
      rows.push({
        lineNumber: index + 1,
        raw,
        amount,
        words: amountToWords(amount, options),
      });
    },
    { chunkSize: 400, ...asyncOptions },
  );

  return { rows, validCount, invalidCount, total };
}

/** TSV that pastes straight into Excel: STT | Số tiền | Bằng chữ. */
export function buildWordsTsv(rows: WordRow[]): string {
  const header = ["STT", "Số tiền", "Bằng chữ"];
  const body = rows.map((row, index) => [
    String(index + 1),
    row.amount === null ? row.raw : formatAmountInput(String(row.amount)),
    row.amount === null ? "Chưa hiểu số tiền này" : row.words,
  ]);
  return buildTsv([header, ...body]);
}

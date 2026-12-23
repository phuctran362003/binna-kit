export type SourceKind = "docx" | "pdf";

export type MarkdownStats = {
  words: number;
  headings: number;
  tables: number;
  paragraphs: number;
};

export type ConvertedDocument = {
  id: string;
  fileName: string;
  kind: SourceKind;
  markdown: string;
  stats: MarkdownStats;
  warnings: string[];
};

export type SkippedDocument = {
  fileName: string;
  reason: string;
};

export type ConvertProgress = {
  done: number;
  total: number;
};

export type ConvertFilesOptions = {
  onProgress?: (progress: ConvertProgress) => void;
  signal?: AbortSignal;
};

export type ConvertFilesResult = {
  documents: ConvertedDocument[];
  skipped: SkippedDocument[];
};

/** Carries a short, user-friendly Vietnamese reason for a failed conversion. */
export class MarkdownConversionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MarkdownConversionError";
  }
}

export function computeMarkdownStats(markdown: string): MarkdownStats {
  const lines = markdown.split(/\r?\n/);
  let headings = 0;
  let tables = 0;
  let words = 0;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].trim();
    if (/^#{1,6}\s/.test(line)) headings += 1;
    if (/^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line)) tables += 1;
    words += line
      .replace(/[#>*`|_~[\]()]/g, " ")
      .split(/\s+/)
      .filter(Boolean).length;
  }

  const paragraphs = markdown
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0).length;

  return { words, headings, tables, paragraphs };
}

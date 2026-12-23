import { assetPath } from "@/lib/download";
import { MarkdownConversionError } from "./types";

type RawTextItem = {
  str?: string;
  transform?: number[];
  width?: number;
  height?: number;
};

type PlacedItem = {
  str: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
};

type PdfLine = {
  text: string;
  fontSize: number;
  width: number;
  y: number;
  page: number;
};

type LineKind = "heading" | "bullet" | "ordered" | "paragraph";

type ClassifiedLine = PdfLine & {
  kind: LineKind;
  level: number;
  content: string;
};

const BULLET_PATTERN = /^[•●▪◦·‣∙\-–—]\s+/;
const ORDERED_PATTERN = /^\d{1,3}[.)]\s+/;
const SENTENCE_END_PATTERN = /[.!?:;…"”’)\]]$/;

function escapeInline(text: string): string {
  return text.replace(/([\\`*_[\]])/g, "\\$1");
}

function escapeBlockStart(text: string): string {
  return text.replace(/^(\s*)([#>+-]|\d+\.)(?=\s)/, "$1\\$2");
}

function buildLineText(items: PlacedItem[]): string {
  const sorted = [...items].sort((a, b) => a.x - b.x);
  let text = "";
  let previousEnd: number | null = null;
  let previousSize = sorted[0]?.fontSize ?? 10;

  for (const item of sorted) {
    if (previousEnd !== null) {
      const gap = item.x - previousEnd;
      const size = Math.max(item.fontSize, previousSize);
      if (
        gap > size * 0.18 &&
        !text.endsWith(" ") &&
        !item.str.startsWith(" ")
      ) {
        text += " ";
      }
    }
    text += item.str;
    previousEnd = item.x + item.width;
    previousSize = item.fontSize;
  }

  return text.replace(/\s+/g, " ").trim();
}

function groupIntoLines(items: PlacedItem[], pageNumber: number): PdfLine[] {
  const sorted = [...items].sort((a, b) => {
    if (Math.abs(b.y - a.y) > 1.5) return b.y - a.y;
    return a.x - b.x;
  });

  const groups: PlacedItem[][] = [];
  for (const item of sorted) {
    const current = groups[groups.length - 1];
    if (current) {
      const reference = current[0];
      const tolerance = Math.max(2, Math.min(reference.fontSize, item.fontSize) * 0.4);
      if (Math.abs(item.y - reference.y) <= tolerance) {
        current.push(item);
        continue;
      }
    }
    groups.push([item]);
  }

  const lines: PdfLine[] = [];
  for (const group of groups) {
    const text = buildLineText(group);
    if (!text) continue;
    const totalChars = group.reduce((sum, item) => sum + item.str.length, 0) || 1;
    const fontSize =
      group.reduce((sum, item) => sum + item.fontSize * Math.max(1, item.str.length), 0) /
      totalChars;
    const minX = Math.min(...group.map((item) => item.x));
    const maxX = Math.max(...group.map((item) => item.x + item.width));
    lines.push({
      text,
      fontSize,
      width: Math.max(0, maxX - minX),
      y: group[0].y,
      page: pageNumber,
    });
  }
  return lines;
}

function findBodyFontSize(lines: PdfLine[]): number {
  const weights = new Map<number, number>();
  for (const line of lines) {
    const key = Math.round(line.fontSize * 2) / 2;
    weights.set(key, (weights.get(key) ?? 0) + line.text.length);
  }
  let best = 11;
  let bestWeight = -1;
  for (const [size, weight] of weights) {
    if (weight > bestWeight) {
      best = size;
      bestWeight = weight;
    }
  }
  return best || 11;
}

function headingLevelFor(fontSize: number, bodySize: number): number {
  const ratio = fontSize / bodySize;
  if (ratio >= 1.7) return 1;
  if (ratio >= 1.4) return 2;
  if (ratio >= 1.2) return 3;
  if (ratio >= 1.1) return 4;
  return 0;
}

function classifyLines(lines: PdfLine[], bodySize: number): ClassifiedLine[] {
  return lines.map((line) => {
    if (line.text.length <= 160) {
      const level = headingLevelFor(line.fontSize, bodySize);
      if (level > 0) {
        return { ...line, kind: "heading", level, content: line.text };
      }
    }
    if (BULLET_PATTERN.test(line.text)) {
      return {
        ...line,
        kind: "bullet",
        level: 0,
        content: line.text.replace(BULLET_PATTERN, ""),
      };
    }
    if (ORDERED_PATTERN.test(line.text)) {
      return { ...line, kind: "ordered", level: 0, content: line.text };
    }
    return { ...line, kind: "paragraph", level: 0, content: line.text };
  });
}

function joinWrapped(previous: string, next: string): string {
  if (previous.endsWith("-") && /^[a-zà-ỹ]/.test(next)) {
    return previous.slice(0, -1) + next;
  }
  return `${previous} ${next}`;
}

function linesToMarkdown(lines: ClassifiedLine[]): string {
  const blocks: string[] = [];
  let paragraph = "";
  let listBlock = "";
  let previous: ClassifiedLine | null = null;

  function flushParagraph() {
    if (paragraph.trim()) blocks.push(escapeBlockStart(escapeInline(paragraph.trim())));
    paragraph = "";
  }

  function flushList() {
    if (listBlock.trim()) blocks.push(listBlock.trim());
    listBlock = "";
  }

  for (const line of lines) {
    const samePage = previous !== null && previous.page === line.page;
    const verticalGap = samePage && previous ? Math.abs(previous.y - line.y) : Infinity;
    const closeToPrevious = samePage && verticalGap <= line.fontSize * 2.6;

    if (line.kind === "heading") {
      flushParagraph();
      flushList();
      const hashes = "#".repeat(Math.max(1, Math.min(6, line.level)));
      blocks.push(`${hashes} ${escapeInline(line.content)}`);
      previous = line;
      continue;
    }

    if (line.kind === "bullet" || line.kind === "ordered") {
      flushParagraph();
      const item =
        line.kind === "bullet"
          ? `- ${escapeInline(line.content)}`
          : `${line.content.split(/\s+/)[0]} ${escapeInline(
              line.content.replace(ORDERED_PATTERN, ""),
            )}`;
      if (listBlock && closeToPrevious) {
        listBlock += `\n${item}`;
      } else {
        flushList();
        listBlock = item;
      }
      previous = line;
      continue;
    }

    // Paragraph text.
    if (listBlock) {
      // A short wrapped line right below a list item belongs to that item.
      if (closeToPrevious && !SENTENCE_END_PATTERN.test(listBlock)) {
        listBlock = joinWrapped(listBlock, escapeInline(line.content));
      } else {
        flushList();
        paragraph = line.content;
      }
      previous = line;
      continue;
    }

    const canMerge =
      paragraph.length > 0 &&
      samePage &&
      verticalGap <= Math.max(line.fontSize, previous?.fontSize ?? 10) * 2.1 &&
      !SENTENCE_END_PATTERN.test(paragraph);

    if (canMerge) {
      paragraph = joinWrapped(paragraph, line.content);
    } else {
      flushParagraph();
      paragraph = line.content;
    }
    previous = line;
  }

  flushParagraph();
  flushList();
  return blocks.join("\n\n").trim();
}

type PdfJsModule = typeof import("pdfjs-dist/legacy/build/pdf.mjs");

let pdfjsPromise: Promise<PdfJsModule> | null = null;

async function loadPdfJs(): Promise<PdfJsModule> {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist/legacy/build/pdf.mjs")
      .then((module) => {
        if (typeof window !== "undefined") {
          module.GlobalWorkerOptions.workerSrc = assetPath("/pdf.worker.min.mjs");
        }
        return module;
      })
      .catch((error) => {
        pdfjsPromise = null;
        throw error;
      });
  }
  return pdfjsPromise;
}

function friendlyPdfError(error: unknown): string {
  const name =
    error && typeof error === "object" && "name" in error
      ? String((error as { name?: unknown }).name)
      : "";
  if (name === "PasswordException") {
    return "File PDF này có mật khẩu nên chưa mở được. Bạn gỡ mật khẩu rồi tải lên lại nhé.";
  }
  if (name === "InvalidPDFException") {
    return "File PDF bị hỏng hoặc không đúng định dạng. Bạn thử mở lại bằng trình đọc PDF rồi lưu lại nhé.";
  }
  return "Chưa đọc được file PDF này. Bạn thử lại với file khác hoặc lưu lại PDF từ phần mềm gốc nhé.";
}

export type PdfToMarkdownResult = {
  markdown: string;
  pageCount: number;
  warnings: string[];
};

/** Extract text from a PDF and turn it into simple Markdown (headings, lists, paragraphs). */
export async function pdfToMarkdown(buffer: ArrayBuffer): Promise<PdfToMarkdownResult> {
  let pdfjs: PdfJsModule;
  try {
    pdfjs = await loadPdfJs();
  } catch {
    throw new MarkdownConversionError(
      "Chưa tải được bộ đọc PDF. Bạn kiểm tra kết nối mạng rồi tải lại trang giúp mình nhé.",
    );
  }

  let pdf: Awaited<ReturnType<PdfJsModule["getDocument"]>["promise"]>;
  try {
    const task = pdfjs.getDocument({
      data: new Uint8Array(buffer),
      isEvalSupported: false,
      verbosity: 0,
    });
    pdf = await task.promise;
  } catch (error) {
    throw new MarkdownConversionError(friendlyPdfError(error));
  }

  const warnings: string[] = [];
  const emptyPages: number[] = [];
  const allLines: PdfLine[] = [];

  try {
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const items = (content.items as unknown as RawTextItem[])
        .filter(
          (item): item is RawTextItem & { str: string; transform: number[] } =>
            typeof item.str === "string" && item.str.trim() !== "" && Array.isArray(item.transform),
        )
        .map<PlacedItem>((item) => {
          const transform = item.transform;
          const fontSize =
            Math.abs(transform[3]) || Math.abs(transform[0]) || item.height || 10;
          const str = item.str.replace(/\u00a0/g, " ");
          return {
            str,
            x: transform[4] ?? 0,
            y: transform[5] ?? 0,
            width: typeof item.width === "number" ? item.width : str.length * fontSize * 0.5,
            fontSize: Math.max(4, fontSize),
          };
        });

      if (!items.length) {
        emptyPages.push(pageNumber);
        continue;
      }

      allLines.push(...groupIntoLines(items, pageNumber));
      page.cleanup();
    }
  } catch (error) {
    throw new MarkdownConversionError(friendlyPdfError(error));
  } finally {
    try {
      await pdf.destroy();
    } catch {
      // Nothing else to clean up.
    }
  }

  const totalChars = allLines.reduce((sum, line) => sum + line.text.length, 0);
  if (totalChars < 15) {
    throw new MarkdownConversionError(
      "PDF này không có lớp chữ (có thể là bản scan hoặc ảnh chụp) nên chưa thể chuyển sang Markdown. Bạn cần chạy OCR cho file trước nhé.",
    );
  }

  if (emptyPages.length) {
    const preview = emptyPages.slice(0, 5).join(", ");
    const suffix = emptyPages.length > 5 ? "…" : "";
    warnings.push(
      `Trang ${preview}${suffix} không có chữ (có thể là hình ảnh) nên được bỏ qua.`,
    );
  }

  const bodySize = findBodyFontSize(allLines);
  const classified = classifyLines(allLines, bodySize);
  const markdown = linesToMarkdown(classified);

  return { markdown, pageCount: pdf.numPages, warnings };
}

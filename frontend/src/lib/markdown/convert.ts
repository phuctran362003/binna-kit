import type JSZip from "jszip";
import { AbortedError, yieldToMain } from "@/lib/async";
import {
  computeMarkdownStats,
  MarkdownConversionError,
  type ConvertFilesOptions,
  type ConvertFilesResult,
  type ConvertedDocument,
  type SkippedDocument,
} from "./types";

const MAX_FILE_BYTES = 60 * 1024 * 1024;
const MAX_ZIP_ENTRIES = 200;

type SupportedExtension = "docx" | "pdf" | "doc";

type QueuedFile = {
  fileName: string;
  extension: SupportedExtension;
  load: () => Promise<ArrayBuffer>;
};

function extensionOf(fileName: string): string {
  const match = /\.([a-z0-9]+)$/i.exec(fileName.trim());
  return match ? match[1].toLowerCase() : "";
}

function isSupportedExtension(extension: string): extension is SupportedExtension {
  return extension === "docx" || extension === "pdf" || extension === "doc";
}

function isIgnoredZipEntry(path: string): boolean {
  const normalized = path.replace(/\\/g, "/");
  if (normalized.startsWith("__MACOSX/")) return true;
  return normalized.split("/").some((part) => part.startsWith("."));
}

async function expandFiles(
  files: File[],
  skipped: SkippedDocument[],
): Promise<QueuedFile[]> {
  const queue: QueuedFile[] = [];

  for (const file of files) {
    const extension = extensionOf(file.name);

    if (file.size > MAX_FILE_BYTES) {
      skipped.push({
        fileName: file.name,
        reason: "File lớn hơn 60 MB nên được bỏ qua để trình duyệt không bị chậm.",
      });
      continue;
    }

    if (extension === "zip") {
      let zip: JSZip;
      try {
        const { default: JSZipLoader } = await import("jszip");
        zip = await JSZipLoader.loadAsync(await file.arrayBuffer());
      } catch {
        skipped.push({
          fileName: file.name,
          reason: "File nén bị lỗi hoặc không mở được nên được bỏ qua.",
        });
        continue;
      }

      const entries = Object.values(zip.files)
        .filter((entry) => !entry.dir && !isIgnoredZipEntry(entry.name))
        .filter((entry) => isSupportedExtension(extensionOf(entry.name)))
        .slice(0, MAX_ZIP_ENTRIES);

      if (!entries.length) {
        skipped.push({
          fileName: file.name,
          reason: "Trong file nén không có file Word (.docx) hay PDF nào.",
        });
        continue;
      }

      for (const entry of entries) {
        const entryExtension = extensionOf(entry.name) as SupportedExtension;
        queue.push({
          fileName: entry.name,
          extension: entryExtension,
          load: () => entry.async("arraybuffer"),
        });
      }
      continue;
    }

    if (isSupportedExtension(extension)) {
      queue.push({
        fileName: file.name,
        extension,
        load: () => file.arrayBuffer(),
      });
      continue;
    }

    skipped.push({
      fileName: file.name,
      reason: "Không phải file Word (.docx) hay PDF nên được bỏ qua.",
    });
  }

  return queue;
}

/**
 * Convert a mixed batch of .docx / .pdf (and .zip containing them) into Markdown.
 * Bad files are skipped with a friendly Vietnamese reason; valid files still convert.
 */
export async function convertFilesToMarkdown(
  files: File[],
  options: ConvertFilesOptions = {},
): Promise<ConvertFilesResult> {
  const { onProgress, signal } = options;
  const documents: ConvertedDocument[] = [];
  const skipped: SkippedDocument[] = [];

  const queue = await expandFiles(files, skipped);
  const total = queue.length;
  onProgress?.({ done: 0, total });

  for (let index = 0; index < total; index += 1) {
    if (signal?.aborted) throw new AbortedError();
    const item = queue[index];

    if (item.extension === "doc") {
      skipped.push({
        fileName: item.fileName,
        reason:
          "File Word đời cũ (.doc) chưa hỗ trợ. Bạn mở bằng Word rồi bấm Lưu thành .docx giúp mình nhé.",
      });
      onProgress?.({ done: index + 1, total });
      continue;
    }

    try {
      const buffer = await item.load();

      if (item.extension === "docx") {
        const { docxToMarkdown } = await import("./docx-to-markdown");
        const markdown = await docxToMarkdown(buffer);
        if (!markdown.trim()) {
          skipped.push({
            fileName: item.fileName,
            reason: "File Word này không có nội dung chữ để chuyển sang Markdown.",
          });
        } else {
          documents.push({
            id: `${index}-${item.fileName}`,
            fileName: item.fileName,
            kind: "docx",
            markdown,
            stats: computeMarkdownStats(markdown),
            warnings: [],
          });
        }
      } else {
        const { pdfToMarkdown } = await import("./pdf-to-markdown");
        const result = await pdfToMarkdown(buffer);
        if (!result.markdown.trim()) {
          skipped.push({
            fileName: item.fileName,
            reason: "PDF này không có nội dung chữ để chuyển sang Markdown.",
          });
        } else {
          documents.push({
            id: `${index}-${item.fileName}`,
            fileName: item.fileName,
            kind: "pdf",
            markdown: result.markdown,
            stats: computeMarkdownStats(result.markdown),
            warnings: result.warnings,
          });
        }
      }
    } catch (error) {
      skipped.push({
        fileName: item.fileName,
        reason:
          error instanceof MarkdownConversionError
            ? error.message
            : "Chưa chuyển được file này. Bạn thử lại hoặc dùng file khác nhé.",
      });
    }

    onProgress?.({ done: index + 1, total });

    if (index + 1 < total) await yieldToMain();
  }

  return { documents, skipped };
}

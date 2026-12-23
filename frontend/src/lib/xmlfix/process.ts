// JSZip is loaded on demand so the tool page stays light.
import type JSZip from "jszip";
import { yieldToMain } from "@/lib/async";
import { decodeXmlBuffer } from "@/lib/xml/decode-xml";
import type { ReadXmlSourcesResult, SkippedXmlFile, XmlSource } from "./types";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB per input file
const MAX_FILES = 100;
const CHUNK_SIZE = 8;

function extensionOf(fileName: string): string {
  const match = /\.([a-z0-9]+)$/i.exec(fileName.trim());
  return match ? match[1].toLowerCase() : "";
}

function isIgnoredZipEntry(path: string): boolean {
  const normalized = path.replace(/\\/g, "/");
  if (normalized.startsWith("__MACOSX/")) return true;
  if (normalized.split("/").some((part) => part.startsWith("."))) return true;
  return false;
}

type PendingXml = {
  fileName: string;
  load: () => Promise<string>;
};

/**
 * Read XML text from a mixed list of .xml and .zip files so the caller can fix
 * each one. Invalid/irrelevant files are skipped with a friendly Vietnamese reason.
 */
export async function readXmlSources(
  files: File[],
  options: { onProgress?: (done: number, total: number) => void } = {},
): Promise<ReadXmlSourcesResult> {
  const pending: PendingXml[] = [];
  const skipped: SkippedXmlFile[] = [];
  const acceptedFiles = files.slice(0, MAX_FILES);

  if (files.length > MAX_FILES) {
    const extra = files.slice(MAX_FILES);
    const first = extra[0]?.name ?? "file khác";
    skipped.push({
      fileName: `${extra.length} file còn lại (bắt đầu từ “${first}”)`,
      reason: `Mỗi lượt xử lý tối đa ${MAX_FILES} file để máy không bị chậm. Bạn chia nhỏ rồi thử lại nhé.`,
    });
  }

  for (const file of acceptedFiles) {
    const extension = extensionOf(file.name);

    if (file.size > MAX_FILE_SIZE) {
      skipped.push({
        fileName: file.name,
        reason: "File lớn hơn 10MB nên được bỏ qua để máy không bị treo.",
      });
      continue;
    }

    if (extension === "xml") {
      pending.push({
        fileName: file.name,
        load: async () => decodeXmlBuffer(await file.arrayBuffer()),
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
          reason: "File nén bị lỗi hoặc không mở được. Bạn thử tải lại file nhé.",
        });
        continue;
      }

      const xmlEntries = Object.values(zip.files).filter(
        (entry) =>
          !entry.dir &&
          !isIgnoredZipEntry(entry.name) &&
          extensionOf(entry.name) === "xml",
      );

      if (!xmlEntries.length) {
        skipped.push({
          fileName: file.name,
          reason: "Trong file nén không có file XML nào.",
        });
      }

      for (const entry of xmlEntries) {
        if (pending.length >= MAX_FILES) {
          skipped.push({
            fileName: entry.name,
            reason: `Đã đủ ${MAX_FILES} file trong một lượt xử lý nên file này được bỏ qua.`,
          });
          continue;
        }
        pending.push({
          fileName: entry.name,
          load: async () => decodeXmlBuffer(await entry.async("arraybuffer")),
        });
      }
      continue;
    }

    skipped.push({
      fileName: file.name,
      reason: "Không phải file XML hoặc ZIP (chỉ nhận .xml và .zip) nên được bỏ qua.",
    });
  }

  const total = pending.length;
  const sources: XmlSource[] = [];
  options.onProgress?.(0, total);

  for (let index = 0; index < pending.length; index += CHUNK_SIZE) {
    const chunk = pending.slice(index, index + CHUNK_SIZE);

    await Promise.all(
      chunk.map(async (item) => {
        try {
          const content = await item.load();
          if (!content.trim()) {
            skipped.push({
              fileName: item.fileName,
              reason: "File XML đang trống nên được bỏ qua.",
            });
            return;
          }
          sources.push({
            fileName: item.fileName,
            content,
            size: new TextEncoder().encode(content).length,
          });
        } catch {
          skipped.push({
            fileName: item.fileName,
            reason: "Không đọc được nội dung file này nên được bỏ qua.",
          });
        }
      }),
    );

    const done = Math.min(index + CHUNK_SIZE, total);
    options.onProgress?.(done, total);

    if (index + CHUNK_SIZE < pending.length) {
      await yieldToMain();
    }
  }

  return { sources, skipped };
}

export function fixedXmlFileName(fileName: string): string {
  const clean = fileName.replace(/\\/g, "/").split("/").pop() || "file.xml";
  return `${clean.replace(/\.xml$/i, "")}-da-sua.xml`;
}

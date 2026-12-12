// JSZip and fast-xml-parser are loaded on demand so the tool page stays light.
// Type-only imports are erased at build time and pull no runtime code.
import type JSZip from "jszip";
import { yieldToMain } from "@/lib/async";
import type { ProcessInvoicesOptions, ProcessInvoicesResult, SkippedFile } from "./types";
import type { InvoiceRecord } from "./types";
import { compareInvoiceRows } from "./sort";

const MAX_FILE_SIZE = 80 * 1024 * 1024; // 80 MB per input file
const CHUNK_SIZE = 12;

type PendingXml = {
  fileName: string;
  load: () => Promise<string>;
};

function extensionOf(fileName: string): string {
  const match = /\.([a-z0-9]+)$/i.exec(fileName.trim());
  return match ? match[1].toLowerCase() : "";
}

/** Decode XML bytes, honouring UTF-8 / UTF-16 BOMs and declarations. */
export function decodeXmlBuffer(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  if (bytes.length === 0) return "";

  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return new TextDecoder("utf-8").decode(bytes.subarray(3));
  }
  if (bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder("utf-16le").decode(bytes.subarray(2));
  }
  if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder("utf-16be").decode(bytes.subarray(2));
  }

  const head = new TextDecoder("utf-8").decode(bytes.subarray(0, 240)).toLowerCase();
  if (head.includes("utf-16")) {
    // No BOM: an ASCII character followed by 0x00 means little-endian.
    return new TextDecoder(bytes[1] === 0 ? "utf-16le" : "utf-16be").decode(bytes);
  }
  if (bytes[0] === 0x3c && bytes[1] === 0x00) {
    return new TextDecoder("utf-16le").decode(bytes);
  }

  return new TextDecoder("utf-8").decode(bytes);
}

function isIgnoredZipEntry(path: string): boolean {
  const normalized = path.replace(/\\/g, "/");
  if (normalized.startsWith("__MACOSX/")) return true;
  if (normalized.split("/").some((part) => part.startsWith("."))) return true;
  return false;
}

function friendlyError(error: unknown): string {
  // InvoiceParseError already carries a friendly Vietnamese message.
  if (error instanceof Error && error.name === "InvoiceParseError") return error.message;
  return "File này chưa đọc được nên được bỏ qua, các file còn lại vẫn xử lý bình thường.";
}

/**
 * Read XML invoices from a mixed list of .xml and .zip files.
 * Invalid/irrelevant files are skipped with a friendly Vietnamese reason.
 */
export async function processInvoiceFiles(
  files: File[],
  options: ProcessInvoicesOptions = {},
): Promise<ProcessInvoicesResult> {
  const { onProgress, chunkDelayMs = 0 } = options;
  const pending: PendingXml[] = [];
  const skipped: SkippedFile[] = [];

  for (const file of files) {
    const extension = extensionOf(file.name);

    if (file.size > MAX_FILE_SIZE) {
      skipped.push({
        fileName: file.name,
        reason: "File lớn hơn 80MB nên được bỏ qua để máy không bị treo.",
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
          reason: "File nén bị lỗi hoặc không mở được. Bạn thử tải lại file từ cổng Thuế nhé.",
        });
        continue;
      }

      const entries = Object.values(zip.files).filter(
        (entry) => !entry.dir && !isIgnoredZipEntry(entry.name),
      );
      const xmlEntries = entries.filter((entry) => extensionOf(entry.name) === "xml");

      if (!xmlEntries.length) {
        skipped.push({
          fileName: file.name,
          reason: "Trong file nén không có file XML hóa đơn nào.",
        });
      }

      for (const entry of xmlEntries) {
        pending.push({
          fileName: entry.name,
          load: async () => decodeXmlBuffer(await entry.async("arraybuffer")),
        });
      }
      continue;
    }

    skipped.push({
      fileName: file.name,
      reason: "Không phải file XML hóa đơn (chỉ nhận .xml hoặc .zip) nên được bỏ qua.",
    });
  }

  const total = pending.length;
  const rows: InvoiceRecord[] = [];
  const seen = new Map<string, InvoiceRecord>();
  let duplicateCount = 0;

  // Load the XML parser on demand, only when the user actually drops files.
  const parseInvoiceXml =
    total > 0 ? (await import("./parse-invoice-xml")).parseInvoiceXml : null;

  onProgress?.(0, total);

  for (let index = 0; index < pending.length; index += CHUNK_SIZE) {
    const chunk = pending.slice(index, index + CHUNK_SIZE);

    await Promise.all(
      chunk.map(async (item) => {
        if (!parseInvoiceXml) return;
        try {
          const xml = await item.load();
          const row = parseInvoiceXml(xml, item.fileName);
          if (seen.has(row.id)) {
            duplicateCount += 1;
            return;
          }
          seen.set(row.id, row);
          rows.push(row);
        } catch (error) {
          skipped.push({ fileName: item.fileName, reason: friendlyError(error) });
        }
      }),
    );

    const done = Math.min(index + CHUNK_SIZE, total);
    onProgress?.(done, total);

    if (index + CHUNK_SIZE < pending.length) {
      // Yield to the browser so the interface stays responsive with big batches.
      if (chunkDelayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, chunkDelayMs));
      } else {
        await yieldToMain();
      }
    }
  }

  rows.sort(compareInvoiceRows);

  return {
    rows,
    skipped,
    duplicateCount,
    validFileCount: rows.length + duplicateCount,
  };
}

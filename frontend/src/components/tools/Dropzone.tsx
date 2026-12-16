"use client";

import { useCallback, useRef, useState } from "react";
import { FileArchive, FileText, Info, Loader2, UploadCloud } from "@/components/icons/HandIcons";
import { cn } from "@/lib/cn";

type DropzoneProps = {
  onFiles: (files: File[]) => void;
  busy?: boolean;
  disabled?: boolean;
  title?: string;
  subtitle?: string;
  /** Comma separated list, e.g. ".xml,.zip". */
  accept?: string;
  /** Small format chips under the button. */
  formats?: string[];
  /** One line explaining what is supported. */
  hint?: string;
  busyLabel?: string;
  className?: string;
};

const DEFAULT_ACCEPT = ".xml,.zip,application/xml,text/xml,application/zip";

function isFileEntry(entry: FileSystemEntry): entry is FileSystemFileEntry {
  return entry.isFile;
}

function isDirectoryEntry(entry: FileSystemEntry): entry is FileSystemDirectoryEntry {
  return entry.isDirectory;
}

function readFileFromEntry(entry: FileSystemFileEntry): Promise<File> {
  return new Promise((resolve, reject) => entry.file(resolve, reject));
}

async function readAllDirectoryEntries(
  reader: FileSystemDirectoryReader,
): Promise<FileSystemEntry[]> {
  const entries: FileSystemEntry[] = [];
  // readEntries returns at most 100 entries per call, so keep reading until empty.
  for (;;) {
    const batch = await new Promise<FileSystemEntry[]>((resolve, reject) =>
      reader.readEntries(resolve, reject),
    );
    if (!batch.length) break;
    entries.push(...batch);
  }
  return entries;
}

async function walkEntry(entry: FileSystemEntry, output: File[]): Promise<void> {
  if (isFileEntry(entry)) {
    try {
      output.push(await readFileFromEntry(entry));
    } catch {
      // Unreadable file: ignore it here, the parser reports friendly messages later.
    }
    return;
  }
  if (isDirectoryEntry(entry)) {
    try {
      const entries = await readAllDirectoryEntries(entry.createReader());
      for (const child of entries) {
        await walkEntry(child, output);
      }
    } catch {
      // Ignore folders the browser refuses to read.
    }
  }
}

async function filesFromDataTransfer(dataTransfer: DataTransfer): Promise<File[]> {
  const items = Array.from(dataTransfer.items ?? []);
  const entries = items
    .map((item) => (typeof item.webkitGetAsEntry === "function" ? item.webkitGetAsEntry() : null))
    .filter((entry): entry is FileSystemEntry => Boolean(entry));

  if (!entries.length) return Array.from(dataTransfer.files ?? []);

  const files: File[] = [];
  for (const entry of entries) {
    await walkEntry(entry, files);
  }

  // Some browsers expose folders but not their contents; fall back to flat files.
  return files.length ? files : Array.from(dataTransfer.files ?? []);
}

export function Dropzone({
  onFiles,
  busy = false,
  disabled = false,
  title = "Kéo thả file XML hoặc ZIP vào đây",
  subtitle = "hoặc bấm để chọn file từ máy",
  accept = DEFAULT_ACCEPT,
  formats = [".XML", ".ZIP"],
  hint = "Nhận nhiều file cùng lúc",
  busyLabel = "Đang đọc hóa đơn, bạn chờ một chút nhé...",
  className,
}: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [dragging, setDragging] = useState(false);

  const emitFiles = useCallback(
    (files: File[]) => {
      if (!files.length) return;
      onFiles(files);
    },
    [onFiles],
  );

  const openFilePicker = useCallback(() => {
    if (busy || disabled) return;
    inputRef.current?.click();
  }, [busy, disabled]);

  const handleDrop = useCallback(
    async (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
      dragDepth.current = 0;
      setDragging(false);
      if (busy || disabled) return;

      const files = await filesFromDataTransfer(event.dataTransfer);
      emitFiles(files);
    },
    [busy, disabled, emitFiles],
  );

  return (
    <div className={className}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label={title}
        aria-busy={busy}
        aria-disabled={disabled}
        onClick={openFilePicker}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openFilePicker();
          }
        }}
        onDragEnter={(event) => {
          event.preventDefault();
          event.stopPropagation();
          dragDepth.current += 1;
          if (!busy && !disabled) setDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          event.stopPropagation();
          event.dataTransfer.dropEffect = "copy";
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          event.stopPropagation();
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (dragDepth.current === 0) setDragging(false);
        }}
        onDrop={handleDrop}
        className={cn(
          "focus-ring group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-8 text-center transition sm:py-9",
          dragging
            ? "border-brand-500 bg-brand-50"
            : "border-slate-300 bg-white shadow-card hover:border-brand-500 hover:bg-brand-50/30",
          (disabled || busy) && "cursor-not-allowed opacity-70",
        )}
      >
        <span
          className={cn(
            "mb-3 flex h-14 w-14 items-center justify-center rounded-2xl transition",
            dragging
              ? "bg-brand-sheen text-white shadow-md"
              : "bg-brand-100 text-brand-700 ring-1 ring-inset ring-brand-200 group-hover:scale-105",
          )}
        >
          {busy ? (
            <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
          ) : (
            <UploadCloud className="h-6 w-6" aria-hidden="true" />
          )}
        </span>

        <span className="text-base font-bold text-slate-900 sm:text-lg">
          {busy ? busyLabel : title}
        </span>
        <span className="mt-1 text-sm text-slate-500">{subtitle}</span>

        <span className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition group-hover:bg-brand-700">
          <FileText className="h-4 w-4" aria-hidden="true" />
          Chọn file
        </span>

        <span className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs text-slate-500">
          {formats.map((format) => (
            <span key={format} className="chip">
              {format === ".ZIP" ? (
                <FileArchive className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
              ) : (
                <FileText className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
              )}
              {format}
            </span>
          ))}
          <span className="inline-flex items-center gap-1 px-1">
            <Info className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {hint}
          </span>
        </span>

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = "";
            emitFiles(files);
          }}
        />
      </div>
    </div>
  );
}

"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowRightLeft,
  Banknote,
  Braces,
  Database,
  FileArchive,
  FileSpreadsheet,
  FileText,
  ImageDown,
  Landmark,
  Sparkles,
  UploadCloud,
  X,
  type HandIcon,
} from "@/components/icons/HandIcons";
import {
  ACCEPTED_FILE_EXTENSIONS,
  detectFiles,
  getToolsForFileKinds,
  type DetectedFile,
  type FileKind,
} from "@/lib/file-matcher";
import { setPendingFiles } from "@/lib/pending-files";
import type { ToolIcon } from "@/lib/tools";
import { cn } from "@/lib/cn";

const TOOL_ICONS: Record<ToolIcon, HandIcon> = {
  invoice: FileSpreadsheet,
  money: Banknote,
  sparkles: Sparkles,
  json: Braces,
  image: ImageDown,
  currency: ArrowRightLeft,
  finance: Landmark,
  pdf: FileText,
  document: FileText,
  spreadsheet: FileSpreadsheet,
  database: FileArchive,
  code: Braces,
};

const ICON_STYLES: Record<ToolIcon, string> = {
  invoice: "bg-brand-100 text-brand-700 ring-brand-200",
  money: "bg-amber-100 text-amber-800 ring-amber-200",
  sparkles: "bg-sky-100 text-sky-800 ring-sky-200",
  json: "bg-indigo-100 text-indigo-800 ring-indigo-200",
  image: "bg-violet-100 text-violet-800 ring-violet-200",
  currency: "bg-teal-100 text-teal-800 ring-teal-200",
  finance: "bg-brand-100 text-brand-700 ring-brand-200",
  pdf: "bg-rose-100 text-rose-800 ring-rose-200",
  document: "bg-sky-100 text-sky-800 ring-sky-200",
  spreadsheet: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  database: "bg-indigo-100 text-indigo-800 ring-indigo-200",
  code: "bg-slate-200 text-slate-800 ring-slate-300",
};

const KIND_ICONS: Record<FileKind, HandIcon> = {
  excel: FileSpreadsheet,
  csv: FileSpreadsheet,
  json: Braces,
  jsonl: Braces,
  xml: FileText,
  pdf: FileText,
  word: FileText,
  powerpoint: FileText,
  image: ImageDown,
  html: FileText,
  markdown: FileText,
  parquet: Database,
  zip: FileArchive,
  text: FileText,
  unknown: FileText,
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type SelectedFile = DetectedFile & {
  id: string;
  size: number;
  file: File;
};

export function FileToolFinder() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const addFiles = (list: FileList | File[]) => {
    const incoming = Array.from(list);
    if (incoming.length === 0) return;

    setFiles((current) => {
      const existing = new Set(current.map((item) => `${item.name}-${item.size}`));
      const detected = detectFiles(incoming.map((file) => file.name));
      const next: SelectedFile[] = [];

      incoming.forEach((file, index) => {
        const key = `${file.name}-${file.size}`;
        if (existing.has(key)) return;
        existing.add(key);
        next.push({
          ...detected[index],
          id: `${key}-${Date.now()}-${index}`,
          size: file.size,
          file,
        });
      });

      return next.length > 0 ? [...current, ...next] : current;
    });
  };

  const removeFile = (id: string) => {
    setFiles((current) => current.filter((file) => file.id !== id));
  };

  const matchedTools = useMemo(() => {
    if (files.length === 0) return [];
    return getToolsForFileKinds(files.map((file) => file.kind));
  }, [files]);

  const matchedAvailable = matchedTools.filter((tool) => tool.available);
  const matchedComingSoon = matchedTools.filter((tool) => !tool.available);

  return (
    <div className="mx-auto mt-9 max-w-3xl text-left">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          if (event.dataTransfer.files?.length) addFiles(event.dataTransfer.files);
        }}
        className={cn(
          "rounded-2xl border-2 border-dashed bg-white p-5 text-slate-900 shadow-lift transition sm:p-6",
          isDragging
            ? "border-brand-500 bg-brand-50"
            : "border-brand-300 hover:border-brand-500",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_FILE_EXTENSIONS}
          className="sr-only"
          onChange={(event) => {
            if (event.target.files?.length) addFiles(event.target.files);
            event.target.value = "";
          }}
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="focus-ring flex w-full flex-col items-center gap-3 rounded-xl px-4 py-3 text-center"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-700 ring-1 ring-inset ring-brand-200">
            <UploadCloud className="h-6 w-6" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-base font-extrabold text-slate-900">
              Kéo thả file vào đây hoặc bấm để chọn
            </span>
            <span className="mt-1 block text-sm text-slate-600">
              Tự nhận diện định dạng và gợi ý công cụ phù hợp — file không rời khỏi máy bạn.
            </span>
          </span>
        </button>

        {files.length > 0 ? (
          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-slate-700">
                File đã chọn ({files.length})
              </p>
              <button
                type="button"
                onClick={() => setFiles([])}
                className="focus-ring rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              >
                Xóa tất cả
              </button>
            </div>
            <ul className="mt-2 flex flex-wrap gap-2">
              {files.map((file) => {
                const KindIcon = KIND_ICONS[file.kind];
                return (
                  <li
                    key={file.id}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm",
                      file.kind === "unknown"
                        ? "border-slate-300 bg-slate-100 text-slate-600"
                        : "border-slate-300 bg-white text-slate-800",
                    )}
                  >
                    <KindIcon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        file.kind === "unknown" ? "text-slate-400" : "text-brand-700",
                      )}
                      aria-hidden="true"
                    />
                    <span className="max-w-[220px] truncate font-semibold" title={file.name}>
                      {file.name}
                    </span>
                    <span className="shrink-0 text-xs text-slate-500">
                      {formatFileSize(file.size)}
                    </span>
                    <span className="shrink-0 rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-bold text-brand-800">
                      {file.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFile(file.id)}
                      aria-label={`Bỏ file ${file.name}`}
                      className="focus-ring rounded-full p-0.5 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>

      {files.length > 0 ? (
        <div className="mt-5" aria-live="polite">
          {matchedTools.length > 0 ? (
            <div className="rounded-2xl border border-slate-300 bg-white p-5 text-slate-900 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-slate-900">
                  Công cụ phù hợp với file của bạn
                </h3>
                <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-800">
                  {matchedAvailable.length > 0
                    ? `${matchedAvailable.length} dùng ngay`
                    : "Sắp ra mắt"}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                <ArrowRight className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                Chọn công cụ, file sẽ đi theo sang trang chuyển đổi.
              </p>

              {matchedAvailable.length > 0 ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {matchedAvailable.map((tool) => {
                    const Icon = TOOL_ICONS[tool.icon];
                    return (
                      <Link
                        key={tool.slug}
                        href={`/${tool.slug}`}
                        onClick={() => setPendingFiles(files.map((item) => item.file))}
                        className="focus-ring group flex items-start gap-3 rounded-xl border border-slate-300 bg-white p-3.5 transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-lift"
                      >
                        <span
                          className={cn(
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset",
                            ICON_STYLES[tool.icon],
                          )}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-2">
                            <span className="text-sm font-bold text-slate-900">{tool.title}</span>
                            <span className="shrink-0 rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-bold text-white">
                              Dùng ngay
                            </span>
                          </span>
                          <span className="mt-1 line-clamp-2 block text-xs leading-5 text-slate-600">
                            {tool.description}
                          </span>
                          <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
                            Mở công cụ
                            <ArrowRight
                              className="h-3.5 w-3.5 transition group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              ) : null}

              {matchedComingSoon.length > 0 ? (
                <div className="mt-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Sắp ra mắt cho định dạng này
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {matchedComingSoon.map((tool) => {
                      const Icon = TOOL_ICONS[tool.icon];
                      return (
                        <span
                          key={tool.slug}
                          className="inline-flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          <Icon className="h-4 w-4 text-slate-500" aria-hidden="true" />
                          {tool.title}
                          <span className="rounded-full bg-slate-300/70 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                            Sắp có
                          </span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-300 bg-white p-5 text-sm text-slate-700 shadow-card">
              <p className="flex items-center gap-2 font-bold text-slate-900">
                <FileText className="h-4 w-4 text-brand-700" aria-hidden="true" />
                Chưa có công cụ phù hợp cho định dạng này
              </p>
              <p className="mt-1">
                BinnaKit hỗ trợ Excel, CSV, JSON, XML, PDF, Word, PowerPoint, hình ảnh, HTML, JSONL
                và Parquet. Bạn kiểm tra lại đuôi file hoặc chuyển sang định dạng phổ biến hơn nhé.
              </p>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

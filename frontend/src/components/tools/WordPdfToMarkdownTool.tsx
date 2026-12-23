"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCopy,
  Download,
  FileArchive,
  FileCheck2,
  FileText,
  Info,
  Loader2,
  RotateCcw,
  Sparkles,
} from "@/components/icons/HandIcons";
import { EmptyHint } from "@/components/ui/EmptyHint";
import { SummaryStats } from "@/components/ui/SummaryStats";
import { TrustBadge } from "@/components/ui/TrustBadge";
import { useClickFeedback } from "@/components/ui/useClickFeedback";
import { CopyToClipboardButton } from "@/components/tools/CopyToClipboardButton";
import { Dropzone } from "@/components/tools/Dropzone";
import { usePendingFilesForTool } from "@/components/tools/usePendingToolFiles";
import { AbortedError } from "@/lib/async";
import { cn } from "@/lib/cn";
import { downloadBlob } from "@/lib/download";
import { convertFilesToMarkdown } from "@/lib/markdown/convert";
import { createSampleDocxFile, SAMPLE_MARKDOWN_LABEL } from "@/lib/markdown/samples";
import type {
  ConvertedDocument,
  SkippedDocument,
} from "@/lib/markdown/types";

const TOOL_SLUG = "chuyen-word-pdf-sang-markdown";

const PRIVACY_MESSAGE =
  "File Word và PDF được xử lý 100% trên trình duyệt của bạn, tuyệt đối không gửi lên máy chủ";

const COPY_SUCCESS_MESSAGE =
  "Đã copy! Bạn có thể dán vào Notion, Obsidian hoặc trình soạn thảo Markdown bất kỳ";

function baseName(fileName: string): string {
  const clean = fileName.replace(/^.*[\\/]/, "");
  const lastDot = clean.lastIndexOf(".");
  return lastDot > 0 ? clean.slice(0, lastDot) : clean;
}

function markdownFileName(fileName: string): string {
  return `${baseName(fileName)}.md`;
}

function fileStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export function WordPdfToMarkdownTool() {
  const [documents, setDocuments] = useState<ConvertedDocument[]>([]);
  const [skipped, setSkipped] = useState<SkippedDocument[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { isPending, run } = useClickFeedback<"md" | "zip">();
  const batchCounter = useRef(0);

  const activeDocument = useMemo(
    () => documents.find((doc) => doc.id === activeId) ?? documents[0] ?? null,
    [documents, activeId],
  );

  async function handleFiles(files: File[]) {
    if (!files.length || busy) return;
    setBusy(true);
    setError(null);
    setProgress({ done: 0, total: files.length });

    try {
      const result = await convertFilesToMarkdown(files, {
        onProgress: (next) => setProgress(next),
      });

      batchCounter.current += 1;
      const batchId = batchCounter.current;
      const converted = result.documents.map((doc) => ({
        ...doc,
        id: `${batchId}-${doc.id}`,
      }));

      if (converted.length) {
        setDocuments((previous) => [...previous, ...converted]);
        setActiveId((previous) => previous ?? converted[0].id);
      }
      if (result.skipped.length) {
        setSkipped((previous) => [...previous, ...result.skipped]);
      }
      if (!converted.length && !result.skipped.length) {
        setError("Chưa tìm thấy file Word (.docx) hay PDF nào để chuyển. Bạn thử lại giúp mình nhé.");
      }
    } catch (caught) {
      if (!(caught instanceof AbortedError)) {
        setError(
          "Chưa chuyển được file lúc này. Bạn thử lại với ít file hơn hoặc tải lại trang giúp mình nhé.",
        );
      }
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  usePendingFilesForTool(TOOL_SLUG, handleFiles);

  async function loadSample() {
    if (loadingSample || busy) return;
    setLoadingSample(true);
    setError(null);
    try {
      const sampleFile = await createSampleDocxFile();
      await handleFiles([sampleFile]);
    } catch {
      setError("Chưa tạo được file mẫu. Bạn thử lại giúp mình nhé.");
    } finally {
      setLoadingSample(false);
    }
  }

  function resetAll() {
    setDocuments([]);
    setSkipped([]);
    setActiveId(null);
    setError(null);
    setProgress(null);
  }

  const downloadActiveMarkdown = useCallback(() => {
    if (!activeDocument) return;
    const blob = new Blob([activeDocument.markdown], { type: "text/markdown;charset=utf-8" });
    downloadBlob(blob, markdownFileName(activeDocument.fileName));
  }, [activeDocument]);

  const downloadAllZip = useCallback(async () => {
    if (documents.length < 2) return;
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    const usedNames = new Set<string>();
    for (const doc of documents) {
      let name = markdownFileName(doc.fileName);
      let suffix = 2;
      while (usedNames.has(name)) {
        name = `${baseName(doc.fileName)}-${suffix}.md`;
        suffix += 1;
      }
      usedNames.add(name);
      zip.file(name, doc.markdown);
    }
    const blob = await zip.generateAsync({ type: "blob" });
    downloadBlob(blob, `markdown_${fileStamp()}.zip`);
  }, [documents]);

  const hasResults = documents.length > 0 || skipped.length > 0;

  return (
    <div>
      <div className="flex justify-center">
        <TrustBadge message={PRIVACY_MESSAGE} className="mb-4 text-center" />
      </div>

      <Dropzone
        onFiles={handleFiles}
        busy={busy}
        title="Kéo thả file Word (.docx) hoặc PDF vào đây"
        subtitle="hoặc bấm để chọn file từ máy — nhận nhiều file cùng lúc"
        accept=".docx,.doc,.pdf,.zip,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/zip"
        formats={[".DOCX", ".PDF", ".ZIP"]}
        hint="Chuyển sang Markdown giữ tiêu đề, đậm/nghiêng, danh sách và bảng"
        busyLabel={
          progress && progress.total > 0
            ? `Đang chuyển ${Math.min(progress.done + 1, progress.total)}/${progress.total} file...`
            : "Đang đọc file, bạn chờ một chút nhé..."
        }
      />

      <div className="mt-3 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={loadSample}
          disabled={busy || loadingSample}
          aria-busy={loadingSample}
          className="btn-soft px-3.5 py-2 text-xs"
        >
          {loadingSample ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {loadingSample ? "Đang tạo file mẫu..." : "Dùng thử dữ liệu mẫu"}
        </button>
        <p className="text-xs text-slate-500">
          File mẫu là hợp đồng dịch vụ kế toán (.docx) có tiêu đề, danh sách và bảng.
        </p>
      </div>

      {busy && progress && progress.total > 0 ? (
        <p className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-brand-700" role="status">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Đang chuyển {progress.done}/{progress.total} file sang Markdown...
        </p>
      ) : null}

      {error ? (
        <div
          className="mt-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          role="alert"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      ) : null}

      {!busy && !hasResults && !error ? (
        <EmptyHint
          className="mt-4"
          icon={FileText}
          title="Nội dung Markdown sẽ hiện ở đây"
          text="Kéo thả file .docx hoặc .pdf, hoặc bấm “Dùng thử dữ liệu mẫu”."
        />
      ) : null}

      {skipped.length ? (
        <section className="mt-6" aria-label="File được bỏ qua">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <h2 className="flex items-center gap-2 text-sm font-bold text-amber-900">
              <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
              {skipped.length} file được bỏ qua
            </h2>
            <ul className="mt-2 space-y-1.5 text-sm text-amber-900">
              {skipped.map((item, index) => (
                <li key={`${item.fileName}-${index}`} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                  <span>
                    <span className="font-semibold">{item.fileName}</span> — {item.reason}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {activeDocument ? (
        <section id="ket-qua-markdown" className="mt-6 animate-fade-in-up" aria-labelledby="ket-qua-markdown-title">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="ket-qua-markdown-title"
              className="flex items-center gap-2 text-lg font-bold text-slate-900"
            >
              <FileCheck2 className="h-5 w-5 text-brand-600" aria-hidden="true" />
              Kết quả Markdown
            </h2>
            <button
              type="button"
              onClick={resetAll}
              title="Xóa kết quả và làm lại từ đầu"
              className="focus-ring inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Làm lại
            </button>
          </div>

          {documents.length > 1 ? (
            <div className="mt-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Chọn file để xem ({documents.length} file đã chuyển)
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {documents.map((doc) => {
                  const selected = doc.id === activeDocument.id;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => setActiveId(doc.id)}
                      aria-pressed={selected}
                      className={cn(
                        "focus-ring inline-flex max-w-full items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition",
                        selected
                          ? "border-brand-400 bg-brand-50 text-brand-800"
                          : "border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:bg-brand-50/50",
                      )}
                    >
                      <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{doc.fileName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <p className="mt-2 text-xs text-slate-500">
            {activeDocument.fileName} ·{" "}
            {activeDocument.kind === "pdf" ? "PDF" : "Word (.docx)"} → Markdown
          </p>

          <SummaryStats
            className="mt-3"
            stats={[
              { label: "Số từ", value: activeDocument.stats.words, icon: FileText },
              { label: "Tiêu đề", value: activeDocument.stats.headings, icon: Sparkles },
              { label: "Bảng", value: activeDocument.stats.tables, icon: FileCheck2 },
              { label: "Đoạn văn", value: activeDocument.stats.paragraphs, icon: ClipboardCopy },
            ]}
          />

          {activeDocument.warnings.length ? (
            <ul className="mt-3 space-y-1 text-sm text-amber-800">
              {activeDocument.warnings.map((warning) => (
                <li key={warning} className="flex items-start gap-2">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                  <span>{warning}</span>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => run("md", downloadActiveMarkdown)}
              disabled={isPending("md")}
              aria-busy={isPending("md")}
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending("md") ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              {isPending("md") ? "Đang tạo file..." : "Tải file Markdown (.md)"}
            </button>

            <CopyToClipboardButton
              getText={() => activeDocument.markdown}
              label="Copy nội dung Markdown"
              successMessage={COPY_SUCCESS_MESSAGE}
            />

            {documents.length > 1 ? (
              <button
                type="button"
                onClick={() => run("zip", downloadAllZip)}
                disabled={isPending("zip")}
                aria-busy={isPending("zip")}
                className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-white px-5 py-3 text-sm font-semibold text-emerald-700 shadow-sm transition hover:border-emerald-400 hover:bg-emerald-50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending("zip") ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <FileArchive className="h-4 w-4" aria-hidden="true" />
                )}
                {isPending("zip") ? "Đang nén..." : `Tải tất cả ${documents.length} file (.zip)`}
              </button>
            ) : null}
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-700">Xem trước nội dung Markdown</h3>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <CheckCircle2 className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                File .md giữ đúng nội dung bên dưới
              </span>
            </div>
            <pre className="mt-2 max-h-[480px] overflow-auto whitespace-pre-wrap break-words rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm leading-6 text-slate-800">
              {activeDocument.markdown}
            </pre>
          </div>

          {documents.length === 1 ? (
            <p className="mt-3 text-xs text-slate-500">
              Muốn chuyển thêm file khác? Kéo thả tiếp vào khung phía trên, kết quả mới sẽ được thêm vào danh sách.
            </p>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}

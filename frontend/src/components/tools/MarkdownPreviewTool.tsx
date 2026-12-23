"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Braces,
  ClipboardCopy,
  RotateCcw,
  ScanSearch,
  Sparkles,
  UploadCloud,
} from "@/components/icons/HandIcons";
import { EmptyHint } from "@/components/ui/EmptyHint";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { TrustBadge } from "@/components/ui/TrustBadge";
import { useDebouncedValue } from "@/components/ui/useDebouncedValue";
import { CopyToClipboardButton } from "@/components/tools/CopyToClipboardButton";
import { Dropzone } from "@/components/tools/Dropzone";
import { MarkdownPreview } from "@/components/tools/MarkdownPreview";
import { usePendingFilesForTool } from "@/components/tools/usePendingToolFiles";
import {
  markdownPreviewFileError,
  SAMPLE_MARKDOWN_PREVIEW,
} from "@/lib/markdown/preview";

const TOOL_SLUG = "xem-truoc-markdown";

type InputMode = "paste" | "file";

const PRIVACY_MESSAGE =
  "Nội dung Markdown được xử lý 100% trên trình duyệt của bạn, tuyệt đối không gửi lên máy chủ";

const COPY_SUCCESS_MESSAGE =
  "Đã copy! Bạn có thể dán vào Notion, Obsidian hoặc trình soạn thảo Markdown bất kỳ";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MarkdownPreviewTool() {
  const [inputMode, setInputMode] = useState<InputMode>("paste");
  const [text, setText] = useState("");
  const [sourceLabel, setSourceLabel] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const debouncedText = useDebouncedValue(text, 180);
  const isUpdating = text !== debouncedText;
  const hasContent = Boolean(debouncedText.trim());

  function handleTextChange(value: string) {
    setText(value);
    setFileError(null);
    setSourceLabel(value.trim() ? "Markdown dán trực tiếp" : null);
  }

  async function handleFiles(files: File[]) {
    if (!files.length || busy) return;
    const file = files[0];
    const problem = markdownPreviewFileError(file.name, file.size);
    if (problem) {
      setFileError(problem);
      return;
    }

    setBusy(true);
    setFileError(null);
    try {
      const raw = await file.text();
      setInputMode("file");
      setText(raw);
      setSourceLabel(`${file.name} · ${formatFileSize(file.size)}`);
    } catch {
      setFileError(
        "Chưa đọc được file này. Bạn thử mở file bằng Notepad rồi copy nội dung dán vào khung bên cạnh nhé.",
      );
    } finally {
      setBusy(false);
    }
  }

  usePendingFilesForTool(TOOL_SLUG, handleFiles);

  function loadSample() {
    setInputMode("paste");
    setText(SAMPLE_MARKDOWN_PREVIEW);
    setSourceLabel("Mẫu · Quy trình nộp hồ sơ quyết toán thuế");
    setFileError(null);
  }

  function resetAll() {
    setText("");
    setSourceLabel(null);
    setFileError(null);
  }

  return (
    <div>
      <div className="flex justify-center">
        <TrustBadge message={PRIVACY_MESSAGE} className="mb-4 text-center" />
      </div>

      <div className="flex justify-center">
        <SegmentedControl
          label="Cách nhập Markdown"
          value={inputMode}
          onChange={setInputMode}
          items={[
            { value: "paste", label: "Dán Markdown", icon: ClipboardCopy },
            { value: "file", label: "Mở file .md", icon: UploadCloud },
          ]}
        />
      </div>

      {inputMode === "paste" ? (
        <div className="mt-5">
          <label htmlFor="markdown-preview-input" className="text-sm font-semibold text-slate-700">
            Dán nội dung Markdown vào đây (Ctrl + V)
          </label>
          <textarea
            id="markdown-preview-input"
            value={text}
            onChange={(event) => handleTextChange(event.target.value)}
            rows={8}
            spellCheck={false}
            placeholder={"# Tiêu đề tài liệu\n\n- Danh sách **in đậm** và *in nghiêng*\n- [ ] Việc cần làm\n\n| Cột A | Cột B |\n| --- | --- |\n| 1 | 2 |"}
            className="focus-ring mt-1.5 w-full resize-y rounded-2xl border border-slate-300 bg-white px-4 py-3 font-mono text-xs leading-6 text-slate-800 placeholder:text-slate-300 sm:text-sm"
          />
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Bản xem trước tự cập nhật khi bạn gõ. Công cụ hiểu tiêu đề, chữ đậm/nghiêng, danh sách,
            bảng, khối mã, trích dẫn và liên kết.
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button type="button" onClick={loadSample} className="btn-soft px-3.5 py-2 text-xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Dùng thử dữ liệu mẫu
            </button>
            {text ? (
              <button
                type="button"
                onClick={resetAll}
                title="Xóa nội dung đã nhập"
                className="focus-ring inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Xóa
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="mt-5">
          <Dropzone
            onFiles={handleFiles}
            busy={busy}
            title="Kéo thả file Markdown vào đây"
            subtitle="hoặc bấm để chọn file từ máy"
            accept=".md,.markdown,.mdx,.txt,text/markdown,text/plain"
            formats={[".MD", ".TXT"]}
            hint="File .md, .markdown hoặc .txt chứa nội dung Markdown"
            busyLabel="Đang đọc file Markdown..."
          />
          <div className="mt-3 flex flex-col items-center gap-4">
            <button type="button" onClick={loadSample} className="btn-soft px-3.5 py-2 text-xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Dùng thử dữ liệu mẫu
            </button>
          </div>
        </div>
      )}

      {fileError ? (
        <div
          className="mt-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          role="alert"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>{fileError}</p>
        </div>
      ) : null}

      {isUpdating && text.trim() ? (
        <p className="mt-4 flex items-center gap-2 text-sm font-medium text-brand-700" role="status">
          <Sparkles className="h-4 w-4 animate-pulse" aria-hidden="true" />
          Đang cập nhật bản xem trước...
        </p>
      ) : null}

      {!text.trim() && !fileError && !busy ? (
        <EmptyHint
          className="mt-4"
          icon={Braces}
          title="Bản xem trước Markdown sẽ hiện ở đây"
          text="Dán nội dung Markdown hoặc chọn file .md, hoặc bấm “Dùng thử dữ liệu mẫu”."
        />
      ) : null}

      {hasContent ? (
        <section
          id="ket-qua-markdown"
          className="mt-6 animate-fade-in-up"
          aria-labelledby="ket-qua-markdown-title"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              id="ket-qua-markdown-title"
              className="flex items-center gap-2 text-lg font-bold text-slate-900"
            >
              <ScanSearch className="h-5 w-5 text-brand-600" aria-hidden="true" />
              Xem trước Markdown
            </h2>
            <button
              type="button"
              onClick={resetAll}
              title="Xóa nội dung và làm lại từ đầu"
              className="focus-ring inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Làm lại
            </button>
          </div>

          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">{sourceLabel ?? "Markdown dán trực tiếp"}</p>
            <CopyToClipboardButton
              getText={() => text}
              label="Copy mã Markdown"
              successMessage={COPY_SUCCESS_MESSAGE}
              size="sm"
            />
          </div>

          <MarkdownPreview markdown={debouncedText} fileName={sourceLabel ?? "markdown.md"} />
        </section>
      ) : null}
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Braces,
  CheckCircle2,
  ClipboardCopy,
  Download,
  FileCheck2,
  FileText,
  Info,
  Loader2,
  RotateCcw,
  Sparkles,
  UploadCloud,
  Wand2,
} from "@/components/icons/HandIcons";
import { EmptyHint } from "@/components/ui/EmptyHint";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SummaryStats } from "@/components/ui/SummaryStats";
import { TrustBadge } from "@/components/ui/TrustBadge";
import { useDebouncedValue } from "@/components/ui/useDebouncedValue";
import { CopyToClipboardButton } from "@/components/tools/CopyToClipboardButton";
import { Dropzone } from "@/components/tools/Dropzone";
import { usePendingFilesForTool } from "@/components/tools/usePendingToolFiles";
import { cn } from "@/lib/cn";
import { downloadBlob } from "@/lib/download";
import { fixXmlCharacters } from "@/lib/xmlfix/fix-xml";
import { fixedXmlFileName, readXmlSources } from "@/lib/xmlfix/process";
import { SAMPLE_BROKEN_XML, SAMPLE_BROKEN_XML_LABEL } from "@/lib/xmlfix/samples";
import type { SkippedXmlFile, XmlSource } from "@/lib/xmlfix/types";

const TOOL_SLUG = "sua-loi-ky-tu-xml";

type InputMode = "paste" | "file";

const PRIVACY_MESSAGE =
  "Nội dung XML được xử lý 100% trên trình duyệt của bạn, tuyệt đối không gửi lên máy chủ";

const COPY_SUCCESS_MESSAGE =
  "Đã copy! Bạn có thể dán vào Notepad và lưu lại thành file .xml";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

export function FixXmlTool() {
  const [inputMode, setInputMode] = useState<InputMode>("paste");
  const [text, setText] = useState("");
  const [sources, setSources] = useState<XmlSource[]>([]);
  const [sourceLabel, setSourceLabel] = useState<string | null>(null);
  const [skipped, setSkipped] = useState<SkippedXmlFile[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [escapeGreaterThan, setEscapeGreaterThan] = useState(true);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [downloading, setDownloading] = useState(false);

  const debouncedText = useDebouncedValue(text, 180);
  const isUpdating = inputMode === "paste" && text !== debouncedText;

  const activeSources = useMemo<XmlSource[]>(() => {
    if (inputMode === "paste") {
      if (!debouncedText.trim()) return [];
      return [
        {
          fileName: "noi-dung-dan.xml",
          content: debouncedText,
          size: byteLength(debouncedText),
        },
      ];
    }
    return sources;
  }, [inputMode, debouncedText, sources]);

  const fixedFiles = useMemo(
    () =>
      activeSources.map((source) => ({
        fileName: source.fileName,
        size: source.size,
        result: fixXmlCharacters(source.content, { escapeGreaterThan }),
      })),
    [activeSources, escapeGreaterThan],
  );

  const totals = useMemo(
    () =>
      fixedFiles.reduce(
        (accumulator, item) => ({
          fixes: accumulator.fixes + item.result.totalFixes,
          ampersands: accumulator.ampersands + item.result.stats.escapedAmpersands,
          lessThan: accumulator.lessThan + item.result.stats.escapedLessThan,
          greaterThan: accumulator.greaterThan + item.result.stats.escapedGreaterThan,
          htmlEntities: accumulator.htmlEntities + item.result.stats.convertedHtmlEntities,
          encodingUpdated:
            accumulator.encodingUpdated || item.result.stats.updatedEncodingDeclaration,
          invalidAfter: accumulator.invalidAfter + (item.result.validAfter ? 0 : 1),
        }),
        {
          fixes: 0,
          ampersands: 0,
          lessThan: 0,
          greaterThan: 0,
          htmlEntities: 0,
          encodingUpdated: false,
          invalidAfter: 0,
        },
      ),
    [fixedFiles],
  );

  const selectedFile =
    fixedFiles.length > 0
      ? fixedFiles[Math.min(selectedIndex, fixedFiles.length - 1)]
      : null;
  const selectedResult = selectedFile?.result ?? null;
  const unresolvedFiles = fixedFiles.filter((item) => !item.result.validAfter);

  function handleTextChange(value: string) {
    setText(value);
    setFileError(null);
    setSourceLabel(value.trim() ? "XML dán trực tiếp" : null);
    setSelectedIndex(0);
  }

  async function handleFiles(files: File[]) {
    if (!files.length || busy) return;
    setBusy(true);
    setFileError(null);
    setProgress({ done: 0, total: files.length });

    try {
      const { sources: readSources, skipped: skippedFiles } = await readXmlSources(files, {
        onProgress: (done, total) => setProgress({ done, total }),
      });

      setInputMode("file");
      setText("");
      setSources(readSources);
      setSkipped(skippedFiles);
      setSelectedIndex(0);
      setSourceLabel(
        readSources.length === 1
          ? `${readSources[0].fileName} · ${formatFileSize(readSources[0].size)}`
          : readSources.length > 1
            ? `${readSources.length} file XML`
            : null,
      );
    } catch {
      setFileError(
        "Chưa đọc được các file này. Bạn thử tải lại file hoặc mở bằng Notepad rồi dán nội dung vào khung bên cạnh nhé.",
      );
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  usePendingFilesForTool(TOOL_SLUG, handleFiles);

  function loadSample() {
    setFileError(null);
    setSelectedIndex(0);
    if (inputMode === "paste") {
      setText(SAMPLE_BROKEN_XML);
      setSourceLabel(SAMPLE_BROKEN_XML_LABEL);
      return;
    }
    const sampleFile = new File([SAMPLE_BROKEN_XML], "hoa-don-loi-ky-tu.xml", {
      type: "text/xml",
    });
    void handleFiles([sampleFile]).then(() => {
      setSourceLabel(SAMPLE_BROKEN_XML_LABEL);
    });
  }

  function resetAll() {
    setText("");
    setSources([]);
    setSkipped([]);
    setSourceLabel(null);
    setFileError(null);
    setSelectedIndex(0);
  }

  async function handleDownload() {
    if (!fixedFiles.length || downloading) return;

    if (fixedFiles.length === 1) {
      const only = fixedFiles[0];
      downloadBlob(
        new Blob([only.result.fixed], { type: "application/xml;charset=utf-8" }),
        fixedXmlFileName(only.fileName),
      );
      return;
    }

    setDownloading(true);
    try {
      const { default: JSZipLoader } = await import("jszip");
      const zip = new JSZipLoader();
      const usedNames = new Set<string>();
      fixedFiles.forEach((item, index) => {
        let name = fixedXmlFileName(item.fileName);
        if (usedNames.has(name)) {
          name = name.replace(/\.xml$/i, `-${index + 1}.xml`);
        }
        usedNames.add(name);
        zip.file(name, item.result.fixed);
      });
      const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
      downloadBlob(blob, `xml-da-sua_${fileStamp()}.zip`);
    } catch {
      setFileError("Chưa tạo được file ZIP để tải về. Bạn thử tải từng file hoặc thử lại nhé.");
    } finally {
      setDownloading(false);
    }
  }

  function describeSelectedFixes(): string {
    if (!selectedResult) return "";
    const { stats } = selectedResult;
    const parts: string[] = [];
    if (stats.escapedAmpersands) parts.push(`${stats.escapedAmpersands} dấu &`);
    if (stats.escapedLessThan) parts.push(`${stats.escapedLessThan} dấu <`);
    if (stats.escapedGreaterThan) parts.push(`${stats.escapedGreaterThan} dấu >`);
    if (stats.convertedHtmlEntities) parts.push(`${stats.convertedHtmlEntities} entity HTML`);
    if (stats.removedInvalidChars) parts.push(`${stats.removedInvalidChars} ký tự điều khiển`);
    if (stats.updatedEncodingDeclaration) parts.push("khai báo encoding → UTF-8");
    return parts.length
      ? `Trong file đang xem: đã xử lý ${parts.join(", ")}.`
      : "Trong file đang xem không có ký tự nào cần sửa.";
  }

  const hasSources = fixedFiles.length > 0;

  return (
    <div>
      <div className="flex justify-center">
        <TrustBadge message={PRIVACY_MESSAGE} className="mb-4 text-center" />
      </div>

      <div className="flex justify-center">
        <SegmentedControl
          label="Cách nhập XML"
          value={inputMode}
          onChange={(next) => {
            setInputMode(next);
            setFileError(null);
            setSelectedIndex(0);
          }}
          items={[
            { value: "paste", label: "Dán XML", icon: ClipboardCopy },
            { value: "file", label: "Tải file .xml / .zip", icon: UploadCloud },
          ]}
        />
      </div>

      {inputMode === "paste" ? (
        <div className="mt-5">
          <label htmlFor="xml-fix-input" className="text-sm font-semibold text-slate-700">
            Dán nội dung XML vào đây (Ctrl + V)
          </label>
          <textarea
            id="xml-fix-input"
            value={text}
            onChange={(event) => handleTextChange(event.target.value)}
            rows={8}
            spellCheck={false}
            placeholder={'<?xml version="1.0" encoding="UTF-8"?>\n<HOA_DON>\n  <TEN_NGUOI_BAN>Công ty A & B</TEN_NGUOI_BAN>\n  <GHI_CHU>Đơn giá < 100.000đ</GHI_CHU>\n</HOA_DON>'}
            className="focus-ring mt-1.5 w-full resize-y rounded-2xl border border-slate-300 bg-white px-4 py-3 font-mono text-xs leading-6 text-slate-800 placeholder:text-slate-300 sm:text-sm"
          />
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Công cụ tự mã hóa dấu <code className="font-mono">&amp;</code>,{" "}
            <code className="font-mono">&lt;</code>, <code className="font-mono">&gt;</code> chưa
            đúng chuẩn, giữ nguyên entity hợp lệ, CDATA và comment.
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
            title="Kéo thả file XML hoặc ZIP vào đây"
            subtitle="hoặc bấm để chọn file từ máy"
            accept=".xml,.zip,application/xml,text/xml,application/zip"
            formats={[".XML", ".ZIP"]}
            hint="Nhận nhiều file .xml hoặc file nén .zip"
            busyLabel={
              progress && progress.total > 0
                ? `Đang đọc file XML (${progress.done}/${progress.total})...`
                : "Đang đọc file XML..."
            }
          />
          <div className="mt-3 flex flex-col items-center gap-4">
            <button type="button" onClick={loadSample} className="btn-soft px-3.5 py-2 text-xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Dùng thử dữ liệu mẫu
            </button>
          </div>
        </div>
      )}

      <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={escapeGreaterThan}
          onChange={(event) => setEscapeGreaterThan(event.target.checked)}
          className="focus-ring mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-brand-600"
        />
        <span>
          Đổi cả dấu <code className="font-mono">&gt;</code> thành{" "}
          <code className="font-mono">&amp;gt;</code> trong nội dung
          <span className="mt-0.5 block text-xs text-slate-500">
            Nên bật để phần mềm thuế đọc ổn định; file vẫn hợp lệ nếu bạn tắt tùy chọn này.
          </span>
        </span>
      </label>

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
          Đang cập nhật kết quả...
        </p>
      ) : null}

      {!hasSources && !fileError && !busy && !(inputMode === "paste" && text.trim()) && skipped.length === 0 ? (
        <EmptyHint
          className="mt-4"
          icon={Braces}
          title="Kết quả sửa lỗi XML sẽ hiện ở đây"
          text="Dán nội dung XML hoặc chọn file .xml / .zip, hoặc bấm “Dùng thử dữ liệu mẫu”."
        />
      ) : null}

      {skipped.length ? (
        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="flex items-center gap-2 font-semibold">
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
            {skipped.length} file được bỏ qua
          </p>
          <ul className="mt-2 space-y-1.5">
            {skipped.map((item, index) => (
              <li key={`${item.fileName}-${index}`} className="leading-6">
                <span className="font-semibold">{item.fileName}</span>: {item.reason}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {hasSources && !isUpdating ? (
        <section
          id="ket-qua-xml"
          className="mt-6 animate-fade-in-up"
          aria-labelledby="ket-qua-xml-title"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              id="ket-qua-xml-title"
              className="flex items-center gap-2 text-lg font-bold text-slate-900"
            >
              <FileCheck2 className="h-5 w-5 text-brand-600" aria-hidden="true" />
              Kết quả sửa lỗi XML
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
          <p className="mt-1 text-xs text-slate-500">
            {sourceLabel ?? "Kết quả sửa lỗi XML"}
          </p>

          <SummaryStats
            className="mt-3"
            stats={[
              { label: "File đã xử lý", value: fixedFiles.length, icon: FileText },
              { label: "Lỗi ký tự đã sửa", value: totals.fixes, icon: Wand2 },
              { label: "Dấu & đã sửa", value: totals.ampersands, icon: Braces },
              {
                label: "Còn lỗi cấu trúc",
                value: totals.invalidAfter,
                icon: AlertTriangle,
                tone: totals.invalidAfter > 0 ? "default" : "brand",
                hint: "Số file vẫn chưa hợp lệ sau khi sửa ký tự",
              },
            ]}
          />

          {unresolvedFiles.length > 0 ? (
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  Đã sửa ký tự đặc biệt nhưng file vẫn còn lỗi cấu trúc XML
                </p>
                <ul className="mt-2 space-y-1 leading-6">
                  {unresolvedFiles.slice(0, 5).map((item) => (
                    <li key={item.fileName}>
                      <span className="font-semibold">{item.fileName}</span>: {item.result.issueAfter}
                    </li>
                  ))}
                </ul>
                {unresolvedFiles.length > 5 ? (
                  <p className="mt-1 text-xs">
                    Còn {unresolvedFiles.length - 5} file khác cũng còn lỗi cấu trúc.
                  </p>
                ) : null}
                <p className="mt-2 text-xs leading-5">
                  Lỗi này thường do thiếu thẻ đóng hoặc thẻ đóng không khớp, bạn cần mở file gốc
                  hoặc tải lại file chuẩn từ cổng Thuế nhé.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  {totals.fixes > 0 || totals.encodingUpdated
                    ? "Đã sửa xong và kiểm tra hợp lệ — bạn có thể tải file về để nộp"
                    : "File XML vốn đã đúng chuẩn, không có ký tự đặc biệt nào cần sửa"}
                </p>
                <p className="mt-1 text-xs leading-5">
                  {describeSelectedFixes()}
                  {totals.encodingUpdated
                    ? " Khai báo encoding đã được chuyển về UTF-8 cho khớp với file tải về."
                    : ""}
                </p>
              </div>
            </div>
          )}

          {fixedFiles.length > 1 ? (
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Chọn file để xem trước
              </p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {fixedFiles.map((item, index) => (
                  <button
                    key={`${item.fileName}-${index}`}
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    className={cn(
                      "focus-ring inline-flex max-w-full items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition",
                      index === Math.min(selectedIndex, fixedFiles.length - 1)
                        ? "border-brand-300 bg-brand-50 text-brand-800"
                        : "border-slate-200 bg-white text-slate-600 hover:border-brand-200 hover:bg-slate-50",
                    )}
                  >
                    {item.result.validAfter ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                    )}
                    <span className="truncate">{item.fileName}</span>
                    <span className="shrink-0 text-slate-400">({item.result.totalFixes})</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              aria-busy={downloading}
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {downloading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              {downloading
                ? "Đang tạo file ZIP..."
                : fixedFiles.length > 1
                  ? "Tải tất cả file đã sửa (.zip)"
                  : "Tải file XML đã sửa (.xml)"}
            </button>
            <CopyToClipboardButton
              getText={() => selectedResult?.fixed ?? ""}
              label="Copy nội dung XML đã sửa"
              successMessage={COPY_SUCCESS_MESSAGE}
            />
          </div>

          {selectedFile && selectedResult ? (
            <div className="mt-5">
              <label
                htmlFor="xml-fixed-preview"
                className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-slate-700"
              >
                <span>Nội dung XML đã sửa</span>
                <span className="text-xs font-normal text-slate-500">
                  {selectedFile.fileName} · {formatFileSize(selectedFile.size)}
                </span>
              </label>
              <textarea
                id="xml-fixed-preview"
                value={selectedResult.fixed}
                readOnly
                rows={14}
                spellCheck={false}
                aria-describedby="xml-fixed-preview-note"
                className="focus-ring mt-1.5 w-full resize-y rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 font-mono text-xs leading-6 text-slate-800"
              />
              <p id="xml-fixed-preview-note" className="mt-2 text-xs leading-5 text-slate-500">
                Đây là nội dung sẽ được lưu vào file tải về (UTF-8). Bạn có thể bôi đen để kiểm tra
                các đoạn đã sửa trước khi tải.
              </p>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}

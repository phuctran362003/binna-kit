"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Banknote,
  Braces,
  CheckCircle2,
  ClipboardCopy,
  Download,
  FileSpreadsheet,
  FileText,
  Info,
  Landmark,
  Loader2,
  RotateCcw,
  Sparkles,
  UploadCloud,
} from "@/components/icons/HandIcons";
import { EmptyHint } from "@/components/ui/EmptyHint";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SummaryStats } from "@/components/ui/SummaryStats";
import { CopyToClipboardButton } from "@/components/tools/CopyToClipboardButton";
import { Dropzone } from "@/components/tools/Dropzone";
import { ExcelExportButton } from "@/components/tools/ExcelExportButton";
import { ShowMoreRows } from "@/components/tools/ShowMoreRows";
import { usePendingFilesForTool } from "@/components/tools/usePendingToolFiles";
import { useClickFeedback } from "@/components/ui/useClickFeedback";
import { useDebouncedValue } from "@/components/ui/useDebouncedValue";
import { TrustBadge } from "@/components/ui/TrustBadge";
import { AbortedError } from "@/lib/async";
import { cn } from "@/lib/cn";
import { downloadBlob } from "@/lib/download";
import { exportFinanceTableToExcel } from "@/lib/finance/export-excel";
import {
  buildFinanceCsv,
  buildFinanceTableAsync,
  buildFinanceTableData,
  buildFinanceTsv,
  decodeFinanceBuffer,
  FinanceParseError,
  financeCellToText,
  parseFinanceText,
  type FinanceColumnSelection,
  type FinanceFormat,
  type FinanceLayout,
  type FinanceTableResult,
} from "@/lib/finance/parser";
import {
  SAMPLE_FINANCE_JSON,
  SAMPLE_FINANCE_JSON_LABEL,
  SAMPLE_FINANCE_XML,
  SAMPLE_FINANCE_XML_LABEL,
} from "@/lib/finance/samples";

type InputMode = "paste" | "file";

const PREVIEW_LIMIT = 60;
const PREVIEW_STEP = 150;
const MAX_FILE_BYTES = 30 * 1024 * 1024;

const PRIVACY_MESSAGE =
  "Dữ liệu tài chính được xử lý 100% trên trình duyệt của bạn, tuyệt đối không gửi lên máy chủ";

const LAYOUT_ITEMS: {
  id: FinanceLayout;
  title: string;
  hint: string;
}[] = [
  {
    id: "flat",
    title: "Mỗi giao dịch một dòng",
    hint: "Lặp thông tin tài khoản trên từng dòng, phù hợp để lọc, cộng tổng và làm PivotTable.",
  },
  {
    id: "nested",
    title: "Giữ phân cấp tài khoản",
    hint: "Ghi thông tin tài khoản một lần ở dòng đầu, các giao dịch nằm bên dưới như một sao kê.",
  },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export function FinanceDataTool() {
  const [inputMode, setInputMode] = useState<InputMode>("paste");
  const [text, setText] = useState("");
  /** Parsed JSON/XML only — the raw body is dropped right after parsing. */
  const [source, setSource] = useState<{ value: unknown; format: FinanceFormat } | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string | null>(null);
  const [layout, setLayout] = useState<FinanceLayout>("flat");
  const [columns, setColumns] = useState<FinanceColumnSelection[]>([]);
  const [parsed, setParsed] = useState<{ result: FinanceTableResult | null; error: string | null }>({
    result: null,
    error: null,
  });
  const [parsing, setParsing] = useState(false);
  const [reading, setReading] = useState(false);
  const [visibleRows, setVisibleRows] = useState(PREVIEW_LIMIT);
  const [busy, setBusy] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const { isPending, run } = useClickFeedback<"csv">();
  const parseToken = useRef(0);
  const buildToken = useRef(0);

  const debouncedText = useDebouncedValue(text, 200);

  // Parse the pasted body once, after a short debounce, and keep only the value.
  useEffect(() => {
    if (inputMode !== "paste") return;

    const token = parseToken.current + 1;
    parseToken.current = token;

    if (!debouncedText.trim()) {
      setSource(null);
      setParsed({ result: null, error: null });
      setParsing(false);
      return;
    }

    setParsing(true);

    const timer = window.setTimeout(() => {
      if (parseToken.current !== token) return;

      parseFinanceText(debouncedText)
        .then(({ value, format }) => {
          if (parseToken.current !== token) return;
          setSource({ value, format });
          setParsed((previous) => ({ result: previous.result, error: null }));
        })
        .catch((error: unknown) => {
          if (parseToken.current !== token) return;
          setSource(null);
          setParsed({
            result: null,
            error:
              error instanceof FinanceParseError
                ? error.message
                : "Chưa đọc được nội dung này. Bạn kiểm tra lại định dạng JSON/XML rồi dán lại nhé.",
          });
        })
        .finally(() => {
          if (parseToken.current === token) setParsing(false);
        });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [debouncedText, inputMode]);

  // Building the table runs outside render and yields between chunks. XML also
  // loads fast-xml-parser on demand instead of shipping it in the page bundle.
  useEffect(() => {
    const token = buildToken.current + 1;
    buildToken.current = token;

    if (!source) {
      setParsed((previous) => (previous.error ? previous : { result: null, error: null }));
      setParsing(false);
      return;
    }

    const controller = new AbortController();
    setParsing(true);

    buildFinanceTableAsync(source.value, source.format, { signal: controller.signal })
      .then((result) => {
        if (buildToken.current !== token) return;
        setParsed({ result, error: null });
      })
      .catch((error) => {
        if (buildToken.current !== token || error instanceof AbortedError) return;
        setParsed({
          result: null,
          error: "Chưa đọc được nội dung này. Bạn kiểm tra lại định dạng JSON/XML rồi dán lại nhé.",
        });
      })
      .finally(() => {
        if (buildToken.current === token) setParsing(false);
      });

    return () => controller.abort();
  }, [source]);

  const result = parsed.result;
  const parseError = parsed.error;
  const isUpdating =
    parsing ||
    reading ||
    (inputMode === "paste" && text !== debouncedText);

  useEffect(() => {
    if (!result) {
      setColumns([]);
      return;
    }
    setColumns(
      result.columns.map((column) => ({
        key: column.key,
        header: column.header,
        selected: true,
      })),
    );
    setVisibleRows(PREVIEW_LIMIT);
  }, [result]);

  const activeColumns = useMemo(
    () => columns.filter((column) => column.selected),
    [columns],
  );

  const preview = useMemo(
    () => (result ? buildFinanceTableData(result, layout, columns, visibleRows) : null),
    [result, layout, columns, visibleRows],
  );

  const hasData = Boolean(result && result.flatRows.length > 0 && activeColumns.length > 0);

  function handleTextChange(value: string) {
    setText(value);
    setFileError(null);
    setSourceLabel(value.trim() ? "Dữ liệu dán trực tiếp" : null);
  }

  async function handleFiles(files: File[]) {
    if (!files.length || busy) return;
    const file = files[0];
    const lowerName = file.name.toLowerCase();
    const isJson =
      lowerName.endsWith(".json") ||
      lowerName.endsWith(".txt") ||
      file.type === "application/json";
    const isXml =
      lowerName.endsWith(".xml") ||
      file.type === "application/xml" ||
      file.type === "text/xml";

    if (!isJson && !isXml) {
      setFileError(
        `File “${file.name}” không phải JSON hoặc XML. BinnaKit nhận file .json, .xml hoặc .txt; bạn kiểm tra lại giúp mình nhé.`,
      );
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setFileError(
        `File “${file.name}” lớn hơn 30 MB nên có thể làm trình duyệt chậm. Bạn chia nhỏ dữ liệu rồi thử lại nhé.`,
      );
      return;
    }

    setBusy(true);
    setReading(true);
    setFileError(null);
    try {
      const raw = decodeFinanceBuffer(await file.arrayBuffer());
      // Parse immediately, then drop the raw body: only the parsed value stays.
      const { value, format } = await parseFinanceText(raw);
      parseToken.current += 1;
      setInputMode("file");
      setText("");
      setSource({ value, format });
      setSourceLabel(`${file.name} · ${formatFileSize(file.size)}`);
    } catch (error) {
      setSource(null);
      setInputMode("file");
      setText("");
      setFileError(
        error instanceof FinanceParseError
          ? error.message
          : "Chưa đọc được file này. Bạn thử mở file bằng Notepad rồi copy nội dung dán vào khung bên cạnh nhé.",
      );
    } finally {
      setBusy(false);
      setReading(false);
    }
  }

  usePendingFilesForTool("cong-cu/du-lieu-tai-chinh-sang-excel", handleFiles);

  function loadSample(kind: "json" | "xml") {
    setInputMode("paste");
    setText(kind === "json" ? SAMPLE_FINANCE_JSON : SAMPLE_FINANCE_XML);
    setSourceLabel(
      kind === "json" ? SAMPLE_FINANCE_JSON_LABEL : SAMPLE_FINANCE_XML_LABEL,
    );
    setFileError(null);
  }

  function resetAll() {
    parseToken.current += 1;
    buildToken.current += 1;
    setText("");
    setSource(null);
    setParsed({ result: null, error: null });
    setSourceLabel(null);
    setFileError(null);
    setLayout("flat");
    setColumns([]);
  }

  function updateColumn(key: string, patch: Partial<FinanceColumnSelection>) {
    setColumns((previous) =>
      previous.map((column) => (column.key === key ? { ...column, ...patch } : column)),
    );
  }

  function selectAllColumns(selected: boolean) {
    setColumns((previous) => previous.map((column) => ({ ...column, selected })));
  }

  const downloadCsv = useCallback(() => {
    if (!result || !hasData) return;
    const csv = buildFinanceCsv(result, layout, columns);
    downloadBlob(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
      `du-lieu-tai-chinh_${fileStamp()}.csv`,
    );
  }, [result, hasData, layout, columns]);

  const previewRows = preview ? preview.rows : [];
  const previewKinds = preview ? preview.rowKinds : [];
  const formatLabel = result?.format === "xml" ? "XML" : "JSON";

  return (
    <div>
      <div className="flex justify-center">
        <TrustBadge message={PRIVACY_MESSAGE} className="mb-4 text-center" />
      </div>

      {/* Input mode tabs */}
      <div className="flex justify-center">
        <SegmentedControl
          label="Cách nhập dữ liệu tài chính"
          value={inputMode}
          onChange={setInputMode}
          items={[
            { value: "paste", label: "Dán dữ liệu", icon: ClipboardCopy },
            { value: "file", label: "Tải file JSON / XML", icon: UploadCloud },
          ]}
        />
      </div>

      {inputMode === "paste" ? (
        <div className="mt-5">
          <label htmlFor="finance-input" className="text-sm font-semibold text-slate-700">
            Dán JSON hoặc XML giao dịch vào đây (Ctrl + V)
          </label>
          <textarea
            id="finance-input"
            value={text}
            onChange={(event) => handleTextChange(event.target.value)}
            rows={9}
            spellCheck={false}
            placeholder={
              '{\n  "account": "0532013000",\n  "currency": "VND",\n  "transactions": [\n    { "id": "TX10001", "date": "2026-03-01", "amount": -845000, "balance": 3155000 }\n  ]\n}'
            }
            className="focus-ring mt-1.5 w-full resize-y rounded-2xl border border-slate-300 bg-white px-4 py-3 font-mono text-xs leading-6 text-slate-800 placeholder:text-slate-300 sm:text-sm"
          />
          <p className="mt-2 text-xs leading-5 text-slate-500">
            BinnaKit tự tìm danh sách giao dịch trong các trường{" "}
            <code className="font-mono">transactions</code>, <code className="font-mono">entries</code>,{" "}
            <code className="font-mono">payments</code> hoặc thẻ XML{" "}
            <code className="font-mono">Ntry</code>. Thông tin tài khoản và tiền tệ đi kèm được giữ
            lại trên từng dòng.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <button type="button" onClick={() => loadSample("json")} className="btn-soft px-3.5 py-2 text-xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Mẫu JSON ngân hàng
            </button>
            <button type="button" onClick={() => loadSample("xml")} className="btn-soft px-3.5 py-2 text-xs">
              <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
              Mẫu XML CAMT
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
            title="Kéo thả file JSON hoặc XML vào đây"
            subtitle="hoặc bấm để chọn file từ máy"
            accept=".json,.xml,.txt,application/json,application/xml,text/xml,text/plain"
            formats={[".JSON", ".XML"]}
            hint="File xuất từ ngân hàng, kế toán hoặc API"
            busyLabel="Đang đọc file dữ liệu..."
          />
          <div className="mt-3 flex flex-col items-center gap-4">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button type="button" onClick={() => loadSample("json")} className="btn-soft px-3.5 py-2 text-xs">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Mẫu JSON ngân hàng
              </button>
              <button type="button" onClick={() => loadSample("xml")} className="btn-soft px-3.5 py-2 text-xs">
                <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
                Mẫu XML CAMT
              </button>
            </div>
          </div>
        </div>
      )}

      {fileError ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>{fileError}</p>
        </div>
      ) : null}

      {isUpdating && (text.trim() || inputMode === "file") ? (
        <p className="mt-4 flex items-center gap-2 text-sm font-medium text-brand-700" role="status">
          <Sparkles className="h-4 w-4 animate-pulse" aria-hidden="true" />
          Đang cập nhật bảng xem trước...
        </p>
      ) : null}

      {!isUpdating && parseError ? (
        <div
          className="mt-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          role="alert"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Chưa đọc được dữ liệu</p>
            <p className="mt-1 leading-6">{parseError}</p>
            <p className="mt-2 text-xs leading-5 text-rose-700">
              Mẹo: bấm “Dùng thử JSON ngân hàng mẫu” để xem một file đúng cấu trúc.
            </p>
          </div>
        </div>
      ) : null}

      {!text.trim() && !source && !fileError && !parseError && !busy ? (
        <EmptyHint
          className="mt-4"
          icon={Info}
          title="Bảng giao dịch sẽ hiện ở đây"
          text="Dán JSON/XML hoặc chọn file xuất từ ngân hàng, hoặc bấm “Mẫu JSON ngân hàng”."
        />
      ) : null}

      {result ? (
        <section
          id="ket-qua-tai-chinh"
          className="mt-6 animate-fade-in-up"
          aria-labelledby="ket-qua-tai-chinh-title"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              id="ket-qua-tai-chinh-title"
              className="flex items-center gap-2 text-lg font-bold text-slate-900"
            >
              <FileSpreadsheet className="h-5 w-5 text-brand-600" aria-hidden="true" />
              Bảng dữ liệu tài chính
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
            {sourceLabel ?? "Kết quả chuyển đổi"} · Định dạng {formatLabel}
            {result.transactionPath ? ` · Danh sách: ${result.transactionPath}` : ""}
          </p>

          <SummaryStats
            className="mt-3"
            stats={[
              { label: "Tài khoản", value: result.groups.length, icon: Landmark },
              { label: "Giao dịch", value: result.flatRows.length, icon: Banknote },
              {
                label: "Cột đang chọn",
                value: `${activeColumns.length}/${result.columns.length}`,
                icon: FileSpreadsheet,
                hint: "Số cột được chọn / tổng số cột tìm thấy",
              },
              {
                label: "Cách trình bày",
                value: layout === "nested" ? "Phân cấp" : "Mỗi giao dịch",
                icon: Braces,
                tone: "brand",
              },
            ]}
          />

          {result.warnings.length ? (
            <ul className="mt-3 space-y-1 text-sm text-amber-800">
              {result.warnings.map((warning) => (
                <li key={warning} className="flex items-start gap-2">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                  <span>{warning}</span>
                </li>
              ))}
            </ul>
          ) : null}

          {/* Layout */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Cách trình bày
            </span>
            <SegmentedControl
              label="Cách trình bày dữ liệu tài chính"
              value={layout}
              onChange={setLayout}
              items={LAYOUT_ITEMS.map((item) => ({
                value: item.id,
                label: item.id === "nested" ? "Phân cấp tài khoản" : "Mỗi giao dịch",
                hint: item.hint,
                icon: item.id === "nested" ? Landmark : FileText,
              }))}
            />
          </div>

          {/* Column picker */}
          <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="px-1 text-sm font-semibold text-slate-700">
                Chọn cột và sửa tiêu đề trước khi tải
              </p>
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => selectAllColumns(true)}
                  className="focus-ring rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-50"
                >
                  Chọn tất cả
                </button>
                <button
                  type="button"
                  onClick={() => selectAllColumns(false)}
                  className="focus-ring rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-50"
                >
                  Bỏ chọn
                </button>
              </div>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {columns.map((column, index) => (
                <div
                  key={column.key}
                  className={cn(
                    "flex items-start gap-2.5 rounded-xl border p-2.5 transition",
                    column.selected
                      ? "border-brand-200 bg-white"
                      : "border-slate-200 bg-slate-50/60 opacity-70",
                  )}
                >
                  <input
                    id={`finance-column-${index}`}
                    type="checkbox"
                    checked={column.selected}
                    onChange={(event) =>
                      updateColumn(column.key, { selected: event.target.checked })
                    }
                    className="focus-ring mt-2 h-4 w-4 shrink-0 rounded border-slate-300 text-brand-600"
                  />
                  <div className="min-w-0 flex-1">
                    <label htmlFor={`finance-column-${index}`} className="sr-only">
                      Chọn cột {column.key}
                    </label>
                    <input
                      type="text"
                      value={column.header}
                      onChange={(event) =>
                        updateColumn(column.key, { header: event.target.value })
                      }
                      aria-label={`Đổi tên cột ${column.key}`}
                      className="focus-ring w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-800"
                    />
                    <p className="mt-1 flex items-center gap-1.5 truncate text-[11px] text-slate-400">
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 font-medium",
                          result.columns.find((item) => item.key === column.key)?.group ===
                            "context"
                            ? "bg-sky-50 text-sky-700"
                            : "bg-slate-100 text-slate-500",
                        )}
                      >
                        {result.columns.find((item) => item.key === column.key)?.group ===
                        "context"
                          ? "Tài khoản"
                          : "Giao dịch"}
                      </span>
                      <span className="truncate font-mono" title={column.key}>
                        {column.key}
                      </span>
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {activeColumns.length === 0 ? (
              <p className="mt-3 flex items-start gap-2 text-sm text-rose-700">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                Bạn cần tick ít nhất một cột để tải Excel hoặc copy bảng.
              </p>
            ) : null}
          </div>

          {/* Actions */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <ExcelExportButton
              onExport={() => exportFinanceTableToExcel(result, layout, columns)}
              disabled={!hasData}
            />
            <button
              type="button"
              onClick={() => run("csv", downloadCsv)}
              disabled={!hasData || isPending("csv")}
              aria-busy={isPending("csv")}
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl border border-brand-300 bg-white px-5 py-3 text-sm font-semibold text-brand-700 shadow-sm transition hover:border-brand-400 hover:bg-brand-50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending("csv") ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              {isPending("csv") ? "Đang tạo file CSV..." : "Tải CSV (.csv)"}
            </button>
            <CopyToClipboardButton
              getText={() => buildFinanceTsv(result, layout, columns)}
              label="Copy bảng để dán vào Excel"
              disabled={!hasData}
            />
          </div>

          {!result.flatRows.length ? (
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <p>
                Danh sách giao dịch này chưa có bản ghi nào nên chưa có bảng để tải. Bạn kiểm tra
                lại dữ liệu hoặc thử một file khác nhé.
              </p>
            </div>
          ) : null}

          {result.flatRows.length > 0 ? (
            <>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  Số tiền, số dư được giữ đúng kiểu số để cộng trừ trong Excel
                </span>
                {result.flatRows.length > PREVIEW_LIMIT ? (
                  <span>
                    Đang xem tối đa {previewRows.length} dòng đầu, file tải về có đủ dữ liệu.
                  </span>
                ) : null}
                {layout === "nested" ? (
                  <span>Dòng nền xanh là thông tin tài khoản / kỳ sao kê.</span>
                ) : null}
              </div>

              <div className="mt-2 max-h-[520px] overflow-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full border-collapse text-sm">
                  <thead className="sticky top-0 z-10 bg-slate-50">
                    <tr>
                      <th className="w-12 border-b border-r border-slate-200 px-2 py-3 text-center font-semibold text-slate-500">
                        #
                      </th>
                      {preview?.headers.map((header, index) => (
                        <th
                          key={`${header}-${index}`}
                          className="whitespace-nowrap border-b border-slate-200 px-3 py-3 text-left font-semibold text-slate-700"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewRows.map((row, rowIndex) => {
                      const isGroup = previewKinds[rowIndex] === "group";
                      return (
                        <tr
                          key={rowIndex}
                          className={cn(
                            "border-b border-slate-100 last:border-b-0",
                            isGroup && "bg-brand-50/70",
                          )}
                        >
                          <td className="border-r border-slate-100 px-2 py-2.5 text-center tabular-nums text-slate-400">
                            {isGroup ? (
                              <span className="text-[11px] font-semibold text-brand-700">TK</span>
                            ) : (
                              rowIndex + 1
                            )}
                          </td>
                          {row.map((cell, colIndex) => {
                            const textCell = financeCellToText(cell);
                            return (
                              <td
                                key={colIndex}
                                className={cn(
                                  "max-w-[280px] px-3 py-2.5 align-top leading-6",
                                  isGroup ? "font-semibold text-brand-900" : "text-slate-700",
                                  typeof cell === "number" && "text-right tabular-nums",
                                )}
                              >
                                {textCell ? (
                                  <span className="block truncate" title={textCell}>
                                    {textCell}
                                  </span>
                                ) : (
                                  <span className="text-slate-300">—</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <ShowMoreRows
                shown={previewRows.length}
                total={result.flatRows.length}
                step={PREVIEW_STEP}
                onShowMore={() => setVisibleRows((current) => current + PREVIEW_STEP)}
                className="mt-2 rounded-2xl border border-slate-200"
              />
            </>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}

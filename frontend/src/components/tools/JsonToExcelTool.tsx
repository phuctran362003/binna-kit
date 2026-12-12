"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Info,
  Loader2,
  RotateCcw,
  Sparkles,
} from "@/components/icons/HandIcons";
import { CopyToClipboardButton } from "@/components/tools/CopyToClipboardButton";
import { Dropzone } from "@/components/tools/Dropzone";
import { ExcelExportButton } from "@/components/tools/ExcelExportButton";
import { ShowMoreRows } from "@/components/tools/ShowMoreRows";
import { useClickFeedback } from "@/components/ui/useClickFeedback";
import { useDebouncedValue } from "@/components/ui/useDebouncedValue";
import { TrustBadge } from "@/components/ui/TrustBadge";
import { AbortedError } from "@/lib/async";
import { cn } from "@/lib/cn";
import { downloadBlob } from "@/lib/download";
import { exportJsonTableToExcel } from "@/lib/json/export-excel";
import { SAMPLE_ORDER_JSON, SAMPLE_ORDER_LABEL } from "@/lib/json/samples";
import {
  buildJsonCsv,
  buildJsonTableAsync,
  buildJsonTableData,
  buildJsonTsv,
  jsonCellToText,
  JsonParseError,
  parseJsonText,
  type JsonColumnSelection,
  type JsonFlattenMode,
  type JsonTableResult,
} from "@/lib/jsonToTableParser";

type InputMode = "paste" | "file";

const PREVIEW_LIMIT = 50;
const PREVIEW_STEP = 200;
const MAX_FILE_BYTES = 25 * 1024 * 1024;

const PRIVACY_MESSAGE =
  "Dữ liệu JSON được xử lý 100% trên trình duyệt của bạn, tuyệt đối không gửi lên máy chủ";

const MODE_ITEMS: {
  id: JsonFlattenMode;
  title: string;
  hint: string;
}[] = [
  {
    id: "flat",
    title: "Mỗi dòng một bản ghi",
    hint: "Giữ mỗi đơn hàng trên một dòng. Trường lồng nhau nối bằng dấu chấm, chi tiết món thành line_items.0.sku…",
  },
  {
    id: "explode",
    title: "Tách chi tiết thành nhiều dòng",
    hint: "Nhân bản thông tin đơn hàng theo từng món để cộng số lượng, doanh thu hoặc làm PivotTable.",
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

export function JsonToExcelTool() {
  const [inputMode, setInputMode] = useState<InputMode>("paste");
  const [text, setText] = useState("");
  /** Parsed JSON only — the raw pasted/downloaded body is never kept in state. */
  const [source, setSource] = useState<{ value: unknown } | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string | null>(null);
  const [mode, setMode] = useState<JsonFlattenMode>("flat");
  const [columns, setColumns] = useState<JsonColumnSelection[]>([]);
  const [parsed, setParsed] = useState<{ result: JsonTableResult | null; error: string | null }>({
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

  // Typing / pasting: after a short debounce the JSON is parsed once, then the
  // raw text is no longer needed (the textarea keeps its own copy).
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

    // Yield one frame so the “đang cập nhật” hint paints before JSON.parse.
    const timer = window.setTimeout(() => {
      if (parseToken.current !== token) return;
      try {
        const value = parseJsonText(debouncedText);
        if (parseToken.current === token) {
          setSource({ value });
          setParsed((previous) =>
            previous.error ? { result: previous.result, error: null } : previous,
          );
        }
      } catch (error) {
        if (parseToken.current !== token) return;
        setSource(null);
        setParsed({
          result: null,
          error:
            error instanceof JsonParseError
              ? error.message
              : "Chưa đọc được nội dung JSON này. Bạn kiểm tra lại cú pháp rồi dán lại nhé.",
        });
      } finally {
        if (parseToken.current === token) setParsing(false);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [debouncedText, inputMode]);

  // Flattening runs outside render and yields between chunks, so a large JSON
  // body never freezes the textarea.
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

    buildJsonTableAsync(source.value, mode, { signal: controller.signal })
      .then((result) => {
        if (buildToken.current !== token) return;
        setParsed({ result, error: null });
      })
      .catch((error) => {
        if (buildToken.current !== token || error instanceof AbortedError) return;
        setParsed({
          result: null,
          error: "Chưa đọc được nội dung JSON này. Bạn kiểm tra lại cú pháp rồi dán lại nhé.",
        });
      })
      .finally(() => {
        if (buildToken.current === token) setParsing(false);
      });

    return () => controller.abort();
  }, [source, mode]);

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
    () => (result ? buildJsonTableData(result, columns, visibleRows) : null),
    [result, columns, visibleRows],
  );

  const hasData = Boolean(result && result.rows.length > 0 && activeColumns.length > 0);

  function handleTextChange(value: string) {
    setText(value);
    setFileError(null);
    setSourceLabel(value.trim() ? "JSON dán trực tiếp" : null);
  }

  async function handleFiles(files: File[]) {
    if (!files.length || busy) return;
    const file = files[0];
    const lowerName = file.name.toLowerCase();

    if (
      !lowerName.endsWith(".json") &&
      !lowerName.endsWith(".txt") &&
      file.type !== "application/json"
    ) {
      setFileError(
        `File “${file.name}” không phải file JSON. BinnaKit nhận file .json hoặc .txt chứa nội dung JSON; bạn kiểm tra lại giúp mình nhé.`,
      );
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setFileError(
        `File “${file.name}” lớn hơn 25 MB nên có thể làm trình duyệt chậm. Bạn chia nhỏ dữ liệu rồi thử lại nhé.`,
      );
      return;
    }

    setBusy(true);
    setReading(true);
    setFileError(null);
    try {
      const raw = await file.text();
      // Parse right away, then drop the raw body: only the parsed value stays.
      const value = parseJsonText(raw);
      parseToken.current += 1;
      setInputMode("file");
      setText("");
      setSource({ value });
      setSourceLabel(`${file.name} · ${formatFileSize(file.size)}`);
    } catch (error) {
      setSource(null);
      setInputMode("file");
      setText("");
      if (error instanceof JsonParseError) {
        setFileError(error.message);
      } else {
        setFileError(
          "Chưa đọc được file này. Bạn thử mở file bằng Notepad rồi copy nội dung dán vào khung bên cạnh nhé.",
        );
      }
    } finally {
      setBusy(false);
      setReading(false);
    }
  }

  function loadSample() {
    setInputMode("paste");
    setText(SAMPLE_ORDER_JSON);
    setSourceLabel(SAMPLE_ORDER_LABEL);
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
    setMode("flat");
    setColumns([]);
  }

  function updateColumn(key: string, patch: Partial<JsonColumnSelection>) {
    setColumns((previous) =>
      previous.map((column) => (column.key === key ? { ...column, ...patch } : column)),
    );
  }

  function selectAllColumns(selected: boolean) {
    setColumns((previous) => previous.map((column) => ({ ...column, selected })));
  }

  const downloadCsv = useCallback(() => {
    if (!result || !hasData) return;
    const csv = buildJsonCsv(result, columns);
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), `json-sang-excel_${fileStamp()}.csv`);
  }, [result, hasData, columns]);

  const previewRows = preview ? preview.rows : [];

  return (
    <div>
      <div className="flex justify-center">
        <TrustBadge message={PRIVACY_MESSAGE} className="mb-4 text-center" />
      </div>

      {/* Input mode tabs */}
      <div
        className="mx-auto flex max-w-md rounded-2xl border border-slate-200 bg-slate-50 p-1"
        role="tablist"
        aria-label="Cách nhập JSON"
      >
        <button
          type="button"
          role="tab"
          aria-selected={inputMode === "paste"}
          onClick={() => setInputMode("paste")}
          className={cn(
            "focus-ring flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition",
            inputMode === "paste"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-500 hover:text-slate-800",
          )}
        >
          Dán JSON
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={inputMode === "file"}
          onClick={() => setInputMode("file")}
          className={cn(
            "focus-ring flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition",
            inputMode === "file"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-500 hover:text-slate-800",
          )}
        >
          Tải file .json
        </button>
      </div>

      {inputMode === "paste" ? (
        <div className="mt-5">
          <label htmlFor="json-input" className="text-sm font-semibold text-slate-700">
            Dán nội dung JSON vào đây (Ctrl + V)
          </label>
          <textarea
            id="json-input"
            value={text}
            onChange={(event) => handleTextChange(event.target.value)}
            rows={8}
            spellCheck={false}
            placeholder={'[\n  {\n    "ma_don": "DH-001",\n    "customer": { "name": "Công ty Minh Phát" },\n    "line_items": [{ "sku": "VT-001", "quantity": 2, "amount": 144000 }]\n  }\n]'}
            className="focus-ring mt-1.5 w-full resize-y rounded-2xl border border-slate-300 bg-white px-4 py-3 font-mono text-xs leading-6 text-slate-800 placeholder:text-slate-300 sm:text-sm"
          />
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Dán cả đoạn JSON bắt đầu bằng dấu <code className="font-mono">[</code> hoặc{" "}
            <code className="font-mono">{"{"}</code>. Nếu JSON nằm trong trường{" "}
            <code className="font-mono">data</code>, <code className="font-mono">items</code> hay{" "}
            <code className="font-mono">results</code>, BinnaKit tự tìm danh sách chính.
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={loadSample}
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Dùng thử dữ liệu đơn hàng mẫu
            </button>
            {text ? (
              <button
                type="button"
                onClick={resetAll}
                className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Xóa nội dung
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="mt-5">
          <Dropzone
            onFiles={handleFiles}
            busy={busy}
            title="Kéo thả file JSON vào đây"
            subtitle="Hoặc bấm vào khung để chọn file từ máy tính"
            accept=".json,.txt,application/json,text/plain"
            formats={[".JSON"]}
            hint="File xuất từ API, phần mềm bán hàng hoặc Google Sheets đều dùng được"
            busyLabel="Đang đọc file JSON, bạn chờ một chút nhé..."
          />
          <div className="mt-3 flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={loadSample}
              className="focus-ring inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Dùng thử dữ liệu đơn hàng mẫu
            </button>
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
        <p className="mt-4 flex items-center gap-2 text-sm font-medium text-emerald-700" role="status">
          <Sparkles className="h-4 w-4 animate-pulse" aria-hidden="true" />
          Đang cập nhật bảng xem trước...
        </p>
      ) : null}

      {!isUpdating && parseError ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">JSON chưa đúng cú pháp</p>
            <p className="mt-1 leading-6">{parseError}</p>
            <p className="mt-2 text-xs leading-5 text-rose-700">
              Mẹo: bấm “Dùng thử dữ liệu đơn hàng mẫu” để xem một đoạn JSON đúng cú pháp.
            </p>
          </div>
        </div>
      ) : null}

      {!text.trim() && !source && !fileError && !parseError && !busy ? (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
          <div>
            <p className="font-semibold text-slate-900">Bảng xem trước sẽ hiện ở đây</p>
            <p className="mt-1 leading-6">
              Bạn dán JSON hoặc kéo thả file .json. Muốn xem ngay cách hoạt động, bấm “Dùng thử dữ
              liệu đơn hàng mẫu” — bảng sẽ tách được cả khách hàng lẫn từng món hàng.
            </p>
          </div>
        </div>
      ) : null}

      {result ? (
        <section id="ket-qua-json" className="mt-8 animate-fade-in-up" aria-labelledby="ket-qua-json-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="ket-qua-json-title" className="text-xl font-bold text-slate-900">
                Bảng dữ liệu từ JSON
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {sourceLabel ?? "Kết quả chuyển đổi"}
                {result.rootKey ? ` · Danh sách chính: ${result.rootKey}` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="focus-ring inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Làm lại từ đầu
            </button>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Bản ghi gốc
              </dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                {result.sourceRecordCount}
              </dd>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Dòng sau chuyển
              </dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                {result.rows.length}
              </dd>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Cột đang chọn
              </dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                {activeColumns.length}
                <span className="text-base font-medium text-slate-400">/{result.columns.length}</span>
              </dd>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-emerald-700">
                Cách chuyển
              </dt>
              <dd className="mt-1 text-base font-bold leading-tight text-emerald-900">
                {mode === "explode" ? "Tách chi tiết" : "Mỗi bản ghi một dòng"}
              </dd>
            </div>
          </dl>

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

          {/* Flatten mode */}
          <div className="mt-5">
            <p className="text-sm font-semibold text-slate-700">Chọn cách chuyển dữ liệu</p>
            <div
              className="mt-2 grid gap-2 sm:grid-cols-2"
              role="tablist"
              aria-label="Cách chuyển JSON thành bảng"
            >
              {MODE_ITEMS.map((item) => {
                const active = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMode(item.id)}
                    className={cn(
                      "focus-ring rounded-2xl border p-3.5 text-left transition",
                      active
                        ? "border-emerald-300 bg-emerald-50 ring-1 ring-inset ring-emerald-200"
                        : "border-slate-200 bg-white hover:border-slate-300",
                    )}
                  >
                    <span className={cn("block text-sm font-bold", active ? "text-emerald-900" : "text-slate-800")}>
                      {item.title}
                    </span>
                    <span className={cn("mt-1 block text-xs leading-5", active ? "text-emerald-800" : "text-slate-500")}>
                      {item.hint}
                    </span>
                  </button>
                );
              })}
            </div>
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
                      ? "border-emerald-200 bg-white"
                      : "border-slate-200 bg-slate-50/60 opacity-70",
                  )}
                >
                  <input
                    id={`json-column-${index}`}
                    type="checkbox"
                    checked={column.selected}
                    onChange={(event) => updateColumn(column.key, { selected: event.target.checked })}
                    className="focus-ring mt-2 h-4 w-4 shrink-0 rounded border-slate-300 text-emerald-600"
                  />
                  <div className="min-w-0 flex-1">
                    <label htmlFor={`json-column-${index}`} className="sr-only">
                      Chọn cột {column.key}
                    </label>
                    <input
                      type="text"
                      value={column.header}
                      onChange={(event) => updateColumn(column.key, { header: event.target.value })}
                      aria-label={`Đổi tên cột ${column.key}`}
                      className="focus-ring w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-800"
                    />
                    <p className="mt-1 truncate font-mono text-[11px] text-slate-400" title={column.key}>
                      {column.key}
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
              onExport={() => exportJsonTableToExcel(result, columns)}
              disabled={!hasData}
            />
            <button
              type="button"
              onClick={() => run("csv", downloadCsv)}
              disabled={!hasData || isPending("csv")}
              aria-busy={isPending("csv")}
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-white px-5 py-3 text-sm font-semibold text-emerald-700 shadow-sm transition hover:border-emerald-400 hover:bg-emerald-50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending("csv") ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              {isPending("csv") ? "Đang tạo file CSV..." : "Tải CSV (.csv)"}
            </button>
            <CopyToClipboardButton
              getText={() => buildJsonTsv(result, columns)}
              label="Copy bảng để dán vào Excel"
              disabled={!hasData}
            />
          </div>

          {!result.rows.length ? (
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <p>
                Danh sách JSON này chưa có bản ghi nào nên chưa có bảng để tải. Bạn kiểm tra lại dữ
                liệu hoặc thử một file khác nhé.
              </p>
            </div>
          ) : null}

          {result.rows.length > 0 ? (
            <>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Ô số được giữ đúng kiểu số để tính toán trong Excel
                </span>
                {result.rows.length > PREVIEW_LIMIT ? (
                  <span>
                    Đang xem {previewRows.length}/{result.rows.length} dòng đầu, file tải về có đủ dữ liệu.
                  </span>
                ) : null}
              </div>

              <div className="mt-2 max-h-[480px] overflow-auto rounded-2xl border border-slate-200 bg-white">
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
                    {previewRows.map((row, rowIndex) => (
                      <tr key={rowIndex} className="border-b border-slate-100 last:border-b-0">
                        <td className="border-r border-slate-100 px-2 py-2.5 text-center tabular-nums text-slate-400">
                          {rowIndex + 1}
                        </td>
                        {row.map((cell, colIndex) => {
                          const textCell = jsonCellToText(cell);
                          return (
                            <td
                              key={colIndex}
                              className={cn(
                                "max-w-[280px] px-3 py-2.5 align-top leading-6 text-slate-700",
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
                    ))}
                  </tbody>
                </table>
              </div>

              <ShowMoreRows
                shown={previewRows.length}
                total={result.rows.length}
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

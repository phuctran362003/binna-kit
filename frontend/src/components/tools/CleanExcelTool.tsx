"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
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
import { TrustBadge } from "@/components/ui/TrustBadge";
import { cn } from "@/lib/cn";
import { cleanTableAsync, cleanTableToTsv } from "@/lib/clean/clean-table";
import { exportCleanTableToExcel } from "@/lib/clean/export-excel";
import { parsePastedTableAsync } from "@/lib/clean/parse-table";
import { readTableFromFile } from "@/lib/clean/read-workbook";
import { SAMPLE_CLEAN_TSV } from "@/lib/clean/samples";
import {
  DEFAULT_CLEAN_OPTIONS,
  type CleanOptions,
  type CleanTableInput,
  type CleanTableResult,
} from "@/lib/clean/types";

type Mode = "paste" | "file";

const OPTION_ITEMS: { key: keyof CleanOptions; label: string; hint: string }[] = [
  {
    key: "convertFont",
    label: "Sửa lỗi font TCVN3 / VNI",
    hint: "Tự nhận diện chữ bị lỗi mã cũ và chuyển về tiếng Việt Unicode.",
  },
  {
    key: "trimSpaces",
    label: "Xóa khoảng trắng thừa",
    hint: "Bỏ khoảng trắng ở đầu, cuối ô và gộp nhiều khoảng trắng liền nhau.",
  },
  {
    key: "normalizeNames",
    label: "Chuẩn hóa tên riêng",
    hint: "Viết hoa chữ đầu mỗi từ: “trÇn v¨n an” → “Trần Văn An”.",
  },
  {
    key: "normalizePhones",
    label: "Chuẩn hóa số điện thoại",
    hint: "Bỏ gạch nối, đổi +84 thành 0, nhóm số cho dễ đọc.",
  },
  {
    key: "normalizeTaxIds",
    label: "Chuẩn hóa mã số thuế",
    hint: "Giữ 10 hoặc 13 chữ số, mã 13 số có dạng 0123456789-001.",
  },
  {
    key: "normalizeDates",
    label: "Đưa ngày tháng về DD/MM/YYYY",
    hint: "Nhận diện cột ngày và đổi 1990-05-12, 12.5.90… về 12/05/1990.",
  },
  {
    key: "removeEmptyRows",
    label: "Xóa dòng trống",
    hint: "Bỏ những dòng không có dữ liệu để bảng gọn hơn.",
  },
];

const PREVIEW_LIMIT = 200;
const PREVIEW_STEP = 400;

export function CleanExcelTool() {
  const [mode, setMode] = useState<Mode>("paste");
  const [pasteText, setPasteText] = useState("");
  const [sourceTable, setSourceTable] = useState<CleanTableInput | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string | null>(null);
  const [options, setOptions] = useState<CleanOptions>(DEFAULT_CLEAN_OPTIONS);
  const [result, setResult] = useState<CleanTableResult | null>(null);
  const [cleaning, setCleaning] = useState(false);
  const [visibleRows, setVisibleRows] = useState(PREVIEW_LIMIT);
  const [readPercent, setReadPercent] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { isPending, run } = useClickFeedback<"clean" | "sample">();
  const dropzoneRef = useRef<HTMLDivElement>(null);
  const cleanToken = useRef(0);

  // Cleaning runs off the render path and in chunks so big sheets never freeze
  // the page. A newer source/option change cancels the previous run.
  useEffect(() => {
    const token = cleanToken.current + 1;
    cleanToken.current = token;

    if (!sourceTable) {
      setResult(null);
      setCleaning(false);
      return;
    }

    const controller = new AbortController();
    setCleaning(true);

    cleanTableAsync(sourceTable, options, { signal: controller.signal })
      .then((value) => {
        if (cleanToken.current !== token) return;
        setResult(value);
        setVisibleRows(PREVIEW_LIMIT);
      })
      .catch(() => {
        // Cancelled by a newer run: keep the previous result on screen.
      })
      .finally(() => {
        if (cleanToken.current === token) setCleaning(false);
      });

    return () => controller.abort();
  }, [sourceTable, options]);

  const changedCells = useMemo(() => {
    const map = new Map<string, string>();
    if (!result) return map;
    for (const change of result.changes) {
      map.set(`${change.row}:${change.col}`, change.before);
    }
    return map;
  }, [result]);

  async function applyPastedText(text: string) {
    const parsed = await parsePastedTableAsync(text);
    if (!parsed.headers.length) {
      setSourceTable(null);
      setError("Chưa thấy dữ liệu trong khung dán. Bạn copy lại bảng từ Excel rồi dán vào nhé.");
      return;
    }
    setError(null);
    setResult(null);
    setSourceTable({ headers: parsed.headers, rows: parsed.rows });
    setSourceLabel("Dữ liệu dán từ Excel");
  }

  async function handleFiles(files: File[]) {
    if (!files.length || busy) return;
    const file = files[0];
    setBusy(true);
    setError(null);
    setReadPercent(null);

    try {
      const parsed = await readTableFromFile(file, {
        onProgress: (done, total) => setReadPercent(total > 0 ? Math.round((done / total) * 100) : null),
      });
      if (!parsed.headers.length) {
        setSourceTable(null);
        setError(
          "File này không có dữ liệu hoặc đang trống. Bạn kiểm tra lại file rồi thử lần nữa nhé.",
        );
        return;
      }
      setResult(null);
      setSourceTable({ headers: parsed.headers, rows: parsed.rows });
      setSourceLabel(`${file.name} · ${parsed.rows.length} dòng · ${parsed.headers.length} cột`);
    } catch {
      setSourceTable(null);
      setError(
        "Chưa đọc được file này. BinnaKit nhận file .xlsx và .csv; với file .xls hoặc PDF, bạn mở bằng Excel rồi lưu lại thành .xlsx nhé.",
      );
    } finally {
      setBusy(false);
      setReadPercent(null);
    }
  }

  async function loadSample() {
    setMode("paste");
    setPasteText(SAMPLE_CLEAN_TSV);
    setError(null);
    const parsed = await parsePastedTableAsync(SAMPLE_CLEAN_TSV);
    setResult(null);
    setSourceTable({ headers: parsed.headers, rows: parsed.rows });
    setSourceLabel("Dữ liệu mẫu: bảng nhân sự bị lỗi font TCVN3");
  }

  function resetAll() {
    setPasteText("");
    setSourceTable(null);
    setSourceLabel(null);
    setError(null);
  }

  function toggleOption(key: keyof CleanOptions) {
    setOptions((previous) => ({ ...previous, [key]: !previous[key] }));
  }

  const previewRows = result ? result.rows.slice(0, visibleRows) : [];

  return (
    <div>
      <div className="flex justify-center">
        <TrustBadge className="mb-4" />
      </div>

      {/* Mode tabs */}
      <div
        className="mx-auto flex max-w-md rounded-2xl border border-slate-200 bg-slate-50 p-1"
        role="tablist"
        aria-label="Cách nhập dữ liệu"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "paste"}
          onClick={() => setMode("paste")}
          className={cn(
            "focus-ring flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition",
            mode === "paste" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800",
          )}
        >
          Dán từ Excel
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "file"}
          onClick={() => setMode("file")}
          className={cn(
            "focus-ring flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition",
            mode === "file" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800",
          )}
        >
          Tải file .xlsx / .csv
        </button>
      </div>

      {mode === "paste" ? (
        <div className="mt-5">
          <label htmlFor="paste-input" className="text-sm font-semibold text-slate-700">
            Copy bảng trong Excel rồi dán vào đây (Ctrl + V)
          </label>
          <textarea
            id="paste-input"
            value={pasteText}
            onChange={(event) => setPasteText(event.target.value)}
            rows={7}
            placeholder={"Họ và tên\tĐiện thoại\tMã số thuế\tNgày sinh\nNguyễn Văn An\t0912345678\t0101234567\t12/05/1990"}
            className="focus-ring mt-1.5 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 font-mono text-sm leading-6 text-slate-800 placeholder:text-slate-300"
          />
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => run("clean", () => applyPastedText(pasteText))}
              disabled={!pasteText.trim() || isPending("clean")}
              aria-busy={isPending("clean")}
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending("clean") ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              {isPending("clean") ? "Đang làm sạch..." : "Làm sạch dữ liệu"}
            </button>
            <button
              type="button"
              onClick={() => run("sample", loadSample)}
              disabled={isPending("sample")}
              aria-busy={isPending("sample")}
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending("sample") ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              {isPending("sample") ? "Đang nạp dữ liệu mẫu..." : "Dùng thử dữ liệu mẫu"}
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Dòng đầu tiên nên là tên cột (Họ tên, Điện thoại, Mã số thuế, Ngày sinh…). Công cụ dựa
            vào tên cột để biết cách làm sạch từng cột.
          </p>
        </div>
      ) : (
        <div className="mt-5" ref={dropzoneRef}>
          <Dropzone
            onFiles={handleFiles}
            busy={busy}
            title="Kéo thả file Excel (.xlsx) hoặc .csv vào đây"
            subtitle="Hoặc bấm vào khung để chọn file từ máy tính"
            accept=".xlsx,.xlsm,.csv,.txt,.tsv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
            formats={[".XLSX", ".CSV"]}
            hint="Đọc sheet đầu tiên trong file, tối đa 5.000 dòng"
            busyLabel="Đang đọc file, bạn chờ một chút nhé..."
          />
          <div className="mt-3 flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={() => run("sample", loadSample)}
              disabled={isPending("sample")}
              aria-busy={isPending("sample")}
              className="focus-ring inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending("sample") ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              {isPending("sample") ? "Đang nạp dữ liệu mẫu..." : "Dùng thử dữ liệu mẫu"}
            </button>
          </div>
        </div>
      )}

      {/* Options */}
      <fieldset className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
        <legend className="px-1 text-sm font-semibold text-slate-700">Chọn việc cần làm sạch</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {OPTION_ITEMS.map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-start gap-2.5 rounded-xl bg-white/70 p-2.5 ring-1 ring-inset ring-slate-100 hover:bg-white"
            >
              <input
                type="checkbox"
                checked={options[item.key]}
                onChange={() => toggleOption(item.key)}
                className="focus-ring mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600"
              />
              <span>
                <span className="block text-sm font-semibold text-slate-700">{item.label}</span>
                <span className="mt-0.5 block text-xs leading-5 text-slate-500">{item.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {error ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      ) : null}

      {busy ? (
        <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900" role="status" aria-live="polite">
          {readPercent !== null
            ? `Đang đọc file (${readPercent}%), bạn chờ một chút nhé...`
            : "Đang đọc file và làm sạch dữ liệu, bạn chờ một chút nhé..."}
        </div>
      ) : null}

      {cleaning && !result ? (
        <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900" role="status" aria-live="polite">
          Đang làm sạch dữ liệu, bạn chờ một chút nhé...
        </div>
      ) : null}

      {!result && !busy && !cleaning ? (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
          <div>
            <p className="font-semibold text-slate-900">Kết quả sẽ hiện ở đây</p>
            <p className="mt-1 leading-6">
              Bạn dán bảng từ Excel hoặc tải file .xlsx, sau đó bấm “Làm sạch dữ liệu”. Muốn xem
              trước, bấm “Dùng thử dữ liệu mẫu” để thấy một bảng bị lỗi font TCVN3 được sửa như thế
              nào.
            </p>
          </div>
        </div>
      ) : null}

      {result ? (
        <section id="ket-qua" className="mt-8 animate-fade-in-up" aria-labelledby="ket-qua-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="ket-qua-title" className="text-xl font-bold text-slate-900">
                Dữ liệu đã làm sạch
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {sourceLabel ?? "Kết quả làm sạch"} · Ô màu vàng là ô đã được sửa, rê chuột để xem
                nội dung cũ.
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
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Số dòng</dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                {result.rows.length}
              </dd>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Ô đã sửa
              </dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums text-emerald-700">
                {result.changedCellCount}
              </dd>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Dòng có thay đổi
              </dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                {result.changedRowCount}
              </dd>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-emerald-700">
                Font phát hiện
              </dt>
              <dd className="mt-1 text-base font-bold leading-tight text-emerald-900">
                {result.charset === "tcvn3"
                  ? "TCVN3"
                  : result.charset === "vni"
                    ? "VNI"
                    : "Không có lỗi font"}
              </dd>
            </div>
          </dl>

          {result.removedRows > 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              Đã bỏ {result.removedRows} dòng trống.
            </p>
          ) : null}

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ExcelExportButton onExport={() => exportCleanTableToExcel(result)} />
            <CopyToClipboardButton getText={() => cleanTableToTsv(result)} />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-sm bg-amber-100 ring-1 ring-amber-300" />
              Ô đã sửa
            </span>
            <span>{result.changedCellCount} ô thay đổi</span>
            {result.rows.length > PREVIEW_LIMIT ? (
              <span>
                Đang xem {previewRows.length}/{result.rows.length} dòng đầu, file tải về có đủ dữ liệu.
              </span>
            ) : null}
            {cleaning ? <span className="text-emerald-600">Đang cập nhật kết quả…</span> : null}
          </div>

          <div className="mt-2 max-h-[460px] overflow-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full border-collapse text-sm">
              <thead className="sticky top-0 z-10 bg-slate-50">
                <tr>
                  <th className="w-12 border-b border-r border-slate-200 px-2 py-3 text-center font-semibold text-slate-500">
                    #
                  </th>
                  {result.headers.map((header, index) => (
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
                      const before = changedCells.get(`${rowIndex}:${colIndex}`);
                      const changed = before !== undefined;
                      return (
                        <td
                          key={colIndex}
                          title={changed ? `Trước khi sửa: ${before}` : undefined}
                          className={cn(
                            "px-3 py-2.5 align-top leading-6 text-slate-700",
                            changed && "bg-amber-50 text-amber-950",
                          )}
                        >
                          {changed && before.trim() ? (
                            <span className="block text-[11px] leading-4 text-amber-600 line-through">
                              {before}
                            </span>
                          ) : null}
                          {cell || <span className="text-slate-300">—</span>}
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

          {result.changedCellCount === 0 ? (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>Dữ liệu của bạn đã sạch sẵn, không phát hiện lỗi nào cần sửa.</p>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}

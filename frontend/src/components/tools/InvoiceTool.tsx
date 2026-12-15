"use client";

import { useCallback, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, RotateCcw } from "@/components/icons/HandIcons";
import { AdSlot } from "@/components/ads/AdSlot";
import { CopyToClipboardButton } from "@/components/tools/CopyToClipboardButton";
import { Dropzone } from "@/components/tools/Dropzone";
import { ExcelExportButton } from "@/components/tools/ExcelExportButton";
import { InvoiceTable } from "@/components/tools/InvoiceTable";
import { SampleDataButton } from "@/components/tools/SampleDataButton";
import { TrustBadge } from "@/components/ui/TrustBadge";
import { formatVnd } from "@/lib/format";
import { exportInvoicesToExcel } from "@/lib/invoice/export-excel";
import { processInvoiceFiles } from "@/lib/invoice/read-invoices";
import { mergeInvoiceRows } from "@/lib/invoice/sort";
import { buildInvoiceTsv } from "@/lib/invoice/to-tsv";
import type { InvoiceRecord, ProcessInvoicesResult, SkippedFile } from "@/lib/invoice/types";
import { cn } from "@/lib/cn";

type Progress = { done: number; total: number };

const EMPTY_DATA: ProcessInvoicesResult = {
  rows: [],
  skipped: [],
  duplicateCount: 0,
  validFileCount: 0,
};

function sumMoney(rows: InvoiceRecord[], key: "amountBeforeTax" | "taxAmount" | "totalPayment"): number {
  return rows.reduce((sum, row) => {
    const value = row[key];
    return sum + (typeof value === "number" ? value : 0);
  }, 0);
}

function SkippedNotice({ skipped }: { skipped: SkippedFile[] }) {
  if (!skipped.length) return null;
  const preview = skipped.slice(0, 4);
  const remaining = skipped.length - preview.length;

  return (
    <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-amber-900">
            {skipped.length} file được bỏ qua, các file hợp lệ vẫn được xử lý bình thường
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-amber-800">
            {preview.map((file, index) => (
              <li key={`${file.fileName}-${index}`} className="break-words">
                <span className="font-medium">{file.fileName}</span> — {file.reason}
              </li>
            ))}
          </ul>
          {remaining > 0 ? (
            <p className="mt-2 text-sm text-amber-800">… và {remaining} file khác cũng được bỏ qua.</p>
          ) : null}
          <p className="mt-2 text-xs text-amber-700">
            Mẹo: chỉ cần kéo thả file .xml hoặc .zip tải từ cổng Thuế là được.
          </p>
        </div>
      </div>
    </div>
  );
}

export function InvoiceTool() {
  const [data, setData] = useState<ProcessInvoicesResult>(EMPTY_DATA);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<Progress>({ done: 0, total: 0 });
  const [hasProcessed, setHasProcessed] = useState(false);
  const [fatalError, setFatalError] = useState<string | null>(null);

  const handleFiles = useCallback(
    async (files: File[]) => {
      if (!files.length || busy) return;
      setBusy(true);
      setFatalError(null);
      setProgress({ done: 0, total: files.length });

      try {
        const result = await processInvoiceFiles(files, {
          onProgress: (done, total) => setProgress({ done, total }),
        });

        setData((previous) => {
          const merged = mergeInvoiceRows(previous.rows, result.rows);
          return {
            rows: merged.rows,
            skipped: [...previous.skipped, ...result.skipped],
            duplicateCount: previous.duplicateCount + result.duplicateCount + merged.duplicates,
            validFileCount: previous.validFileCount + result.validFileCount,
          };
        });
        setHasProcessed(true);
      } catch {
        setFatalError("Chưa đọc được file lần này. Bạn thử bấm lại hoặc chọn file khác nhé.");
      } finally {
        setBusy(false);
      }
    },
    [busy],
  );

  const totals = useMemo(
    () => ({
      amountBeforeTax: sumMoney(data.rows, "amountBeforeTax"),
      taxAmount: sumMoney(data.rows, "taxAmount"),
      totalPayment: sumMoney(data.rows, "totalPayment"),
    }),
    [data.rows],
  );

  const percent =
    progress.total > 0 ? Math.min(100, Math.round((progress.done / progress.total) * 100)) : 0;

  function resetAll() {
    setData(EMPTY_DATA);
    setHasProcessed(false);
    setFatalError(null);
    setProgress({ done: 0, total: 0 });
  }

  return (
    <div>
      <div className="flex justify-center">
        <TrustBadge className="mb-4" />
      </div>

      <Dropzone onFiles={handleFiles} busy={busy} />

      <div className="mt-4 flex flex-col items-center gap-4">
        <SampleDataButton onFiles={handleFiles} disabled={busy} />
      </div>

      {busy ? (
        <div
          className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center justify-between gap-3 text-sm font-medium text-emerald-900">
            <span>
              {progress.total > 0
                ? `Đang đọc hóa đơn (${progress.done}/${progress.total} file)...`
                : "Đang mở file nén và tìm hóa đơn bên trong..."}
            </span>
            {progress.total > 0 ? <span className="tabular-nums">{percent}%</span> : null}
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-emerald-100">
            <div
              className={cn(
                "h-full rounded-full bg-emerald-600 transition-all duration-200",
                progress.total === 0 && "w-1/3 animate-pulse",
              )}
              style={progress.total > 0 ? { width: `${percent}%` } : undefined}
            />
          </div>
        </div>
      ) : null}

      {fatalError ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>{fatalError}</p>
        </div>
      ) : null}

      {hasProcessed && data.rows.length > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Đọc xong {data.rows.length} hóa đơn
          </span>
          {data.duplicateCount > 0 ? (
            <span
              className="chip border-amber-200 bg-amber-50 text-amber-700"
              title="Cùng số hóa đơn, cùng ngày và cùng người bán"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Đã bỏ {data.duplicateCount} hóa đơn trùng
            </span>
          ) : null}
        </div>
      ) : null}

      <SkippedNotice skipped={data.skipped} />

      {hasProcessed && !busy && data.rows.length === 0 ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
          <div>
            <p className="font-semibold text-slate-900">Chưa tìm thấy hóa đơn hợp lệ nào</p>
            <p className="mt-1 leading-6">
              Có thể file bạn chọn không phải hóa đơn điện tử XML. Bạn thử bấm{" "}
              <span className="font-medium">“Dùng thử với 3 hóa đơn mẫu”</span> để xem ví dụ, hoặc
              tải lại file XML/ZIP từ cổng Thuế nhé.
            </p>
          </div>
        </div>
      ) : null}

      {data.rows.length > 0 ? (
        <section id="ket-qua" className="mt-8 animate-fade-in-up" aria-labelledby="ket-qua-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="ket-qua-title" className="text-xl font-bold text-slate-900">
                Bảng kê hóa đơn
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Kiểm tra lại số liệu, sau đó tải Excel hoặc copy dán thẳng vào bảng kê của bạn.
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
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Số hóa đơn</dt>
              <dd className="mt-1 text-2xl font-bold text-slate-900">{data.rows.length}</dd>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Tiền hàng chưa thuế
              </dt>
              <dd className="mt-1 text-base font-bold leading-tight tabular-nums text-slate-900 sm:text-lg">
                {formatVnd(totals.amountBeforeTax)} <span className="text-sm font-medium text-slate-500">đ</span>
              </dd>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Tiền thuế GTGT
              </dt>
              <dd className="mt-1 text-base font-bold leading-tight tabular-nums text-slate-900 sm:text-lg">
                {formatVnd(totals.taxAmount)} <span className="text-sm font-medium text-slate-500">đ</span>
              </dd>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-emerald-700">
                Tổng thanh toán
              </dt>
              <dd className="mt-1 text-base font-bold leading-tight tabular-nums text-emerald-900 sm:text-lg">
                {formatVnd(totals.totalPayment)} <span className="text-sm font-medium text-emerald-700">đ</span>
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ExcelExportButton onExport={() => exportInvoicesToExcel(data.rows)} />
            <CopyToClipboardButton getText={() => buildInvoiceTsv(data.rows)} />
          </div>

          <div className="mt-4">
            <InvoiceTable rows={data.rows} totals={totals} />
          </div>

          <AdSlot variant="in-article" className="mt-6" label="Quảng cáo sau bảng kê" />
        </section>
      ) : null}
    </div>
  );
}

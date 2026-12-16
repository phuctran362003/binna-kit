"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRightLeft,
  Banknote,
  CheckCircle2,
  ClipboardCopy,
  FileSpreadsheet,
  Languages,
  Loader2,
  RotateCcw,
  Sparkles,
} from "@/components/icons/HandIcons";
import { EmptyHint } from "@/components/ui/EmptyHint";
import { OptionChip } from "@/components/ui/OptionChip";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SummaryStats } from "@/components/ui/SummaryStats";
import { CopyToClipboardButton } from "@/components/tools/CopyToClipboardButton";
import { ExcelExportButton } from "@/components/tools/ExcelExportButton";
import { ShowMoreRows } from "@/components/tools/ShowMoreRows";
import { useClickFeedback } from "@/components/ui/useClickFeedback";
import { useDebouncedValue } from "@/components/ui/useDebouncedValue";
import { TrustBadge } from "@/components/ui/TrustBadge";
import { AbortedError } from "@/lib/async";
import { cn } from "@/lib/cn";
import { formatVnd } from "@/lib/format";
import {
  amountToWords,
  formatAmountInput,
  parseAmountInput,
  type CurrencyCode,
  type Language,
} from "@/lib/number-to-words";
import {
  buildWordsTsv,
  convertAmountLinesAsync,
  type ConvertLinesResult,
} from "@/lib/words/batch";
import { exportWordsToExcel } from "@/lib/words/export-excel";
import { SAMPLE_AMOUNT_TEXT, SAMPLE_AMOUNTS } from "@/lib/words/samples";

type Mode = "single" | "batch";

const PREVIEW_LIMIT = 100;
const PREVIEW_STEP = 300;

const CURRENCIES: { code: CurrencyCode; label: string }[] = [
  { code: "vnd", label: "VNĐ" },
  { code: "usd", label: "USD" },
  { code: "eur", label: "EUR" },
];

const SAMPLE_SINGLE = 12500000;

export function NumberToWordsTool() {
  const [mode, setMode] = useState<Mode>("single");
  const [language, setLanguage] = useState<Language>("vi");
  const [currency, setCurrency] = useState<CurrencyCode>("vnd");
  const [capitalize, setCapitalize] = useState(true);
  const [appendEven, setAppendEven] = useState(false);

  const [singleValue, setSingleValue] = useState("");
  const [batchText, setBatchText] = useState("");
  const [hasConverted, setHasConverted] = useState(false);
  const [batchResult, setBatchResult] = useState<ConvertLinesResult | null>(null);
  const [converting, setConverting] = useState(false);
  const [visibleRows, setVisibleRows] = useState(PREVIEW_LIMIT);
  const singleInputRef = useRef<HTMLInputElement>(null);
  const convertToken = useRef(0);
  const { isPending, run } = useClickFeedback<"convert" | "sample">();

  const options = useMemo(
    () => ({ language, currency, capitalize, appendEven }),
    [language, currency, capitalize, appendEven],
  );

  const singleAmount = useMemo(() => parseAmountInput(singleValue), [singleValue]);
  const singleWords = useMemo(
    () => (singleAmount === null ? "" : amountToWords(singleAmount, options)),
    [singleAmount, options],
  );

  // Batch conversion is deferred + chunked: typing in the textarea stays smooth
  // even with thousands of pasted lines.
  const debouncedBatchText = useDebouncedValue(batchText, 180);

  useEffect(() => {
    const token = convertToken.current + 1;
    convertToken.current = token;

    if (!hasConverted || !debouncedBatchText.trim()) {
      setBatchResult(null);
      setConverting(false);
      return;
    }

    const controller = new AbortController();
    setConverting(true);

    convertAmountLinesAsync(debouncedBatchText, options, { signal: controller.signal })
      .then((value) => {
        if (convertToken.current !== token) return;
        setBatchResult(value);
        setVisibleRows(PREVIEW_LIMIT);
      })
      .catch((error) => {
        if (error instanceof AbortedError) return;
        if (convertToken.current === token) setBatchResult(null);
      })
      .finally(() => {
        if (convertToken.current === token) setConverting(false);
      });

    return () => controller.abort();
  }, [hasConverted, debouncedBatchText, options]);

  function handleSingleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    const digitsBefore = raw.slice(0, caret).replace(/\D/g, "").length;
    const formatted = formatAmountInput(raw);
    setSingleValue(formatted);

    window.requestAnimationFrame(() => {
      const element = singleInputRef.current;
      if (!element) return;
      let position = 0;
      let seen = 0;
      while (position < formatted.length && seen < digitsBefore) {
        if (/\d/.test(formatted[position])) seen += 1;
        position += 1;
      }
      element.setSelectionRange(position, position);
    });
  }

  function loadSample() {
    if (mode === "single") {
      setSingleValue(formatAmountInput(String(SAMPLE_SINGLE)));
      return;
    }
    setBatchText(SAMPLE_AMOUNT_TEXT);
    setHasConverted(true);
  }

  function switchMode(next: Mode) {
    setMode(next);
    if (next === "batch" && hasConverted && !batchText) {
      setHasConverted(false);
    }
  }

  const batchPreviewRows = batchResult ? batchResult.rows.slice(0, visibleRows) : [];

  return (
    <div>
      <div className="flex justify-center">
        <TrustBadge className="mb-4" />
      </div>

      {/* Mode tabs */}
      <div className="flex justify-center">
        <SegmentedControl
          label="Cách nhập số tiền"
          value={mode}
          onChange={switchMode}
          items={[
            { value: "single", label: "Một số tiền", icon: Banknote },
            { value: "batch", label: "Dán cả cột từ Excel", icon: ClipboardCopy },
          ]}
        />
      </div>

      {/* Options */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
        <div className="flex items-center gap-2">
          <Languages className="h-4 w-4 text-slate-400" aria-hidden="true" />
          <SegmentedControl
            label="Ngôn ngữ đọc số"
            value={language}
            onChange={setLanguage}
            items={[
              { value: "vi", label: "Tiếng Việt", icon: Languages },
              { value: "en", label: "English", icon: Languages },
            ]}
          />
        </div>

        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          <span className="text-slate-400">Tiền</span>
          <select
            value={currency}
            onChange={(event) => setCurrency(event.target.value as CurrencyCode)}
            aria-label="Đơn vị tiền"
            className="focus-ring rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-800"
          >
            {CURRENCIES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <OptionChip
          icon={Sparkles}
          label="Viết hoa đầu"
          hint="Viết hoa chữ đầu câu"
          checked={capitalize}
          onChange={() => setCapitalize((value) => !value)}
        />

        {language === "vi" ? (
          <OptionChip
            icon={CheckCircle2}
            label="Thêm “chẵn”"
            hint="Thêm chữ chẵn ở cuối câu"
            checked={appendEven}
            onChange={() => setAppendEven((value) => !value)}
          />
        ) : null}
      </div>

      {mode === "single" ? (
        <div className="mt-5">
          <label htmlFor="amount-input" className="text-sm font-semibold text-slate-700">
            Nhập số tiền cần đổi
          </label>
          <input
            id="amount-input"
            ref={singleInputRef}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={singleValue}
            onChange={handleSingleChange}
            placeholder="Ví dụ: 12.500.000"
            className="focus-ring mt-1.5 h-16 w-full rounded-2xl border border-slate-300 bg-white px-5 text-right text-3xl font-bold tabular-nums tracking-tight text-slate-900 placeholder:text-xl placeholder:font-normal placeholder:text-slate-300 sm:text-4xl"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-500">
              Gõ số bình thường, công cụ tự thêm dấu chấm phân cách nghìn.
            </p>
            <button
              type="button"
              onClick={loadSample}
              className="focus-ring inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Dùng số mẫu 12.500.000
            </button>
          </div>

          <div
            className={cn(
              "mt-4 rounded-2xl border p-5 transition sm:p-6",
              singleWords
                ? "border-brand-200 bg-brand-50"
                : "border-slate-200 bg-white",
            )}
            aria-live="polite"
          >
            {singleWords ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wide text-brand-700">
                    Đọc là
                  </span>
                  <CopyToClipboardButton
                    getText={() => singleWords}
                    label="Copy câu chữ"
                    className="border-brand-300 px-3 py-1.5 text-xs"
                  />
                </div>
                <p className="mt-2 text-xl font-bold leading-8 text-brand-950 sm:text-2xl sm:leading-9">
                  {singleWords}
                </p>
                <p className="mt-2 text-sm text-brand-700">
                  Số tiền: <span className="font-semibold tabular-nums">{formatVnd(singleAmount ?? 0)}</span>{" "}
                  {currency === "vnd" ? "đ" : currency === "usd" ? "USD" : "EUR"}
                </p>
              </>
            ) : (
              <p className="text-center text-sm text-slate-400">
                Nhập số tiền ở trên, câu chữ sẽ hiện ra ngay tại đây.
              </p>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-slate-600">Ví dụ nhanh:</span>
            {SAMPLE_AMOUNTS.slice(0, 4).map((amount) => (
              <button
                key={amount}
                type="button"
                onClick={() => setSingleValue(formatAmountInput(String(amount)))}
                className="focus-ring rounded-full border border-slate-200 bg-white px-2.5 py-1 font-semibold tabular-nums text-slate-600 hover:border-brand-300 hover:text-brand-700"
              >
                {formatVnd(amount)}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-5">
          <label htmlFor="batch-input" className="text-sm font-semibold text-slate-700">
            Dán cột số tiền từ Excel (mỗi dòng một số)
          </label>
          <textarea
            id="batch-input"
            value={batchText}
            onChange={(event) => setBatchText(event.target.value)}
            rows={7}
            placeholder={"1.250.000\n8.500.000\n12.500.000\n..."}
            className="focus-ring mt-1.5 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 font-mono text-base leading-7 text-slate-800 placeholder:text-slate-300"
          />

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => run("convert", () => setHasConverted(true))}
              disabled={!batchText.trim() || isPending("convert")}
              aria-busy={isPending("convert")}
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending("convert") ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ArrowRightLeft className="h-4 w-4" aria-hidden="true" />
              )}
              {isPending("convert") ? "Đang đổi..." : "Đổi tất cả"}
            </button>
            <button
              type="button"
              onClick={() => run("sample", loadSample)}
              disabled={isPending("sample")}
              aria-busy={isPending("sample")}
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl border border-brand-200 bg-white px-4 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending("sample") ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              {isPending("sample") ? "Đang nạp số mẫu..." : "Dùng thử 7 số tiền mẫu"}
            </button>
            {batchText ? (
              <button
                type="button"
                onClick={() => {
                  setBatchText("");
                  setHasConverted(false);
                }}
                className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Xóa nội dung
              </button>
            ) : null}
          </div>

          <p className="mt-2 text-xs text-slate-500">
            Mẹo: bạn có thể copy nguyên cột trong Excel rồi dán — kể cả dòng có chữ đi kèm như
            “Tiền lương 15.000.000”.
          </p>

          {converting ? (
            <p className="mt-2 text-sm font-medium text-brand-700" role="status" aria-live="polite">
              Đang đổi số tiền, bạn chờ một chút nhé...
            </p>
          ) : null}

          {batchResult ? (
            <section id="ket-qua" className="mt-6 animate-fade-in-up" aria-labelledby="ket-qua-title">
              <h2
                id="ket-qua-title"
                className="flex items-center gap-2 text-lg font-bold text-slate-900"
              >
                <FileSpreadsheet className="h-5 w-5 text-brand-600" aria-hidden="true" />
                Kết quả đổi số thành chữ
              </h2>

              <SummaryStats
                className="mt-3"
                stats={[
                  { label: "Dòng đã đổi", value: batchResult.validCount, icon: FileSpreadsheet },
                  { label: "Chưa đọc được", value: batchResult.invalidCount, icon: AlertTriangle },
                  {
                    label: "Tổng cộng",
                    value: formatVnd(batchResult.total),
                    suffix: "đ",
                    icon: Banknote,
                    tone: "brand",
                  },
                ]}
              />

              {batchResult.invalidCount > 0 ? (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <p>
                    Có {batchResult.invalidCount} dòng không có số tiền. Bạn kiểm tra lại các dòng
                    được tô vàng, các dòng còn lại vẫn đổi bình thường.
                  </p>
                </div>
              ) : null}

              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                <ExcelExportButton onExport={() => exportWordsToExcel(batchResult.rows)} />
                <CopyToClipboardButton getText={() => buildWordsTsv(batchResult.rows)} />
              </div>

              <div className="mt-4 max-h-[420px] overflow-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full border-collapse text-sm">
                  <thead className="sticky top-0 z-10 bg-slate-50">
                    <tr>
                      <th className="w-14 border-b border-slate-200 px-3 py-3 text-center font-semibold text-slate-600">
                        STT
                      </th>
                      <th className="w-40 border-b border-slate-200 px-3 py-3 text-right font-semibold text-slate-600">
                        Số tiền
                      </th>
                      <th className="border-b border-slate-200 px-3 py-3 text-left font-semibold text-slate-600">
                        Bằng chữ
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {batchPreviewRows.map((row, index) => (
                      <tr
                        key={`${row.lineNumber}-${index}`}
                        className={cn(
                          "border-b border-slate-100 last:border-b-0",
                          row.amount === null ? "bg-amber-50" : "odd:bg-white even:bg-slate-50/60",
                        )}
                      >
                        <td className="px-3 py-2.5 text-center tabular-nums text-slate-500">
                          {index + 1}
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-slate-800">
                          {row.amount === null ? row.raw : formatVnd(row.amount)}
                        </td>
                        <td className="px-3 py-2.5 leading-6 text-slate-700">
                          {row.amount === null ? (
                            <span className="inline-flex items-center gap-1 text-amber-700">
                              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                              Chưa hiểu số tiền này
                            </span>
                          ) : (
                            row.words
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ShowMoreRows
                shown={batchPreviewRows.length}
                total={batchResult.rows.length}
                step={PREVIEW_STEP}
                onShowMore={() => setVisibleRows((current) => current + PREVIEW_STEP)}
                className="mt-2 rounded-2xl border border-slate-200"
              />

              {batchResult.validCount > 0 ? (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <p>
                    Bấm “Copy bảng để dán vào Excel” rồi mở Excel nhấn Ctrl + V là có ngay ba cột
                    STT – Số tiền – Bằng chữ.
                  </p>
                </div>
              ) : null}
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}

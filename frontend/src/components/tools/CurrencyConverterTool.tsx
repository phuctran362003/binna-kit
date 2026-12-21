"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRightLeft,
  Banknote,
  CheckCircle2,
  Info,
  Languages,
  RotateCcw,
  Sparkles,
} from "@/components/icons/HandIcons";
import { CopyToClipboardButton } from "@/components/tools/CopyToClipboardButton";
import { ExcelExportButton } from "@/components/tools/ExcelExportButton";
import { TrustBadge } from "@/components/ui/TrustBadge";
import { cn } from "@/lib/cn";
import { formatAmountInput, parseAmountInput } from "@/lib/number-to-words";
import { buildTsv } from "@/lib/format";
import {
  CURRENCIES,
  CURRENCY_MAP,
  DEFAULT_FROM,
  DEFAULT_TO,
  type CurrencyCode,
} from "@/lib/currency/currencies";
import {
  STATIC_RATES,
  STATIC_RATE_DATE,
  convertAmount,
  formatMoney,
  formatRate,
  parseRateInput,
  unitsPer,
} from "@/lib/currency/rates";
import { fetchLiveRates, type LiveRateTable } from "@/lib/currency/live-rates";
import { readCurrencyAmount } from "@/lib/currency/pronunciation";
import { CURRENCY_SAMPLES } from "@/lib/currency/samples";
import {
  exportCurrencyToExcel,
  type CurrencyTableRow,
} from "@/lib/currency/export-excel";

/** Raw numeric string so pasted/exported values stay numeric in Excel. */
function rawNumber(value: number, decimals: number): string {
  if (!Number.isFinite(value)) return "";
  return String(Number(value.toFixed(decimals)));
}

type RateStatus = "loading" | "live" | "fallback";

export function CurrencyConverterTool() {
  const [amountText, setAmountText] = useState("1.000");
  const [from, setFrom] = useState<CurrencyCode>(DEFAULT_FROM);
  const [to, setTo] = useState<CurrencyCode>(DEFAULT_TO);
  const [manualEnabled, setManualEnabled] = useState(false);
  const [manualRateText, setManualRateText] = useState("");

  const [rateTable, setRateTable] = useState<LiveRateTable | null>(null);
  const [rateStatus, setRateStatus] = useState<RateStatus>("loading");
  const [refreshing, setRefreshing] = useState(false);
  const amountInputRef = useRef<HTMLInputElement>(null);

  const loadRates = useCallback(async (force = false) => {
    if (force) setRefreshing(true);
    const table = await fetchLiveRates(force);
    setRateTable(table);
    setRateStatus(table ? "live" : "fallback");
    if (force) setRefreshing(false);
  }, []);

  useEffect(() => {
    void loadRates();
  }, [loadRates]);

  // Live table when the providers answer, bundled table otherwise.
  const baseRates = rateTable?.rates ?? STATIC_RATES;
  const updatedLabel = rateTable?.updatedLabel || STATIC_RATE_DATE;

  const amount = parseAmountInput(amountText);
  const manualRate = parseRateInput(manualRateText);
  const marketRate = unitsPer(from, to, baseRates);

  // A manual bank rate overrides the whole pair, keeping every cross-rate
  // consistent with "1 from = manualRate to".
  const effectiveRates = useMemo(() => {
    if (!manualEnabled || manualRate === null) return baseRates;
    return { ...baseRates, [to]: manualRate * baseRates[from] };
  }, [baseRates, manualEnabled, manualRate, from, to]);

  const effectiveRate = unitsPer(from, to, effectiveRates);
  const result = amount === null ? null : convertAmount(amount, from, to, effectiveRates);

  const amountWords = useMemo(
    () => (amount === null ? "" : readCurrencyAmount(amount, from)),
    [amount, from],
  );
  const resultWords = useMemo(
    () => (result === null ? "" : readCurrencyAmount(result, to, { capitalize: true })),
    [result, to],
  );

  const fromInfo = CURRENCY_MAP[from];

  const rows: CurrencyTableRow[] = useMemo(
    () =>
      CURRENCIES.filter((currency) => currency.code !== from).map((currency) => {
        const converted =
          amount === null ? 0 : convertAmount(amount, from, currency.code, effectiveRates);
        return {
          code: currency.code,
          name: currency.name,
          rate: unitsPer(from, currency.code, effectiveRates),
          amount: converted,
          words: readCurrencyAmount(converted, currency.code, { capitalize: true }),
        };
      }),
    [from, amount, effectiveRates],
  );

  const tableHeaders = [
    "STT",
    "Mã tiền",
    "Tên đồng tiền",
    `Tỷ giá (1 ${from} = ?)`,
    "Số tiền quy đổi",
    "Đọc bằng chữ",
  ];

  function buildTableTsv(): string {
    return buildTsv([
      tableHeaders,
      ...rows.map((row, index) => [
        String(index + 1),
        row.code,
        row.name,
        rawNumber(row.rate, row.rate >= 1 ? 4 : 6),
        rawNumber(row.amount, CURRENCY_MAP[row.code].decimals),
        row.words,
      ]),
    ]);
  }

  function handleAmountChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    const digitsBefore = raw.slice(0, caret).replace(/\D/g, "").length;
    const formatted = formatAmountInput(raw);
    setAmountText(formatted);

    // Keep the caret next to the same digit after thousands separators reflow.
    window.requestAnimationFrame(() => {
      const element = amountInputRef.current;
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

  function resetManualRate(nextFrom: CurrencyCode, nextTo: CurrencyCode) {
    if (!manualEnabled) return;
    const nextMarketRate = unitsPer(nextFrom, nextTo, baseRates);
    setManualRateText(Number.isFinite(nextMarketRate) ? formatRate(nextMarketRate) : "");
  }

  function handleFromChange(next: CurrencyCode) {
    setFrom(next);
    resetManualRate(next, to);
  }

  function handleToChange(next: CurrencyCode) {
    setTo(next);
    resetManualRate(from, next);
  }

  function swapCurrencies() {
    setFrom(to);
    setTo(from);
    resetManualRate(to, from);
  }

  function toggleManual(enabled: boolean) {
    setManualEnabled(enabled);
    if (enabled) {
      setManualRateText(Number.isFinite(marketRate) ? formatRate(marketRate) : "");
    }
  }

  function applySample(index: number) {
    const sample = CURRENCY_SAMPLES[index];
    if (!sample) return;
    setManualEnabled(false);
    setManualRateText("");
    setAmountText(formatAmountInput(String(sample.amount)));
    setFrom(sample.from);
    setTo(sample.to);
  }

  const resultText =
    result === null ? "" : `${formatMoney(result, to)} ${to}`.replace(/\s+/g, " ").trim();

  const rateStatusText =
    rateStatus === "loading"
      ? "Đang lấy tỷ giá, tạm dùng bảng dự phòng."
      : manualEnabled
        ? "Đang tính theo tỷ giá bạn tự nhập."
        : rateStatus === "live"
          ? `Tự động từ ${rateTable?.sourceName ?? "nguồn công khai"}`
          : `Mất kết nối – dùng bảng dự phòng (${STATIC_RATE_DATE})`;

  return (
    <div>
      <div className="flex justify-center">
        <TrustBadge
          className="mb-3"
          message="Số tiền ở lại máy bạn – chỉ bảng tỷ giá được tải"
        />
      </div>

      {/* Compact rate source bar */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border bg-white px-2.5 py-1 font-semibold",
              rateStatus === "fallback"
                ? "border-amber-200 text-amber-700"
                : "border-brand-200 text-brand-700",
            )}
            title={
              rateStatus === "live"
                ? `Tỷ giá tham khảo lấy tự động từ ${rateTable?.sourceName ?? "nguồn công khai"}.`
                : "Bảng tỷ giá tham khảo đi kèm BinnaKit, dùng khi chưa kết nối được nguồn tỷ giá."
            }
          >
            <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
              <span
                className={cn(
                  "absolute inline-flex h-full w-full rounded-full opacity-75 motion-safe:animate-ping motion-reduce:hidden",
                  rateStatus === "fallback" ? "bg-amber-400" : "bg-brand-400",
                )}
              />
              <span
                className={cn(
                  "relative inline-flex h-2.5 w-2.5 rounded-full",
                  rateStatus === "fallback" ? "bg-amber-500" : "bg-brand-500",
                )}
              />
            </span>
            {rateStatus === "loading" ? "Đang lấy tỷ giá mới…" : `Tỷ giá ${updatedLabel}`}
          </span>
          <span className="inline-flex min-w-0 items-center gap-1.5 leading-5 text-slate-600">
            <Info className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>{rateStatusText}</span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => void loadRates(true)}
          disabled={refreshing}
          aria-busy={refreshing}
          title="Lấy lại tỷ giá mới nhất"
          className="focus-ring inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-brand-300 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RotateCcw
            className={cn("h-3.5 w-3.5", refreshing && "animate-spin")}
            aria-hidden="true"
          />
          {refreshing ? "Đang làm mới…" : "Làm mới tỷ giá"}
        </button>
      </div>

      {/* Converter */}
      <div className="mt-3">
        {/* From */}
        <div className="rounded-2xl border border-slate-300 bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="currency-amount" className="text-sm font-bold text-slate-700">
              Bạn có
            </label>
            <select
              value={from}
              onChange={(event) => handleFromChange(event.target.value as CurrencyCode)}
              aria-label="Đơn vị tiền nguồn"
              className="focus-ring max-w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800 hover:border-brand-300"
            >
              {CURRENCIES.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} – {currency.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-2 flex items-center gap-2 border-b-2 border-slate-200 pb-1 focus-within:border-brand-500">
            <input
              id="currency-amount"
              ref={amountInputRef}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={amountText}
              onChange={handleAmountChange}
              placeholder="Ví dụ: 1.000"
              className="h-14 w-full min-w-0 flex-1 border-0 bg-transparent px-0 text-right text-3xl font-extrabold tabular-nums tracking-tight text-slate-900 placeholder:text-2xl placeholder:font-normal placeholder:text-slate-300 focus:outline-none sm:text-4xl"
            />
            <span className="shrink-0 text-lg font-bold text-slate-400" aria-hidden="true">
              {fromInfo.symbol}
            </span>
          </div>

          {amountWords ? (
            <p className="mt-2 text-sm leading-6 text-slate-500">
              <span className="font-semibold text-slate-600">Đọc là:</span> {amountWords}
            </p>
          ) : (
            <p className="mt-2 text-sm text-slate-400">
              Gõ số tiền, công cụ tự thêm dấu chấm phân cách nghìn.
            </p>
          )}
        </div>

        {/* Swap */}
        <div className="relative z-10 flex h-0 items-center justify-center">
          <button
            type="button"
            onClick={swapCurrencies}
            aria-label="Đổi chiều quy đổi"
            title="Đổi chiều quy đổi"
            className="focus-ring flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-brand-600 text-white shadow-card transition hover:bg-brand-700 active:scale-95"
          >
            <ArrowRightLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* To */}
        <div
          className={cn(
            "rounded-2xl border p-4 pt-5 transition sm:p-5 sm:pt-6",
            result === null ? "border-slate-300 bg-white" : "border-brand-300 bg-brand-50",
          )}
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="currency-to" className="text-sm font-bold text-slate-700">
              Quy đổi sang
            </label>
            <select
              id="currency-to"
              value={to}
              onChange={(event) => handleToChange(event.target.value as CurrencyCode)}
              className="focus-ring max-w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:border-brand-300"
            >
              {CURRENCIES.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} – {currency.name}
                </option>
              ))}
            </select>
          </div>

          {result === null ? (
            <p className="mt-4 text-center text-sm text-slate-400">
              Nhập số tiền ở trên, kết quả quy đổi sẽ hiện ra ngay tại đây.
            </p>
          ) : (
            <>
              <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
                <p className="min-w-0 break-words text-3xl font-extrabold leading-tight tabular-nums text-brand-950 sm:text-4xl">
                  {formatMoney(result, to)}{" "}
                  <span className="text-xl font-bold text-brand-700 sm:text-2xl">{to}</span>
                </p>
                <CopyToClipboardButton
                  getText={() => resultText}
                  label="Copy kết quả"
                  size="sm"
                  iconOnly
                  className="self-center border-brand-300 bg-white/70"
                />
              </div>

              <div className="mt-3 rounded-xl border border-brand-200 bg-white/80 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand-700">
                      <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                      Đọc bằng chữ
                    </span>
                    <p className="mt-1 text-base font-semibold leading-7 text-slate-800">
                      {resultWords}
                    </p>
                  </div>
                  <CopyToClipboardButton
                    getText={() => resultWords}
                    label="Copy chữ"
                    size="sm"
                    iconOnly
                    className="border-brand-200"
                  />
                </div>
              </div>
            </>
          )}

          <div
            className={cn(
              "mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t pt-2.5 text-xs sm:text-sm",
              result === null
                ? "border-slate-200 text-slate-600"
                : "border-brand-200 text-brand-800",
            )}
          >
            <span>
              1 {from} = <strong className="tabular-nums">{formatRate(effectiveRate)}</strong> {to}
            </span>
            <span className={result === null ? "text-slate-500" : "text-brand-700/80"}>
              1 {to} = <strong className="tabular-nums">{formatRate(1 / effectiveRate)}</strong> {from}
            </span>
            {manualEnabled && Number.isFinite(marketRate) ? (
              <span className={result === null ? "text-slate-500" : "text-brand-700/80"}>
                Tỷ giá tham khảo: 1 {from} = {formatRate(marketRate)} {to}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Samples */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1 font-medium text-slate-500">
          <Sparkles className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
          Thử:
        </span>
        {CURRENCY_SAMPLES.map((sample, index) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => applySample(index)}
            className="chip hover:border-brand-300 hover:text-brand-700"
          >
            {sample.label}
          </button>
        ))}
      </div>

      {/* Manual rate */}
      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={manualEnabled}
            onChange={(event) => toggleManual(event.target.checked)}
            className="focus-ring h-4 w-4 rounded border-slate-300 text-brand-600"
          />
          <Banknote className="h-4 w-4 text-brand-600" aria-hidden="true" />
          Dùng tỷ giá ngân hàng tự nhập
        </label>
        {manualEnabled ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-slate-600">1 {from} =</span>
            <input
              type="text"
              inputMode="decimal"
              value={manualRateText}
              onChange={(event) => setManualRateText(event.target.value)}
              placeholder="26.350"
              aria-label={`Tỷ giá 1 ${from} bằng bao nhiêu ${to}`}
              className="focus-ring h-9 w-36 rounded-lg border border-slate-300 bg-white px-3 text-right font-semibold tabular-nums text-slate-900"
            />
            <span className="font-semibold text-slate-700">{to}</span>
            {manualRate === null && manualRateText.trim() ? (
              <span className="text-xs font-medium text-amber-700">
                Tỷ giá chưa hợp lệ, đang dùng tỷ giá tham khảo.
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Quick table */}
      {amount !== null ? (
        <section id="bang-quy-doi" className="mt-6" aria-labelledby="bang-quy-doi-title">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="bang-quy-doi-title"
              className="flex items-center gap-2 text-lg font-bold text-slate-900"
            >
              <ArrowRightLeft className="h-5 w-5 text-brand-600" aria-hidden="true" />
              Bảng quy đổi nhanh
            </h2>
            <span className="text-xs text-slate-500">
              {formatMoney(amount, from)} {from} →
            </span>
          </div>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ExcelExportButton
              onExport={() =>
                exportCurrencyToExcel(rows, {
                  amount,
                  from,
                  to,
                  sourceLabel: manualEnabled
                    ? `Tỷ giá tự nhập: 1 ${from} = ${formatRate(effectiveRate)} ${to}`
                    : rateStatus === "live"
                      ? `Tỷ giá tham khảo cập nhật tự động (${rateTable?.sourceName ?? "currency-api"})`
                      : "Tỷ giá tham khảo dự phòng đi kèm BinnaKit",
                  updatedLabel: manualEnabled ? "" : `Bảng cập nhật ${updatedLabel}`,
                })
              }
              label="Tải Excel (.xlsx)"
            />
            <CopyToClipboardButton getText={buildTableTsv} />
          </div>

          <div className="mt-4 max-h-[430px] overflow-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[820px] border-collapse text-sm">
              <thead className="sticky top-0 z-10 bg-slate-50">
                <tr>
                  <th className="w-12 border-b border-slate-200 px-3 py-3 text-center font-semibold text-slate-600">
                    STT
                  </th>
                  <th className="w-20 border-b border-slate-200 px-3 py-3 text-left font-semibold text-slate-600">
                    Mã
                  </th>
                  <th className="border-b border-slate-200 px-3 py-3 text-left font-semibold text-slate-600">
                    Đơn vị tiền
                  </th>
                  <th className="w-36 border-b border-slate-200 px-3 py-3 text-right font-semibold text-slate-600">
                    1 {from} =
                  </th>
                  <th className="w-40 border-b border-slate-200 px-3 py-3 text-right font-semibold text-slate-600">
                    Số tiền
                  </th>
                  <th className="border-b border-slate-200 px-3 py-3 text-left font-semibold text-slate-600">
                    Đọc bằng chữ
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr
                    key={row.code}
                    className={cn(
                      "border-b border-slate-100 last:border-b-0",
                      row.code === to ? "bg-brand-50" : "odd:bg-white even:bg-slate-50/60",
                    )}
                  >
                    <td className="px-3 py-2.5 text-center tabular-nums text-slate-500">
                      {index + 1}
                    </td>
                    <td className="px-3 py-2.5 font-bold text-slate-800">{row.code}</td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {row.name}
                      {row.code === to ? (
                        <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                          đang chọn
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-slate-700">
                      {formatRate(row.rate)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900">
                      {formatMoney(row.amount, row.code)}
                    </td>
                    <td className="px-3 py-2.5 leading-6 text-slate-600">{row.words}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>
              Bấm “Copy bảng để dán vào Excel” rồi mở Excel nhấn Ctrl + V là có ngay bảng quy đổi,
              kèm cột đọc số tiền bằng chữ. Tỷ giá chỉ mang tính tham khảo, bạn nên đối chiếu tỷ giá
              ngân hàng khi hạch toán.
            </p>
          </div>
        </section>
      ) : null}
    </div>
  );
}

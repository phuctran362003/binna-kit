"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRightLeft,
  CheckCircle2,
  Info,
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

  const fromInfo = CURRENCY_MAP[from];

  const rows: CurrencyTableRow[] = useMemo(
    () =>
      CURRENCIES.filter((currency) => currency.code !== from).map((currency) => ({
        code: currency.code,
        name: currency.name,
        rate: unitsPer(from, currency.code, effectiveRates),
        amount: amount === null ? 0 : convertAmount(amount, from, currency.code, effectiveRates),
      })),
    [from, amount, effectiveRates],
  );

  const tableHeaders = ["STT", "Mã tiền", "Tên đồng tiền", `Tỷ giá (1 ${from} = ?)`, "Số tiền quy đổi"];

  function buildTableTsv(): string {
    return buildTsv([
      tableHeaders,
      ...rows.map((row, index) => [
        String(index + 1),
        row.code,
        row.name,
        rawNumber(row.rate, row.rate >= 1 ? 4 : 6),
        rawNumber(row.amount, CURRENCY_MAP[row.code].decimals),
      ]),
    ]);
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
      ? "Đang kết nối nguồn tỷ giá công khai. Trong lúc chờ, công cụ dùng bảng tỷ giá dự phòng đi kèm."
      : rateStatus === "live"
        ? `Tỷ giá tham khảo cập nhật tự động từ nguồn công khai (${rateTable?.sourceName ?? "currency-api"}), ngày ${updatedLabel}.${
            manualEnabled
              ? " Đang tính theo tỷ giá bạn tự nhập."
              : " Bật “Dùng tỷ giá tự nhập” để dùng đúng tỷ giá ngân hàng của bạn."
          }`
        : `Chưa kết nối được nguồn tỷ giá nên đang dùng bảng dự phòng đi kèm BinnaKit (cập nhật ${STATIC_RATE_DATE}).${
            manualEnabled ? " Đang tính theo tỷ giá bạn tự nhập." : ""
          }`;

  return (
    <div>
      <div className="flex justify-center">
        <TrustBadge
          className="mb-4"
          message="Số tiền không rời khỏi máy bạn – chỉ bảng tỷ giá được tải từ nguồn công khai"
        />
      </div>

      {/* Rate source bar */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-full border bg-white px-2.5 py-1 text-xs font-semibold",
              rateStatus === "fallback"
                ? "border-amber-200 text-amber-700"
                : "border-emerald-200 text-emerald-700",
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
                  rateStatus === "fallback" ? "bg-amber-400" : "bg-emerald-400",
                )}
              />
              <span
                className={cn(
                  "relative inline-flex h-2.5 w-2.5 rounded-full",
                  rateStatus === "fallback" ? "bg-amber-500" : "bg-emerald-500",
                )}
              />
            </span>
            {rateStatus === "loading" ? "Đang lấy tỷ giá mới…" : `Tỷ giá cập nhật ${updatedLabel}`}
          </span>
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p className="inline-flex min-w-0 flex-1 items-start gap-2 text-xs leading-5 text-slate-600">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span>{rateStatusText}</span>
            </p>
            <button
              type="button"
              onClick={() => void loadRates(true)}
              disabled={refreshing}
              aria-busy={refreshing}
              className="focus-ring shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:border-emerald-300 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {refreshing ? "Đang làm mới…" : "Làm mới tỷ giá"}
            </button>
          </div>
        </div>
      </div>

      {/* Converter */}
      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <label htmlFor="currency-amount" className="text-sm font-semibold text-slate-700">
          Số tiền cần quy đổi
        </label>
        <div className="mt-1.5 flex items-stretch overflow-hidden rounded-2xl border border-slate-300 bg-white focus-within:border-emerald-500">
          <input
            id="currency-amount"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={amountText}
            onChange={(event) => setAmountText(formatAmountInput(event.target.value))}
            placeholder="Ví dụ: 1.000"
            className="h-16 w-full min-w-0 flex-1 border-0 bg-transparent px-4 text-right text-3xl font-bold tabular-nums tracking-tight text-slate-900 placeholder:text-2xl placeholder:font-normal placeholder:text-slate-300 focus:outline-none sm:text-4xl"
          />
          <span className="flex items-center border-l border-slate-200 bg-slate-50 px-4 text-sm font-bold text-slate-500">
            {fromInfo.symbol}
          </span>
        </div>

        <div className="mt-4 grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Từ đơn vị tiền</span>
            <select
              value={from}
              onChange={(event) => handleFromChange(event.target.value as CurrencyCode)}
              className="focus-ring mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800"
            >
              {CURRENCIES.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} – {currency.name}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={swapCurrencies}
            aria-label="Đổi chiều quy đổi"
            title="Đổi chiều quy đổi"
            className="focus-ring mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-600 shadow-sm hover:border-emerald-300 hover:text-emerald-700"
          >
            <ArrowRightLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Sang đơn vị tiền</span>
            <select
              value={to}
              onChange={(event) => handleToChange(event.target.value as CurrencyCode)}
              className="focus-ring mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800"
            >
              {CURRENCIES.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} – {currency.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Result */}
        <div
          className={cn(
            "mt-4 rounded-2xl border p-4 transition sm:p-5",
            result === null ? "border-slate-200 bg-slate-50" : "border-emerald-200 bg-emerald-50",
          )}
          aria-live="polite"
        >
          {result === null ? (
            <p className="text-center text-sm text-slate-400">
              Nhập số tiền ở trên, kết quả quy đổi sẽ hiện ra ngay tại đây.
            </p>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Kết quả quy đổi
                </span>
                <CopyToClipboardButton
                  getText={() => resultText}
                  label="Copy kết quả"
                  className="border-emerald-300 px-3 py-1.5 text-xs"
                />
              </div>
              <p className="mt-1.5 break-words text-3xl font-extrabold tabular-nums leading-tight text-emerald-950 sm:text-4xl">
                {formatMoney(result, to)}{" "}
                <span className="text-xl font-bold text-emerald-700 sm:text-2xl">{to}</span>
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-emerald-800">
                <span>
                  1 {from} = <strong className="tabular-nums">{formatRate(effectiveRate)}</strong> {to}
                </span>
                <span className="text-emerald-700/80">
                  1 {to} = <strong className="tabular-nums">{formatRate(1 / effectiveRate)}</strong>{" "}
                  {from}
                </span>
              </div>
              {manualEnabled && Number.isFinite(marketRate) ? (
                <p className="mt-1 text-xs text-emerald-700/80">
                  Tỷ giá tham khảo đang là 1 {from} = {formatRate(marketRate)} {to}.
                </p>
              ) : null}
            </>
          )}
        </div>

        {/* Manual rate */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={manualEnabled}
              onChange={(event) => toggleManual(event.target.checked)}
              className="focus-ring h-4 w-4 rounded border-slate-300 text-emerald-600"
            />
            Dùng tỷ giá tự nhập (theo ngân hàng của bạn)
          </label>
          {manualEnabled ? (
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-slate-600">1 {from} =</span>
              <input
                type="text"
                inputMode="decimal"
                value={manualRateText}
                onChange={(event) => setManualRateText(event.target.value)}
                placeholder="Ví dụ: 26.350"
                aria-label={`Tỷ giá 1 ${from} bằng bao nhiêu ${to}`}
                className="focus-ring h-10 w-40 rounded-lg border border-slate-300 bg-white px-3 text-right font-semibold tabular-nums text-slate-900"
              />
              <span className="font-semibold text-slate-700">{to}</span>
              {manualRate === null && manualRateText.trim() ? (
                <span className="text-xs font-medium text-amber-700">
                  Tỷ giá chưa hợp lệ, đang dùng tỷ giá tham khảo.
                </span>
              ) : null}
            </div>
          ) : (
            <p className="mt-1 text-xs text-slate-500">
              Khi hạch toán, bạn có thể nhập đúng tỷ giá mua/bán mà ngân hàng hoặc công ty quy định.
            </p>
          )}
        </div>

        {/* Samples */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 font-medium text-slate-600">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            Dùng thử:
          </span>
          {CURRENCY_SAMPLES.map((sample, index) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => applySample(index)}
              className="focus-ring rounded-full border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick table */}
      {amount !== null ? (
        <section id="bang-quy-doi" className="mt-6" aria-labelledby="bang-quy-doi-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="bang-quy-doi-title" className="text-lg font-bold text-slate-900">
                Bảng quy đổi nhanh
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {formatMoney(amount, from)} {from} tương đương các đơn vị tiền sau.
              </p>
            </div>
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
              label="Tải bảng quy đổi Excel (.xlsx)"
            />
            <CopyToClipboardButton getText={buildTableTsv} />
          </div>

          <div className="mt-4 max-h-[430px] overflow-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full border-collapse text-sm">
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
                  <th className="w-40 border-b border-slate-200 px-3 py-3 text-right font-semibold text-slate-600">
                    1 {from} =
                  </th>
                  <th className="w-44 border-b border-slate-200 px-3 py-3 text-right font-semibold text-slate-600">
                    Số tiền
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr
                    key={row.code}
                    className={cn(
                      "border-b border-slate-100 last:border-b-0",
                      row.code === to ? "bg-emerald-50" : "odd:bg-white even:bg-slate-50/60",
                    )}
                  >
                    <td className="px-3 py-2.5 text-center tabular-nums text-slate-500">
                      {index + 1}
                    </td>
                    <td className="px-3 py-2.5 font-bold text-slate-800">{row.code}</td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {row.name}
                      {row.code === to ? (
                        <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>
              Bấm “Copy bảng để dán vào Excel” rồi mở Excel nhấn Ctrl + V là có ngay bảng quy đổi.
              Tỷ giá chỉ mang tính tham khảo, bạn nên đối chiếu tỷ giá ngân hàng khi hạch toán.
            </p>
          </div>
        </section>
      ) : null}
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { ShowMoreRows } from "@/components/tools/ShowMoreRows";
import { formatVnd } from "@/lib/format";
import { INVOICE_COLUMNS, displayValue } from "@/lib/invoice/columns";
import type { InvoiceRecord } from "@/lib/invoice/types";
import { cn } from "@/lib/cn";

export type InvoiceTotals = {
  amountBeforeTax: number;
  taxAmount: number;
  totalPayment: number;
};

type InvoiceTableProps = {
  rows: InvoiceRecord[];
  /** Totals are already computed by the tool; avoids summing a second time. */
  totals?: InvoiceTotals;
};

const INITIAL_PREVIEW_ROWS = 100;
const PREVIEW_STEP = 200;

function sumBy(rows: InvoiceRecord[], key: keyof InvoiceTotals): number {
  return rows.reduce((sum, row) => {
    const value = row[key];
    return sum + (typeof value === "number" ? value : 0);
  }, 0);
}

const TRUNCATE_KEYS = new Set(["sellerName", "buyerName"]);

export function InvoiceTable({ rows, totals }: InvoiceTableProps) {
  const [visibleRows, setVisibleRows] = useState(INITIAL_PREVIEW_ROWS);

  // A new batch (another drop, a reset) starts from a short preview again.
  useEffect(() => {
    setVisibleRows(INITIAL_PREVIEW_ROWS);
  }, [rows]);

  const computedTotals = useMemo<InvoiceTotals>(
    () =>
      totals ?? {
        amountBeforeTax: sumBy(rows, "amountBeforeTax"),
        taxAmount: sumBy(rows, "taxAmount"),
        totalPayment: sumBy(rows, "totalPayment"),
      },
    [rows, totals],
  );

  if (!rows.length) return null;

  const previewRows = rows.length > visibleRows ? rows.slice(0, visibleRows) : rows;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="max-h-[560px] overflow-auto">
        <table className="w-full min-w-[1080px] border-collapse text-sm">
          <caption className="sr-only">Bảng kê hóa đơn điện tử đã đọc được</caption>
          <thead className="sticky top-0 z-10 bg-slate-100">
            <tr>
              {INVOICE_COLUMNS.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    "whitespace-nowrap border-b border-slate-200 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600",
                    column.align === "right" && "text-right",
                    column.align === "center" && "text-center",
                    column.align === "left" && "text-left",
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {previewRows.map((row, index) => (
              <tr key={row.id} className="even:bg-slate-50/60 hover:bg-emerald-50/40">
                {INVOICE_COLUMNS.map((column) => {
                  const value = displayValue(row, column, index);
                  const isMoney = column.kind === "money";
                  return (
                    <td
                      key={column.key}
                      className={cn(
                        "border-b border-slate-100 px-3 py-2.5 align-middle text-slate-700",
                        column.align === "right" && "text-right tabular-nums",
                        column.align === "center" && "text-center",
                        TRUNCATE_KEYS.has(String(column.key)) && "max-w-[280px]",
                        isMoney && "whitespace-nowrap font-medium text-slate-800",
                      )}
                      title={TRUNCATE_KEYS.has(String(column.key)) ? value : undefined}
                    >
                      <span className={TRUNCATE_KEYS.has(String(column.key)) ? "block truncate" : undefined}>
                        {value}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          <tfoot className="sticky bottom-0 bg-emerald-50">
            <tr>
              <td colSpan={7} className="border-t-2 border-emerald-200 px-3 py-3 text-right font-bold text-emerald-900">
                TỔNG CỘNG ({rows.length} hóa đơn)
              </td>
              <td className="border-t-2 border-emerald-200 px-3 py-3 text-right font-bold tabular-nums text-emerald-900">
                {formatVnd(computedTotals.amountBeforeTax)}
              </td>
              <td className="border-t-2 border-emerald-200 px-3 py-3 text-right font-bold tabular-nums text-emerald-900">
                {formatVnd(computedTotals.taxAmount)}
              </td>
              <td className="border-t-2 border-emerald-200 px-3 py-3 text-right font-bold tabular-nums text-emerald-900">
                {formatVnd(computedTotals.totalPayment)}
              </td>
              <td className="border-t-2 border-emerald-200 px-3 py-3" />
            </tr>
          </tfoot>
        </table>
      </div>

      <ShowMoreRows
        shown={previewRows.length}
        total={rows.length}
        step={PREVIEW_STEP}
        onShowMore={() => setVisibleRows((current) => current + PREVIEW_STEP)}
        className="border-t border-slate-100"
      />

      <p className="border-t border-slate-100 bg-white px-3 py-2 text-xs text-slate-400">
        Bảng có {rows.length} dòng. Kéo ngang để xem thêm cột nếu màn hình nhỏ.
      </p>
    </div>
  );
}

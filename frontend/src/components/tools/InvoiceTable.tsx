"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ExcelSheet, type ExcelSheetRow } from "@/components/tools/ExcelSheet";
import { ShowMoreRows } from "@/components/tools/ShowMoreRows";
import { formatVnd } from "@/lib/format";
import { INVOICE_COLUMNS, displayValue } from "@/lib/invoice/columns";
import type { InvoiceRecord } from "@/lib/invoice/types";

export type InvoiceTotals = {
  amountBeforeTax: number;
  taxAmount: number;
  totalPayment: number;
};

type InvoiceTableProps = {
  rows: InvoiceRecord[];
  /** Totals are already computed by the tool; avoids summing a second time. */
  totals?: InvoiceTotals;
  /** Action buttons placed in the Excel-style ribbon above the grid. */
  toolbar?: ReactNode;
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

export function InvoiceTable({ rows, totals, toolbar }: InvoiceTableProps) {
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

  const sheetRows: ExcelSheetRow[] = previewRows.map((row, index) => ({
    cells: INVOICE_COLUMNS.map((column) => {
      const value = displayValue(row, column, index);
      return {
        text: value,
        value,
        numeric: column.kind === "money",
        align: column.align,
        muted: value === "—",
        title: TRUNCATE_KEYS.has(String(column.key)) ? value : undefined,
      };
    }),
  }));

  const summaryRow = {
    label: `TỔNG CỘNG (${rows.length} hóa đơn)`,
    labelSpan: INVOICE_COLUMNS.length - 4,
    cells: [
      { text: formatVnd(computedTotals.amountBeforeTax), numeric: true },
      { text: formatVnd(computedTotals.taxAmount), numeric: true },
      { text: formatVnd(computedTotals.totalPayment), numeric: true },
      { text: "" },
    ],
  };

  return (
    <ExcelSheet
      title="BangKeHoaDon.xlsx"
      sheetName="Bang ke hoa don"
      columns={INVOICE_COLUMNS.map((column) => column.header)}
      rows={sheetRows}
      totalRows={rows.length}
      totalColumns={INVOICE_COLUMNS.length}
      toolbar={toolbar}
      summaryRow={summaryRow}
      caption="Bảng kê hóa đơn điện tử đã đọc được"
      minWidthClassName="min-w-[1080px]"
      bodyHeightClassName="max-h-[560px]"
      statusLeft={`Bảng có ${rows.length} dòng. Kéo ngang để xem thêm cột nếu màn hình nhỏ.`}
      footer={
        <ShowMoreRows
          shown={previewRows.length}
          total={rows.length}
          step={PREVIEW_STEP}
          onShowMore={() => setVisibleRows((current) => current + PREVIEW_STEP)}
          className="rounded-none border-0 bg-transparent"
        />
      }
    />
  );
}

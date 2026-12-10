import { buildTsv } from "@/lib/format";
import { INVOICE_COLUMNS, clipboardValue } from "./columns";
import type { InvoiceRecord } from "./types";

/** Tab-separated table (with header) that pastes cleanly into Excel / Google Sheets. */
export function buildInvoiceTsv(rows: InvoiceRecord[]): string {
  const header = INVOICE_COLUMNS.map((column) => column.header);
  const body = rows.map((row, index) =>
    INVOICE_COLUMNS.map((column) => clipboardValue(row, column, index)),
  );
  return buildTsv([header, ...body]);
}

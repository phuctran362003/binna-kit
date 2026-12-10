import { formatDateDdMmYyyy, formatVnd, normalizeKey, toIsoDate } from "@/lib/format";
import type { InvoiceRecord } from "./types";

export type InvoiceColumnKind = "index" | "text" | "date" | "money";

export type InvoiceColumn = {
  key: keyof InvoiceRecord | "index";
  header: string;
  width: number;
  kind: InvoiceColumnKind;
  align: "left" | "center" | "right";
};

/** Single source of truth for the table, the Excel export and the clipboard copy. */
export const INVOICE_COLUMNS: InvoiceColumn[] = [
  { key: "index", header: "STT", width: 6, kind: "index", align: "center" },
  { key: "invoiceSymbol", header: "Ký hiệu HĐ", width: 13, kind: "text", align: "center" },
  { key: "invoiceNumber", header: "Số hóa đơn", width: 13, kind: "text", align: "center" },
  { key: "invoiceDate", header: "Ngày lập", width: 12, kind: "date", align: "center" },
  { key: "sellerName", header: "Tên người bán", width: 32, kind: "text", align: "left" },
  { key: "sellerTaxId", header: "MST người bán", width: 15, kind: "text", align: "left" },
  { key: "buyerName", header: "Tên người mua", width: 28, kind: "text", align: "left" },
  { key: "amountBeforeTax", header: "Tiền hàng chưa thuế", width: 19, kind: "money", align: "right" },
  { key: "taxAmount", header: "Tiền thuế GTGT", width: 16, kind: "money", align: "right" },
  { key: "totalPayment", header: "Tổng tiền thanh toán", width: 19, kind: "money", align: "right" },
  { key: "signatureStatus", header: "Chữ ký số", width: 12, kind: "text", align: "center" },
];

/** Display value used by the on-screen table. */
export function displayValue(row: InvoiceRecord, column: InvoiceColumn, index: number): string {
  switch (column.kind) {
    case "index":
      return String(index + 1);
    case "money":
      return formatVnd(row[column.key as keyof InvoiceRecord] as number | null);
    case "date":
      return formatDateDdMmYyyy(row.invoiceDate) || "—";
    default: {
      const value = row[column.key as keyof InvoiceRecord];
      if (typeof value === "string") return value || "—";
      return value === null || value === undefined ? "—" : String(value);
    }
  }
}

/** Value copied to the clipboard: numbers stay raw so Excel treats them as numbers. */
export function clipboardValue(row: InvoiceRecord, column: InvoiceColumn, index: number): string {
  if (column.kind === "index") return String(index + 1);
  if (column.kind === "money") {
    const value = row[column.key as keyof InvoiceRecord] as number | null;
    return value === null || value === undefined ? "" : String(Math.round(value));
  }
  if (column.kind === "date") return formatDateDdMmYyyy(row.invoiceDate);
  const value = row[column.key as keyof InvoiceRecord];
  return typeof value === "string" ? value : "";
}

/** Value written to Excel: real numbers and dates so accountants can sum/filter. */
export function excelValue(row: InvoiceRecord, column: InvoiceColumn, index: number): string | number | Date | null {
  if (column.kind === "index") return index + 1;
  if (column.kind === "money") {
    const value = row[column.key as keyof InvoiceRecord] as number | null;
    return value === null || value === undefined ? null : Math.round(value);
  }
  if (column.kind === "date" && row.invoiceDate) {
    return new Date(
      Date.UTC(
        row.invoiceDate.getFullYear(),
        row.invoiceDate.getMonth(),
        row.invoiceDate.getDate(),
      ),
    );
  }
  const value = row[column.key as keyof InvoiceRecord];
  return typeof value === "string" ? value : "";
}

export const MONEY_COLUMN_KEYS = new Set(
  INVOICE_COLUMNS.filter((column) => column.kind === "money").map((column) => column.key),
);

/** Stable, accent-free worksheet name for Excel. */
export const WORKSHEET_NAME = "Bang ke hoa don";

export function invoiceSearchText(row: InvoiceRecord): string {
  return normalizeKey(
    [
      row.invoiceSymbol,
      row.invoiceNumber,
      row.sellerName,
      row.sellerTaxId,
      row.buyerName,
      formatDateDdMmYyyy(row.invoiceDate),
      toIsoDate(row.invoiceDate),
    ].join(" "),
  );
}

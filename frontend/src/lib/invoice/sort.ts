import type { InvoiceRecord } from "./types";

/** Chronological statement order, then invoice number (numeric-aware). */
export function compareInvoiceRows(a: InvoiceRecord, b: InvoiceRecord): number {
  const dateA = a.invoiceDate ? a.invoiceDate.getTime() : Number.POSITIVE_INFINITY;
  const dateB = b.invoiceDate ? b.invoiceDate.getTime() : Number.POSITIVE_INFINITY;
  if (dateA !== dateB) return dateA - dateB;
  return a.invoiceNumber.localeCompare(b.invoiceNumber, "vi", { numeric: true });
}

/** Merge batches (several drops / several ZIPs) and drop duplicated invoices. */
export function mergeInvoiceRows(
  previous: InvoiceRecord[],
  incoming: InvoiceRecord[],
): { rows: InvoiceRecord[]; duplicates: number } {
  const map = new Map(previous.map((row) => [row.id, row]));
  let duplicates = 0;

  for (const row of incoming) {
    if (map.has(row.id)) {
      duplicates += 1;
    } else {
      map.set(row.id, row);
    }
  }

  return {
    rows: Array.from(map.values()).sort(compareInvoiceRows),
    duplicates,
  };
}

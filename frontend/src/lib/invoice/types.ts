export type InvoiceLineItem = {
  name: string;
  unit: string;
  quantity: number | null;
  unitPrice: number | null;
  amount: number | null;
};

/** One row of the merged invoice statement (bảng kê hóa đơn). */
export type InvoiceRecord = {
  id: string;
  /** Ký hiệu hóa đơn, e.g. "1C22TAA". */
  invoiceSymbol: string;
  /** Số hóa đơn, keeps leading zeros, e.g. "0000123". */
  invoiceNumber: string;
  /** Ngày lập hóa đơn (local date). */
  invoiceDate: Date | null;
  invoiceType: string;
  currency: string;
  sellerName: string;
  sellerTaxId: string;
  buyerName: string;
  buyerTaxId: string;
  /** Tổng tiền hàng chưa thuế GTGT. */
  amountBeforeTax: number | null;
  /** Tổng tiền thuế GTGT. */
  taxAmount: number | null;
  /** Tổng tiền thanh toán. */
  totalPayment: number | null;
  /** Trạng thái chữ ký số, already in Vietnamese. */
  signatureStatus: string;
  /** Original file name (zip entry path included when relevant). */
  sourceFile: string;
  lineItems: InvoiceLineItem[];
};

export type SkippedFile = {
  fileName: string;
  /** Friendly Vietnamese reason, never a raw technical error. */
  reason: string;
};

export type ProcessInvoicesResult = {
  rows: InvoiceRecord[];
  skipped: SkippedFile[];
  /** Number of duplicated invoices removed during the merge. */
  duplicateCount: number;
  /** Number of XML files successfully read (including duplicates). */
  validFileCount: number;
};

export type ProcessInvoicesOptions = {
  onProgress?: (done: number, total: number) => void;
  /** Delay between chunks (ms). Defaults to 0 to keep parsing fast. */
  chunkDelayMs?: number;
};

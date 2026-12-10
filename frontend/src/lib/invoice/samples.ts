export type SampleInvoiceFile = {
  fileName: string;
  /** Seller short name, shown in the helper tooltip. */
  label: string;
};

export const SAMPLE_INVOICE_FILES: SampleInvoiceFile[] = [
  { fileName: "hoa-don-mau-01.xml", label: "An Phát" },
  { fileName: "hoa-don-mau-02.xml", label: "Hồng Hà" },
  { fileName: "hoa-don-mau-03.xml", label: "Minh Long" },
];

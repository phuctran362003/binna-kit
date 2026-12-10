import { pad2 } from "@/lib/format";
import { downloadBlob } from "@/lib/download";
import { INVOICE_COLUMNS, WORKSHEET_NAME, excelValue, MONEY_COLUMN_KEYS } from "./columns";
import type { InvoiceRecord } from "./types";

const EMERALD = "FF047857";
const EMERALD_LIGHT = "FFECFDF5";
const ZEBRA = "FFF8FAFC";
const BORDER_COLOR = "FFD1D5DB";

export async function buildInvoiceWorkbook(rows: InvoiceRecord[]): Promise<Blob> {
  const ExcelJS = (await import("exceljs")).default;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "BinnaKit";
  workbook.created = new Date();
  workbook.modified = new Date();

  const sheet = workbook.addWorksheet(WORKSHEET_NAME, {
    views: [{ state: "frozen", ySplit: 1 }],
    pageSetup: {
      paperSize: 9, // A4
      orientation: "landscape",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 },
    },
  });

  sheet.columns = INVOICE_COLUMNS.map((column) => ({
    key: column.key as string,
    width: column.width,
  }));

  const thinBorder = {
    top: { style: "thin" as const, color: { argb: BORDER_COLOR } },
    left: { style: "thin" as const, color: { argb: BORDER_COLOR } },
    bottom: { style: "thin" as const, color: { argb: BORDER_COLOR } },
    right: { style: "thin" as const, color: { argb: BORDER_COLOR } },
  };

  const headerRow = sheet.addRow(INVOICE_COLUMNS.map((column) => column.header));
  headerRow.height = 32;
  headerRow.eachCell((cell) => {
    cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: EMERALD } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = thinBorder;
  });

  rows.forEach((row, index) => {
    const excelRow = sheet.addRow(
      INVOICE_COLUMNS.map((column) => excelValue(row, column, index)),
    );

    excelRow.eachCell({ includeEmpty: true }, (cell, columnNumber) => {
      const column = INVOICE_COLUMNS[columnNumber - 1];
      cell.border = thinBorder;
      cell.alignment = {
        vertical: "middle",
        horizontal: column.align,
        wrapText: column.align === "left",
      };
      cell.font = { name: "Calibri", size: 11 };

      if (column.kind === "money") {
        cell.numFmt = "#,##0";
      }
      if (column.kind === "date") {
        cell.numFmt = "dd/mm/yyyy";
      }
      if (index % 2 === 1) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
      }
    });
  });

  const totalsRow = sheet.addRow([]);
  const moneyIndexes = INVOICE_COLUMNS.map((column, index) =>
    column.kind === "money" ? index + 1 : 0,
  ).filter((value) => value > 0);

  moneyIndexes.forEach((excelColumn) => {
    const column = INVOICE_COLUMNS[excelColumn - 1];
    const key = column.key;
    if (!MONEY_COLUMN_KEYS.has(key)) return;
    const total = rows.reduce((sum, row) => {
      const value = row[key as keyof InvoiceRecord];
      return sum + (typeof value === "number" ? value : 0);
    }, 0);
    totalsRow.getCell(excelColumn).value = Math.round(total);
  });

  totalsRow.getCell(1).value = `TỔNG CỘNG (${rows.length} hóa đơn)`;
  sheet.mergeCells(totalsRow.number, 1, totalsRow.number, 7);
  totalsRow.height = 26;

  totalsRow.eachCell({ includeEmpty: true }, (cell, columnNumber) => {
    const column = INVOICE_COLUMNS[columnNumber - 1];
    cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: "FF065F46" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: EMERALD_LIGHT } };
    cell.border = {
      ...thinBorder,
      top: { style: "double" as const, color: { argb: EMERALD } },
    };
    cell.alignment = {
      vertical: "middle",
      horizontal: column?.align === "right" ? "right" : "center",
    };
    if (column?.kind === "money") cell.numFmt = "#,##0";
  });

  const noteRow = sheet.addRow([]);
  noteRow.getCell(1).value =
    "Bảng kê được tạo tự động bởi BinnaKit – binnakit.vn (dữ liệu xử lý 100% tại trình duyệt).";
  noteRow.getCell(1).font = { name: "Calibri", size: 9, italic: true, color: { argb: "FF6B7280" } };
  sheet.mergeCells(noteRow.number, 1, noteRow.number, INVOICE_COLUMNS.length);

  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1 + rows.length, column: INVOICE_COLUMNS.length },
  };

  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer as unknown as ArrayBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

/** Build and download the formatted .xlsx statement. */
export async function exportInvoicesToExcel(rows: InvoiceRecord[]): Promise<void> {
  const blob = await buildInvoiceWorkbook(rows);
  const now = new Date();
  const fileName = `bang-ke-hoa-don_${pad2(now.getDate())}-${pad2(now.getMonth() + 1)}-${now.getFullYear()}.xlsx`;
  downloadBlob(blob, fileName);
}

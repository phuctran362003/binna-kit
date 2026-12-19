import { downloadBlob } from "@/lib/download";
import { pad2 } from "@/lib/format";
import type { CurrencyCode } from "./currencies";
import { formatMoney } from "./rates";
import { readCurrencyAmount } from "./pronunciation";

const EMERALD = "FF047857";
const ZEBRA = "FFF8FAFC";
const BORDER_COLOR = "FFD1D5DB";

export type CurrencyTableRow = {
  code: CurrencyCode;
  name: string;
  /** How many units of this currency equal 1 unit of the source currency. */
  rate: number;
  /** Converted amount. */
  amount: number;
  /** Vietnamese reading of the converted amount. */
  words: string;
};

export type CurrencyExportMeta = {
  amount: number;
  from: CurrencyCode;
  to: CurrencyCode;
  sourceLabel: string;
  updatedLabel: string;
};

/** Build and download the conversion table as a formatted .xlsx file. */
export async function exportCurrencyToExcel(
  rows: CurrencyTableRow[],
  meta: CurrencyExportMeta,
): Promise<void> {
  const ExcelJS = (await import("exceljs")).default;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "BinnaKit";
  workbook.created = new Date();
  workbook.modified = new Date();

  const sheet = workbook.addWorksheet("Quy doi tien te", {
    views: [{ state: "frozen", ySplit: 6 }],
    pageSetup: {
      paperSize: 9,
      orientation: "landscape",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 },
    },
  });

  sheet.columns = [
    { width: 7 },
    { width: 14 },
    { width: 28 },
    { width: 22 },
    { width: 24 },
    { width: 56 },
  ];

  // Title + context lines.
  const titleRow = sheet.addRow([
    `Quy đổi ${formatMoney(meta.amount, meta.from)} ${meta.from} sang các đơn vị tiền`,
  ]);
  titleRow.font = { name: "Calibri", size: 14, bold: true, color: { argb: "FF0F172A" } };
  sheet.mergeCells(titleRow.number, 1, titleRow.number, 6);

  const rateRow = sheet.addRow([
    `Tỷ giá: ${meta.sourceLabel}${meta.updatedLabel ? ` · ${meta.updatedLabel}` : ""}`,
  ]);
  rateRow.font = { name: "Calibri", size: 10, italic: true, color: { argb: "FF6B7280" } };
  sheet.mergeCells(rateRow.number, 1, rateRow.number, 6);

  sheet.addRow([]);
  sheet.addRow([]);

  const thinBorder = {
    top: { style: "thin" as const, color: { argb: BORDER_COLOR } },
    left: { style: "thin" as const, color: { argb: BORDER_COLOR } },
    bottom: { style: "thin" as const, color: { argb: BORDER_COLOR } },
    right: { style: "thin" as const, color: { argb: BORDER_COLOR } },
  };

  const headerRow = sheet.addRow([
    "STT",
    "Mã tiền",
    "Tên đồng tiền",
    `Tỷ giá (1 ${meta.from} = ?)`,
    "Số tiền quy đổi",
    "Đọc bằng chữ",
  ]);
  headerRow.height = 30;
  headerRow.eachCell((cell) => {
    cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: EMERALD } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = thinBorder;
  });

  rows.forEach((row, index) => {
    const excelRow = sheet.addRow([
      index + 1,
      row.code,
      row.name,
      row.rate,
      row.amount,
      row.words || readCurrencyAmount(row.amount, row.code, { capitalize: true }),
    ]);

    excelRow.eachCell({ includeEmpty: true }, (cell, columnNumber) => {
      cell.border = thinBorder;
      cell.font = { name: "Calibri", size: 11 };
      cell.alignment = {
        vertical: "middle",
        horizontal:
          columnNumber === 1 || columnNumber === 2
            ? "center"
            : columnNumber === 3 || columnNumber === 6
              ? "left"
              : "right",
        wrapText: columnNumber === 6,
      };
      if (columnNumber === 4) {
        cell.numFmt = row.rate >= 1 ? "#,##0.00##" : "0.000000";
      }
      if (columnNumber === 5) {
        cell.numFmt = row.code === "VND" || row.code === "JPY" || row.code === "KRW" ? "#,##0" : "#,##0.00";
      }
      if (index % 2 === 1) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
      }
    });
  });

  const noteRow = sheet.addRow([]);
  noteRow.getCell(1).value =
    "Quy đổi bằng BinnaKit – binnakit.vn. Tỷ giá chỉ mang tính tham khảo, vui lòng đối chiếu tỷ giá ngân hàng khi hạch toán.";
  noteRow.getCell(1).font = { name: "Calibri", size: 9, italic: true, color: { argb: "FF6B7280" } };
  sheet.mergeCells(noteRow.number, 1, noteRow.number, 6);

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer as unknown as ArrayBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const now = new Date();
  downloadBlob(
    blob,
    `quy-doi-${meta.from.toLowerCase()}-${meta.to.toLowerCase()}_${pad2(now.getDate())}-${pad2(
      now.getMonth() + 1,
    )}-${now.getFullYear()}.xlsx`,
  );
}

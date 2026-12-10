import { pad2 } from "@/lib/format";
import { downloadBlob } from "@/lib/download";
import type { WordRow } from "./batch";

const EMERALD = "FF047857";
const ZEBRA = "FFF8FAFC";
const BORDER_COLOR = "FFD1D5DB";

/** Build and download the batch results as a formatted .xlsx file. */
export async function exportWordsToExcel(rows: WordRow[]): Promise<void> {
  const ExcelJS = (await import("exceljs")).default;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "BinnaKit";
  workbook.created = new Date();
  workbook.modified = new Date();

  const sheet = workbook.addWorksheet("So thanh chu", {
    views: [{ state: "frozen", ySplit: 1 }],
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
    { key: "index", width: 7 },
    { key: "amount", width: 20 },
    { key: "words", width: 82 },
  ];

  const thinBorder = {
    top: { style: "thin" as const, color: { argb: BORDER_COLOR } },
    left: { style: "thin" as const, color: { argb: BORDER_COLOR } },
    bottom: { style: "thin" as const, color: { argb: BORDER_COLOR } },
    right: { style: "thin" as const, color: { argb: BORDER_COLOR } },
  };

  const headerRow = sheet.addRow(["STT", "Số tiền", "Bằng chữ"]);
  headerRow.height = 30;
  headerRow.eachCell((cell) => {
    cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: EMERALD } };
    cell.alignment = { vertical: "middle", horizontal: "center" };
    cell.border = thinBorder;
  });

  rows.forEach((row, index) => {
    const excelRow = sheet.addRow([
      index + 1,
      row.amount ?? row.raw,
      row.amount === null ? "Chưa hiểu số tiền này" : row.words,
    ]);

    excelRow.eachCell({ includeEmpty: true }, (cell, columnNumber) => {
      cell.border = thinBorder;
      cell.font = { name: "Calibri", size: 11 };
      cell.alignment = {
        vertical: "middle",
        horizontal: columnNumber === 1 ? "center" : columnNumber === 2 ? "right" : "left",
        wrapText: columnNumber === 3,
      };
      if (columnNumber === 2 && row.amount !== null) {
        cell.numFmt = "#,##0.##";
      }
      if (index % 2 === 1) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
      }
    });
  });

  const noteRow = sheet.addRow([]);
  noteRow.getCell(1).value =
    "Đổi số thành chữ bằng BinnaKit – binnakit.vn (dữ liệu xử lý 100% tại trình duyệt).";
  noteRow.getCell(1).font = { name: "Calibri", size: 9, italic: true, color: { argb: "FF6B7280" } };
  sheet.mergeCells(noteRow.number, 1, noteRow.number, 3);

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer as unknown as ArrayBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const now = new Date();
  downloadBlob(
    blob,
    `so-thanh-chu_${pad2(now.getDate())}-${pad2(now.getMonth() + 1)}-${now.getFullYear()}.xlsx`,
  );
}

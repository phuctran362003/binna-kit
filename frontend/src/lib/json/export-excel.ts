import { pad2 } from "@/lib/format";
import { downloadBlob } from "@/lib/download";
import {
  buildJsonTableData,
  jsonCellToText,
  type JsonColumnSelection,
  type JsonTableResult,
} from "@/lib/jsonToTableParser";

const EMERALD = "FF047857";
const ZEBRA = "FFF8FAFC";
const BORDER_COLOR = "FFD1D5DB";

function columnWidth(header: string, values: string[]): number {
  const longest = values.reduce((max, value) => Math.max(max, value.length), header.length);
  return Math.min(46, Math.max(12, longest + 4));
}

/** Download the current JSON table as a formatted .xlsx file. */
export async function exportJsonTableToExcel(
  result: JsonTableResult,
  selection?: JsonColumnSelection[],
): Promise<void> {
  const { headers, rows } = buildJsonTableData(result, selection);
  if (!headers.length || !rows.length) {
    throw new Error("Bảng chưa có dữ liệu để tải.");
  }

  const ExcelJS = (await import("exceljs")).default;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "BinnaKit";
  workbook.created = new Date();
  workbook.modified = new Date();

  const sheet = workbook.addWorksheet("Du lieu JSON", {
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

  sheet.columns = headers.map((header, index) => ({
    width: columnWidth(
      header,
      rows.map((row) => jsonCellToText(row[index])),
    ),
  }));

  const thinBorder = {
    top: { style: "thin" as const, color: { argb: BORDER_COLOR } },
    left: { style: "thin" as const, color: { argb: BORDER_COLOR } },
    bottom: { style: "thin" as const, color: { argb: BORDER_COLOR } },
    right: { style: "thin" as const, color: { argb: BORDER_COLOR } },
  };

  const headerRow = sheet.addRow(headers);
  headerRow.height = 30;
  headerRow.eachCell((cell) => {
    cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: EMERALD } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = thinBorder;
  });

  rows.forEach((row, index) => {
    const excelRow = sheet.addRow(row.map((cell) => (cell === null ? "" : cell)));
    excelRow.eachCell({ includeEmpty: true }, (cell) => {
      cell.border = thinBorder;
      cell.font = { name: "Calibri", size: 11 };
      cell.alignment = { vertical: "middle", horizontal: "left", wrapText: true };

      if (index % 2 === 1) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
      }
    });
  });

  const noteRow = sheet.addRow([]);
  noteRow.getCell(1).value =
    "Dữ liệu chuyển từ JSON bằng BinnaKit – binnakit.vn (xử lý 100% tại trình duyệt).";
  noteRow.getCell(1).font = { name: "Calibri", size: 9, italic: true, color: { argb: "FF6B7280" } };
  if (headers.length > 1) {
    sheet.mergeCells(noteRow.number, 1, noteRow.number, headers.length);
  }

  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1 + rows.length, column: headers.length },
  };

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer as unknown as ArrayBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const now = new Date();
  downloadBlob(
    blob,
    `json-sang-excel_${pad2(now.getDate())}-${pad2(now.getMonth() + 1)}-${now.getFullYear()}.xlsx`,
  );
}

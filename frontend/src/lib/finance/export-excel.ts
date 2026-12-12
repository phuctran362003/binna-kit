import { pad2 } from "@/lib/format";
import { downloadBlob } from "@/lib/download";
import {
  buildFinanceTableData,
  financeCellToText,
  type FinanceColumnSelection,
  type FinanceLayout,
  type FinanceTableResult,
} from "@/lib/finance/parser";

const EMERALD = "FF047857";
const ZEBRA = "FFF8FAFC";
const GROUP_FILL = "FFECFDF5";
const BORDER_COLOR = "FFD1D5DB";

function columnWidth(header: string, values: string[]): number {
  const longest = values.reduce((max, value) => Math.max(max, value.length), header.length);
  return Math.min(48, Math.max(12, longest + 4));
}

function downloadFileName(layout: FinanceLayout): string {
  const now = new Date();
  const suffix = layout === "nested" ? "phan-cap" : "giao-dich";
  return `du-lieu-tai-chinh-${suffix}_${pad2(now.getDate())}-${pad2(now.getMonth() + 1)}-${now.getFullYear()}.xlsx`;
}

/** Download the current financial table as a formatted .xlsx file. */
export async function exportFinanceTableToExcel(
  result: FinanceTableResult,
  layout: FinanceLayout,
  selection?: FinanceColumnSelection[],
): Promise<void> {
  const { headers, rows, rowKinds } = buildFinanceTableData(result, layout, selection);
  if (!headers.length || !rows.length) {
    throw new Error("Bảng chưa có dữ liệu để tải.");
  }

  const ExcelJS = (await import("exceljs")).default;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "BinnaKit";
  workbook.created = new Date();
  workbook.modified = new Date();

  const sheet = workbook.addWorksheet(layout === "nested" ? "Phan cap" : "Giao dich", {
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
      rows.map((row) => financeCellToText(row[index])),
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
    const isGroup = layout === "nested" && rowKinds[index] === "group";

    excelRow.eachCell({ includeEmpty: true }, (cell) => {
      cell.border = thinBorder;
      cell.font = { name: "Calibri", size: 11, bold: isGroup };
      cell.alignment = { vertical: "middle", horizontal: "left", wrapText: true };

      if (isGroup) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: GROUP_FILL } };
      } else if (index % 2 === 1) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
      }
    });

    // Right-align numeric cells so amounts, balances and quantities read like Excel numbers.
    row.forEach((value, columnIndex) => {
      if (typeof value === "number") {
        const cell = excelRow.getCell(columnIndex + 1);
        cell.alignment = { vertical: "middle", horizontal: "right", wrapText: true };
        cell.numFmt = Number.isInteger(value) ? "#,##0" : "#,##0.00";
      }
    });
  });

  const noteRow = sheet.addRow([]);
  noteRow.getCell(1).value =
    "Dữ liệu chuyển từ JSON/XML bằng BinnaKit – binnakit.vn (xử lý 100% tại trình duyệt).";
  noteRow.getCell(1).font = { name: "Calibri", size: 9, italic: true, color: { argb: "FF6B7280" } };
  if (headers.length > 1) {
    sheet.mergeCells(noteRow.number, 1, noteRow.number, headers.length);
  }

  if (layout === "flat") {
    sheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1 + rows.length, column: headers.length },
    };
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer as unknown as ArrayBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  downloadBlob(blob, downloadFileName(layout));
}

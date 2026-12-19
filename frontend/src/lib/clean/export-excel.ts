import { pad2 } from "@/lib/format";
import { downloadBlob } from "@/lib/download";
import type { CleanTableResult } from "./types";
import { detectColumnKind } from "./normalize";

const EMERALD = "FF047857";
const ZEBRA = "FFF8FAFC";
const CHANGED = "FFFEF3C7";
const BORDER_COLOR = "FFD1D5DB";

function columnWidth(header: string, rows: string[][]): number {
  const kind = detectColumnKind(header);
  if (kind === "phone") return 18;
  if (kind === "tax-id") return 18;
  if (kind === "date") return 14;
  if (kind === "name") return 26;

  const longest = rows.reduce((max, row) => Math.max(max, (row[0] ?? "").length), header.length);
  return Math.min(48, Math.max(12, longest + 4));
}

/** Download the cleaned table as a formatted .xlsx (changed cells highlighted). */
export async function exportCleanTableToExcel(result: CleanTableResult): Promise<void> {
  const ExcelJS = (await import("exceljs")).default;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "BinnaKit";
  workbook.created = new Date();
  workbook.modified = new Date();

  const sheet = workbook.addWorksheet("Du lieu da lam sach", {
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

  sheet.columns = result.headers.map((header, index) => ({
    width: columnWidth(header, result.rows.map((row) => [row[index] ?? ""])),
  }));

  const thinBorder = {
    top: { style: "thin" as const, color: { argb: BORDER_COLOR } },
    left: { style: "thin" as const, color: { argb: BORDER_COLOR } },
    bottom: { style: "thin" as const, color: { argb: BORDER_COLOR } },
    right: { style: "thin" as const, color: { argb: BORDER_COLOR } },
  };

  const headerRow = sheet.addRow(result.headers);
  headerRow.height = 30;
  headerRow.eachCell((cell) => {
    cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: EMERALD } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = thinBorder;
  });

  const changed = new Map<string, string>();
  for (const change of result.changes) {
    changed.set(`${change.row}:${change.col}`, change.before);
  }

  result.rows.forEach((row, index) => {
    const excelRow = sheet.addRow(row);
    excelRow.eachCell({ includeEmpty: true }, (cell, columnNumber) => {
      const before = changed.get(`${index}:${columnNumber - 1}`);
      cell.border = thinBorder;
      cell.font = { name: "Calibri", size: 11 };
      cell.alignment = { vertical: "middle", horizontal: "left", wrapText: true };

      if (before !== undefined) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: CHANGED } };
        cell.note = `Trước khi làm sạch: ${before}`;
      } else if (index % 2 === 1) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
      }
    });
  });

  const noteRow = sheet.addRow([]);
  noteRow.getCell(1).value =
    "Dữ liệu đã làm sạch bằng BinnaKit – binnakit.vn (xử lý 100% tại trình duyệt). Ô màu vàng là ô đã được sửa.";
  noteRow.getCell(1).font = { name: "Calibri", size: 9, italic: true, color: { argb: "FF6B7280" } };
  if (result.headers.length > 1) {
    sheet.mergeCells(noteRow.number, 1, noteRow.number, result.headers.length);
  }

  if (result.rows.length > 0) {
    sheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1 + result.rows.length, column: result.headers.length },
    };
  }

  // Second sheet: a readable change log for auditing.
  if (result.changes.length > 0) {
    const log = workbook.addWorksheet("Thay doi");
    log.columns = [
      { width: 8 },
      { width: 24 },
      { width: 16 },
      { width: 44 },
      { width: 44 },
    ];
    const logHeader = log.addRow(["Dòng", "Cột", "Loại sửa", "Trước khi sửa", "Sau khi sửa"]);
    logHeader.eachCell((cell) => {
      cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: EMERALD } };
      cell.border = thinBorder;
      cell.alignment = { vertical: "middle", horizontal: "center" };
    });

    const KIND_LABELS: Record<string, string> = {
      font: "Lỗi font",
      spaces: "Khoảng trắng",
      name: "Tên riêng",
      phone: "Điện thoại",
      "tax-id": "Mã số thuế",
      date: "Ngày tháng",
      "tone-position": "Lệch vị trí dấu",
      accent: "Nghi ngờ sai dấu",
      ai: "Gợi ý từ AI",
    };

    result.changes.forEach((change) => {
      const logRow = log.addRow([
        change.row + 2,
        result.headers[change.col] ?? `Cột ${change.col + 1}`,
        KIND_LABELS[change.kind] ?? change.kind,
        change.before,
        change.after,
      ]);
      logRow.eachCell({ includeEmpty: true }, (cell) => {
        cell.border = thinBorder;
        cell.font = { name: "Calibri", size: 11 };
        cell.alignment = { vertical: "middle", horizontal: "left", wrapText: true };
      });
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer as unknown as ArrayBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const now = new Date();
  downloadBlob(
    blob,
    `du-lieu-da-lam-sach_${pad2(now.getDate())}-${pad2(now.getMonth() + 1)}-${now.getFullYear()}.xlsx`,
  );
}

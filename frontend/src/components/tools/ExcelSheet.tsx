"use client";

import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { Loader2 } from "@/components/icons/HandIcons";
import { cn } from "@/lib/cn";

export type ExcelSheetCell = {
  text: string;
  /** Full text shown in the formula bar when the cell is selected. */
  value?: string;
  numeric?: boolean;
  align?: "left" | "center" | "right";
  changed?: boolean;
  /** Previous value shown struck-through for cleaned cells. */
  before?: string;
  muted?: boolean;
  title?: string;
};

export type ExcelSheetRow = {
  cells: ExcelSheetCell[];
  tone?: "normal" | "group" | "total";
};

export type ExcelSheetTab = {
  name: string;
  meta?: string;
};

type ExcelSheetProps = {
  /** File name shown in the green title bar. */
  title: string;
  /** Worksheet name shown on the active tab when `tabs` is omitted. */
  sheetName: string;
  columns: string[];
  rows: ExcelSheetRow[];
  totalRows?: number;
  totalColumns?: number;
  statusLeft?: string;
  /** Action buttons rendered as an Excel-style ribbon. */
  toolbar?: ReactNode;
  summaryRow?: {
    label: string;
    labelSpan: number;
    cells: ExcelSheetCell[];
  };
  tabs?: ExcelSheetTab[];
  activeTab?: string;
  onSelectTab?: (name: string) => void;
  loadingTab?: string | null;
  loading?: boolean;
  loadingLabel?: string;
  footer?: ReactNode;
  caption?: string;
  minWidthClassName?: string;
  bodyHeightClassName?: string;
  className?: string;
};

type Selection = {
  row: number;
  col: number;
};

/** 0 -> A, 25 -> Z, 26 -> AA (same as Excel column headings). */
export function columnLetter(index: number): string {
  let n = index;
  let result = "";
  while (n >= 0) {
    result = String.fromCharCode(65 + (n % 26)) + result;
    n = Math.floor(n / 26) - 1;
  }
  return result;
}

function alignmentClass(cell: ExcelSheetCell): string {
  if (cell.align === "center") return "text-center";
  if (cell.align === "right") return "text-right tabular-nums";
  if (cell.numeric) return "text-right tabular-nums";
  return "text-left";
}

/**
 * Read-only spreadsheet preview dressed up like a lightweight Microsoft Excel
 * window: green title bar, ribbon toolbar, formula bar, A/B/C headings, row
 * numbers, sheet tabs and a status bar. Data stays 100% in the browser.
 */
export function ExcelSheet({
  title,
  sheetName,
  columns,
  rows,
  totalRows,
  totalColumns,
  statusLeft,
  toolbar,
  summaryRow,
  tabs,
  activeTab,
  onSelectTab,
  loadingTab,
  loading = false,
  loadingLabel,
  footer,
  caption,
  minWidthClassName,
  bodyHeightClassName,
  className,
}: ExcelSheetProps) {
  const [selected, setSelected] = useState<Selection | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [sheetName, columns.length]);

  const selectedCell =
    selected && rows[selected.row]?.cells[selected.col]
      ? rows[selected.row].cells[selected.col]
      : null;
  const selectedRef =
    selectedCell && selected ? `${columnLetter(selected.col)}${selected.row + 2}` : "";

  function handleTableClick(event: MouseEvent<HTMLTableSectionElement>) {
    const target = event.target as HTMLElement | null;
    const cell = target?.closest<HTMLTableCellElement>("td[data-row][data-col]");
    if (!cell) return;
    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);
    if (Number.isInteger(row) && Number.isInteger(col)) {
      setSelected({ row, col });
    }
  }

  const hasTabs = Boolean(tabs && tabs.length);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-[#c8c6c4] bg-white shadow-card",
        className,
      )}
    >
      {/* Title bar */}
      <div className="flex items-center justify-between gap-3 bg-[#107c41] px-3 py-1.5 text-white">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-white/15 text-[11px] font-black leading-none"
            aria-hidden="true"
          >
            X
          </span>
          <span className="truncate text-xs font-semibold sm:text-[13px]">{title}</span>
        </div>
        <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-[#9be7c0]" aria-hidden="true" />
          Xem trước
        </span>
      </div>

      {/* Ribbon actions */}
      {toolbar ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-[#d4d4d4] bg-[#f3f2f1] px-2.5 py-2">
          {toolbar}
        </div>
      ) : null}

      {/* Formula bar */}
      <div className="flex items-stretch border-b border-[#d4d4d4] bg-white text-sm">
        <div
          className="flex w-16 shrink-0 items-center justify-center border-r border-[#d4d4d4] bg-[#fafafa] px-1 font-mono text-xs text-slate-600"
          aria-live="polite"
          title="Ô đang chọn"
        >
          {selectedRef}
        </div>
        <div
          className="flex w-9 shrink-0 items-center justify-center border-r border-[#d4d4d4] bg-white font-serif text-sm italic text-slate-500"
          aria-hidden="true"
        >
          fx
        </div>
        <div className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap px-3 py-1.5 text-sm text-slate-800">
          {selectedCell ? (
            selectedCell.value ?? selectedCell.text
          ) : (
            <span className="text-slate-400">Chọn một ô để xem nội dung đầy đủ</span>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className="relative">
        <div
          className={cn(
            "overflow-auto bg-white",
            bodyHeightClassName ?? "max-h-[520px]",
            !rows.length && "min-h-[180px]",
          )}
        >
          <table
            className={cn("w-full border-separate border-spacing-0 text-sm", minWidthClassName)}
          >
            <caption className="sr-only">
              {caption ?? `Bảng xem trước ${sheetName}`}
            </caption>
            <thead>
              <tr>
                <th
                  scope="col"
                  aria-label="Chọn tất cả"
                  className="sticky left-0 top-0 z-30 h-7 w-11 min-w-[44px] border-b border-r border-[#c8c6c4] bg-[#f3f2f1] p-0"
                >
                  <span
                    className="mx-auto block h-0 w-0 border-r-[7px] border-t-[7px] border-r-transparent border-t-[#9e9c9a]"
                    aria-hidden="true"
                  />
                </th>
                {columns.map((_, index) => (
                  <th
                    key={`letter-${index}`}
                    scope="col"
                    className="sticky top-0 z-20 h-7 min-w-[72px] border-b border-r border-[#c8c6c4] bg-[#f3f2f1] px-2 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500"
                  >
                    {columnLetter(index)}
                  </th>
                ))}
              </tr>
              <tr>
                <th
                  scope="row"
                  className="sticky left-0 top-7 z-20 h-9 w-11 min-w-[44px] border-b border-r border-[#c8c6c4] bg-[#f3f2f1] px-1.5 text-right text-[11px] font-medium tabular-nums text-slate-500"
                >
                  1
                </th>
                {columns.map((header, index) => (
                  <th
                    key={`header-${index}`}
                    scope="col"
                    className="sticky top-7 z-10 h-9 whitespace-nowrap border-b border-r border-[#c8c6c4] bg-[#f8f7f6] px-2.5 py-1.5 text-left text-sm font-semibold text-slate-800"
                  >
                    {header || (
                      <span className="font-normal text-slate-400">
                        Cột {columnLetter(index)}
                      </span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody onClick={handleTableClick}>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="hover:bg-[#f7fbf9]">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 h-9 w-11 min-w-[44px] border-b border-r border-[#e1dfdd] bg-[#f3f2f1] px-1.5 text-right text-[11px] font-medium tabular-nums text-slate-500"
                  >
                    {rowIndex + 2}
                  </th>
                  {row.cells.map((cell, colIndex) => {
                    const isSelected =
                      selected?.row === rowIndex && selected?.col === colIndex;
                    const isGroup = row.tone === "group";
                    const isTotal = row.tone === "total";
                    const text = cell.text;
                    const titleText =
                      cell.title ??
                      (cell.changed && cell.before
                        ? `Trước khi sửa: ${cell.before}`
                        : text || undefined);
                    return (
                      <td
                        key={colIndex}
                        data-row={rowIndex}
                        data-col={colIndex}
                        title={titleText}
                        className={cn(
                          "h-9 max-w-[320px] cursor-cell whitespace-nowrap border-b border-r border-[#e1dfdd] px-2.5 py-1.5 align-middle text-sm text-slate-800",
                          alignmentClass(cell),
                          cell.muted && "text-slate-300",
                          isGroup && "bg-brand-50 font-semibold text-brand-900",
                          isTotal && "bg-[#e6f4ea] font-bold text-[#0b5c34]",
                          cell.changed && "bg-amber-50 text-amber-950",
                          isSelected &&
                            "relative z-[1] outline outline-2 -outline-offset-2 outline-[#107c41]",
                          isSelected && !cell.changed && !isGroup && !isTotal && "bg-[#eef8f2]",
                        )}
                      >
                        {cell.changed && cell.before?.trim() ? (
                          <span className="flex min-w-0 flex-col">
                            <span className="text-[10px] leading-3 text-amber-600 line-through">
                              {cell.before}
                            </span>
                            <span className="block truncate">{text}</span>
                          </span>
                        ) : (
                          <span
                            className={cn(
                              "block truncate",
                              !text && "text-slate-300",
                            )}
                          >
                            {text || "—"}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
            {summaryRow ? (
              <tfoot>
                <tr>
                  <th
                    scope="row"
                    className="sticky bottom-0 left-0 z-30 w-11 min-w-[44px] border-r border-t-2 border-r-[#c8c6c4] border-t-[#107c41] bg-[#e6f4ea] px-1.5 py-2 text-right text-[11px] font-bold text-[#0b5c34]"
                  >
                    Σ
                  </th>
                  <td
                    colSpan={summaryRow.labelSpan}
                    className="sticky bottom-0 z-20 border-r border-t-2 border-r-[#c8c6c4] border-t-[#107c41] bg-[#e6f4ea] px-2.5 py-2 text-right text-sm font-bold text-[#0b5c34]"
                  >
                    {summaryRow.label}
                  </td>
                  {summaryRow.cells.map((cell, index) => (
                    <td
                      key={index}
                      className={cn(
                        "sticky bottom-0 z-20 whitespace-nowrap border-r border-t-2 border-r-[#c8c6c4] border-t-[#107c41] bg-[#e6f4ea] px-2.5 py-2 text-sm font-bold text-[#0b5c34]",
                        alignmentClass(cell),
                      )}
                    >
                      {cell.text}
                    </td>
                  ))}
                </tr>
              </tfoot>
            ) : null}
          </table>
        </div>

        {loading ? (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-white/85 px-4 backdrop-blur-[1px]">
            <span
              className="inline-flex items-center gap-2 rounded-xl border border-[#c8c6c4] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm"
              role="status"
              aria-live="polite"
            >
              <Loader2 className="h-4 w-4 animate-spin text-[#107c41]" aria-hidden="true" />
              {loadingLabel ?? "Đang xử lý dữ liệu, bạn chờ một chút nhé..."}
            </span>
          </div>
        ) : null}
      </div>

      {footer ? <div className="border-t border-[#d4d4d4] bg-white">{footer}</div> : null}

      {/* Sheet tabs */}
      <div
        role={hasTabs ? "tablist" : undefined}
        aria-label={hasTabs ? "Các sheet trong file" : undefined}
        className="flex items-center gap-1 overflow-x-auto border-t border-[#d4d4d4] bg-[#f3f2f1] px-2 pt-1.5"
      >
        {tabs && tabs.length ? (
          tabs.map((tab) => {
            const active = tab.name === activeTab;
            return (
              <button
                key={tab.name}
                type="button"
                role="tab"
                aria-selected={active}
                disabled={Boolean(loadingTab)}
                onClick={() => onSelectTab?.(tab.name)}
                className={cn(
                  "focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-t-md border border-b-0 px-3 py-1 text-xs transition disabled:cursor-not-allowed disabled:opacity-60",
                  active
                    ? "border-[#c8c6c4] bg-white font-semibold text-[#107c41] shadow-[inset_0_2px_0_#107c41]"
                    : "border-transparent bg-transparent font-medium text-slate-600 hover:bg-white/70 hover:text-slate-900",
                )}
              >
                {tab.name}
                {tab.meta ? (
                  <span
                    className={cn(
                      "text-[10px] font-normal",
                      active ? "text-slate-500" : "text-slate-400",
                    )}
                  >
                    {tab.meta}
                  </span>
                ) : null}
              </button>
            );
          })
        ) : (
          <span className="rounded-t-md border border-b-0 border-[#c8c6c4] bg-white px-3 py-1 text-xs font-semibold text-[#107c41] shadow-[inset_0_2px_0_#107c41]">
            {sheetName}
          </span>
        )}
        {loadingTab ? (
          <span
            className="ml-1 inline-flex shrink-0 items-center gap-1.5 text-[11px] text-slate-600"
            role="status"
            aria-live="polite"
          >
            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            Đang đọc sheet “{loadingTab}”...
          </span>
        ) : null}
      </div>

      {/* Status bar */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 border-t border-[#d4d4d4] bg-[#f3f2f1] px-3 py-1 text-[11px] text-slate-600">
        <span className="min-w-0 truncate">{statusLeft ?? "Sẵn sàng"}</span>
        <span className="flex shrink-0 items-center gap-3 tabular-nums">
          <span>
            {totalRows ?? rows.length} dòng · {totalColumns ?? columns.length} cột
          </span>
          <span className="hidden sm:inline">100%</span>
        </span>
      </div>
    </div>
  );
}

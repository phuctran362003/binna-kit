"use client";

import { ChevronDown } from "@/components/icons/HandIcons";
import { cn } from "@/lib/cn";

type ShowMoreRowsProps = {
  /** Rows currently rendered in the preview table. */
  shown: number;
  /** Rows available in the data (not only the previewed ones). */
  total: number;
  onShowMore: () => void;
  /** How many more rows each click adds. */
  step?: number;
  className?: string;
};

/**
 * Keeps the preview table light: only the first rows are in the DOM while the
 * export buttons still use the full data set. Clicking adds another page.
 */
export function ShowMoreRows({ shown, total, onShowMore, step = 200, className }: ShowMoreRowsProps) {
  if (shown >= total) return null;

  const remaining = total - shown;
  const next = Math.min(step, remaining);

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-1 rounded-b-2xl border-t border-slate-100 bg-white px-3 py-3",
        className,
      )}
    >
      <button
        type="button"
        onClick={onShowMore}
        className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
      >
        <ChevronDown className="h-4 w-4" aria-hidden="true" />
        Xem thêm {next} dòng
      </button>
      <p className="text-xs text-slate-500">
        Đang hiện {shown}/{total} dòng để bảng nhẹ và mượt. Tải Excel hoặc Copy vẫn lấy đủ 100% dữ liệu.
      </p>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Download, Loader2 } from "@/components/icons/HandIcons";
import { cn } from "@/lib/cn";

type ExcelExportButtonProps = {
  onExport: () => Promise<void>;
  label?: string;
  className?: string;
  disabled?: boolean;
};

/** Primary download action, always in Excel green. */
export function ExcelExportButton({
  onExport,
  label = "Tải file Excel (.xlsx)",
  className,
  disabled = false,
}: ExcelExportButtonProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function handleClick() {
    if (busy || disabled) return;
    setBusy(true);
    setError(false);
    try {
      await onExport();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={cn("flex flex-col items-center gap-1", className)}>
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || busy}
        aria-busy={busy}
        className="focus-ring inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="h-4 w-4" aria-hidden="true" />
        )}
        {busy ? "Đang tạo file Excel..." : label}
      </button>
      {error ? (
        <span className="text-xs text-rose-600" role="alert">
          Chưa tạo được file. Bạn thử bấm lại nhé.
        </span>
      ) : null}
    </div>
  );
}

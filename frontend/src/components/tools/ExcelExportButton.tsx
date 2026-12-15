"use client";

import { useState } from "react";
import { Download, Loader2 } from "@/components/icons/HandIcons";
import { cn } from "@/lib/cn";

type ExcelExportButtonProps = {
  onExport: () => Promise<void>;
  label?: string;
  className?: string;
  disabled?: boolean;
  size?: "sm" | "md";
};

/** Primary download action, always in the BinnaKit logo green. */
export function ExcelExportButton({
  onExport,
  label = "Tải Excel (.xlsx)",
  className,
  disabled = false,
  size = "md",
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
    <div className={cn("flex flex-col items-start gap-1", className)}>
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || busy}
        aria-busy={busy}
        title="Tải file Excel (.xlsx) về máy"
        className={cn(
          "btn-primary w-full sm:w-auto",
          size === "sm" ? "px-3.5 py-2 text-xs" : "px-4 py-2.5 text-sm",
        )}
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="h-4 w-4" aria-hidden="true" />
        )}
        {busy ? "Đang tạo file..." : label}
      </button>
      {error ? (
        <span className="text-xs text-rose-600" role="alert">
          Chưa tạo được file. Bạn thử bấm lại nhé.
        </span>
      ) : null}
    </div>
  );
}

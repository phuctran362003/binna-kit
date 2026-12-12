"use client";

import { useState } from "react";
import { Loader2, Wand2 } from "@/components/icons/HandIcons";
import { cn } from "@/lib/cn";
import { assetPath } from "@/lib/download";
import { SAMPLE_INVOICE_FILES } from "@/lib/invoice/samples";

type SampleDataButtonProps = {
  onFiles: (files: File[]) => void;
  label?: string;
  className?: string;
  disabled?: boolean;
};

/**
 * Loads the bundled sample invoices (public/samples) so visitors see a full
 * result in one click — no data leaves the browser.
 */
export function SampleDataButton({
  onFiles,
  label = "Dùng thử với 3 hóa đơn mẫu",
  className,
  disabled = false,
}: SampleDataButtonProps) {
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");

  async function loadSamples() {
    if (state === "loading" || disabled) return;
    setState("loading");
    try {
      const files = await Promise.all(
        SAMPLE_INVOICE_FILES.map(async (sample) => {
          const response = await fetch(assetPath(`/samples/${sample.fileName}`));
          if (!response.ok) throw new Error("sample-not-found");
          const blob = await response.blob();
          return new File([blob], sample.fileName, { type: "text/xml" });
        }),
      );
      onFiles(files);
      setState("idle");
    } catch {
      setState("error");
    }
  }

  return (
    <div className={cn("flex flex-col items-center gap-1", className)}>
      <button
        type="button"
        onClick={loadSamples}
        disabled={disabled || state === "loading"}
        aria-busy={state === "loading"}
        className="focus-ring inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {state === "loading" ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Wand2 className="h-4 w-4" aria-hidden="true" />
        )}
        {state === "loading" ? "Đang nạp hóa đơn mẫu..." : label}
      </button>
      <span className="text-xs text-slate-400" aria-live="polite">
        {state === "error"
          ? "Chưa tải được dữ liệu mẫu. Bạn thử lại hoặc chọn file từ máy nhé."
          : "3 hóa đơn mẫu của doanh nghiệp Việt, không cần chuẩn bị file."}
      </span>
    </div>
  );
}

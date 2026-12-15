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
  label = "Dùng thử dữ liệu mẫu",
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
        title="Nạp 3 hóa đơn XML mẫu của doanh nghiệp Việt"
        className="btn-soft px-3.5 py-2 text-xs"
      >
        {state === "loading" ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {state === "loading" ? "Đang nạp mẫu..." : label}
      </button>
      {state === "error" ? (
        <span className="text-xs text-rose-600" role="alert">
          Chưa tải được dữ liệu mẫu. Bạn thử lại nhé.
        </span>
      ) : null}
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ClipboardCopy, Loader2 } from "@/components/icons/HandIcons";
import { cn } from "@/lib/cn";
import { copyTextToClipboard } from "@/lib/download";

type CopyToClipboardButtonProps = {
  getText: () => string | Promise<string>;
  label?: string;
  className?: string;
  disabled?: boolean;
};

const SUCCESS_MESSAGE = "Đã copy! Mở Excel và bấm Ctrl + V để dán";
const ERROR_MESSAGE = "Chưa copy được. Bạn thử bôi đen bảng rồi nhấn Ctrl + C nhé.";

export function CopyToClipboardButton({
  getText,
  label = "Copy bảng để dán vào Excel",
  className,
  disabled = false,
}: CopyToClipboardButtonProps) {
  const [status, setStatus] = useState<"idle" | "copying" | "copied" | "error">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  function showStatus(next: "copied" | "error") {
    setStatus(next);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setStatus("idle"), 3500);
  }

  async function handleCopy() {
    if (status === "copying") return;
    setStatus("copying");
    try {
      const text = await getText();
      const copied = await copyTextToClipboard(text);
      showStatus(copied ? "copied" : "error");
    } catch {
      showStatus("error");
    }
  }

  const copying = status === "copying";

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        disabled={disabled || copying}
        aria-busy={copying}
        className={cn(
          "focus-ring inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-400 hover:bg-slate-50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60",
          className,
        )}
      >
        {status === "copied" ? (
          <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
        ) : copying ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <ClipboardCopy className="h-4 w-4" aria-hidden="true" />
        )}
        {copying ? "Đang copy..." : status === "copied" ? "Đã copy bảng" : label}
      </button>

      {status === "copied" || status === "error" ? (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "fixed bottom-6 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl",
            status === "copied" ? "bg-slate-900" : "bg-rose-600",
          )}
        >
          {status === "copied" ? (
            <Check className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          ) : null}
          {status === "copied" ? SUCCESS_MESSAGE : ERROR_MESSAGE}
        </div>
      ) : null}
    </>
  );
}

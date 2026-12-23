"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ClipboardCopy, Loader2 } from "@/components/icons/HandIcons";
import { cn } from "@/lib/cn";
import { copyTextToClipboard } from "@/lib/download";

type CopyToClipboardButtonProps = {
  getText: () => string | Promise<string>;
  label?: string;
  successMessage?: string;
  className?: string;
  disabled?: boolean;
  size?: "sm" | "md";
  iconOnly?: boolean;
};

const SUCCESS_MESSAGE = "Đã copy! Mở Excel và bấm Ctrl + V để dán";
const ERROR_MESSAGE = "Chưa copy được. Bạn thử bôi đen bảng rồi nhấn Ctrl + C nhé.";

export function CopyToClipboardButton({
  getText,
  label = "Copy để dán vào Excel",
  successMessage = SUCCESS_MESSAGE,
  className,
  disabled = false,
  size = "md",
  iconOnly = false,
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
  const statusLabel = copying ? "Đang copy..." : status === "copied" ? "Đã copy" : label;

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        disabled={disabled || copying}
        aria-busy={copying}
        aria-label={iconOnly ? statusLabel : undefined}
        title={iconOnly ? statusLabel : undefined}
        className={cn(
          "btn-secondary",
          iconOnly
            ? size === "sm"
              ? "h-9 w-9 shrink-0 p-0"
              : "h-11 w-11 shrink-0 p-0"
            : size === "sm"
              ? "px-3.5 py-2 text-xs"
              : "px-4 py-2.5 text-sm",
          className,
        )}
      >
        {status === "copied" ? (
          <Check
            className={cn("text-brand-600", iconOnly && size === "md" ? "h-5 w-5" : "h-4 w-4")}
            aria-hidden="true"
          />
        ) : copying ? (
          <Loader2
            className={cn("animate-spin", iconOnly && size === "md" ? "h-5 w-5" : "h-4 w-4")}
            aria-hidden="true"
          />
        ) : (
          <ClipboardCopy
            className={cn(iconOnly && size === "md" ? "h-5 w-5" : "h-4 w-4")}
            aria-hidden="true"
          />
        )}
        {iconOnly ? null : statusLabel}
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
            <Check className="h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
          ) : null}
          {status === "copied" ? successMessage : ERROR_MESSAGE}
        </div>
      ) : null}
    </>
  );
}

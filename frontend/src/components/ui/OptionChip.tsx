"use client";

import { Check } from "@/components/icons/HandIcons";
import type { HandIcon } from "@/components/icons/HandIcons";
import { cn } from "@/lib/cn";

type OptionChipProps = {
  icon: HandIcon;
  label: string;
  /** Longer explanation, shown as tooltip + screen-reader hint. */
  hint?: string;
  checked: boolean;
  onChange: () => void;
};

/** Compact icon toggle used instead of long checkbox rows. */
export function OptionChip({ icon: Icon, label, hint, checked, onChange }: OptionChipProps) {
  return (
    <label
      title={hint}
      className={cn(
        "inline-flex cursor-pointer select-none items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition focus-within:ring-2 focus-within:ring-brand-500 focus-within:ring-offset-2",
        checked
          ? "border-brand-200 bg-brand-50 text-brand-700"
          : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700",
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="sr-only"
        aria-label={hint ? `${label} – ${hint}` : label}
      />
      <Icon className={cn("h-3.5 w-3.5", checked ? "text-brand-600" : "text-slate-400")} />
      <span>{label}</span>
      <Check
        className={cn("h-3 w-3 transition", checked ? "text-brand-600" : "opacity-0")}
        aria-hidden="true"
      />
    </label>
  );
}

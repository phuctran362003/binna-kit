"use client";

import type { HandIcon } from "@/components/icons/HandIcons";
import { cn } from "@/lib/cn";

export type SegmentedItem<T extends string> = {
  value: T;
  label: string;
  icon: HandIcon;
  /** Tooltip / accessible hint for the tab. */
  hint?: string;
};

type SegmentedControlProps<T extends string> = {
  items: SegmentedItem<T>[];
  value: T;
  onChange: (next: T) => void;
  label: string;
  className?: string;
};

/** Icon-first tab switch used at the top of every tool workspace. */
export function SegmentedControl<T extends string>({
  items,
  value,
  onChange,
  label,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "inline-flex max-w-full rounded-xl border border-slate-200 bg-slate-100/80 p-1",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            title={item.hint}
            onClick={() => onChange(item.value)}
            className={cn(
              "focus-ring inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition",
              active
                ? "bg-white text-brand-700 shadow-sm ring-1 ring-inset ring-brand-100"
                : "text-slate-500 hover:text-slate-800",
            )}
          >
            <item.icon className={cn("h-4 w-4", active ? "text-brand-600" : "text-slate-400")} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

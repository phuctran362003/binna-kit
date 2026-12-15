import type { HandIcon } from "@/components/icons/HandIcons";
import { cn } from "@/lib/cn";

export type SummaryStat = {
  label: string;
  value: string | number;
  icon: HandIcon;
  /** Small unit shown after the value, e.g. "đ". */
  suffix?: string;
  tone?: "default" | "brand";
  hint?: string;
};

type SummaryStatsProps = {
  stats: SummaryStat[];
  className?: string;
};

/** Compact icon + number cards shown above each result table. */
export function SummaryStats({ stats, className }: SummaryStatsProps) {
  return (
    <dl className={cn("grid grid-cols-2 gap-2.5 sm:auto-cols-fr sm:grid-flow-col", className)}>
      {stats.map((stat) => (
        <div
          key={stat.label}
          title={stat.hint}
          className={cn(
            "flex items-center gap-3 rounded-xl border p-3",
            stat.tone === "brand" ? "border-brand-200 bg-brand-50" : "border-slate-200 bg-white",
          )}
        >
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
              stat.tone === "brand"
                ? "bg-white text-brand-600 ring-1 ring-inset ring-brand-200"
                : "bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100",
            )}
          >
            <stat.icon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <dt
              className={cn(
                "truncate text-[11px] font-semibold uppercase tracking-wide",
                stat.tone === "brand" ? "text-brand-700" : "text-slate-500",
              )}
            >
              {stat.label}
            </dt>
            <dd
              className={cn(
                "text-base font-bold leading-tight tabular-nums sm:text-lg",
                stat.tone === "brand" ? "text-brand-900" : "text-slate-900",
              )}
            >
              {stat.value}
              {stat.suffix ? (
                <span className="ml-0.5 text-xs font-medium text-slate-500">{stat.suffix}</span>
              ) : null}
            </dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

import { cn } from "@/lib/cn";

export type AdSlotVariant = "leaderboard" | "in-article" | "sidebar";

type AdSlotProps = {
  variant?: AdSlotVariant;
  /** AdSense slot id, filled in after approval. */
  slotId?: string;
  className?: string;
  label?: string;
};

const VARIANT_STYLES: Record<AdSlotVariant, string> = {
  leaderboard: "min-h-[90px] w-full max-w-[728px]",
  "in-article": "min-h-[250px] w-full max-w-[728px]",
  sidebar: "min-h-[600px] w-[160px]",
};

/**
 * Ad container with reserved height so Google AdSense never shifts the layout (CLS = 0).
 * Callers must keep at least 24px (mt-6) between this slot and primary buttons.
 */
export function AdSlot({ variant = "leaderboard", slotId, className, label }: AdSlotProps) {
  return (
    <aside
      className={cn("mx-auto my-6 w-full", className)}
      aria-label={label ?? "Vị trí quảng cáo"}
      data-ad-slot={slotId ?? "reserved"}
    >
      <div
        className={cn(
          "mx-auto flex items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-100/70",
          VARIANT_STYLES[variant],
        )}
        aria-hidden="true"
      >
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Quảng cáo</span>
      </div>
    </aside>
  );
}

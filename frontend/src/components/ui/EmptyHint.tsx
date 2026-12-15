import type { HandIcon } from "@/components/icons/HandIcons";
import { cn } from "@/lib/cn";

type EmptyHintProps = {
  icon: HandIcon;
  title: string;
  /** One short sentence — geared to non-technical office users. */
  text?: string;
  className?: string;
};

/** Quiet placeholder shown before a tool has any result. */
export function EmptyHint({ icon: Icon, title, text, className }: EmptyHintProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-white/70 p-3.5 text-sm",
        className,
      )}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
        <Icon className="h-4 w-4" />
      </span>
      <p className="min-w-0 text-slate-500">
        <span className="font-semibold text-slate-700">{title}</span>
        {text ? <span className="text-slate-500"> — {text}</span> : null}
      </p>
    </div>
  );
}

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
        "flex items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white p-3.5 text-sm shadow-sm",
        className,
      )}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700 ring-1 ring-inset ring-brand-200">
        <Icon className="h-4 w-4" />
      </span>
      <p className="min-w-0 text-slate-600">
        <span className="font-bold text-slate-800">{title}</span>
        {text ? <span className="text-slate-500"> — {text}</span> : null}
      </p>
    </div>
  );
}

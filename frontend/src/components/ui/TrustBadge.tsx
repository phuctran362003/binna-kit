import { ShieldCheck } from "@/components/icons/HandIcons";
import { cn } from "@/lib/cn";

const DEFAULT_MESSAGE = "Xử lý 100% tại trình duyệt – không tải file lên máy chủ";

export function TrustBadge({ message = DEFAULT_MESSAGE, className }: { message?: string; className?: string }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50/80 px-2.5 py-1 text-xs font-semibold text-brand-700",
        className,
      )}
    >
      <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

import { ShieldCheck } from "@/components/icons/HandIcons";
import { cn } from "@/lib/cn";

const DEFAULT_MESSAGE = "Xử lý 100% tại trình duyệt – không tải file lên máy chủ";

export function TrustBadge({ message = DEFAULT_MESSAGE, className }: { message?: string; className?: string }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-brand-300 bg-brand-100 px-3 py-1 text-xs font-bold text-brand-800",
        className,
      )}
    >
      <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

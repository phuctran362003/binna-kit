import { ShieldCheck } from "@/components/icons/HandIcons";
import { cn } from "@/lib/cn";

const DEFAULT_MESSAGE = "100% xử lý tại trình duyệt – Không gửi dữ liệu lên mạng";

export function TrustBadge({ message = DEFAULT_MESSAGE, className }: { message?: string; className?: string }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-sm font-medium text-emerald-700",
        className,
      )}
    >
      <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

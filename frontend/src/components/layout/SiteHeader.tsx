import { Logo } from "@/components/brand/Logo";
import { ToolNav } from "@/components/layout/ToolNav";
import { ShieldCheck } from "@/components/icons/HandIcons";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-300 bg-white/95 shadow-sm backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Logo showTagline markClassName="h-10 w-10" />

        <div className="flex items-center gap-3">
          <ToolNav />
          <span className="hidden items-center gap-1.5 rounded-full border border-brand-300 bg-brand-100 px-3 py-1.5 text-xs font-bold text-brand-800 sm:inline-flex">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Bảo mật tại máy
          </span>
        </div>
      </div>
    </header>
  );
}

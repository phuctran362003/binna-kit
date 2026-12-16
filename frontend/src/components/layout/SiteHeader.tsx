import { Logo } from "@/components/brand/Logo";
import { ToolNav } from "@/components/layout/ToolNav";
import { ShieldCheck } from "@/components/icons/HandIcons";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Logo showTagline markClassName="h-10 w-10" />

        <div className="flex items-center gap-3">
          <ToolNav />
          <span className="hidden items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-200 sm:inline-flex">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Bảo mật tại máy
          </span>
        </div>
      </div>
    </header>
  );
}

import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { ShieldCheck } from "@/components/icons/HandIcons";
import { TOOLS } from "@/lib/tools";

export function SiteHeader() {
  const invoiceTool = TOOLS[0];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo showTagline markClassName="h-10 w-10" />

        <nav className="flex items-center gap-2 sm:gap-4" aria-label="Điều hướng chính">
          <Link
            href="/"
            className="focus-ring hidden rounded-lg px-2 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 sm:block"
          >
            Trang chủ
          </Link>
          <Link
            href="/doc-xml-hoa-don-ra-excel"
            className="focus-ring hidden rounded-lg px-2 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 md:block"
          >
            {invoiceTool.title}
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Bảo mật tại máy
          </span>
        </nav>
      </div>
    </header>
  );
}

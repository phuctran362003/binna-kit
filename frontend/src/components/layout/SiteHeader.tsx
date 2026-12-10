import Link from "next/link";
import { ShieldCheck, Sparkles } from "@/components/icons/HandIcons";
import { TOOLS } from "@/lib/tools";

export function SiteHeader() {
  const invoiceTool = TOOLS[0];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="focus-ring flex items-center gap-2 rounded-lg"
          aria-label="BinnaKit – về trang chủ"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Binna<span className="text-emerald-600">Kit</span>
          </span>
        </Link>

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

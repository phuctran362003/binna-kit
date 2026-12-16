"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, X } from "@/components/icons/HandIcons";
import { NAV_CATEGORIES, getToolsByCategory, type ToolDefinition } from "@/lib/tools";
import { cn } from "@/lib/cn";

function isToolActive(pathname: string, tool: ToolDefinition): boolean {
  const href = `/${tool.slug}`;
  return pathname === href || pathname === `${href}/`;
}

function ToolRow({ tool, onNavigate }: { tool: ToolDefinition; onNavigate: () => void }) {
  if (!tool.available) {
    return (
      <li>
        <span className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-500">
          <span>{tool.title}</span>
          <span className="shrink-0 rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-600">
            Sắp ra mắt
          </span>
        </span>
      </li>
    );
  }

  return (
    <li>
      <Link
        href={`/${tool.slug}`}
        onClick={onNavigate}
        className="focus-ring flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-brand-100 hover:text-brand-900"
      >
        <span>{tool.title}</span>
        <span className="shrink-0 rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-bold text-brand-800">
          {tool.badge}
        </span>
      </Link>
    </li>
  );
}

export function ToolNav() {
  const pathname = usePathname();
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  const closeAll = () => {
    setOpenCategory(null);
    setMobileOpen(false);
  };

  // Close every menu when the user opens another page.
  useEffect(() => {
    setOpenCategory(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!openCategory && !mobileOpen) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenCategory(null);
        setMobileOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenCategory(null);
        setMobileOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openCategory, mobileOpen]);

  return (
    <div ref={navRef} className="flex items-center gap-2">
      {/* Desktop navigation */}
      <nav className="hidden items-center gap-1 md:flex" aria-label="Điều hướng chính">
        <Link
          href="/"
          className="focus-ring rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-brand-50 hover:text-brand-800"
        >
          Trang chủ
        </Link>

        {NAV_CATEGORIES.map((category) => {
          const tools = getToolsByCategory(category.id);
          const isOpen = openCategory === category.id;
          const isActive = tools.some((tool) => isToolActive(pathname, tool));

          return (
            <div
              key={category.id}
              className="relative"
              onMouseEnter={() => setOpenCategory(category.id)}
              onMouseLeave={() => setOpenCategory((current) => (current === category.id ? null : current))}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-haspopup="true"
                onClick={() => setOpenCategory(isOpen ? null : category.id)}
                className={cn(
                  "focus-ring flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium transition",
                  isActive || isOpen
                    ? "bg-brand-100 text-brand-800 ring-1 ring-inset ring-brand-300"
                    : "text-slate-700 hover:bg-brand-50 hover:text-brand-800",
                )}
              >
                {category.shortLabel}
                <ChevronDown
                  className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")}
                  aria-hidden="true"
                />
              </button>

              {isOpen ? (
                <div className="absolute left-0 top-full z-50 w-80 pt-2">
                  <div className="rounded-2xl border border-slate-300 bg-white p-2 shadow-lift">
                    <p className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                      {category.name} – {category.label}
                    </p>
                    <ul className="max-h-[60vh] overflow-y-auto">
                      {tools.map((tool) => (
                        <ToolRow key={tool.slug} tool={tool} onNavigate={closeAll} />
                      ))}
                    </ul>
                    <Link
                      href="/#cong-cu"
                      onClick={closeAll}
                      className="focus-ring mt-1 flex items-center justify-between gap-2 rounded-xl border-t border-slate-100 px-3 py-2.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
                    >
                      Xem tất cả công cụ
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>

      {/* Mobile navigation */}
      <div className="relative md:hidden">
        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-tool-menu"
          aria-label={mobileOpen ? "Đóng menu công cụ" : "Mở menu công cụ"}
          onClick={() => {
            setMobileOpen((current) => !current);
            setOpenCategory(null);
          }}
          className="focus-ring flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:text-slate-900"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>

        {mobileOpen ? (
          <div
            id="mobile-tool-menu"
            className="absolute right-0 top-full z-50 mt-2 max-h-[70vh] w-80 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-slate-300 bg-white p-2 shadow-lift"
          >
            <Link
              href="/"
              onClick={closeAll}
              className="focus-ring flex items-center rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Trang chủ
            </Link>

            {NAV_CATEGORIES.map((category) => {
              const tools = getToolsByCategory(category.id);
              return (
                <div key={category.id} className="mt-1 border-t border-slate-100 pt-1">
                  <p className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                    {category.name} – {category.label}
                  </p>
                  <ul>
                    {tools.map((tool) => (
                      <ToolRow key={tool.slug} tool={tool} onNavigate={closeAll} />
                    ))}
                  </ul>
                </div>
              );
            })}

            <Link
              href="/#cong-cu"
              onClick={closeAll}
              className="focus-ring mt-1 flex items-center justify-between gap-2 rounded-xl border-t border-slate-100 px-3 py-2.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
            >
              Tìm công cụ theo việc cần làm
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link, { useLinkStatus } from "next/link";
import {
  ArrowRight,
  ArrowRightLeft,
  Banknote,
  Braces,
  FileSpreadsheet,
  ImageDown,
  Landmark,
  Loader2,
  Search,
  Sparkles,
  X,
  type HandIcon,
} from "@/components/icons/HandIcons";
import { normalizeKey } from "@/lib/format";
import { TOOL_CATEGORIES, type ToolCategory, type ToolDefinition, type ToolIcon } from "@/lib/tools";
import { cn } from "@/lib/cn";

const TOOL_ICONS: Record<ToolIcon, HandIcon> = {
  invoice: FileSpreadsheet,
  money: Banknote,
  sparkles: Sparkles,
  json: Braces,
  image: ImageDown,
  currency: ArrowRightLeft,
  finance: Landmark,
};

const ICON_STYLES: Record<ToolIcon, string> = {
  invoice: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  money: "bg-amber-50 text-amber-700 ring-amber-100",
  sparkles: "bg-sky-50 text-sky-700 ring-sky-100",
  json: "bg-indigo-50 text-indigo-700 ring-indigo-100",
  image: "bg-violet-50 text-violet-700 ring-violet-100",
  currency: "bg-teal-50 text-teal-700 ring-teal-100",
  finance: "bg-emerald-50 text-emerald-700 ring-emerald-100",
};

type ToolExplorerProps = {
  tools: ToolDefinition[];
};

/** Shows instant feedback while Next.js opens the tool page. */
function LinkPendingHint() {
  const { pending } = useLinkStatus();
  return (
    <span
      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700"
      aria-live="polite"
    >
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Đang mở...
        </>
      ) : (
        <>
          Mở công cụ
          <ArrowRight
            className="h-4 w-4 transition group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </>
      )}
    </span>
  );
}

export function ToolExplorer({ tools }: ToolExplorerProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | ToolCategory>("all");

  const filteredTools = useMemo(() => {
    const normalizedQuery = normalizeKey(query.trim());
    return tools.filter((tool) => {
      if (category !== "all" && tool.category !== category) return false;
      if (!normalizedQuery) return true;
      const haystack = normalizeKey(
        [tool.title, tool.description, tool.badge, ...tool.keywords].join(" "),
      );
      return haystack.includes(normalizedQuery);
    });
  }, [tools, query, category]);

  return (
    <div>
      {/* Search */}
      <div className="mx-auto max-w-2xl">
        <label htmlFor="tool-search" className="sr-only">
          Tìm công cụ theo việc bạn cần làm
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="tool-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Gõ việc bạn cần làm, ví dụ: gộp hóa đơn, số thành chữ..."
            className="focus-ring h-14 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-12 text-base text-slate-800 shadow-sm placeholder:text-slate-400"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Xóa từ khóa tìm kiếm"
              className="focus-ring absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Category tabs */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2" role="tablist" aria-label="Nhóm công cụ">
        {TOOL_CATEGORIES.map((item) => {
          const active = category === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(item.id)}
              className={cn(
                "focus-ring rounded-full px-4 py-2 text-sm font-medium transition",
                active
                  ? "bg-slate-900 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tool cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:gap-5">
        {filteredTools.map((tool) => {
          const Icon = TOOL_ICONS[tool.icon];
          const cardBody = (
            <>
              <div className="flex items-start justify-between gap-3">
                <span
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-xl ring-1 ring-inset",
                    ICON_STYLES[tool.icon],
                  )}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-xs font-semibold",
                    tool.available
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200"
                      : "bg-slate-100 text-slate-500",
                  )}
                >
                  {tool.available ? "Dùng ngay" : tool.badge}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{tool.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{tool.description}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                {tool.available ? (
                  <LinkPendingHint />
                ) : (
                  <span className="font-medium text-slate-400">Đang được hoàn thiện</span>
                )}
              </span>
            </>
          );

          return tool.available ? (
            <Link
              key={tool.slug}
              href={`/${tool.slug}`}
              className="focus-ring group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg"
            >
              {cardBody}
            </Link>
          ) : (
            <div
              key={tool.slug}
              aria-disabled="true"
              className="flex flex-col rounded-2xl border border-dashed border-slate-200 bg-white/70 p-5"
            >
              {cardBody}
            </div>
          );
        })}
      </div>

      {filteredTools.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="font-semibold text-slate-900">Chưa có công cụ nào khớp với “{query}”</p>
          <p className="mt-1 text-sm text-slate-500">
            Bạn thử từ khóa ngắn hơn, ví dụ “hóa đơn”, “excel” hoặc “nén ảnh” nhé.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="focus-ring mt-4 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Xem tất cả công cụ
          </button>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link, { useLinkStatus } from "next/link";
import {
  ArrowRight,
  ArrowRightLeft,
  Banknote,
  Braces,
  Database,
  FileArchive,
  FileSpreadsheet,
  FileText,
  ImageDown,
  Landmark,
  Loader2,
  Search,
  Sparkles,
  X,
  type HandIcon,
} from "@/components/icons/HandIcons";
import { normalizeKey } from "@/lib/format";
import {
  TOOL_CATEGORIES,
  TOOL_GROUPS,
  type ToolCategory,
  type ToolDefinition,
  type ToolGroupId,
  type ToolIcon,
} from "@/lib/tools";
import { cn } from "@/lib/cn";

const TOOL_ICONS: Record<ToolIcon, HandIcon> = {
  invoice: FileSpreadsheet,
  money: Banknote,
  sparkles: Sparkles,
  json: Braces,
  image: ImageDown,
  currency: ArrowRightLeft,
  finance: Landmark,
  pdf: FileText,
  document: FileText,
  spreadsheet: FileSpreadsheet,
  database: FileArchive,
  code: Braces,
};

const ICON_STYLES: Record<ToolIcon, string> = {
  invoice: "bg-brand-100 text-brand-700 ring-brand-200",
  money: "bg-amber-100 text-amber-800 ring-amber-200",
  sparkles: "bg-sky-100 text-sky-800 ring-sky-200",
  json: "bg-indigo-100 text-indigo-800 ring-indigo-200",
  image: "bg-violet-100 text-violet-800 ring-violet-200",
  currency: "bg-teal-100 text-teal-800 ring-teal-200",
  finance: "bg-brand-100 text-brand-700 ring-brand-200",
  pdf: "bg-rose-100 text-rose-800 ring-rose-200",
  document: "bg-sky-100 text-sky-800 ring-sky-200",
  spreadsheet: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  database: "bg-indigo-100 text-indigo-800 ring-indigo-200",
  code: "bg-slate-200 text-slate-800 ring-slate-300",
};

const GROUP_ICONS: Record<ToolGroupId, HandIcon> = {
  excel: FileSpreadsheet,
  csv: FileSpreadsheet,
  json: Braces,
  xml: FileText,
  sql: Database,
  pdf: FileText,
  office: FileText,
};

const CATEGORY_ICONS: Record<ToolCategory, HandIcon> = {
  data: FileSpreadsheet,
  documents: FileText,
};

const CATEGORY_ACCENTS: Record<ToolCategory, string> = {
  data: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  documents: "bg-sky-100 text-sky-800 ring-sky-200",
};

type ToolExplorerProps = {
  tools: ToolDefinition[];
};

/** Shows instant feedback while Next.js opens the tool page. */
function LinkPendingHint() {
  const { pending } = useLinkStatus();
  return (
    <span
      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700"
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

function ToolCard({ tool }: { tool: ToolDefinition }) {
  const Icon = TOOL_ICONS[tool.icon];
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-xl ring-1 ring-inset",
            ICON_STYLES[tool.icon],
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold",
            tool.available
              ? "bg-brand-600 text-white"
              : "bg-slate-200 text-slate-600",
          )}
        >
          {tool.available ? "Dùng ngay" : "Sắp ra mắt"}
        </span>
      </div>
      <h4 className="mt-3 text-base font-bold leading-snug text-slate-900">{tool.title}</h4>
      <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-6 text-slate-700">
        {tool.description}
      </p>
      <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold">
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
      href={`/${tool.slug}`}
      className="focus-ring group flex flex-col rounded-2xl border border-slate-300 bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-lift"
    >
      {body}
    </Link>
  ) : (
    <div
      aria-disabled="true"
      className="flex flex-col rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4"
    >
      {body}
    </div>
  );
}

export function ToolExplorer({ tools }: ToolExplorerProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | ToolCategory>("all");

  const normalizedQuery = normalizeKey(query.trim());

  const visibleCategories = useMemo(
    () =>
      TOOL_CATEGORIES.filter(
        (item): item is (typeof TOOL_CATEGORIES)[number] & { id: ToolCategory } =>
          item.id !== "all" && (category === "all" || category === item.id),
      ),
    [category],
  );

  const matchesQuery = (tool: ToolDefinition) => {
    if (!normalizedQuery) return true;
    const haystack = normalizeKey(
      [tool.title, tool.description, tool.badge, ...tool.keywords].join(" "),
    );
    return haystack.includes(normalizedQuery);
  };

  const sections = visibleCategories.map((cat) => {
    const catTools = tools.filter((tool) => tool.category === cat.id && matchesQuery(tool));
    const groups = TOOL_GROUPS.filter((group) => group.category === cat.id)
      .map((group) => ({
        group,
        tools: catTools.filter((tool) => tool.groups.includes(group.id)),
      }))
      .filter((entry) => entry.tools.length > 0);

    return { category: cat, groups, total: catTools.length };
  });

  const totalMatches = sections.reduce((sum, section) => sum + section.total, 0);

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
            placeholder="Gõ việc bạn cần làm, ví dụ: PDF sang Excel, gộp hóa đơn, số thành chữ..."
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
      <div
        className="mt-6 flex flex-wrap items-center justify-center gap-2"
        role="tablist"
        aria-label="Nhóm công cụ"
      >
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
                "focus-ring rounded-full px-4 py-2 text-sm font-bold transition",
                active
                  ? "bg-brand-700 text-white shadow-card"
                  : "border border-slate-300 bg-white text-slate-700 hover:border-brand-500 hover:text-brand-800",
              )}
            >
              {item.id === "all" ? item.label : item.name}
            </button>
          );
        })}
      </div>

      {/* Categories */}
      {totalMatches > 0 ? (
        <div className="mt-10 space-y-12">
          {sections.map(({ category: cat, groups, total }) => {
            if (total === 0) return null;
            const CatIcon = CATEGORY_ICONS[cat.id];
            return (
              <section key={cat.id} aria-labelledby={`category-${cat.id}`}>
                <div className="flex flex-col gap-4 rounded-3xl border border-slate-300 bg-white p-6 shadow-card sm:flex-row sm:items-center sm:gap-5">
                  <span
                    className={cn(
                      "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset",
                      CATEGORY_ACCENTS[cat.id],
                    )}
                  >
                    <CatIcon className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <div>
                    <h3
                      id={`category-${cat.id}`}
                      className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl"
                    >
                      {cat.name}{" "}
                      <span className="font-semibold text-slate-600">({cat.label})</span>
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-700 sm:text-base">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-8">
                  {groups.map(({ group, tools: groupTools }) => {
                    const GroupIcon = GROUP_ICONS[group.id];
                    return (
                      <div key={group.id}>
                        <div className="mb-3 flex items-start gap-3">
                          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700 ring-1 ring-inset ring-brand-200">
                            <GroupIcon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div>
                            <h4 className="text-lg font-bold text-slate-900">
                              {group.name}{" "}
                              <span className="text-sm font-semibold text-slate-600">
                                – {group.label}
                              </span>
                            </h4>
                            <p className="mt-1 max-w-4xl text-sm leading-6 text-slate-700">
                              {group.description}
                            </p>
                          </div>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          {groupTools.map((tool) => (
                            <ToolCard key={`${group.id}-${tool.slug}`} tool={tool} />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-slate-300 bg-white p-8 text-center shadow-card">
          <p className="font-bold text-slate-900">Chưa có công cụ nào khớp với “{query}”</p>
          <p className="mt-1 text-sm text-slate-700">
            Bạn thử từ khóa ngắn hơn, ví dụ “hóa đơn”, “excel”, “pdf” hoặc “nén ảnh” nhé.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="focus-ring mt-4 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:border-brand-400 hover:bg-brand-50"
          >
            Xem tất cả công cụ
          </button>
        </div>
      )}
    </div>
  );
}

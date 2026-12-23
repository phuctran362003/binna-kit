"use client";

import {
  Fragment,
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Braces,
  Check,
  ClipboardCopy,
  Info,
  ScanSearch,
} from "@/components/icons/HandIcons";
import { SegmentedControl, type SegmentedItem } from "@/components/ui/SegmentedControl";
import { cn } from "@/lib/cn";
import { copyTextToClipboard } from "@/lib/download";
import {
  parseMarkdown,
  type InlineNode,
  type ListItem,
  type MarkdownBlock,
  type TableAlign,
} from "@/lib/markdown/markdown-blocks";

type PreviewTab = "preview" | "source";

const TABS: SegmentedItem<PreviewTab>[] = [
  {
    value: "preview",
    label: "Xem trước",
    icon: ScanSearch,
    hint: "Xem nội dung như khi mở file Markdown",
  },
  {
    value: "source",
    label: "Mã Markdown",
    icon: Braces,
    hint: "Xem mã nguồn Markdown và số dòng",
  },
];

const numberFormatter = new Intl.NumberFormat("vi-VN");

function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

function alignmentClass(align: TableAlign): string {
  if (align === "center") return "text-center";
  if (align === "right") return "text-right";
  return "text-left";
}

function headingClass(level: number): string {
  switch (level) {
    case 1:
      return "mb-3 mt-6 text-2xl font-extrabold tracking-tight text-slate-900 first:mt-0 sm:text-3xl";
    case 2:
      return "mb-2 mt-7 border-b border-slate-200 pb-1.5 text-xl font-bold tracking-tight text-slate-900 first:mt-0 sm:text-2xl";
    case 3:
      return "mb-2 mt-5 text-lg font-bold text-slate-900 first:mt-0";
    case 4:
      return "mb-1.5 mt-4 text-base font-bold text-slate-900 first:mt-0";
    case 5:
      return "mb-1 mt-3 text-sm font-bold uppercase tracking-wide text-slate-800 first:mt-0";
    default:
      return "mb-1 mt-3 text-sm font-bold text-slate-600 first:mt-0";
  }
}

function renderInline(nodes: InlineNode[], keyPrefix: string): ReactNode[] {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    switch (node.type) {
      case "text":
        return <Fragment key={key}>{node.text}</Fragment>;
      case "strong":
        return (
          <strong key={key} className="font-bold text-slate-900">
            {renderInline(node.children, key)}
          </strong>
        );
      case "emphasis":
        return (
          <em key={key} className="italic">
            {renderInline(node.children, key)}
          </em>
        );
      case "strike":
        return (
          <s key={key} className="text-slate-500">
            {renderInline(node.children, key)}
          </s>
        );
      case "code":
        return (
          <code
            key={key}
            className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] text-brand-800 ring-1 ring-inset ring-slate-200"
          >
            {node.text}
          </code>
        );
      case "link":
        if (!node.safe) {
          return (
            <span
              key={key}
              title="Liên kết không hợp lệ nên không được mở tự động"
              className="text-slate-500 underline decoration-dotted"
            >
              {renderInline(node.children, key)}
            </span>
          );
        }
        return (
          <a
            key={key}
            href={node.href}
            target={node.href.startsWith("#") ? undefined : "_blank"}
            rel={node.href.startsWith("#") ? undefined : "noopener noreferrer nofollow"}
            className="font-medium text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-800 hover:decoration-brand-600"
          >
            {renderInline(node.children, key)}
          </a>
        );
      case "image":
        // Preview never fetches remote images: show a readable placeholder instead.
        return (
          <span
            key={key}
            className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-500 ring-1 ring-inset ring-slate-200"
            title={node.src}
          >
            [Hình ảnh{node.alt ? `: ${node.alt}` : ""}]
          </span>
        );
      case "break":
        return <br key={key} />;
    }
  });
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    const ok = await copyTextToClipboard(code);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between gap-3 border-b border-slate-700/70 bg-slate-800/80 px-3 py-1.5">
        <span className="font-mono text-xs font-semibold uppercase tracking-wide text-slate-300">
          {language || "mã"}
        </span>
        <button
          type="button"
          onClick={copyCode}
          className="focus-ring inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white"
          aria-label="Copy đoạn mã"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          ) : (
            <ClipboardCopy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {copied ? "Đã copy" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

type RenderContext = {
  compact: boolean;
  keyPrefix: string;
};

function renderListItems(
  items: ListItem[],
  ordered: boolean,
  ctx: RenderContext,
): ReactNode {
  return items.map((item, index) => {
    const key = `${ctx.keyPrefix}-li-${index}`;
    const isTask = item.checked !== null;
    const nested = item.children.filter(
      (child) => !(child.type === "paragraph" && child.children.length === 0),
    );

    // Split leading paragraph from nested blocks so text sits on the marker line.
    let leading: InlineNode[] | null = null;
    let rest: MarkdownBlock[] = nested;
    if (nested.length && nested[0].type === "paragraph") {
      leading = nested[0].children;
      rest = nested.slice(1);
    }

    return (
      <li
        key={key}
        className={cn(
          "text-[15px] leading-7 text-slate-700",
          isTask && "flex list-none items-start gap-2",
        )}
      >
        {isTask ? (
          <input
            type="checkbox"
            checked={item.checked === true}
            readOnly
            aria-label={item.checked ? "Đã hoàn thành" : "Chưa hoàn thành"}
            className="mt-1.5 h-4 w-4 shrink-0 accent-emerald-600"
          />
        ) : null}
        <div className="min-w-0 flex-1">
          {leading ? renderInline(leading, `${key}-lead`) : null}
          {rest.length ? renderBlocks(rest, { compact: !ordered, keyPrefix: `${key}-sub` }) : null}
        </div>
      </li>
    );
  });
}

function renderBlock(block: MarkdownBlock, ctx: RenderContext): ReactNode {
  switch (block.type) {
    case "heading": {
      const level = Math.max(1, Math.min(6, block.level));
      const Tag = `h${level}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
      return (
        <Tag
          key={ctx.keyPrefix}
          id={`md-preview-${block.id}`}
          data-heading-id={block.id}
          className={headingClass(level)}
        >
          {renderInline(block.children, ctx.keyPrefix)}
        </Tag>
      );
    }
    case "paragraph":
      return (
        <p
          key={ctx.keyPrefix}
          className={cn(
            "text-[15px] leading-7 text-slate-700",
            ctx.compact ? "my-1" : "my-3",
          )}
        >
          {renderInline(block.children, ctx.keyPrefix)}
        </p>
      );
    case "list": {
      const className = cn(
        "my-3 pl-6",
        block.ordered ? "list-decimal marker:font-semibold marker:text-slate-500" : "list-disc marker:text-brand-600",
        ctx.compact && "my-1.5",
      );
      if (block.ordered) {
        return (
          <ol key={ctx.keyPrefix} start={block.start} className={className}>
            {renderListItems(block.items, true, ctx)}
          </ol>
        );
      }
      return (
        <ul key={ctx.keyPrefix} className={className}>
          {renderListItems(block.items, false, ctx)}
        </ul>
      );
    }
    case "blockquote":
      return (
        <blockquote
          key={ctx.keyPrefix}
          className="my-4 rounded-r-xl border-l-4 border-brand-400 bg-brand-50/60 px-4 py-2 text-slate-600 [&>p]:my-1 [&>p]:text-slate-600"
        >
          {renderBlocks(block.children, { compact: true, keyPrefix: `${ctx.keyPrefix}-q` })}
        </blockquote>
      );
    case "code":
      return <CodeBlock key={ctx.keyPrefix} language={block.language} code={block.code} />;
    case "table": {
      const columnCount = block.header.length;
      return (
        <div
          key={ctx.keyPrefix}
          className="my-4 overflow-x-auto rounded-xl border border-slate-200"
        >
          <table className="w-full min-w-[420px] border-collapse text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                {block.header.map((cell, colIndex) => (
                  <th
                    key={`${ctx.keyPrefix}-th-${colIndex}`}
                    scope="col"
                    className={cn(
                      "border-b border-slate-200 px-3 py-2 font-bold text-slate-800",
                      alignmentClass(block.align[colIndex] ?? null),
                    )}
                  >
                    {renderInline(cell, `${ctx.keyPrefix}-th-${colIndex}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr
                  key={`${ctx.keyPrefix}-tr-${rowIndex}`}
                  className="odd:bg-white even:bg-slate-50/60"
                >
                  {Array.from({ length: columnCount }, (_, colIndex) => (
                    <td
                      key={`${ctx.keyPrefix}-td-${rowIndex}-${colIndex}`}
                      className={cn(
                        "border-b border-slate-100 px-3 py-2 align-top text-slate-700 last:border-b-0",
                        alignmentClass(block.align[colIndex] ?? null),
                      )}
                    >
                      {renderInline(row[colIndex] ?? [], `${ctx.keyPrefix}-td-${rowIndex}-${colIndex}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "hr":
      return <hr key={ctx.keyPrefix} className="my-6 border-slate-200" />;
  }
}

function renderBlocks(blocks: MarkdownBlock[], base: Omit<RenderContext, "keyPrefix"> & { keyPrefix: string }): ReactNode[] {
  return blocks.map((block, index) =>
    renderBlock(block, { compact: base.compact, keyPrefix: `${base.keyPrefix}-${index}` }),
  );
}

function SourceView({ markdown }: { markdown: string }) {
  const lines = useMemo(() => markdown.replace(/\r\n?/g, "\n").split("\n"), [markdown]);
  return (
    <div className="overflow-auto rounded-2xl border border-slate-200 bg-slate-50">
      <pre className="min-w-full py-3 font-mono text-[13px] leading-6 text-slate-800">
        <code>
          {lines.map((line, index) => (
            <span key={index} className="flex">
              <span
                aria-hidden="true"
                className="w-12 shrink-0 select-none border-r border-slate-200 pr-3 text-right text-slate-400"
              >
                {index + 1}
              </span>
              <span className="whitespace-pre-wrap break-words px-4">{line || " "}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

type MarkdownPreviewProps = {
  markdown: string;
  fileName: string;
};

/**
 * Rich Markdown preview for a converted document:
 * rendered view, raw source with line numbers, clickable outline,
 * reading stats and a copy button per code block.
 */
export function MarkdownPreview({ markdown, fileName }: MarkdownPreviewProps) {
  const [tab, setTab] = useState<PreviewTab>("preview");
  const [activeHeading, setActiveHeading] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);

  const parsed = useMemo(() => parseMarkdown(markdown), [markdown]);
  const { outline, stats } = parsed;

  const scrollToHeading = useCallback((id: string) => {
    const container = previewRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(`[data-heading-id="${id}"]`);
    if (!target) return;
    container.scrollTo({ top: Math.max(0, target.offsetTop - 16), behavior: "smooth" });
    setActiveHeading(id);
  }, []);

  const handlePreviewScroll = useCallback(() => {
    const container = previewRef.current;
    if (!container || !outline.length) return;
    const threshold = container.scrollTop + 32;
    let current = outline[0].id;
    for (const item of outline) {
      const target = container.querySelector<HTMLElement>(`[data-heading-id="${item.id}"]`);
      if (!target) continue;
      if (target.offsetTop <= threshold) current = item.id;
      else break;
    }
    setActiveHeading(current);
  }, [outline]);

  const statSummary = [
    `${formatNumber(stats.words)} từ`,
    `${formatNumber(stats.characters)} ký tự`,
    `~${stats.readingMinutes} phút đọc`,
    `${stats.headings} tiêu đề`,
    ...(stats.lists ? [`${stats.lists} danh sách`] : []),
    ...(stats.codeBlocks ? [`${stats.codeBlocks} khối mã`] : []),
    ...(stats.tables ? [`${stats.tables} bảng`] : []),
    ...(stats.links ? [`${stats.links} liên kết`] : []),
  ];

  return (
    <div className="mt-5" aria-label={`Xem trước Markdown của ${fileName}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedControl
          items={TABS}
          value={tab}
          onChange={setTab}
          label="Chế độ xem kết quả Markdown"
        />
        <p className="text-xs text-slate-500">
          {tab === "preview"
            ? "Xem trước hiển thị đúng bố cục khi mở file .md"
            : "Mã nguồn chính xác sẽ được lưu vào file .md"}
        </p>
      </div>

      <p className="mt-2 text-xs text-slate-500">{statSummary.join(" · ")}</p>

      {tab === "preview" ? (
        <div
          className={cn(
            "mt-3 grid gap-4",
            outline.length ? "lg:grid-cols-[minmax(0,1fr)_240px]" : "grid-cols-1",
          )}
        >
          <div
            ref={previewRef}
            onScroll={handlePreviewScroll}
            tabIndex={0}
            role="region"
            aria-label="Nội dung Markdown đã render"
            className="focus-ring relative max-h-[620px] overflow-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
          >
            {parsed.blocks.length ? (
              renderBlocks(parsed.blocks, { compact: false, keyPrefix: "doc" })
            ) : (
              <p className="text-sm text-slate-500">File này không có nội dung để xem trước.</p>
            )}
          </div>

          {outline.length ? (
            <aside className="rounded-2xl border border-slate-200 bg-slate-50 p-3 lg:sticky lg:top-4 lg:self-start">
              <h4 className="flex items-center gap-1.5 px-1 text-xs font-bold uppercase tracking-wide text-slate-500">
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
                Mục lục ({outline.length})
              </h4>
              <nav aria-label="Mục lục nội dung Markdown" className="mt-2 max-h-[280px] overflow-auto lg:max-h-[540px]">
                <ul className="space-y-0.5">
                  {outline.map((item) => {
                    const active = activeHeading === item.id;
                    return (
                      <li key={item.id} style={{ paddingLeft: `${(item.level - 1) * 12}px` }}>
                        <button
                          type="button"
                          onClick={() => scrollToHeading(item.id)}
                          aria-current={active ? "location" : undefined}
                          className={cn(
                            "focus-ring w-full truncate rounded-lg px-2 py-1 text-left text-xs leading-5 transition",
                            active
                              ? "bg-brand-100 font-semibold text-brand-900"
                              : "text-slate-600 hover:bg-white hover:text-brand-800",
                          )}
                          title={item.text}
                        >
                          {item.text || "(Không có tiêu đề)"}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </aside>
          ) : null}
        </div>
      ) : (
        <div className="mt-3 max-h-[620px] overflow-auto">
          <SourceView markdown={markdown} />
        </div>
      )}
    </div>
  );
}

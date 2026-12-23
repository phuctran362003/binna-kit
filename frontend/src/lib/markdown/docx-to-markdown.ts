import { XMLParser } from "fast-xml-parser";
import type JSZip from "jszip";
import { MarkdownConversionError } from "./types";

type OrderedNode = {
  "#text"?: string;
  ":@"?: Record<string, string>;
  [key: string]: unknown;
};

type InlineStyle = { bold?: boolean; italic?: boolean; strike?: boolean };
type Segment = { text: string; style: InlineStyle; raw?: boolean };

type DocxContext = {
  rels: Map<string, string>;
  listFormats: Map<string, boolean>;
};

const XML_ORDERED_OPTIONS = {
  preserveOrder: true,
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: false,
  processEntities: true,
};

const XML_SIMPLE_OPTIONS = {
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: true,
  processEntities: true,
};

function tagOf(node: OrderedNode): string | null {
  for (const key of Object.keys(node)) {
    if (key !== "#text" && key !== ":@") return key;
  }
  return null;
}

function childrenOf(node: OrderedNode, tag: string): OrderedNode[] {
  const value = node[tag];
  return Array.isArray(value) ? (value as OrderedNode[]) : [];
}

function textOf(node: OrderedNode, tag: string): string {
  let text = "";
  for (const child of childrenOf(node, tag)) {
    if (typeof child["#text"] === "string") text += child["#text"];
  }
  return text;
}

function attr(node: OrderedNode, name: string): string | undefined {
  const attrs = node[":@"];
  if (!attrs) return undefined;
  const value = attrs[name];
  return typeof value === "string" ? value : undefined;
}

function findChild(nodes: OrderedNode[], tag: string): OrderedNode | undefined {
  return nodes.find((node) => tagOf(node) === tag);
}

function findNode(nodes: OrderedNode[], tag: string): OrderedNode | null {
  for (const node of nodes) {
    const nodeTag = tagOf(node);
    if (!nodeTag) continue;
    if (nodeTag === tag) return node;
    const found = findNode(childrenOf(node, nodeTag), tag);
    if (found) return found;
  }
  return null;
}

function toArray<T>(value: T | T[] | undefined): T[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function readRels(xml: string | null): Map<string, string> {
  const map = new Map<string, string>();
  if (!xml) return map;
  try {
    const parsed = new XMLParser(XML_SIMPLE_OPTIONS).parse(xml) as Record<string, unknown>;
    const relationships = parsed["Relationships"] as Record<string, unknown> | undefined;
    const items = toArray(
      relationships?.["Relationship"] as Record<string, unknown> | Record<string, unknown>[] | undefined,
    );
    for (const item of items) {
      const id = item["@_Id"];
      const target = item["@_Target"];
      if (typeof id === "string" && typeof target === "string") map.set(id, target);
    }
  } catch {
    // Broken rels only mean hyperlinks are lost; the document text still converts.
  }
  return map;
}

/** numId:ilvl -> true for ordered lists, false for bullets. */
function readListFormats(xml: string | null): Map<string, boolean> {
  const map = new Map<string, boolean>();
  if (!xml) return map;
  try {
    const parsed = new XMLParser(XML_SIMPLE_OPTIONS).parse(xml) as Record<string, unknown>;
    const numbering = parsed["w:numbering"] as Record<string, unknown> | undefined;
    if (!numbering) return map;

    const abstractById = new Map<string, Map<string, boolean>>();
    for (const abstract of toArray(
      numbering["w:abstractNum"] as Record<string, unknown> | Record<string, unknown>[] | undefined,
    )) {
      const abstractId = abstract["@_w:abstractNumId"];
      if (typeof abstractId !== "string") continue;
      const levels = new Map<string, boolean>();
      for (const lvl of toArray(
        abstract["w:lvl"] as Record<string, unknown> | Record<string, unknown>[] | undefined,
      )) {
        const ilvl = lvl["@_w:ilvl"];
        const numFmt = lvl["w:numFmt"] as Record<string, unknown> | undefined;
        const fmt = numFmt?.["@_w:val"];
        if (typeof ilvl !== "string") continue;
        levels.set(ilvl, typeof fmt === "string" && fmt !== "bullet" && fmt !== "none");
      }
      abstractById.set(abstractId, levels);
    }

    for (const num of toArray(
      numbering["w:num"] as Record<string, unknown> | Record<string, unknown>[] | undefined,
    )) {
      const numId = num["@_w:numId"];
      const abstractRef = num["w:abstractNumId"] as Record<string, unknown> | undefined;
      const abstractId = abstractRef?.["@_w:val"];
      if (typeof numId !== "string" || typeof abstractId !== "string") continue;
      const levels = abstractById.get(abstractId);
      if (!levels) continue;
      for (const [ilvl, ordered] of levels) map.set(`${numId}:${ilvl}`, ordered);
    }
  } catch {
    // Fall back to bullets when numbering.xml cannot be read.
  }
  return map;
}

function isEnabledProp(node: OrderedNode): boolean {
  const value = attr(node, "@_w:val");
  return value !== "0" && value !== "false" && value !== "off";
}

function escapeInline(text: string): string {
  return text.replace(/([\\`*_[\]])/g, "\\$1");
}

function escapeBlockStart(text: string): string {
  return text.replace(/^(\s*)([#>+-]|\d+\.)(?=\s)/, "$1\\$2");
}

function escapeTableCell(text: string): string {
  return text.replace(/\|/g, "\\|").replace(/\s*\n\s*/g, "<br>").trim();
}

function collectSegments(
  nodes: OrderedNode[],
  style: InlineStyle,
  ctx: DocxContext,
  output: Segment[],
): void {
  for (const node of nodes) {
    const tag = tagOf(node);
    if (!tag) continue;

    if (tag === "w:r") {
      const runChildren = childrenOf(node, "w:r");
      const rPr = findChild(runChildren, "w:rPr");
      const runStyle: InlineStyle = { ...style };
      if (rPr) {
        for (const prop of childrenOf(rPr, "w:rPr")) {
          const propTag = tagOf(prop);
          if (propTag === "w:b") runStyle.bold = isEnabledProp(prop);
          else if (propTag === "w:i") runStyle.italic = isEnabledProp(prop);
          else if (propTag === "w:strike") runStyle.strike = isEnabledProp(prop);
        }
      }

      for (const child of runChildren) {
        const childTag = tagOf(child);
        if (childTag === "w:t") output.push({ text: textOf(child, "w:t"), style: runStyle });
        else if (childTag === "w:tab" || childTag === "w:br" || childTag === "w:cr") {
          output.push({ text: " ", style: runStyle });
        } else if (childTag === "w:noBreakHyphen") output.push({ text: "-", style: runStyle });
      }
    } else if (tag === "w:hyperlink") {
      const start = output.length;
      collectSegments(childrenOf(node, tag), style, ctx, output);
      const rid = attr(node, "@_r:id");
      const target = rid ? ctx.rels.get(rid) : undefined;
      if (target && /^https?:\/\//i.test(target)) {
        const linkText = output
          .slice(start)
          .map((segment) => segment.text)
          .join("")
          .replace(/\s+/g, " ")
          .trim();
        output.length = start;
        if (linkText) {
          output.push({ text: `[${escapeInline(linkText)}](${target})`, style, raw: true });
        }
      }
    } else if (tag === "w:ins" || tag === "w:smartTag" || tag === "w:fldSimple") {
      collectSegments(childrenOf(node, tag), style, ctx, output);
    }
  }
}

function mergeSegments(segments: Segment[]): Segment[] {
  const merged: Segment[] = [];
  for (const segment of segments) {
    if (!segment.text) continue;
    const last = merged[merged.length - 1];
    const sameStyle =
      last &&
      !last.raw &&
      !segment.raw &&
      Boolean(last.style.bold) === Boolean(segment.style.bold) &&
      Boolean(last.style.italic) === Boolean(segment.style.italic) &&
      Boolean(last.style.strike) === Boolean(segment.style.strike);
    if (last && sameStyle) {
      last.text += segment.text;
    } else {
      merged.push({ ...segment, style: { ...segment.style } });
    }
  }
  return merged;
}

function renderSegments(segments: Segment[], plain = false): string {
  let output = "";
  for (const segment of mergeSegments(segments)) {
    const text = segment.raw ? segment.text : escapeInline(segment.text);
    if (plain || !text.trim()) {
      output += text;
      continue;
    }
    const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
    const leading = match?.[1] ?? "";
    const core = match?.[2] ?? text;
    const trailing = match?.[3] ?? "";
    if (!core) {
      output += text;
      continue;
    }
    let wrapped = core;
    const { bold, italic, strike } = segment.style;
    if (bold && italic) wrapped = `***${wrapped}***`;
    else if (bold) wrapped = `**${wrapped}**`;
    else if (italic) wrapped = `*${wrapped}*`;
    if (strike) wrapped = `~~${wrapped}~~`;
    output += leading + wrapped + trailing;
  }
  return output.replace(/[ \t]+/g, " ").trim();
}

function headingLevel(styleId: string): number {
  const match = /^heading\s*([1-6])$/i.exec(styleId);
  if (match) return Number(match[1]);
  if (/^title$/i.test(styleId)) return 1;
  if (/^subtitle$/i.test(styleId)) return 2;
  return 0;
}

class BlockWriter {
  private blocks: string[] = [];
  private activeListKey: string | null = null;
  private counters = new Map<string, number>();

  addBlock(markdown: string): void {
    const clean = markdown.trim();
    if (!clean) return;
    this.blocks.push(clean);
    this.activeListKey = null;
    this.counters.clear();
  }

  addListItem(markdown: string, listKey: string): void {
    if (!markdown.trim()) return;
    if (this.activeListKey === listKey && this.blocks.length) {
      this.blocks[this.blocks.length - 1] += `\n${markdown}`;
    } else {
      this.blocks.push(markdown);
      this.activeListKey = listKey;
      this.counters.clear();
    }
  }

  addOrderedItem(indent: string, text: string, listKey: string, counterKey: string): void {
    if (!text.trim()) return;
    if (this.activeListKey !== listKey || !this.blocks.length) {
      this.blocks.push("");
      this.activeListKey = listKey;
      this.counters.clear();
    }
    const number = (this.counters.get(counterKey) ?? 0) + 1;
    this.counters.set(counterKey, number);
    const item = `${indent}${number}. ${text}`;
    const lastIndex = this.blocks.length - 1;
    this.blocks[lastIndex] = this.blocks[lastIndex]
      ? `${this.blocks[lastIndex]}\n${item}`
      : item;
  }

  toMarkdown(): string {
    return this.blocks.join("\n\n").trim();
  }
}

function renderParagraph(node: OrderedNode, ctx: DocxContext, writer: BlockWriter): void {
  const paragraphChildren = childrenOf(node, "w:p");
  const pPr = findChild(paragraphChildren, "w:pPr");

  let styleId = "";
  let numId: string | null = null;
  let ilvl = 0;

  if (pPr) {
    const props = childrenOf(pPr, "w:pPr");
    const pStyle = findChild(props, "w:pStyle");
    if (pStyle) styleId = attr(pStyle, "@_w:val") ?? "";
    const numPr = findChild(props, "w:numPr");
    if (numPr) {
      const numChildren = childrenOf(numPr, "w:numPr");
      const numIdNode = findChild(numChildren, "w:numId");
      const ilvlNode = findChild(numChildren, "w:ilvl");
      numId = (numIdNode && attr(numIdNode, "@_w:val")) || null;
      const parsedLevel = Number((ilvlNode && attr(ilvlNode, "@_w:val")) ?? "0");
      ilvl = Number.isFinite(parsedLevel) ? Math.max(0, parsedLevel) : 0;
    }
  }

  const segments: Segment[] = [];
  collectSegments(paragraphChildren, {}, ctx, segments);
  const level = headingLevel(styleId);

  if (level > 0) {
    const headingText = renderSegments(segments, true);
    if (headingText) writer.addBlock(`${"#".repeat(level)} ${headingText}`);
    return;
  }

  if (numId) {
    const text = renderSegments(segments);
    if (!text) return;
    const indent = "  ".repeat(Math.min(ilvl, 6));
    const ordered = ctx.listFormats.get(`${numId}:${ilvl}`) ?? false;
    if (ordered) {
      writer.addOrderedItem(indent, text, `num:${numId}`, `${numId}:${ilvl}`);
    } else {
      writer.addListItem(`${indent}- ${text}`, `num:${numId}`);
    }
    return;
  }

  const text = renderSegments(segments);
  if (!text) return;
  writer.addBlock(escapeBlockStart(text));
}

function renderCell(cell: OrderedNode, ctx: DocxContext): string {
  const parts: string[] = [];
  for (const child of childrenOf(cell, "w:tc")) {
    const tag = tagOf(child);
    if (tag === "w:p") {
      const segments: Segment[] = [];
      collectSegments(childrenOf(child, "w:p"), {}, ctx, segments);
      const text = renderSegments(segments);
      if (text) parts.push(text);
    } else if (tag === "w:sdt") {
      const content = findChild(childrenOf(child, "w:sdt"), "w:sdtContent");
      if (content) {
        for (const inner of childrenOf(content, "w:sdtContent")) {
          if (tagOf(inner) !== "w:p") continue;
          const segments: Segment[] = [];
          collectSegments(childrenOf(inner, "w:p"), {}, ctx, segments);
          const text = renderSegments(segments);
          if (text) parts.push(text);
        }
      }
    }
  }
  return escapeTableCell(parts.join("\n"));
}

function renderTable(table: OrderedNode, ctx: DocxContext): string {
  const rows = childrenOf(table, "w:tbl")
    .filter((node) => tagOf(node) === "w:tr")
    .map((row) =>
      childrenOf(row, "w:tr")
        .filter((cell) => tagOf(cell) === "w:tc")
        .map((cell) => renderCell(cell, ctx)),
    )
    .filter((cells) => cells.length > 0);

  if (!rows.length) return "";
  const columnCount = Math.max(...rows.map((cells) => cells.length));
  if (columnCount === 0) return "";

  const normalized = rows.map((cells) => {
    const padded = [...cells];
    while (padded.length < columnCount) padded.push("");
    return padded;
  });

  const header = normalized[0];
  const body = normalized.slice(1);
  const lines = [
    `| ${header.join(" | ")} |`,
    `| ${header.map(() => "---").join(" | ")} |`,
    ...body.map((cells) => `| ${cells.join(" | ")} |`),
  ];
  return lines.join("\n");
}

function renderBlocks(nodes: OrderedNode[], ctx: DocxContext, writer: BlockWriter): void {
  for (const node of nodes) {
    const tag = tagOf(node);
    if (tag === "w:p") {
      renderParagraph(node, ctx, writer);
    } else if (tag === "w:tbl") {
      const table = renderTable(node, ctx);
      if (table) writer.addBlock(table);
    } else if (tag === "w:sdt") {
      const content = findChild(childrenOf(node, "w:sdt"), "w:sdtContent");
      if (content) renderBlocks(childrenOf(content, "w:sdtContent"), ctx, writer);
    }
  }
}

async function readOptionalText(zip: JSZip, path: string): Promise<string | null> {
  const entry = zip.file(path);
  if (!entry) return null;
  try {
    return await entry.async("string");
  } catch {
    return null;
  }
}

/** Convert a .docx (Office Open XML) buffer into Markdown. */
export async function docxToMarkdown(buffer: ArrayBuffer): Promise<string> {
  let zip: JSZip;
  try {
    const { default: JSZipLoader } = await import("jszip");
    zip = await JSZipLoader.loadAsync(buffer);
  } catch {
    throw new MarkdownConversionError(
      "File Word này không mở được (có thể đã hỏng hoặc không đúng định dạng .docx). Bạn thử mở bằng Word rồi lưu lại nhé.",
    );
  }

  const documentEntry = zip.file("word/document.xml");
  if (!documentEntry) {
    throw new MarkdownConversionError(
      "File này không phải tài liệu Word (.docx) chuẩn. Bạn kiểm tra lại định dạng file giúp mình nhé.",
    );
  }

  const [documentXml, relsXml, numberingXml] = await Promise.all([
    documentEntry.async("string"),
    readOptionalText(zip, "word/_rels/document.xml.rels"),
    readOptionalText(zip, "word/numbering.xml"),
  ]);

  const ctx: DocxContext = {
    rels: readRels(relsXml),
    listFormats: readListFormats(numberingXml),
  };

  let tree: OrderedNode[];
  try {
    tree = new XMLParser(XML_ORDERED_OPTIONS).parse(documentXml) as OrderedNode[];
  } catch {
    throw new MarkdownConversionError(
      "Nội dung file Word bị lỗi nên chưa đọc được. Bạn thử lưu lại file từ Word rồi tải lên lần nữa nhé.",
    );
  }

  const body = findNode(tree, "w:body");
  if (!body) {
    throw new MarkdownConversionError(
      "File Word này không có nội dung văn bản để chuyển sang Markdown.",
    );
  }

  const writer = new BlockWriter();
  renderBlocks(childrenOf(body, "w:body"), ctx, writer);
  return writer.toMarkdown();
}

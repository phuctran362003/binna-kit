export type InlineNode =
  | { type: "text"; text: string }
  | { type: "strong"; children: InlineNode[] }
  | { type: "emphasis"; children: InlineNode[] }
  | { type: "strike"; children: InlineNode[] }
  | { type: "code"; text: string }
  | { type: "link"; href: string; safe: boolean; children: InlineNode[] }
  | { type: "image"; src: string; alt: string; safe: boolean }
  | { type: "break" };

export type ListItem = {
  children: MarkdownBlock[];
  checked: boolean | null;
};

export type TableAlign = "left" | "center" | "right" | null;

export type MarkdownBlock =
  | { type: "heading"; level: number; id: string; children: InlineNode[] }
  | { type: "paragraph"; children: InlineNode[] }
  | { type: "list"; ordered: boolean; start: number; items: ListItem[] }
  | { type: "blockquote"; children: MarkdownBlock[] }
  | { type: "code"; language: string; code: string }
  | { type: "table"; align: TableAlign[]; header: InlineNode[][]; rows: InlineNode[][][] }
  | { type: "hr" };

export type MarkdownOutlineItem = {
  level: number;
  id: string;
  text: string;
};

export type MarkdownPreviewStats = {
  headings: number;
  paragraphs: number;
  lists: number;
  listItems: number;
  codeBlocks: number;
  tables: number;
  links: number;
  images: number;
  words: number;
  characters: number;
  readingMinutes: number;
};

export type ParsedMarkdown = {
  blocks: MarkdownBlock[];
  outline: MarkdownOutlineItem[];
  stats: MarkdownPreviewStats;
};

type Slugger = (text: string) => string;

const ESCAPABLE = "\\`*_{}[]()#+-.!~|>";

function createSlugger(): Slugger {
  const seen = new Map<string, number>();
  return (text: string) => {
    const ascii = text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const base = ascii || "muc";
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };
}

export function sanitizeUrl(raw: string): string | null {
  const url = raw.trim();
  if (!url) return null;
  if (url.startsWith("#")) return url;
  if (/^(https?:\/\/|mailto:)/i.test(url)) return url;
  return null;
}

function isExternalHttp(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

function findClosingDelimiter(
  text: string,
  from: number,
  delimiter: string,
  requireWordBoundaryAfter = false,
): number {
  let index = from;
  while (index < text.length) {
    const found = text.indexOf(delimiter, index);
    if (found === -1) return -1;

    // Skip escaped delimiters.
    let backslashes = 0;
    for (let cursor = found - 1; cursor >= 0 && text[cursor] === "\\"; cursor -= 1) {
      backslashes += 1;
    }
    if (backslashes % 2 === 1) {
      index = found + delimiter.length;
      continue;
    }

    const before = text[found - 1] ?? "";
    const after = text[found + delimiter.length] ?? "";
    if (!before || /\s/.test(before)) {
      index = found + delimiter.length;
      continue;
    }

    if (delimiter.length === 1) {
      // A single delimiter must not be part of a longer run.
      if (before === delimiter || after === delimiter) {
        index = found + 1;
        continue;
      }
    }
    if (requireWordBoundaryAfter && /[\p{L}\p{N}]/u.test(after)) {
      index = found + delimiter.length;
      continue;
    }
    return found;
  }
  return -1;
}

type LinkLikeMatch = {
  label: string;
  destination: string;
  end: number;
};

function parseLinkLike(text: string, start: number): LinkLikeMatch | null {
  // text[start] is "["
  let depth = 0;
  let closeBracket = -1;
  for (let index = start; index < text.length; index += 1) {
    const char = text[index];
    if (char === "\\") {
      index += 1;
      continue;
    }
    if (char === "`") {
      const run = /^`+/.exec(text.slice(index))?.[0] ?? "`";
      const close = text.indexOf(run, index + run.length);
      if (close !== -1) {
        index = close + run.length - 1;
        continue;
      }
    }
    if (char === "[") depth += 1;
    else if (char === "]") {
      depth -= 1;
      if (depth === 0) {
        closeBracket = index;
        break;
      }
    }
  }
  if (closeBracket === -1) return null;
  if (text[closeBracket + 1] !== "(") return null;

  const label = text.slice(start + 1, closeBracket);
  let cursor = closeBracket + 2;
  while (cursor < text.length && /[ \t\n]/.test(text[cursor])) cursor += 1;

  let destination = "";
  if (text[cursor] === "<") {
    const endAngle = text.indexOf(">", cursor + 1);
    if (endAngle === -1) return null;
    destination = text.slice(cursor + 1, endAngle);
    cursor = endAngle + 1;
  } else {
    let parens = 0;
    const startDest = cursor;
    while (cursor < text.length) {
      const char = text[cursor];
      if (char === "\\") {
        cursor += 2;
        continue;
      }
      if (char === "(") parens += 1;
      else if (char === ")") {
        if (parens === 0) break;
        parens -= 1;
      } else if (/[ \t\n]/.test(char)) {
        break;
      }
      cursor += 1;
    }
    destination = text.slice(startDest, cursor);
  }

  // Skip optional title ("..." / '...') and closing parenthesis.
  while (cursor < text.length && /[ \t\n]/.test(text[cursor])) cursor += 1;
  if (text[cursor] === '"' || text[cursor] === "'") {
    const quote = text[cursor];
    const titleEnd = text.indexOf(quote, cursor + 1);
    if (titleEnd !== -1) cursor = titleEnd + 1;
  }
  while (cursor < text.length && /[ \t\n]/.test(text[cursor])) cursor += 1;
  if (text[cursor] !== ")") return null;

  return { label, destination: destination.trim(), end: cursor + 1 };
}

export function parseInline(text: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  let buffer = "";
  let index = 0;

  const flush = () => {
    if (buffer) {
      nodes.push({ type: "text", text: buffer });
      buffer = "";
    }
  };

  while (index < text.length) {
    const char = text[index];

    // Backslash escape and hard line break.
    if (char === "\\" && index + 1 < text.length) {
      const next = text[index + 1];
      if (next === "\n") {
        flush();
        nodes.push({ type: "break" });
        index += 2;
        continue;
      }
      if (ESCAPABLE.includes(next)) {
        buffer += next;
        index += 2;
        continue;
      }
    }

    if (char === "\n") {
      const hardBreak = / {2,}$/.test(buffer);
      buffer = buffer.replace(/ +$/, "");
      flush();
      nodes.push(hardBreak ? { type: "break" } : { type: "text", text: " " });
      index += 1;
      continue;
    }

    // Inline code span.
    if (char === "`") {
      const run = /^`+/.exec(text.slice(index))?.[0] ?? "`";
      const close = text.indexOf(run, index + run.length);
      if (close !== -1) {
        let code = text.slice(index + run.length, close).replace(/\n/g, " ");
        if (code.length > 1 && code.startsWith(" ") && code.endsWith(" ") && code.trim()) {
          code = code.slice(1, -1);
        }
        flush();
        nodes.push({ type: "code", text: code });
        index = close + run.length;
        continue;
      }
      buffer += run;
      index += run.length;
      continue;
    }

    // Image: ![alt](src)
    if (char === "!" && text[index + 1] === "[") {
      const match = parseLinkLike(text, index + 1);
      if (match) {
        flush();
        const safe = sanitizeUrl(match.destination) !== null && isExternalHttp(match.destination);
        nodes.push({ type: "image", alt: match.label, src: match.destination, safe });
        index = match.end;
        continue;
      }
    }

    // Link: [label](href)
    if (char === "[") {
      const match = parseLinkLike(text, index);
      if (match) {
        flush();
        const safeUrl = sanitizeUrl(match.destination);
        nodes.push({
          type: "link",
          href: safeUrl ?? match.destination,
          safe: safeUrl !== null,
          children: parseInline(match.label),
        });
        index = match.end;
        continue;
      }
    }

    // Autolink: <https://...> or <name@example.com>
    if (char === "<") {
      const slice = text.slice(index);
      const urlMatch = /^<((?:https?:\/\/|mailto:)[^\s>]+)>/.exec(slice);
      if (urlMatch) {
        flush();
        const href = urlMatch[1];
        nodes.push({
          type: "link",
          href,
          safe: true,
          children: [{ type: "text", text: href.replace(/^mailto:/i, "") }],
        });
        index += urlMatch[0].length;
        continue;
      }
      const emailMatch = /^<([\w.+-]+@[\w-]+(?:\.[\w-]+)+)>/.exec(slice);
      if (emailMatch) {
        flush();
        nodes.push({
          type: "link",
          href: `mailto:${emailMatch[1]}`,
          safe: true,
          children: [{ type: "text", text: emailMatch[1] }],
        });
        index += emailMatch[0].length;
        continue;
      }
    }

    // Bare URL autolink.
    if (
      (char === "h" || char === "H") &&
      /^https?:\/\//i.test(text.slice(index, index + 8)) &&
      (index === 0 || /[\s(]/.test(text[index - 1]))
    ) {
      let end = index;
      while (end < text.length && !/[\s<>]/.test(text[end])) end += 1;
      let url = text.slice(index, end);
      while (/[.,;:!?]/.test(url.slice(-1))) {
        url = url.slice(0, -1);
        end -= 1;
      }
      if (url.length > 8) {
        flush();
        nodes.push({
          type: "link",
          href: url,
          safe: true,
          children: [{ type: "text", text: url }],
        });
        index = end;
        continue;
      }
    }

    // Strikethrough: ~~text~~
    if (char === "~" && text[index + 1] === "~") {
      const close = findClosingDelimiter(text, index + 2, "~~");
      if (close !== -1) {
        const inner = text.slice(index + 2, close);
        if (inner.trim()) {
          flush();
          nodes.push({ type: "strike", children: parseInline(inner) });
          index = close + 2;
          continue;
        }
      }
    }

    // Emphasis / strong with * or _
    if (char === "*" || char === "_") {
      const previous = index === 0 ? "" : text[index - 1];
      const next = text[index + 1] ?? "";
      const canOpen =
        next !== "" &&
        !/\s/.test(next) &&
        !(char === "_" && /[\p{L}\p{N}]/u.test(previous));

      if (canOpen) {
        const triple = char.repeat(3);
        if (text.startsWith(triple, index)) {
          const close = findClosingDelimiter(text, index + 3, triple, char === "_");
          if (close !== -1 && close > index + 3) {
            flush();
            nodes.push({
              type: "strong",
              children: [{ type: "emphasis", children: parseInline(text.slice(index + 3, close)) }],
            });
            index = close + 3;
            continue;
          }
        }

        const double = char.repeat(2);
        if (text.startsWith(double, index)) {
          const close = findClosingDelimiter(text, index + 2, double, char === "_");
          if (close !== -1 && close > index + 2) {
            flush();
            nodes.push({ type: "strong", children: parseInline(text.slice(index + 2, close)) });
            index = close + 2;
            continue;
          }
        }

        const close = findClosingDelimiter(text, index + 1, char, char === "_");
        if (close !== -1 && close > index + 1) {
          flush();
          nodes.push({ type: "emphasis", children: parseInline(text.slice(index + 1, close)) });
          index = close + 1;
          continue;
        }
      }
    }

    buffer += char;
    index += 1;
  }

  flush();
  return nodes;
}

export function inlineToPlainText(nodes: InlineNode[]): string {
  let output = "";
  for (const node of nodes) {
    switch (node.type) {
      case "text":
      case "code":
        output += node.text;
        break;
      case "break":
        output += " ";
        break;
      case "image":
        output += node.alt;
        break;
      case "link":
      case "strong":
      case "emphasis":
      case "strike":
        output += inlineToPlainText(node.children);
        break;
    }
  }
  return output;
}

function matchListMarker(line: string) {
  const match = /^([ \t]*)([-+*]|\d{1,9}[.)])(?:([ \t]+)(.*)|[ \t]*)$/.exec(line);
  if (!match) return null;
  const indentText = match[1].replace(/\t/g, "    ");
  const indent = indentText.length;
  const marker = match[2];
  const ordered = /\d/.test(marker[0]);
  const spaces = match[3]?.length ?? 0;
  return {
    indent,
    ordered,
    number: ordered ? Number.parseInt(marker, 10) || 1 : 1,
    content: match[4] ?? "",
    contentIndent: indent + marker.length + Math.max(1, Math.min(spaces || 1, 4)),
  };
}

function countIndent(line: string): number {
  return (line.match(/^[ \t]*/)?.[0] ?? "").replace(/\t/g, "    ").length;
}

function dedent(line: string, width: number): string {
  const expanded = line.replace(/^\t+/, (tabs) => "    ".repeat(tabs.length));
  let removed = 0;
  let index = 0;
  while (index < expanded.length && removed < width && expanded[index] === " ") {
    index += 1;
    removed += 1;
  }
  return expanded.slice(index);
}

const HEADING_PATTERN = /^ {0,3}(#{1,6})(?:[ \t]+(.*))?$/;
const FENCE_PATTERN = /^ {0,3}(`{3,}|~{3,})[ \t]*([^\s`]*)[ \t]*$/;
const HR_PATTERN = /^ {0,3}(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/;
const QUOTE_PATTERN = /^ {0,3}>[ \t]?(.*)$/;
const SETEXT_PATTERN = /^ {0,3}(=+|-+)[ \t]*$/;
const TABLE_DELIMITER_PATTERN = /^ {0,3}\|?[ \t]*:?-{3,}:?[ \t]*(?:\|[ \t]*:?-{3,}:?[ \t]*)+\|?[ \t]*$/;

function isTableStart(lines: string[], index: number): boolean {
  if (index + 1 >= lines.length) return false;
  const header = lines[index];
  if (!header.includes("|")) return false;
  return TABLE_DELIMITER_PATTERN.test(lines[index + 1]);
}

function isBlockStartLine(lines: string[], index: number): boolean {
  const line = lines[index];
  if (!line.trim()) return true;
  if (HEADING_PATTERN.test(line)) return true;
  if (FENCE_PATTERN.test(line)) return true;
  if (HR_PATTERN.test(line)) return true;
  if (QUOTE_PATTERN.test(line)) return true;
  if (matchListMarker(line)) return true;
  if (isTableStart(lines, index)) return true;
  return false;
}

function splitTableRow(line: string): string[] {
  let text = line.trim();
  if (text.startsWith("|")) text = text.slice(1);
  if (text.endsWith("|") && !text.endsWith("\\|")) text = text.slice(0, -1);

  const cells: string[] = [];
  let current = "";
  let inCode = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === "\\" && text[index + 1] === "|") {
      current += "|";
      index += 1;
      continue;
    }
    if (char === "`") inCode = !inCode;
    if (char === "|" && !inCode) {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  cells.push(current.trim());
  return cells;
}

function parseAlignments(line: string): TableAlign[] {
  return splitTableRow(line).map((cell) => {
    const trimmed = cell.trim();
    const left = trimmed.startsWith(":");
    const right = trimmed.endsWith(":");
    if (left && right) return "center";
    if (right) return "right";
    if (left) return "left";
    return null;
  });
}

function parseBlocks(lines: string[], slugger: Slugger): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
      continue;
    }

    // Fenced code block
    const fence = FENCE_PATTERN.exec(line);
    if (fence) {
      const marker = fence[1][0];
      const fenceLength = fence[1].length;
      const language = fence[2] ?? "";
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length) {
        const closing = new RegExp(`^ {0,3}${marker}{${fenceLength},}[ \\t]*$`).test(lines[index]);
        if (closing) {
          index += 1;
          break;
        }
        codeLines.push(lines[index]);
        index += 1;
      }
      blocks.push({ type: "code", language, code: codeLines.join("\n") });
      continue;
    }

    // ATX heading
    const heading = HEADING_PATTERN.exec(line);
    if (heading) {
      const level = heading[1].length;
      const rawText = (heading[2] ?? "").replace(/[ \t]+#+[ \t]*$/, "").trim();
      const children = parseInline(rawText);
      const id = slugger(inlineToPlainText(children));
      blocks.push({ type: "heading", level, id, children });
      index += 1;
      continue;
    }

    // Setext heading (=== / --- directly under a text line)
    if (
      index + 1 < lines.length &&
      SETEXT_PATTERN.test(lines[index + 1]) &&
      !HR_PATTERN.test(line) &&
      !QUOTE_PATTERN.test(line) &&
      !matchListMarker(line) &&
      !isTableStart(lines, index)
    ) {
      const level = lines[index + 1].trim().startsWith("=") ? 1 : 2;
      const children = parseInline(line.trim());
      const id = slugger(inlineToPlainText(children));
      blocks.push({ type: "heading", level, id, children });
      index += 2;
      continue;
    }

    // Horizontal rule
    if (HR_PATTERN.test(line)) {
      blocks.push({ type: "hr" });
      index += 1;
      continue;
    }

    // Blockquote
    if (QUOTE_PATTERN.test(line)) {
      const quoted: string[] = [];
      while (index < lines.length) {
        const match = QUOTE_PATTERN.exec(lines[index]);
        if (match) {
          quoted.push(match[1]);
          index += 1;
          continue;
        }
        // Lazy continuation inside a quote paragraph.
        if (lines[index].trim() && !isBlockStartLine(lines, index) && quoted.length) {
          quoted.push(lines[index].trim());
          index += 1;
          continue;
        }
        break;
      }
      blocks.push({ type: "blockquote", children: parseBlocks(quoted, slugger) });
      continue;
    }

    // GFM table
    if (isTableStart(lines, index)) {
      const align = parseAlignments(lines[index + 1]);
      const headerCells = splitTableRow(lines[index]);
      const columnCount = Math.max(align.length, headerCells.length);
      while (align.length < columnCount) align.push(null);
      while (headerCells.length < columnCount) headerCells.push("");
      const header = headerCells.map((cell) => parseInline(cell));
      const rows: InlineNode[][][] = [];
      index += 2;
      while (index < lines.length) {
        const rowLine = lines[index];
        if (!rowLine.trim() || !rowLine.includes("|")) break;
        if (HEADING_PATTERN.test(rowLine) || FENCE_PATTERN.test(rowLine) || QUOTE_PATTERN.test(rowLine)) {
          break;
        }
        const cells = splitTableRow(rowLine);
        while (cells.length < columnCount) cells.push("");
        rows.push(cells.slice(0, columnCount).map((cell) => parseInline(cell)));
        index += 1;
      }
      blocks.push({ type: "table", align, header, rows });
      continue;
    }

    // List (with nesting)
    const listMarker = matchListMarker(line);
    if (listMarker) {
      const baseIndent = listMarker.indent;
      const ordered = listMarker.ordered;
      const start = listMarker.number;
      const items: ListItem[] = [];
      let currentLines: string[] | null = null;
      let contentIndent = listMarker.contentIndent;

      const finishItem = () => {
        if (!currentLines) return;
        let checked: boolean | null = null;
        const taskMatch = /^\[([ xX])\][ \t]+(.*)$/.exec(currentLines[0] ?? "");
        if (taskMatch) {
          checked = taskMatch[1].toLowerCase() === "x";
          currentLines[0] = taskMatch[2];
        }
        items.push({ children: parseBlocks(currentLines, slugger), checked });
        currentLines = null;
      };

      while (index < lines.length) {
        const currentLine = lines[index];
        const marker = matchListMarker(currentLine);

        if (marker && marker.indent === baseIndent) {
          if (marker.ordered !== ordered) break;
          finishItem();
          currentLines = [marker.content];
          contentIndent = marker.contentIndent;
          index += 1;
          continue;
        }

        if (marker && marker.indent < baseIndent) break;

        if (marker && marker.indent > baseIndent) {
          if (!currentLines) break;
          currentLines.push(dedent(currentLine, contentIndent));
          index += 1;
          continue;
        }

        if (!currentLine.trim()) {
          let lookahead = index + 1;
          while (lookahead < lines.length && !lines[lookahead].trim()) lookahead += 1;
          if (lookahead >= lines.length) break;
          const nextMarker = matchListMarker(lines[lookahead]);
          const nextIndent = countIndent(lines[lookahead]);
          const continues =
            (nextMarker && nextMarker.indent >= baseIndent) || nextIndent > baseIndent;
          if (!continues) break;
          if (currentLines) currentLines.push("");
          index += 1;
          continue;
        }

        const indent = countIndent(currentLine);
        if (indent > baseIndent && currentLines) {
          currentLines.push(dedent(currentLine, contentIndent));
          index += 1;
          continue;
        }

        // Lazy paragraph continuation directly below an item.
        if (currentLines && !isBlockStartLine(lines, index)) {
          currentLines.push(currentLine.trim());
          index += 1;
          continue;
        }
        break;
      }

      finishItem();
      blocks.push({ type: "list", ordered, start, items });
      continue;
    }

    // Indented code block
    if (/^(?: {4}|\t)/.test(line)) {
      const codeLines: string[] = [];
      while (index < lines.length) {
        if (!lines[index].trim()) {
          codeLines.push("");
          index += 1;
          continue;
        }
        if (/^(?: {4}|\t)/.test(lines[index])) {
          codeLines.push(dedent(lines[index], 4));
          index += 1;
          continue;
        }
        break;
      }
      while (codeLines.length && !codeLines[codeLines.length - 1].trim()) codeLines.pop();
      blocks.push({ type: "code", language: "", code: codeLines.join("\n") });
      continue;
    }

    // Paragraph
    const paragraphLines: string[] = [line.trim()];
    index += 1;
    while (index < lines.length) {
      const next = lines[index];
      if (!next.trim()) break;
      if (isBlockStartLine(lines, index)) break;
      if (SETEXT_PATTERN.test(next)) break;
      paragraphLines.push(next.trim());
      index += 1;
    }
    blocks.push({ type: "paragraph", children: parseInline(paragraphLines.join("\n")) });
  }

  return blocks;
}

function collectOutline(blocks: MarkdownBlock[], outline: MarkdownOutlineItem[] = []): MarkdownOutlineItem[] {
  for (const block of blocks) {
    if (block.type === "heading") {
      outline.push({
        level: block.level,
        id: block.id,
        text: inlineToPlainText(block.children),
      });
    } else if (block.type === "blockquote") {
      collectOutline(block.children, outline);
    }
  }
  return outline;
}

function countInline(nodes: InlineNode[], counters: { links: number; images: number; words: number }) {
  for (const node of nodes) {
    if (node.type === "link") {
      counters.links += 1;
      countInline(node.children, counters);
    } else if (node.type === "image") {
      counters.images += 1;
      counters.words += node.alt.trim() ? node.alt.trim().split(/\s+/).length : 0;
    } else if (node.type === "text" || node.type === "code") {
      const trimmed = node.text.trim();
      if (trimmed) counters.words += trimmed.split(/\s+/).length;
    } else if (node.type === "strong" || node.type === "emphasis" || node.type === "strike") {
      countInline(node.children, counters);
    }
  }
}

function countBlocks(blocks: MarkdownBlock[], counters: MarkdownPreviewStats) {
  for (const block of blocks) {
    if (block.type === "heading") {
      counters.headings += 1;
      countInline(block.children, counters);
    } else if (block.type === "paragraph") {
      counters.paragraphs += 1;
      countInline(block.children, counters);
    } else if (block.type === "blockquote") {
      countBlocks(block.children, counters);
    } else if (block.type === "list") {
      counters.lists += 1;
      for (const item of block.items) {
        counters.listItems += 1;
        countBlocks(item.children, counters);
      }
    } else if (block.type === "code") {
      counters.codeBlocks += 1;
      const trimmed = block.code.trim();
      if (trimmed) counters.words += trimmed.split(/\s+/).length;
    } else if (block.type === "table") {
      counters.tables += 1;
      for (const cell of block.header) countInline(cell, counters);
      for (const row of block.rows) for (const cell of row) countInline(cell, counters);
    }
  }
}

/** Parse a Markdown document into a safe, render-ready block tree + outline + stats. */
export function parseMarkdown(markdown: string): ParsedMarkdown {
  const slugger = createSlugger();
  const normalized = markdown.replace(/\r\n?/g, "\n");
  const lines = normalized.split("\n");
  const blocks = parseBlocks(lines, slugger);
  const outline = collectOutline(blocks);
  const stats: MarkdownPreviewStats = {
    headings: 0,
    paragraphs: 0,
    lists: 0,
    listItems: 0,
    codeBlocks: 0,
    tables: 0,
    links: 0,
    images: 0,
    words: 0,
    characters: normalized.length,
    readingMinutes: 1,
  };
  countBlocks(blocks, stats);
  stats.readingMinutes = Math.max(1, Math.ceil(stats.words / 200));
  return { blocks, outline, stats };
}

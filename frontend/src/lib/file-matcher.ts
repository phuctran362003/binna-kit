import { TOOLS, type ToolDefinition } from "@/lib/tools";

export type FileKind =
  | "excel"
  | "csv"
  | "json"
  | "jsonl"
  | "xml"
  | "pdf"
  | "word"
  | "powerpoint"
  | "image"
  | "html"
  | "markdown"
  | "parquet"
  | "zip"
  | "text"
  | "unknown";

export type FileKindInfo = {
  kind: FileKind;
  /** Friendly Vietnamese label shown next to the file name. */
  label: string;
  /** Lowercase extensions without the dot. */
  extensions: string[];
};

export const FILE_KIND_INFO: FileKindInfo[] = [
  { kind: "excel", label: "Bảng tính Excel", extensions: ["xlsx", "xls", "xlsm"] },
  { kind: "csv", label: "Tệp CSV", extensions: ["csv", "tsv"] },
  { kind: "json", label: "JSON", extensions: ["json"] },
  { kind: "jsonl", label: "JSONL", extensions: ["jsonl", "ndjson"] },
  { kind: "xml", label: "XML", extensions: ["xml"] },
  { kind: "pdf", label: "Tài liệu PDF", extensions: ["pdf"] },
  { kind: "word", label: "Tài liệu Word", extensions: ["doc", "docx"] },
  { kind: "powerpoint", label: "Slide PowerPoint", extensions: ["ppt", "pptx"] },
  { kind: "image", label: "Hình ảnh", extensions: ["jpg", "jpeg", "png", "webp", "bmp", "gif"] },
  { kind: "html", label: "Trang HTML", extensions: ["html", "htm"] },
  { kind: "markdown", label: "Markdown", extensions: ["md", "markdown", "mdx"] },
  { kind: "parquet", label: "Parquet", extensions: ["parquet"] },
  { kind: "zip", label: "Tệp nén ZIP", extensions: ["zip"] },
  { kind: "text", label: "Văn bản", extensions: ["txt"] },
];

const EXTENSION_TO_KIND = new Map<string, FileKind>(
  FILE_KIND_INFO.flatMap((info) => info.extensions.map((ext) => [ext, info.kind] as const)),
);

/** Tools that make sense for each detected input format, ordered by relevance. */
const KIND_TO_TOOL_SLUGS: Record<FileKind, string[]> = {
  excel: [
    "chuan-hoa-du-lieu-excel",
    "chuyen-excel-sang-csv",
    "chuyen-excel-sang-json",
    "chuyen-excel-sang-xml",
    "chuyen-excel-sang-sql",
    "chuyen-excel-sang-jsonl",
    "chuyen-excel-sang-pdf",
  ],
  csv: ["chuan-hoa-du-lieu-excel", "chuyen-csv-sang-excel", "chuyen-csv-sang-sql"],
  json: [
    "cong-cu/json-sang-excel",
    "cong-cu/du-lieu-tai-chinh-sang-excel",
    "chuyen-json-sang-csv",
    "dinh-dang-json",
    "kiem-tra-json",
  ],
  jsonl: ["chuyen-jsonl-sang-excel"],
  xml: [
    "doc-xml-hoa-don-ra-excel",
    "cong-cu/du-lieu-tai-chinh-sang-excel",
    "chuyen-xml-sang-csv",
    "chuyen-xml-sang-json",
    "sua-loi-ky-tu-xml",
  ],
  pdf: [
    "chuyen-word-pdf-sang-markdown",
    "chuyen-pdf-sang-excel",
    "chuyen-pdf-sang-word",
    "chuyen-pdf-sang-csv",
    "nen-file-pdf",
  ],
  word: ["chuyen-word-pdf-sang-markdown", "chuyen-word-sang-pdf"],
  powerpoint: ["chuyen-powerpoint-sang-pdf"],
  image: ["chuyen-jpg-sang-pdf", "nen-anh-nop-ho-so"],
  html: ["chuyen-bang-html-sang-excel"],
  markdown: ["xem-truoc-markdown", "chuyen-word-pdf-sang-markdown"],
  parquet: ["chuyen-parquet-sang-excel"],
  zip: ["doc-xml-hoa-don-ra-excel"],
  text: [],
  unknown: [],
};

export type DetectedFile = {
  name: string;
  kind: FileKind;
  label: string;
};

export function getFileExtension(fileName: string): string {
  const cleanName = fileName.trim().toLowerCase();
  const lastDot = cleanName.lastIndexOf(".");
  if (lastDot <= 0 || lastDot === cleanName.length - 1) return "";
  return cleanName.slice(lastDot + 1);
}

export function detectFileKind(fileName: string): FileKind {
  return EXTENSION_TO_KIND.get(getFileExtension(fileName)) ?? "unknown";
}

export function getFileKindLabel(kind: FileKind): string {
  if (kind === "unknown") return "Định dạng khác";
  return FILE_KIND_INFO.find((info) => info.kind === kind)?.label ?? "Định dạng khác";
}

export function detectFiles(fileNames: string[]): DetectedFile[] {
  return fileNames.map((name) => {
    const kind = detectFileKind(name);
    return { name, kind, label: getFileKindLabel(kind) };
  });
}

/** Returns unique tools matching the detected file kinds, available tools first. */
export function getToolsForFileKinds(kinds: FileKind[]): ToolDefinition[] {
  const seen = new Set<string>();
  const slugs: string[] = [];

  for (const kind of kinds) {
    for (const slug of KIND_TO_TOOL_SLUGS[kind] ?? []) {
      if (seen.has(slug)) continue;
      seen.add(slug);
      slugs.push(slug);
    }
  }

  const matched = slugs
    .map((slug) => TOOLS.find((tool) => tool.slug === slug))
    .filter((tool): tool is ToolDefinition => Boolean(tool));

  return matched.sort((a, b) => Number(b.available) - Number(a.available));
}

/** File kinds that a given tool can process. */
export function getCompatibleKindsForTool(slug: string): FileKind[] {
  return (Object.keys(KIND_TO_TOOL_SLUGS) as FileKind[]).filter((kind) =>
    KIND_TO_TOOL_SLUGS[kind].includes(slug),
  );
}

export const ACCEPTED_FILE_EXTENSIONS = Array.from(EXTENSION_TO_KIND.keys())
  .map((ext) => `.${ext}`)
  .join(",");

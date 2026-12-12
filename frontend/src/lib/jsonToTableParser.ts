/**
 * Pure, browser-only helpers that turn JSON returned by an API (or exported from a
 * spreadsheet/software) into a clean table.
 *
 * The parser never touches the network: the page reads the pasted text / dropped
 * file and everything below runs locally.
 */

import { forEachInChunks, type ChunkOptions } from "@/lib/async";
import { buildTsv } from "@/lib/format";

export type JsonFlattenMode = "flat" | "explode";

/** A value that can safely live inside an Excel/CSV cell. */
export type JsonCell = string | number | boolean | null;

export type JsonRow = Record<string, JsonCell>;

export type JsonTableColumn = {
  key: string;
  header: string;
};

/** UI state for the column picker (tick + rename before downloading). */
export type JsonColumnSelection = {
  key: string;
  header: string;
  selected: boolean;
};

export type JsonTableResult = {
  columns: JsonTableColumn[];
  rows: JsonRow[];
  mode: JsonFlattenMode;
  /** Wrapper key that contained the main list, e.g. "data" or "data.items". */
  rootKey: string | null;
  /** How many records the JSON had before exploding child arrays. */
  sourceRecordCount: number;
  /** Child array used in "explode" mode, e.g. "line_items". */
  explodePath: string | null;
  warnings: string[];
};

export type JsonTableData = {
  headers: string[];
  rows: JsonCell[][];
  columns: JsonTableColumn[];
};

const KNOWN_WRAPPER_KEYS = new Set([
  "data",
  "items",
  "results",
  "records",
  "rows",
  "list",
  "lists",
  "entries",
  "values",
  "content",
  "payload",
  "response",
  "orders",
  "order",
  "invoices",
  "invoice",
  "products",
  "product",
  "customers",
  "customer",
  "users",
  "user",
  "employees",
  "transactions",
  "payments",
  "details",
  "danhsach",
  "danh_sach",
  "dulieu",
  "du_lieu",
  "banghi",
  "ban_ghi",
  "hoadon",
  "hoa_don",
  "donhang",
  "don_hang",
  "khachhang",
  "khach_hang",
  "sanpham",
  "san_pham",
  "nhanvien",
  "nhan_vien",
]);

const KNOWN_CHILD_ARRAY_KEYS = new Set([
  "lineitems",
  "line_items",
  "orderitems",
  "order_items",
  "items",
  "details",
  "detail",
  "lines",
  "products",
  "services",
  "children",
  "entries",
  "chitiet",
  "chi_tiet",
  "hanghoa",
  "hang_hoa",
  "sanpham",
  "san_pham",
  "mathang",
  "mat_hang",
]);

/** A human-readable JSON syntax error: line, column and a plain-Vietnamese hint. */
export class JsonParseError extends Error {
  readonly line: number;
  readonly column: number;

  constructor(message: string, line: number, column: number) {
    super(message);
    this.name = "JsonParseError";
    this.line = line;
    this.column = column;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeToken(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function toCell(value: unknown): JsonCell {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : String(value);
  if (typeof value === "boolean") return value;

  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

/** Convert a cell to the text users see on screen and paste into Excel. */
export function jsonCellToText(cell: JsonCell | undefined): string {
  if (cell === null || cell === undefined) return "";
  if (typeof cell === "boolean") return cell ? "true" : "false";
  return String(cell);
}

function positionToLineColumn(text: string, position: number): { line: number; column: number } {
  const safePosition = Math.max(0, Math.min(position, text.length));
  const before = text.slice(0, safePosition);
  const line = before.split("\n").length;
  const lastNewline = before.lastIndexOf("\n");
  const column = safePosition - lastNewline;
  return { line, column };
}

function lineColumnToPosition(text: string, line: number, column: number): number | null {
  const lines = text.split("\n");
  if (line < 1 || line > lines.length) return null;
  let position = 0;
  for (let index = 0; index < line - 1; index += 1) {
    position += lines[index].length + 1;
  }
  return position + Math.max(0, column - 1);
}

function locateProblem(
  message: string,
  text: string,
): { position: number | null; line: number; column: number } {
  const positionMatch = message.match(/position\s+(\d+)/i);
  if (positionMatch) {
    const position = Math.min(Number(positionMatch[1]), text.length);
    const { line, column } = positionToLineColumn(text, position);
    return { position, line, column };
  }

  const lineColumnMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineColumnMatch) {
    const line = Number(lineColumnMatch[1]);
    const column = Number(lineColumnMatch[2]);
    return { position: lineColumnToPosition(text, line, column), line, column };
  }

  if (/unexpected end|end of json|unterminated/i.test(message)) {
    const { line, column } = positionToLineColumn(text, text.length);
    return { position: text.length, line, column };
  }

  return { position: null, line: 1, column: 1 };
}

function findUnclosedToken(text: string): { bracket: "}" | "]" | null; openQuote: boolean } {
  const stack: Array<"}" | "]"> = [];
  let inString = false;
  let escaped = false;

  for (const char of text) {
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
    } else if (char === "{") {
      stack.push("}");
    } else if (char === "[") {
      stack.push("]");
    } else if (char === "}" || char === "]") {
      if (stack[stack.length - 1] === char) stack.pop();
    }
  }

  return { bracket: stack.length ? stack[stack.length - 1] : null, openQuote: inString };
}

function buildLineSnippet(text: string, position: number): string {
  const safePosition = Math.max(0, Math.min(position, text.length));
  const lineStart = text.lastIndexOf("\n", Math.max(0, safePosition - 1)) + 1;
  const lineEndRaw = text.indexOf("\n", safePosition);
  const lineEnd = lineEndRaw === -1 ? text.length : lineEndRaw;
  const rawLine = text.slice(lineStart, lineEnd);
  if (!rawLine.trim()) return "";

  const columnInLine = safePosition - lineStart;
  const start = Math.max(0, columnInLine - 45);
  const end = Math.min(rawLine.length, columnInLine + 55);
  let snippet = rawLine.slice(start, end).replace(/\t/g, " ").trim();
  if (start > 0) snippet = `…${snippet}`;
  if (end < rawLine.length) snippet = `${snippet}…`;
  return snippet;
}

function friendlyJsonError(text: string, error: unknown): JsonParseError {
  const rawMessage = error instanceof Error ? error.message : "";
  const { position, line, column } = locateProblem(rawMessage, text);
  const safePosition = position ?? 0;
  const char = text[safePosition];
  const before = text.slice(0, safePosition);
  const after = text.slice(safePosition);
  const previous = before.replace(/\s+$/, "").slice(-1);
  const next = after.replace(/^\s+/, "")[0];
  const unclosed = findUnclosedToken(text);

  let reason: string;

  if (/unexpected end|end of json|unterminated/i.test(rawMessage) || safePosition >= text.length) {
    if (unclosed.openQuote) {
      reason =
        "Có một chuỗi chưa đóng dấu nháy kép. Bạn kiểm tra lại chỗ mở chuỗi và thêm dấu \u0022 ở cuối chuỗi nhé.";
    } else if (unclosed.bracket === "}") {
      reason =
        "File JSON đang thiếu dấu đóng ngoặc nhọn “}”. Bạn kiểm tra lại cặp ngoặc mở “{” tương ứng và thêm dấu đóng ở cuối file.";
    } else if (unclosed.bracket === "]") {
      reason =
        "File JSON đang thiếu dấu đóng ngoặc vuông “]”. Bạn kiểm tra lại cặp ngoặc mở “[” tương ứng và thêm dấu đóng ở cuối file.";
    } else {
      reason =
        "File JSON bị dừng giữa chừng. Bạn kiểm tra xem đã copy đủ nội dung chưa, hoặc có thiếu dấu đóng ngoặc ở cuối không nhé.";
    }
  } else if (char === "'") {
    reason =
      "JSON chỉ dùng dấu nháy kép (\u0022) cho tên trường và chuỗi, không dùng dấu nháy đơn ('). Bạn thay các dấu nháy đơn bằng nháy kép nhé.";
  } else if ((char === "}" || char === "]") && previous === ",") {
    reason = `Có dấu phẩy thừa ngay trước dấu “${char}”. JSON không cho phép dấu phẩy ở cuối danh sách, bạn xóa dấu phẩy này là được.`;
  } else if (char === "}" || char === "]") {
    reason = `Có thể đang thiếu dấu phẩy trước dấu “${char}”, hoặc thừa/thiếu một cặp ngoặc. Bạn kiểm tra lại dòng này nhé.`;
  } else if (char === "{" || char === "[") {
    reason =
      "Có thể đang thiếu dấu phẩy giữa hai phần tử, hoặc thiếu dấu hai chấm sau tên trường.";
  } else if (char === ":") {
    reason = "Dấu hai chấm đang đứng sai chỗ. Bạn kiểm tra xem tên trường đã có dấu hai chấm và giá trị đi kèm chưa nhé.";
  } else if (char === '"') {
    reason =
      "Có thể đang thiếu dấu phẩy trước một trường mới. JSON yêu cầu dấu phẩy giữa các trường, ví dụ “a”: 1, “b”: 2.";
  } else if (char && /[A-Za-z0-9_]/.test(char)) {
    if (previous === "," || previous === "{" || previous === "[") {
      reason =
        "Có thể tên trường đang thiếu dấu nháy kép, hoặc đang thiếu dấu phẩy giữa hai phần tử.";
    } else if (previous === ":") {
      reason =
        "Giá trị đang là chữ không có nháy kép. Trong JSON, chữ phải được đặt trong dấu nháy kép, ví dụ \u0022Hà Nội\u0022.";
    } else {
      reason =
        "Có thể đang thiếu dấu phẩy, thiếu dấu hai chấm hoặc thiếu dấu nháy kép quanh chuỗi.";
    }
  } else {
    reason =
      "Cú pháp JSON chưa đúng. Lỗi thường gặp là thiếu dấu phẩy giữa các trường, thiếu dấu đóng ngoặc hoặc dùng nháy đơn thay cho nháy kép.";
  }

  const snippet = buildLineSnippet(text, safePosition);
  const location = `Dòng ${line}, cột ${column}`;
  const message = snippet
    ? `${location}: ${reason} Đoạn gần lỗi: “${snippet}”.`
    : `${location}: ${reason}`;

  return new JsonParseError(message, line, column);
}

/** Parse JSON text and throw a friendly Vietnamese error instead of a raw SyntaxError. */
export function parseJsonText(text: string): unknown {
  const cleaned = text.replace(/^\uFEFF/, "");
  if (!cleaned.trim()) {
    throw new JsonParseError(
      "Khung JSON đang trống. Bạn dán nội dung JSON hoặc kéo thả file .json vào nhé.",
      1,
      1,
    );
  }

  try {
    return JSON.parse(cleaned) as unknown;
  } catch (error) {
    throw friendlyJsonError(cleaned, error);
  }
}

type MainArrayCandidate = {
  items: unknown[];
  path: string;
  depth: number;
};

function collectWrapperArrays(
  value: unknown,
  path: string,
  depth: number,
  output: MainArrayCandidate[],
): void {
  if (depth > 4 || !isPlainObject(value)) return;

  for (const [key, child] of Object.entries(value)) {
    const childPath = path ? `${path}.${key}` : key;
    const token = normalizeToken(key);

    if (Array.isArray(child) && KNOWN_WRAPPER_KEYS.has(token)) {
      output.push({ items: child, path: childPath, depth });
    } else if (isPlainObject(child)) {
      collectWrapperArrays(child, childPath, depth + 1, output);
    }
  }
}

const METADATA_KEYS = new Set([
  "total",
  "count",
  "page",
  "pages",
  "pagesize",
  "limit",
  "offset",
  "status",
  "statuscode",
  "message",
  "success",
  "timestamp",
  "time",
  "meta",
  "metadata",
  "pagination",
  "errors",
  "error",
  "warnings",
  "code",
]);

function findMainArray(value: unknown): { items: unknown[]; path: string } | null {
  if (Array.isArray(value)) return { items: value, path: "" };
  if (!isPlainObject(value)) return null;

  const allCandidates: MainArrayCandidate[] = [];
  collectWrapperArrays(value, "", 0, allCandidates);

  // Only treat a top-level array as "the main list" when the surrounding object
  // looks like an API wrapper. Otherwise a single order object with its own
  // "items" child array would be mistaken for a list of line items.
  const rootKeys = Object.keys(value);
  const candidates = allCandidates.filter((candidate) => {
    const firstKey = candidate.path.split(".")[0];
    return rootKeys.every(
      (key) =>
        key === firstKey ||
        METADATA_KEYS.has(normalizeToken(key)) ||
        (KNOWN_WRAPPER_KEYS.has(normalizeToken(key)) && Array.isArray(value[key])),
    );
  });

  if (!candidates.length) return null;

  candidates.sort((left, right) => {
    // Prefer lists of records over lists of simple values.
    const leftObjects = left.items.some((item) => isPlainObject(item)) ? 1 : 0;
    const rightObjects = right.items.some((item) => isPlainObject(item)) ? 1 : 0;
    if (leftObjects !== rightObjects) return rightObjects - leftObjects;
    if (left.items.length !== right.items.length) return right.items.length - left.items.length;
    return left.depth - right.depth;
  });

  return { items: candidates[0].items, path: candidates[0].path };
}

function flattenValue(
  value: unknown,
  prefix: string,
  output: JsonRow,
  skipPath?: string,
): void {
  if (prefix && prefix === skipPath) return;

  if (isPlainObject(value)) {
    const entries = Object.entries(value);
    for (const [key, child] of entries) {
      if (!key) continue;
      const childPath = prefix ? `${prefix}.${key}` : key;
      flattenValue(child, childPath, output, skipPath);
    }
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      const childPath = prefix ? `${prefix}.${index}` : String(index);
      flattenValue(item, childPath, output, skipPath);
    });
    return;
  }

  if (!prefix) {
    output.value = toCell(value);
    return;
  }

  output[prefix] = toCell(value);
}

function flattenRecord(record: unknown, skipPath?: string): JsonRow {
  const row: JsonRow = {};
  flattenValue(record, "", row, skipPath);
  return row;
}

function valueAtPath(record: unknown, path: string): unknown {
  let current: unknown = record;
  for (const key of path.split(".")) {
    if (!isPlainObject(current)) return undefined;
    current = current[key];
  }
  return current;
}

type ChildArrayCandidate = {
  path: string;
  score: number;
};

function collectChildArrays(
  record: unknown,
  path: string,
  depth: number,
  output: ChildArrayCandidate[],
): void {
  if (depth > 4 || !isPlainObject(record)) return;

  for (const [key, child] of Object.entries(record)) {
    const childPath = path ? `${path}.${key}` : key;

    if (Array.isArray(child)) {
      if (!child.length) continue;
      const token = normalizeToken(key);
      const objectItems = child.some((item) => isPlainObject(item));
      let score = Math.min(child.length, 30) + Math.max(0, 12 - depth * 2);
      if (objectItems) score += 25;
      if (KNOWN_CHILD_ARRAY_KEYS.has(token)) score += 120;
      output.push({ path: childPath, score });
    } else if (isPlainObject(child)) {
      collectChildArrays(child, childPath, depth + 1, output);
    }
  }
}

function detectExplodePath(records: unknown[]): string | null {
  const scores = new Map<string, number>();

  // A representative sample is enough; scanning every record on a huge export
  // would block the main thread for no extra accuracy.
  const sample = records.length > 200 ? records.slice(0, 200) : records;

  for (const record of sample) {
    const candidates: ChildArrayCandidate[] = [];
    collectChildArrays(record, "", 0, candidates);
    for (const candidate of candidates) {
      scores.set(candidate.path, (scores.get(candidate.path) ?? 0) + candidate.score);
    }
  }

  let bestPath: string | null = null;
  let bestScore = -1;
  for (const [path, score] of scores) {
    if (score > bestScore) {
      bestScore = score;
      bestPath = path;
    }
  }
  return bestPath;
}

function explodeRecord(record: unknown, explodePath: string): JsonRow[] {
  const items = valueAtPath(record, explodePath);
  const parent = flattenRecord(record, explodePath);

  if (!Array.isArray(items) || items.length === 0) {
    return [parent];
  }

  return items.map((item) => {
    const row: JsonRow = { ...parent };
    if (isPlainObject(item)) {
      flattenValue(item, explodePath, row);
    } else {
      row[explodePath] = toCell(item);
    }
    return row;
  });
}

function collectColumnKeys(rows: JsonRow[]): string[] {
  const keys: string[] = [];
  const seen = new Set<string>();

  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (seen.has(key)) continue;
      seen.add(key);
      keys.push(key);
    }
  }

  return keys;
}

/** Turn any parsed JSON value into rows + columns for the preview table. */
export function buildJsonTable(value: unknown, mode: JsonFlattenMode = "flat"): JsonTableResult {
  const plan = planJsonTable(value, mode);
  const rows: JsonRow[] = [];
  for (const record of plan.records) {
    if (plan.explodePath) {
      rows.push(...explodeRecord(record, plan.explodePath));
    } else {
      rows.push(flattenRecord(record));
    }
  }
  return finishJsonTable(plan, rows);
}

export type JsonTableAsyncOptions = ChunkOptions;

/**
 * Same output as `buildJsonTable`, but the flatten loop yields between chunks so
 * a few thousand records do not block typing in the textarea.
 */
export async function buildJsonTableAsync(
  value: unknown,
  mode: JsonFlattenMode = "flat",
  options: JsonTableAsyncOptions = {},
): Promise<JsonTableResult> {
  const plan = planJsonTable(value, mode);
  const rows: JsonRow[] = [];

  await forEachInChunks(
    plan.records,
    (record) => {
      if (plan.explodePath) {
        rows.push(...explodeRecord(record, plan.explodePath));
      } else {
        rows.push(flattenRecord(record));
      }
    },
    { chunkSize: 150, ...options },
  );

  return finishJsonTable(plan, rows);
}

type JsonTablePlan = {
  records: unknown[];
  rootKey: string | null;
  explodePath: string | null;
  mode: JsonFlattenMode;
  warnings: string[];
  sourceRecordCount: number;
};

/** Shared record selection + explode detection for the sync and async builders. */
function planJsonTable(value: unknown, mode: JsonFlattenMode): JsonTablePlan {
  const warnings: string[] = [];
  const mainArray = findMainArray(value);

  let records: unknown[];
  let rootKey: string | null = null;

  if (mainArray) {
    records = mainArray.items;
    rootKey = mainArray.path || null;
  } else if (Array.isArray(value)) {
    records = value;
  } else {
    records = [value];
    warnings.push(
      "Không thấy danh sách bao ngoài (data, items, results...), nên BinnaKit đang coi toàn bộ JSON là 1 bản ghi.",
    );
  }

  if (records.length === 0) {
    warnings.push("Danh sách JSON chưa có bản ghi nào. Bạn kiểm tra lại nội dung nhé.");
  }

  let explodePath: string | null = null;
  if (mode === "explode") {
    explodePath = detectExplodePath(records);
    if (!explodePath) {
      warnings.push(
        "Không tìm thấy danh sách chi tiết (ví dụ line_items, items, details) để tách dòng, nên BinnaKit đang hiển thị mỗi bản ghi một dòng.",
      );
    }
  }

  return {
    records,
    rootKey,
    explodePath,
    mode,
    warnings,
    sourceRecordCount: records.length,
  };
}

function finishJsonTable(plan: JsonTablePlan, rows: JsonRow[]): JsonTableResult {
  const columns = collectColumnKeys(rows).map((key) => ({ key, header: key }));

  if (!columns.length) {
    plan.warnings.push(
      "Không tìm thấy cột dữ liệu nào. Có thể JSON chỉ gồm danh sách rỗng hoặc các trường đều không có giá trị.",
    );
  }

  return {
    columns,
    rows,
    mode: plan.mode,
    rootKey: plan.rootKey,
    sourceRecordCount: plan.sourceRecordCount,
    explodePath: plan.explodePath,
    warnings: plan.warnings,
  };
}

function chosenColumns(
  result: JsonTableResult,
  selection?: JsonColumnSelection[],
): JsonTableColumn[] {
  if (selection === undefined) return result.columns;

  const known = new Set(result.columns.map((column) => column.key));
  return selection
    .filter((column) => column.selected && known.has(column.key))
    .map((column) => ({ key: column.key, header: column.header }));
}

function makeUniqueHeaders(columns: JsonTableColumn[]): string[] {
  const used = new Map<string, number>();

  return columns.map((column) => {
    const base = column.header.trim() || column.key;
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    return count === 0 ? base : `${base} (${count + 1})`;
  });
}

/** Build headers + cell matrix for the current column selection (renames applied). */
export function buildJsonTableData(
  result: JsonTableResult,
  selection?: JsonColumnSelection[],
  maxRows?: number,
): JsonTableData {
  const columns = chosenColumns(result, selection);
  const headers = makeUniqueHeaders(columns);
  const sourceRows = maxRows === undefined ? result.rows : result.rows.slice(0, maxRows);
  const rows = sourceRows.map((row) => columns.map((column) => row[column.key] ?? null));

  return { headers, rows, columns };
}

/** Tab-separated text that pastes cleanly into Excel / Google Sheets. */
export function buildJsonTsv(result: JsonTableResult, selection?: JsonColumnSelection[]): string {
  const { headers, rows } = buildJsonTableData(result, selection);
  return buildTsv([headers, ...rows.map((row) => row.map(jsonCellToText))]);
}

function escapeCsvCell(cell: string): string {
  if (/[",\r\n]/.test(cell)) {
    return `"${cell.replace(/"/g, '""')}"`;
  }
  return cell;
}

/** CSV with UTF-8 BOM so Excel shows Vietnamese accents correctly. */
export function buildJsonCsv(result: JsonTableResult, selection?: JsonColumnSelection[]): string {
  const { headers, rows } = buildJsonTableData(result, selection);
  const lines = [headers, ...rows.map((row) => row.map(jsonCellToText))].map((row) =>
    row.map(escapeCsvCell).join(","),
  );

  return `\uFEFF${lines.join("\r\n")}`;
}

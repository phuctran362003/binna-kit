/**
 * Pure, browser-only helpers for turning financial / transaction exports
 * (JSON or XML) into an Excel-friendly table.
 *
 * The parser never touches the network. It understands the common banking
 * shapes: a statement object with an `account`/`currency` header and a list of
 * transactions, several accounts each with their own list, and ISO 20022 /
 * CAMT-style XML with repeated `Ntry` elements.
 */

import { forEachInChunks, type ChunkOptions } from "@/lib/async";
import { buildTsv, parseMoneyValue } from "@/lib/format";

export type FinanceFormat = "json" | "xml";
export type FinanceLayout = "flat" | "nested";

export type FinanceCell = string | number | boolean | null;
export type FinanceRow = Record<string, FinanceCell>;

export type FinanceColumnGroup = "context" | "transaction";

export type FinanceColumn = {
  key: string;
  header: string;
  group: FinanceColumnGroup;
};

/** UI state for the column picker (tick + rename before downloading). */
export type FinanceColumnSelection = {
  key: string;
  header: string;
  selected: boolean;
};

export type FinanceGroup = {
  id: string;
  context: FinanceRow;
  records: FinanceRow[];
};

export type FinanceTableResult = {
  format: FinanceFormat;
  columns: FinanceColumn[];
  groups: FinanceGroup[];
  flatRows: FinanceRow[];
  contextKeys: string[];
  transactionKeys: string[];
  /** Path of the transaction list inside the source, e.g. "transactions". */
  transactionPath: string;
  sourceRecordCount: number;
  warnings: string[];
};

export type FinanceTableData = {
  headers: string[];
  rows: FinanceCell[][];
  columns: FinanceColumn[];
  /** "group" rows are the parent/account row in the nested layout. */
  rowKinds: Array<"group" | "record">;
};

/** Friendly Vietnamese error for broken JSON/XML input. */
export class FinanceParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FinanceParseError";
  }
}

const TRANSACTION_KEY_SCORES: Record<string, number> = {
  transactions: 170,
  transaction: 170,
  entries: 165,
  entry: 165,
  ntry: 165,
  banktransaction: 165,
  banktransactions: 165,
  statemententries: 165,
  statements: 160,
  statement: 160,
  ledgerentries: 160,
  ledgerentry: 160,
  payments: 160,
  payment: 160,
  movements: 155,
  movement: 155,
  operations: 150,
  operation: 150,
  bookings: 150,
  booking: 150,
  tx: 145,
  txn: 145,
  data: 130,
  results: 130,
  result: 120,
  content: 120,
  payload: 120,
  response: 120,
  list: 120,
  dataset: 110,
  records: 110,
  record: 110,
  accounts: 100,
  account: 100,
  rows: 100,
  row: 100,
  items: 95,
  item: 95,
  values: 80,
  lines: 70,
  line: 70,
  details: 60,
  detail: 60,
  txdtls: 55,
};

const FORCE_ARRAY_TOKENS = new Set([
  "transactions",
  "transaction",
  "entries",
  "entry",
  "ntry",
  "banktransaction",
  "banktransactions",
  "statemententries",
  "ledgerentries",
  "ledgerentry",
  "payments",
  "payment",
  "movements",
  "movement",
  "operations",
  "operation",
  "bookings",
  "booking",
  "tx",
  "txn",
  "records",
  "record",
]);

const EXCLUDED_CONTEXT_TOKENS = new Set([
  "bal",
  "balance",
  "balances",
  "closingbalance",
  "openingbalance",
  "summary",
  "totals",
  "total",
  "footer",
  "signature",
]);

const XML_PARSER_OPTIONS = {
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: true,
  allowBooleanAttributes: true,
  ignoreDeclaration: true,
  ignorePiTags: true,
  processEntities: true,
  htmlEntities: true,
};

type XmlTools = {
  parser: { parse: (xml: string) => unknown };
  validate: (xml: string) => true | { err?: { msg?: string } };
};

let xmlToolsPromise: Promise<XmlTools> | null = null;

/**
 * fast-xml-parser is heavy, so it is only downloaded when the user actually
 * opens an XML file. JSON exports never pay for it.
 */
function loadXmlTools(): Promise<XmlTools> {
  if (!xmlToolsPromise) {
    xmlToolsPromise = import("fast-xml-parser").then((module) => ({
      parser: new module.XMLParser(XML_PARSER_OPTIONS),
      validate: (xml: string) => module.XMLValidator.validate(xml),
    }));
  }
  return xmlToolsPromise;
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

function isAmountField(key: string): boolean {
  const token = normalizeToken(key);
  if (
    /(^|\.)(id|code|account|acct|iban|phone|tax|ref|reference|number|no|date|time|type|status|currency|ccy)$/.test(
      token,
    )
  ) {
    return false;
  }

  return /(amt|amount|balance|\bbal\b|debit|credit|fee|price|rate|quantity|qty|total|sum|value)/.test(
    token,
  ) ||
    /(sotien|soluong|dongia|tygia|phi|tong|conlai|psno|psco)/.test(token);
}

function toCell(value: unknown, key = ""): FinanceCell {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return Number.isFinite(value) ? value : String(value);
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (isAmountField(key) && trimmed) {
      const numeric = parseMoneyValue(trimmed);
      if (numeric !== null && /^[\s\d.,+\-–()]+$/.test(trimmed)) return numeric;
    }
    return trimmed;
  }

  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function flattenValue(
  value: unknown,
  prefix: string,
  output: FinanceRow,
  depth = 0,
): void {
  if (depth > 12) return;

  if (isPlainObject(value)) {
    const entries = Object.entries(value);
    const hasText = Object.prototype.hasOwnProperty.call(value, "#text");

    // XML node with attributes, e.g. <Amt Ccy="EUR">84.50</Amt>.
    if (hasText) {
      output[prefix || "value"] = toCell(value["#text"], prefix);
    }

    for (const [rawKey, child] of entries) {
      if (rawKey === "#text") continue;

      const key = rawKey.startsWith("@_") ? rawKey.slice(2) : rawKey;
      if (!key) continue;
      const childPath = prefix ? `${prefix}.${key}` : key;
      flattenValue(child, childPath, output, depth + 1);
    }
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      const childPath = prefix ? `${prefix}.${index}` : String(index);
      flattenValue(item, childPath, output, depth + 1);
    });
    return;
  }

  if (!prefix) {
    output.value = toCell(value);
    return;
  }

  output[prefix] = toCell(value, prefix);
}

function flattenRecord(record: unknown): FinanceRow {
  const row: FinanceRow = {};
  flattenValue(record, "", row);
  applyDebitSign(row);
  return row;
}

/** CAMT exports carry positive amounts plus a DBIT/CRDT indicator. */
function applyDebitSign(row: FinanceRow): void {
  const indicatorKey = Object.keys(row).find((key) => {
    const token = normalizeToken(key);
    return token.includes("cdtdbtind") || token.includes("creditdebit");
  });
  if (!indicatorKey) return;

  const indicator = String(row[indicatorKey] ?? "").trim().toUpperCase();
  if (!/^(DBIT|DR|D|DEBIT)\b/.test(indicator)) return;

  for (const key of Object.keys(row)) {
    const token = normalizeToken(key);
    if (
      token.includes("bal") ||
      token.includes("cdtdbtind") ||
      token.includes("creditdebit")
    ) {
      continue;
    }
    if (!isAmountField(key)) continue;
    const value = row[key];
    if (typeof value === "number" && value > 0) {
      row[key] = -value;
    }
  }
}

function flattenContext(
  value: Record<string, unknown>,
  prefix: string,
  output: Record<string, unknown>,
  depth: number,
): void {
  if (depth > 6) return;

  for (const [rawKey, child] of Object.entries(value)) {
    if (rawKey === "#text") continue;
    const key = rawKey.startsWith("@_") ? rawKey.slice(2) : rawKey;
    if (!key) continue;
    const token = normalizeToken(key);
    if (EXCLUDED_CONTEXT_TOKENS.has(token)) continue;
    const childPath = prefix ? `${prefix}.${key}` : key;

    if (Array.isArray(child)) continue;

    if (isPlainObject(child)) {
      flattenContext(child, childPath, output, depth + 1);
    } else {
      output[childPath] = child;
    }
  }
}

/** Only direct scalar fields; nested objects are handled when walking deeper. */
function directContext(
  value: Record<string, unknown>,
  parent: Record<string, unknown>,
): Record<string, unknown> {
  const output = { ...parent };
  for (const [rawKey, child] of Object.entries(value)) {
    if (rawKey === "#text" || rawKey.startsWith("@_")) continue;
    if (Array.isArray(child) || isPlainObject(child)) continue;
    output[rawKey] = child;
  }
  return output;
}

type Candidate = {
  path: string;
  items: unknown[];
  context: Record<string, unknown>;
  score: number;
  depth: number;
};

function collectCandidates(value: unknown): {
  known: Candidate[];
  unknown: Candidate[];
} {
  const known: Candidate[] = [];
  const unknown: Candidate[] = [];

  if (Array.isArray(value)) {
    const items = value;
    if (items.some((item) => isPlainObject(item))) {
      known.push({ path: "", items, context: {}, score: 180, depth: 0 });
    }
    return { known, unknown };
  }

  if (!isPlainObject(value)) return { known, unknown };

  function walk(
    node: unknown,
    path: string,
    parentContext: Record<string, unknown>,
    depth: number,
  ): void {
    if (!isPlainObject(node) || depth > 10) return;

    const context = directContext(node, parentContext);
    const deepContext: Record<string, unknown> = {};
    flattenContext(node, "", deepContext, 0);

    for (const [rawKey, child] of Object.entries(node)) {
      if (!rawKey || rawKey === "#text" || rawKey.startsWith("@_")) continue;
      const key = rawKey;
      const childPath = path ? `${path}.${key}` : key;
      const token = normalizeToken(key);

      if (Array.isArray(child)) {
        const objectItems = child.filter((item) => isPlainObject(item));
        if (objectItems.length) {
          const score = TRANSACTION_KEY_SCORES[token] ?? 0;
          const candidate: Candidate = {
            path: childPath,
            items: child,
            context: { ...context, ...deepContext },
            score,
            depth,
          };
          if (score > 0) {
            known.push(candidate);
          } else {
            unknown.push(candidate);
          }

          // Accounts[], statements[] etc. can contain the real transaction list.
          objectItems.forEach((item, index) => {
            walk(item, `${childPath}.${index}`, context, depth + 1);
          });
        }
        continue;
      }

      if (isPlainObject(child)) {
        walk(child, childPath, context, depth + 1);
      }
    }
  }

  walk(value, "", {}, 0);
  return { known, unknown };
}

function normalizeSingletonArrays(value: unknown, depth = 0): unknown {
  if (depth > 12) return value;

  if (Array.isArray(value)) {
    return value.map((item) => normalizeSingletonArrays(item, depth + 1));
  }

  if (!isPlainObject(value)) return value;

  const output: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value)) {
    const token = normalizeToken(key);
    if (FORCE_ARRAY_TOKENS.has(token) && isPlainObject(child)) {
      output[key] = [normalizeSingletonArrays(child, depth + 1)];
    } else {
      output[key] = normalizeSingletonArrays(child, depth + 1);
    }
  }
  return output;
}

function friendlyXmlError(text: string, detail?: string): FinanceParseError {
  const lineMatch = detail?.match(/line\s+(\d+)/i);
  const columnMatch = detail?.match(/column\s+(\d+)/i);
  const location =
    lineMatch || columnMatch
      ? ` (khoảng dòng ${lineMatch?.[1] ?? "?"}, cột ${columnMatch?.[1] ?? "?"})`
      : "";
  const hint = /attribute/i.test(detail ?? "")
    ? "Bạn kiểm tra lại dấu nháy và dấu ngoặc trong thẻ XML."
    : /closing|open|tag/i.test(detail ?? "")
      ? "Thường là do thiếu hoặc thừa thẻ đóng, ví dụ thiếu </Ntry> ở cuối file."
      : "Bạn mở file bằng Notepad, kiểm tra các thẻ mở/đóng và dán lại nhé.";

  return new FinanceParseError(
    `File XML chưa đúng cấu trúc${location}. ${hint}`,
  );
}

/** Decode an uploaded file, honouring UTF-8 / UTF-16 BOMs from banking exports. */
export function decodeFinanceBuffer(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  if (bytes.length === 0) return "";

  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return new TextDecoder("utf-8").decode(bytes.subarray(3));
  }
  if (bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder("utf-16le").decode(bytes.subarray(2));
  }
  if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder("utf-16be").decode(bytes.subarray(2));
  }

  const head = new TextDecoder("utf-8").decode(bytes.subarray(0, 240)).toLowerCase();
  if (head.includes("utf-16")) {
    return new TextDecoder(bytes[1] === 0 ? "utf-16le" : "utf-16be").decode(bytes);
  }
  if (bytes[0] === 0x3c && bytes[1] === 0x00) {
    return new TextDecoder("utf-16le").decode(bytes);
  }

  return new TextDecoder("utf-8").decode(bytes);
}

export function detectFinanceFormat(text: string): FinanceFormat {
  const trimmed = text.replace(/^\uFEFF/, "").trimStart();
  return trimmed.startsWith("<") ? "xml" : "json";
}

/**
 * Parse JSON or XML text. JSON syntax errors keep the friendly message from the
 * JSON tool; XML errors are translated into plain Vietnamese.
 *
 * Async because the XML parser is loaded on demand (only for .xml input).
 */
export async function parseFinanceText(
  text: string,
): Promise<{ value: unknown; format: FinanceFormat }> {
  const cleaned = text.replace(/^\uFEFF/, "");
  if (!cleaned.trim()) {
    throw new FinanceParseError(
      "Nội dung đang trống. Bạn dán JSON/XML hoặc kéo thả file giao dịch vào nhé.",
    );
  }

  const format = detectFinanceFormat(cleaned);

  if (format === "json") {
    try {
      return { value: JSON.parse(cleaned) as unknown, format };
    } catch (error) {
      const raw = error instanceof Error ? error.message : "";
      const positionMatch = raw.match(/position\s+(\d+)/i);
      const position = positionMatch ? Number(positionMatch[1]) : null;
      if (position !== null) {
        const before = cleaned.slice(0, Math.max(0, Math.min(position, cleaned.length)));
        const line = before.split("\n").length;
        const column = before.length - before.lastIndexOf("\n");
        throw new FinanceParseError(
          `Dòng ${line}, cột ${column}: JSON chưa đúng cú pháp. Lỗi thường gặp là thiếu dấu phẩy, thiếu dấu đóng ngoặc hoặc dùng dấu nháy đơn. Bạn kiểm tra đoạn quanh vị trí này rồi dán lại nhé.`,
        );
      }
      throw new FinanceParseError(
        "JSON chưa đúng cú pháp. Bạn kiểm tra lại dấu phẩy, dấu ngoặc và dấu nháy kép rồi dán lại nhé.",
      );
    }
  }

  const { parser, validate } = await loadXmlTools();
  const validation = validate(cleaned);
  if (validation !== true) {
    throw friendlyXmlError(cleaned, validation.err?.msg);
  }

  try {
    const parsed = parser.parse(cleaned);
    return { value: normalizeSingletonArrays(parsed), format };
  } catch {
    throw friendlyXmlError(cleaned);
  }
}

function pickCandidates(
  value: unknown,
): { candidates: Candidate[]; warnings: string[] } {
  const warnings: string[] = [];
  const { known, unknown } = collectCandidates(value);

  if (known.length) {
    const bestScore = Math.max(...known.map((candidate) => candidate.score));
    const best = known.filter((candidate) => candidate.score === bestScore);
    return { candidates: best, warnings };
  }

  if (unknown.length) {
    const largest = [...unknown].sort((left, right) => {
      const leftObjects = left.items.filter((item) => isPlainObject(item)).length;
      const rightObjects = right.items.filter((item) => isPlainObject(item)).length;
      if (leftObjects !== rightObjects) return rightObjects - leftObjects;
      return right.items.length - left.items.length;
    })[0];
    warnings.push(
      "Không thấy danh sách giao dịch quen thuộc (transactions, entries, payments…). BinnaKit đang dùng danh sách lớn nhất trong file.",
    );
    return { candidates: [largest], warnings };
  }

  // A single object (one statement or one transaction).
  if (isPlainObject(value) || !Array.isArray(value)) {
    warnings.push(
      "Không thấy danh sách giao dịch lồng bên trong, nên BinnaKit đang coi toàn bộ nội dung là 1 bản ghi.",
    );
    return {
      candidates: [
        {
          path: "",
          items: [value],
          context: {},
          score: 0,
          depth: 0,
        },
      ],
      warnings,
    };
  }

  return { candidates: [], warnings };
}

function renameKeys(row: FinanceRow, keyMap: Map<string, string>): FinanceRow {
  const output: FinanceRow = {};
  for (const [key, value] of Object.entries(row)) {
    output[keyMap.get(key) ?? key] = value;
  }
  return output;
}

function uniqueKey(base: string, used: Set<string>): string {
  if (!used.has(base)) return base;
  let index = 2;
  let candidate = `${base} (${index})`;
  while (used.has(candidate)) {
    index += 1;
    candidate = `${base} (${index})`;
  }
  return candidate;
}

function orderedKeys(rows: FinanceRow[]): string[] {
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

type FinanceShaping = {
  contextKeys: string[];
  transactionKeys: string[];
  transactionKeyMap: Map<string, string>;
};

/** Column names are derived from a representative flat row per candidate. */
function prepareShaping(
  candidates: Candidate[],
  flattenedByCandidate: FinanceRow[][],
): FinanceShaping {
  const contextKeys = orderedKeys(
    candidates.map((candidate) => {
      const context: FinanceRow = {};
      for (const [key, child] of Object.entries(candidate.context)) {
        context[key] = toCell(child, key);
      }
      return context;
    }),
  );

  const contextKeySet = new Set(contextKeys);
  const usedTransactionKeys = new Set(contextKeys);
  const rawTransactionKeys = orderedKeys(flattenedByCandidate.flat());
  const transactionKeyMap = new Map<string, string>();

  for (const key of rawTransactionKeys) {
    const target = contextKeySet.has(key)
      ? uniqueKey(`tx.${key}`, usedTransactionKeys)
      : uniqueKey(key, usedTransactionKeys);
    usedTransactionKeys.add(target);
    transactionKeyMap.set(key, target);
  }

  return {
    contextKeys,
    transactionKeys: rawTransactionKeys.map((key) => transactionKeyMap.get(key) ?? key),
    transactionKeyMap,
  };
}

function candidateContext(candidate: Candidate): FinanceRow {
  const context: FinanceRow = {};
  for (const [key, child] of Object.entries(candidate.context)) {
    context[key] = toCell(child, key);
  }
  return context;
}

/** Assemble the final result from already-flattened rows. */
function finalizeFinanceTable(params: {
  format: FinanceFormat;
  candidates: Candidate[];
  contextKeys: string[];
  transactionKeys: string[];
  groups: FinanceGroup[];
  flatRows: FinanceRow[];
  warnings: string[];
}): FinanceTableResult {
  const { format, candidates, contextKeys, transactionKeys, groups, flatRows, warnings } = params;

  const columns: FinanceColumn[] = [
    ...contextKeys.map((key) => ({ key, header: key, group: "context" as const })),
    ...transactionKeys.map((key) => ({
      key,
      header: key,
      group: "transaction" as const,
    })),
  ];

  if (!flatRows.length) {
    warnings.push(
      "Danh sách giao dịch chưa có bản ghi nào. Bạn kiểm tra lại file xuất nhé.",
    );
  }

  if (
    groups.every((group) => Object.keys(group.context).length === 0) &&
    groups.length > 1
  ) {
    warnings.push(
      "Không tìm thấy thông tin tài khoản/tiền tệ đi kèm danh sách giao dịch, nên chế độ phân cấp sẽ chỉ hiển thị các dòng giao dịch.",
    );
  }

  return {
    format,
    columns,
    groups,
    flatRows,
    contextKeys,
    transactionKeys,
    transactionPath: candidates.map((candidate) => candidate.path).filter(Boolean).join(", "),
    sourceRecordCount: flatRows.length,
    warnings,
  };
}

function emptyFinanceTable(format: FinanceFormat, warnings: string[]): FinanceTableResult {
  return {
    format,
    columns: [],
    groups: [],
    flatRows: [],
    contextKeys: [],
    transactionKeys: [],
    transactionPath: "",
    sourceRecordCount: 0,
    warnings,
  };
}

/** Turn parsed JSON/XML into groups, rows and columns. */
export function buildFinanceTable(
  value: unknown,
  format: FinanceFormat,
): FinanceTableResult {
  const { candidates, warnings } = pickCandidates(value);

  if (!candidates.length) {
    warnings.push(
      "Không tìm thấy dữ liệu giao dịch nào trong file. Bạn kiểm tra lại nội dung xuất từ ngân hàng hoặc phần mềm nhé.",
    );
    return emptyFinanceTable(format, warnings);
  }

  const flattenedByCandidate = candidates.map((candidate) =>
    candidate.items.map((item) => flattenRecord(item)),
  );
  const shaping = prepareShaping(candidates, flattenedByCandidate);

  const groups: FinanceGroup[] = candidates.map((candidate, index) => ({
    id: `${candidate.path || "root"}#${index}`,
    context: candidateContext(candidate),
    records: flattenedByCandidate[index].map((row) =>
      renameKeys(row, shaping.transactionKeyMap),
    ),
  }));

  const flatRows: FinanceRow[] = [];
  for (const group of groups) {
    for (const record of group.records) {
      flatRows.push({ ...group.context, ...record });
    }
  }

  return finalizeFinanceTable({
    format,
    candidates,
    contextKeys: shaping.contextKeys,
    transactionKeys: shaping.transactionKeys,
    groups,
    flatRows,
    warnings,
  });
}

/**
 * Same output as `buildFinanceTable`, but flattens records in yielding chunks so
 * a statement with thousands of transactions does not freeze the page.
 */
export async function buildFinanceTableAsync(
  value: unknown,
  format: FinanceFormat,
  options: ChunkOptions = {},
): Promise<FinanceTableResult> {
  const { candidates, warnings } = pickCandidates(value);

  if (!candidates.length) {
    warnings.push(
      "Không tìm thấy dữ liệu giao dịch nào trong file. Bạn kiểm tra lại nội dung xuất từ ngân hàng hoặc phần mềm nhé.",
    );
    return emptyFinanceTable(format, warnings);
  }

  const flattenedByCandidate: FinanceRow[][] = new Array(candidates.length);
  await forEachInChunks(
    candidates,
    (candidate, index) => {
      flattenedByCandidate[index] = candidate.items.map((item) => flattenRecord(item));
    },
    { chunkSize: 150, ...options },
  );

  const shaping = prepareShaping(candidates, flattenedByCandidate);

  const groups: FinanceGroup[] = new Array(candidates.length);
  await forEachInChunks(
    candidates,
    (candidate, index) => {
      groups[index] = {
        id: `${candidate.path || "root"}#${index}`,
        context: candidateContext(candidate),
        records: flattenedByCandidate[index].map((row) =>
          renameKeys(row, shaping.transactionKeyMap),
        ),
      };
    },
    { chunkSize: 150, ...options },
  );

  const flatRows: FinanceRow[] = [];
  await forEachInChunks(
    groups,
    (group) => {
      for (const record of group.records) {
        flatRows.push({ ...group.context, ...record });
      }
    },
    { chunkSize: 100, ...options },
  );

  return finalizeFinanceTable({
    format,
    candidates,
    contextKeys: shaping.contextKeys,
    transactionKeys: shaping.transactionKeys,
    groups,
    flatRows,
    warnings,
  });
}

function chosenColumns(
  result: FinanceTableResult,
  selection?: FinanceColumnSelection[],
): FinanceColumn[] {
  if (selection === undefined) return result.columns;

  const known = new Set(result.columns.map((column) => column.key));
  const groups = new Map(result.columns.map((column) => [column.key, column.group]));
  return selection
    .filter((column) => column.selected && known.has(column.key))
    .map((column) => ({
      key: column.key,
      header: column.header,
      group: groups.get(column.key) ?? "transaction",
    }));
}

function makeUniqueHeaders(columns: FinanceColumn[]): string[] {
  const used = new Map<string, number>();

  return columns.map((column) => {
    const base = column.header.trim() || column.key;
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    return count === 0 ? base : `${base} (${count + 1})`;
  });
}

/** Headers + cell matrix for the current layout and column selection. */
export function buildFinanceTableData(
  result: FinanceTableResult,
  layout: FinanceLayout,
  selection?: FinanceColumnSelection[],
  maxRows?: number,
): FinanceTableData {
  const columns = chosenColumns(result, selection);
  const headers = makeUniqueHeaders(columns);
  const contextActive = columns.filter((column) => column.group === "context");
  const transactionActive = columns.filter((column) => column.group === "transaction");

  // Guard against a selection containing only columns from the other group.
  if (!contextActive.length && !transactionActive.length) {
    return { headers: [], rows: [], columns: [], rowKinds: [] };
  }

  const rows: FinanceCell[][] = [];
  const rowKinds: Array<"group" | "record"> = [];
  // Stop building as soon as the preview limit is reached instead of creating
  // the full matrix and slicing it afterwards.
  const limit = maxRows === undefined ? Number.POSITIVE_INFINITY : Math.max(0, maxRows);

  if (layout === "nested") {
    for (const group of result.groups) {
      if (rows.length >= limit) break;

      const hasContext = contextActive.some(
        (column) => group.context[column.key] !== undefined && group.context[column.key] !== "",
      );
      if (hasContext) {
        rows.push(
          columns.map((column) =>
            column.group === "context" ? group.context[column.key] ?? null : null,
          ),
        );
        rowKinds.push("group");
      }
      for (const record of group.records) {
        if (rows.length >= limit) break;
        rows.push(
          columns.map((column) =>
            column.group === "transaction" ? record[column.key] ?? null : null,
          ),
        );
        rowKinds.push("record");
      }
    }
  } else {
    for (const row of result.flatRows) {
      if (rows.length >= limit) break;
      rows.push(columns.map((column) => row[column.key] ?? null));
      rowKinds.push("record");
    }
  }

  return {
    headers,
    rows,
    columns,
    rowKinds,
  };
}

export function financeCellToText(cell: FinanceCell | undefined): string {
  if (cell === null || cell === undefined) return "";
  if (typeof cell === "boolean") return cell ? "true" : "false";
  return String(cell);
}

/** Tab-separated text that pastes cleanly into Excel / Google Sheets. */
export function buildFinanceTsv(
  result: FinanceTableResult,
  layout: FinanceLayout,
  selection?: FinanceColumnSelection[],
): string {
  const { headers, rows } = buildFinanceTableData(result, layout, selection);
  return buildTsv([headers, ...rows.map((row) => row.map(financeCellToText))]);
}

function escapeCsvCell(cell: string): string {
  if (/[",\r\n]/.test(cell)) {
    return `"${cell.replace(/"/g, '""')}"`;
  }
  return cell;
}

/** CSV with UTF-8 BOM so Excel shows Vietnamese accents correctly. */
export function buildFinanceCsv(
  result: FinanceTableResult,
  layout: FinanceLayout,
  selection?: FinanceColumnSelection[],
): string {
  const { headers, rows } = buildFinanceTableData(result, layout, selection);
  const lines = [headers, ...rows.map((row) => row.map(financeCellToText))].map((row) =>
    row.map(escapeCsvCell).join(","),
  );

  return `\uFEFF${lines.join("\r\n")}`;
}

import { XMLParser } from "fast-xml-parser";
import { normalizeKey, parseDateValue, parseMoneyValue } from "@/lib/format";
import type { InvoiceLineItem, InvoiceRecord } from "./types";

export class InvoiceParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvoiceParseError";
  }
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  trimValues: true,
  // Keep values as text so leading zeros in invoice numbers are preserved.
  parseTagValue: false,
  parseAttributeValue: false,
  removeNSPrefix: true,
  allowBooleanAttributes: true,
});

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Read the first child whose (accent-insensitive) tag name matches. */
function getChild(node: unknown, names: string[]): unknown {
  if (!isRecord(node)) return undefined;
  const wanted = names.map(normalizeKey);
  for (const key of Object.keys(node)) {
    if (key.startsWith("@_") || key.startsWith("#")) continue;
    if (wanted.includes(normalizeKey(key))) return node[key];
  }
  return undefined;
}

/** Read plain text content from a parsed node value. */
function getText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    for (const item of value) {
      const text = getText(item);
      if (text) return text;
    }
    return "";
  }
  if (isRecord(value)) {
    const text = value["#text"];
    if (text !== undefined) return String(text).trim();
  }
  return "";
}

/** Depth-first search for the first non-empty value of one of the given tags. */
function findText(node: unknown, names: string[], depth = 0): string {
  if (depth > 14 || node === null || node === undefined) return "";
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findText(item, names, depth + 1);
      if (found) return found;
    }
    return "";
  }
  if (!isRecord(node)) return "";

  const wanted = names.map(normalizeKey);
  for (const key of Object.keys(node)) {
    if (key.startsWith("@_") || key.startsWith("#")) continue;
    if (!wanted.includes(normalizeKey(key))) continue;
    const text = getText(node[key]);
    if (text) return text;
  }
  for (const key of Object.keys(node)) {
    if (key.startsWith("@_") || key.startsWith("#")) continue;
    const found = findText(node[key], names, depth + 1);
    if (found) return found;
  }
  return "";
}

/** Find the nested node that actually holds the invoice data. */
function findInvoiceNode(root: unknown, depth = 0): unknown {
  if (depth > 10 || !isRecord(root)) return null;

  const keys = Object.keys(root).map(normalizeKey);
  const looksLikeInvoice =
    keys.includes("ttchung") ||
    keys.includes("ndhdon") ||
    (keys.includes("khhdon") && keys.includes("shdon")) ||
    keys.includes("ttoan");

  if (looksLikeInvoice) return root;

  for (const key of Object.keys(root)) {
    if (key.startsWith("@_") || key.startsWith("#")) continue;
    const found = findInvoiceNode(root[key], depth + 1);
    if (found) return found;
  }
  return null;
}

function hasNonEmptyLeaf(node: unknown): boolean {
  if (typeof node === "string") return node.trim().length > 0;
  if (typeof node === "number") return true;
  if (Array.isArray(node)) return node.some(hasNonEmptyLeaf);
  if (isRecord(node)) {
    return Object.entries(node).some(([key, value]) => {
      if (key.startsWith("@_")) return false;
      return hasNonEmptyLeaf(value);
    });
  }
  return false;
}

/** An invoice counts as digitally signed when signature data is present. */
function detectSignature(node: unknown, depth = 0): boolean {
  if (depth > 16 || node === null || node === undefined) return false;
  if (Array.isArray(node)) return node.some((item) => detectSignature(item, depth + 1));
  if (!isRecord(node)) return false;

  for (const [key, value] of Object.entries(node)) {
    const normalized = normalizeKey(key);
    if (normalized === "signaturevalue" && getText(value)) return true;
    if ((normalized === "dscks" || normalized === "cks" || normalized === "chukyso") && hasNonEmptyLeaf(value)) {
      return true;
    }
    if (key.startsWith("@_")) continue;
    if (detectSignature(value, depth + 1)) return true;
  }
  return false;
}

function readLineItems(node: unknown): InvoiceLineItem[] {
  if (!isRecord(node)) return [];
  const container = getChild(node, ["DSHHDVu", "DSHangHoaDichVu", "HHDVu"]);
  const raw = getChild(container, ["HHDVu", "HangHoaDichVu"]) ?? container;
  const items = Array.isArray(raw) ? raw : raw ? [raw] : [];

  return items
    .filter(isRecord)
    .map((item) => ({
      name: getText(getChild(item, ["THHDVu", "TenHang", "Ten"])),
      unit: getText(getChild(item, ["DVTinh", "DVT", "DonViTinh"])),
      quantity: parseMoneyValue(getText(getChild(item, ["SLuong", "SoLuong"]))),
      unitPrice: parseMoneyValue(getText(getChild(item, ["DGia", "DonGia"]))),
      amount: parseMoneyValue(getText(getChild(item, ["ThTien", "ThanhTien"]))),
    }))
    .filter((item) => item.name || item.amount !== null);
}

function sumOrNull(values: Array<number | null>): number | null {
  const valid = values.filter((value): value is number => value !== null && !Number.isNaN(value));
  if (!valid.length) return null;
  return valid.reduce((total, value) => total + value, 0);
}

/**
 * Parse a Vietnamese e-invoice XML (Nghị định 123 / Thông tư 78).
 * Accepts minor provider differences in tag spelling and accents.
 */
export function parseInvoiceXml(xml: string, sourceFile: string): InvoiceRecord {
  if (!xml || !xml.trim()) {
    throw new InvoiceParseError("File XML đang trống, không có dữ liệu hóa đơn.");
  }

  let document: unknown;
  try {
    document = parser.parse(xml);
  } catch {
    throw new InvoiceParseError("File XML bị lỗi định dạng nên chưa đọc được.");
  }

  const invoice = findInvoiceNode(document);
  if (!invoice) {
    throw new InvoiceParseError("Nội dung file không phải hóa đơn điện tử nên được bỏ qua.");
  }

  const ttChung = getChild(invoice, ["TTChung", "ThongTinChung"]);
  const ndhDon = getChild(invoice, ["NDHDon", "NoiDungHoaDon"]);
  const seller = getChild(ndhDon, ["NBan", "NguoiBan"]);
  const buyer = getChild(ndhDon, ["NMua", "NguoiMua"]);
  const payment = getChild(ndhDon, ["TToan", "TongThanhToan"]);
  const lineItems = readLineItems(ndhDon);

  const invoiceSymbol =
    getText(getChild(ttChung, ["KHHDon", "KyHieu"])) ||
    findText(invoice, ["KHHDon", "KyHieuHoaDon"]);
  const invoiceNumber =
    getText(getChild(ttChung, ["SHDon", "SoHoaDon"])) || findText(invoice, ["SHDon"]);
  const invoiceDate = parseDateValue(
    getText(getChild(ttChung, ["NLap", "NgayLap"])) || findText(invoice, ["NLap", "NgayLap"]),
  );
  const invoiceType = getText(getChild(ttChung, ["THDon", "TenLoaiHoaDon"]));
  const currency = getText(getChild(ttChung, ["DVTTe", "DonViTienTe"])) || "VND";

  const sellerName =
    getText(getChild(seller, ["Ten", "TenNguoiBan"])) || findText(invoice, ["TenNguoiBan"]);
  const sellerTaxId =
    getText(getChild(seller, ["MST", "MaSoThue"])) || findText(invoice, ["MST"]);
  const buyerName =
    getText(getChild(buyer, ["Ten", "TenNguoiMua"])) || findText(invoice, ["TenNguoiMua"]);
  const buyerTaxId = getText(getChild(buyer, ["MST", "MaSoThue"]));

  const amountBeforeTax =
    parseMoneyValue(getText(getChild(payment, ["TgTCThue", "TongTienChuaThue"]))) ??
    sumOrNull(lineItems.map((item) => item.amount));
  const taxFromPayment = parseMoneyValue(getText(getChild(payment, ["TgTThue", "TongTienThue"])));
  const totalFromPayment = parseMoneyValue(
    getText(getChild(payment, ["TgTTTBSo", "TongTienThanhToan"])),
  );
  const taxAmount =
    taxFromPayment ??
    (totalFromPayment !== null && amountBeforeTax !== null
      ? totalFromPayment - amountBeforeTax
      : null);
  const totalPayment =
    totalFromPayment ??
    (amountBeforeTax !== null && taxAmount !== null ? amountBeforeTax + taxAmount : amountBeforeTax);

  if (!invoiceNumber && !sellerName && !sellerTaxId) {
    throw new InvoiceParseError("File này không có thông tin hóa đơn (số hóa đơn, người bán) nên được bỏ qua.");
  }

  const signatureStatus = detectSignature(document) ? "Đã ký số" : "Chưa ký số";
  const id = [
    normalizeKey(invoiceSymbol),
    invoiceNumber,
    invoiceDate ? invoiceDate.getTime() : "",
    normalizeKey(sellerTaxId),
  ].join("|");

  return {
    id,
    invoiceSymbol,
    invoiceNumber,
    invoiceDate,
    invoiceType,
    currency,
    sellerName,
    sellerTaxId,
    buyerName,
    buyerTaxId,
    amountBeforeTax,
    taxAmount,
    totalPayment,
    signatureStatus,
    sourceFile,
    lineItems,
  };
}

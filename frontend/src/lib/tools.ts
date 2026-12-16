export type ToolCategory = "accounting" | "office";

export type ToolIcon =
  | "invoice"
  | "money"
  | "sparkles"
  | "json"
  | "image"
  | "currency"
  | "finance";

export type ToolDefinition = {
  slug: string;
  title: string;
  /** One-line benefit written for non-tech office staff. */
  description: string;
  category: ToolCategory;
  icon: ToolIcon;
  available: boolean;
  keywords: string[];
  /** Short label shown on the card, e.g. "XML / ZIP". */
  badge: string;
};

export type ToolCategoryInfo = {
  id: "all" | ToolCategory;
  /** Full label, used in filters and page copy. */
  label: string;
  /** Compact label for the navigation bar. */
  shortLabel: string;
};

export const TOOL_CATEGORIES: ToolCategoryInfo[] = [
  { id: "all", label: "Tất cả", shortLabel: "Tất cả" },
  { id: "accounting", label: "Kế toán – Hóa đơn", shortLabel: "Kế toán" },
  { id: "office", label: "Văn phòng – Giấy tờ", shortLabel: "Văn phòng" },
];

/** Categories shown in the site navigation (everything except "Tất cả"). */
export const NAV_CATEGORIES = TOOL_CATEGORIES.filter(
  (category): category is ToolCategoryInfo & { id: ToolCategory } => category.id !== "all",
);

export const TOOLS: ToolDefinition[] = [
  {
    slug: "doc-xml-hoa-don-ra-excel",
    title: "Gộp hóa đơn XML ra bảng kê Excel",
    description:
      "Kéo thả hàng loạt file XML hoặc file nén ZIP tải từ cổng Thuế, nhận ngay bảng kê Excel đầy đủ cột và tổng tiền.",
    category: "accounting",
    icon: "invoice",
    available: true,
    keywords: [
      "gộp hóa đơn",
      "hóa đơn điện tử",
      "xml",
      "zip",
      "bảng kê",
      "excel",
      "đọc hóa đơn",
      "hóa đơn đầu vào",
      "thuế",
    ],
    badge: "XML / ZIP",
  },
  {
    slug: "doi-so-thanh-chu",
    title: "Đổi số tiền thành chữ",
    description:
      "Nhập số tiền là ra câu chữ chuẩn kế toán Việt – Anh, dán nguyên cột từ Excel để đổi hàng trăm dòng trong một nốt nhạc.",
    category: "accounting",
    icon: "money",
    available: true,
    keywords: ["số thành chữ", "đọc số tiền", "viết số tiền bằng chữ", "USD", "phiếu thu", "phiếu chi"],
    badge: "Số → chữ",
  },
  {
    slug: "chuan-hoa-du-lieu-excel",
    title: "Làm sạch dữ liệu Excel",
    description:
      "Sửa một loạt lỗi quen thuộc: thừa khoảng trắng, ngày tháng lộn xộn, tên viết hoa lung tung, lỗi font TCVN3 – VNI.",
    category: "office",
    icon: "sparkles",
    available: true,
    keywords: ["làm sạch excel", "chuẩn hóa dữ liệu", "lỗi font", "ngày tháng", "tcvn3", "vni"],
    badge: "Excel / CSV",
  },
  {
    slug: "cong-cu/json-sang-excel",
    title: "Chuyển JSON sang Excel",
    description:
      "Dán JSON từ API hoặc kéo thả file .json để nhận bảng Excel sạch cột, tự làm phẳng dữ liệu lồng nhau và tách chi tiết món hàng.",
    category: "office",
    icon: "json",
    available: true,
    keywords: ["json", "api", "json sang excel", "json to excel", "chuyển json", "làm phẳng json", "csv"],
    badge: "JSON / API",
  },
  {
    slug: "cong-cu/du-lieu-tai-chinh-sang-excel",
    title: "Chuyển dữ liệu tài chính sang Excel",
    description:
      "Kéo thả JSON/XML giao dịch ngân hàng hoặc sổ cái, nhận bảng Excel sạch cột, giữ đúng số tiền, số dư và chiều ghi nợ – ghi có.",
    category: "accounting",
    icon: "finance",
    available: true,
    keywords: [
      "dữ liệu tài chính",
      "giao dịch ngân hàng",
      "sao kê",
      "json sang excel",
      "xml sang excel",
      "camt",
      "iso 20022",
      "sổ cái",
      "đối chiếu giao dịch",
    ],
    badge: "JSON / XML",
  },
  {
    slug: "quy-doi-tien-te",
    title: "Quy đổi tiền tệ",
    description:
      "Đổi VNĐ, USD, EUR, JPY, KRW, CNY… theo tỷ giá cập nhật tự động, tự nhập tỷ giá ngân hàng nếu cần và tải bảng quy đổi ra Excel.",
    category: "accounting",
    icon: "currency",
    available: true,
    keywords: [
      "quy đổi tiền tệ",
      "đổi tiền",
      "tỷ giá",
      "đổi usd sang vnd",
      "đổi vnd sang usd",
      "ngoại tệ",
      "euro",
      "yên nhật",
      "won hàn quốc",
    ],
    badge: "Tỷ giá",
  },
  {
    slug: "nen-anh-nop-ho-so",
    title: "Nén & cắt ảnh hồ sơ",
    description:
      "Nén ảnh dưới 1MB để nộp dịch vụ công, cắt ảnh thẻ 3x4 – 4x6 và gộp nhiều ảnh thành một file PDF gọn gàng.",
    category: "office",
    icon: "image",
    available: false,
    keywords: ["nén ảnh", "ảnh thẻ", "3x4", "4x6", "gộp pdf", "dịch vụ công", "hồ sơ"],
    badge: "Sắp ra mắt",
  },
];

export const INVOICE_TOOL = TOOLS[0];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}

export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return TOOLS.filter((tool) => tool.category === category);
}

export type ToolCategory = "accounting" | "office";

export type ToolIcon = "invoice" | "money" | "sparkles" | "image";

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

export const TOOL_CATEGORIES: { id: "all" | ToolCategory; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "accounting", label: "Kế toán – Hóa đơn" },
  { id: "office", label: "Văn phòng – Giấy tờ" },
];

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
    available: false,
    keywords: ["số thành chữ", "đọc số tiền", "viết số tiền bằng chữ", "USD", "phiếu thu", "phiếu chi"],
    badge: "Sắp ra mắt",
  },
  {
    slug: "chuan-hoa-du-lieu-excel",
    title: "Làm sạch dữ liệu Excel",
    description:
      "Sửa một loạt lỗi quen thuộc: thừa khoảng trắng, ngày tháng lộn xộn, tên viết hoa lung tung, lỗi font TCVN3 – VNI.",
    category: "office",
    icon: "sparkles",
    available: false,
    keywords: ["làm sạch excel", "chuẩn hóa dữ liệu", "lỗi font", "ngày tháng", "tcvn3", "vni"],
    badge: "Sắp ra mắt",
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

export type ToolCategory = "data" | "documents";

export type ToolGroupId = "excel" | "csv" | "json" | "xml" | "sql" | "pdf" | "office";

export type ToolIcon =
  | "invoice"
  | "money"
  | "sparkles"
  | "json"
  | "image"
  | "currency"
  | "finance"
  | "pdf"
  | "document"
  | "spreadsheet"
  | "database"
  | "code";

export type ToolDefinition = {
  slug: string;
  title: string;
  /** One-line benefit written for non-tech office staff. */
  description: string;
  category: ToolCategory;
  /** Groups this tool appears under. The first one is its primary group. */
  groups: ToolGroupId[];
  icon: ToolIcon;
  available: boolean;
  keywords: string[];
  /** Short label shown on the card, e.g. "XML / ZIP". */
  badge: string;
};

export type ToolCategoryInfo = {
  id: "all" | ToolCategory;
  /** English display name of the category. */
  name: string;
  /** Full Vietnamese label, used in filters and page copy. */
  label: string;
  /** Compact label for the navigation bar. */
  shortLabel: string;
  description: string;
};

export type ToolGroupInfo = {
  id: ToolGroupId;
  category: ToolCategory;
  /** English group name shown as heading. */
  name: string;
  /** Vietnamese subtitle. */
  label: string;
  /** Real-world use case for accountants / office staff. */
  description: string;
};

export const TOOL_CATEGORIES: ToolCategoryInfo[] = [
  {
    id: "all",
    name: "Tất cả",
    label: "Tất cả công cụ",
    shortLabel: "Tất cả",
    description: "Toàn bộ công cụ xử lý dữ liệu và tài liệu trong một nơi.",
  },
  {
    id: "data",
    name: "Data & Spreadsheets",
    label: "Dữ liệu & Bảng tính",
    shortLabel: "Bảng tính",
    description:
      "Chuyển đổi Excel, CSV, JSON, XML và dữ liệu hệ thống để tính tổng, làm PivotTable hoặc import lên phần mềm kế toán.",
  },
  {
    id: "documents",
    name: "Documents",
    label: "Tài liệu & Văn bản",
    shortLabel: "Tài liệu",
    description:
      "Chuyển đổi, nén và gộp PDF, Word, Excel, PowerPoint, hình ảnh để trình ký và nộp hồ sơ gọn gàng.",
  },
];

/** Categories shown in the site navigation (everything except "Tất cả"). */
export const NAV_CATEGORIES = TOOL_CATEGORIES.filter(
  (category): category is ToolCategoryInfo & { id: ToolCategory } => category.id !== "all",
);

export const TOOL_GROUPS: ToolGroupInfo[] = [
  {
    id: "excel",
    category: "data",
    name: "Excel Converters",
    label: "Chuyển đổi Excel",
    description:
      "Gộp hóa đơn điện tử XML, trích xuất bảng kê từ PDF/web sang Excel để tính tổng, làm PivotTable và xuất dữ liệu đẩy lên hệ thống quản lý.",
  },
  {
    id: "csv",
    category: "data",
    name: "CSV Converters",
    label: "Chuyển đổi CSV",
    description:
      "Chuẩn bị file import lên phần mềm kế toán (MISA, FAST), cổng Thuế, ngân hàng (chi lương) hoặc mở file CSV xuất từ POS không bị lỗi font/mất số 0.",
  },
  {
    id: "json",
    category: "data",
    name: "JSON Converters",
    label: "Chuyển đổi JSON",
    description:
      "Làm phẳng dữ liệu đơn hàng/giao dịch xuất từ API, phần mềm bán hàng ra bảng tính; kiểm tra và làm đẹp cấu trúc file JSON bị dính dòng.",
  },
  {
    id: "xml",
    category: "data",
    name: "XML Converters",
    label: "Chuyển đổi XML",
    description:
      "Đọc bảng kê hóa đơn đầu vào/ra, tạo file XML nộp tờ khai Thuế/BHXH và sửa lỗi ký tự đặc biệt (&, <, >) khiến phần mềm thuế không đọc được.",
  },
  {
    id: "sql",
    category: "data",
    name: "SQL / Parquet / JSONL",
    label: "Dữ liệu nâng cao",
    description:
      "Nhóm mở rộng cho sale admin/vận hành khi cần chuyển dữ liệu kho, đơn hàng từ hệ thống lớn về bảng tính Excel.",
  },
  {
    id: "pdf",
    category: "documents",
    name: "PDF Converters",
    label: "Chuyển đổi PDF",
    description:
      "Chỉnh sửa hợp đồng/công văn mẫu, chốt file trình ký chống sửa, nén hồ sơ nộp dịch vụ công, xuất bảng lương chuẩn trang in và gộp ảnh CCCD/chứng từ.",
  },
  {
    id: "office",
    category: "documents",
    name: "Office Converters",
    label: "Chuyển đổi văn phòng",
    description:
      "Chuyển đổi qua lại các định dạng văn phòng cốt lõi để gửi đối tác không bị vỡ bố cục, lỗi font chữ hoặc bóc tách bảng số liệu từ PDF.",
  },
];

const COMING_SOON = "Sắp ra mắt";

export const TOOLS: ToolDefinition[] = [
  // ===== Data & Spreadsheets =====
  // Excel Converters
  {
    slug: "doc-xml-hoa-don-ra-excel",
    title: "Gộp hóa đơn XML ra bảng kê Excel",
    description:
      "Kéo thả hàng loạt file XML hoặc file nén ZIP tải từ cổng Thuế, nhận ngay bảng kê Excel đầy đủ cột và tổng tiền.",
    category: "data",
    groups: ["excel", "xml"],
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
      "convert xml to excel",
      "xml sang excel",
    ],
    badge: "XML / ZIP",
  },
  {
    slug: "chuyen-pdf-sang-excel",
    title: "Chuyển PDF sang Excel",
    description:
      "Trích xuất bảng kê, sao kê hoặc hóa đơn trong file PDF sang bảng Excel sạch cột để tính tổng và làm PivotTable.",
    category: "data",
    groups: ["excel", "office"],
    icon: "pdf",
    available: false,
    keywords: ["pdf sang excel", "convert pdf to excel", "bảng kê pdf", "trích xuất bảng", "sao kê"],
    badge: COMING_SOON,
  },
  {
    slug: "cong-cu/json-sang-excel",
    title: "Chuyển JSON sang Excel",
    description:
      "Dán JSON từ API hoặc kéo thả file .json để nhận bảng Excel sạch cột, tự làm phẳng dữ liệu lồng nhau và tách chi tiết món hàng.",
    category: "data",
    groups: ["json", "excel"],
    icon: "json",
    available: true,
    keywords: [
      "json",
      "api",
      "json sang excel",
      "json to excel",
      "convert json to excel",
      "chuyển json",
      "làm phẳng json",
      "csv",
    ],
    badge: "JSON / API",
  },
  {
    slug: "chuyen-bang-html-sang-excel",
    title: "Chuyển bảng HTML sang Excel",
    description:
      "Dán bảng số liệu từ trang web hoặc file HTML để nhận bảng Excel sạch cột, sẵn sàng tính toán.",
    category: "data",
    groups: ["excel"],
    icon: "spreadsheet",
    available: false,
    keywords: ["html sang excel", "convert html table to excel", "bảng html", "web table"],
    badge: COMING_SOON,
  },
  {
    slug: "chuyen-excel-sang-json",
    title: "Chuyển Excel sang JSON",
    description:
      "Xuất bảng tính thành JSON gọn gàng để đưa vào phần mềm, API hoặc hệ thống quản lý.",
    category: "data",
    groups: ["excel", "json"],
    icon: "json",
    available: false,
    keywords: ["excel sang json", "excel to json", "convert excel to json", "api"],
    badge: COMING_SOON,
  },
  {
    slug: "chuan-hoa-du-lieu-excel",
    title: "Làm sạch dữ liệu Excel",
    description:
      "Sửa một loạt lỗi quen thuộc: thừa khoảng trắng, ngày tháng lộn xộn, tên viết hoa lung tung, lỗi font TCVN3 – VNI.",
    category: "data",
    groups: ["excel"],
    icon: "sparkles",
    available: true,
    keywords: ["làm sạch excel", "chuẩn hóa dữ liệu", "lỗi font", "ngày tháng", "tcvn3", "vni"],
    badge: "Excel / CSV",
  },
  {
    slug: "cong-cu/du-lieu-tai-chinh-sang-excel",
    title: "Chuyển dữ liệu tài chính sang Excel",
    description:
      "Kéo thả JSON/XML giao dịch ngân hàng hoặc sổ cái, nhận bảng Excel sạch cột, giữ đúng số tiền, số dư và chiều ghi nợ – ghi có.",
    category: "data",
    groups: ["excel"],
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
    category: "data",
    groups: ["excel"],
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

  // CSV Converters
  {
    slug: "chuyen-excel-sang-csv",
    title: "Chuyển Excel sang CSV",
    description:
      "Xuất file CSV UTF-8 chuẩn để import lên MISA, FAST, cổng Thuế hoặc ngân hàng mà không lỗi font.",
    category: "data",
    groups: ["csv"],
    icon: "spreadsheet",
    available: false,
    keywords: ["excel sang csv", "excel to csv", "convert excel to csv", "misa", "fast", "import"],
    badge: COMING_SOON,
  },
  {
    slug: "chuyen-csv-sang-excel",
    title: "Chuyển CSV sang Excel",
    description:
      "Mở file CSV xuất từ POS hoặc phần mềm kế toán thành bảng Excel, giữ nguyên số 0 đầu mã hàng.",
    category: "data",
    groups: ["csv"],
    icon: "spreadsheet",
    available: false,
    keywords: ["csv sang excel", "csv to excel", "convert csv to excel", "pos", "mất số 0"],
    badge: COMING_SOON,
  },
  {
    slug: "chuyen-pdf-sang-csv",
    title: "Chuyển PDF sang CSV",
    description:
      "Bóc bảng số liệu từ file PDF ra CSV sạch cột để nạp nhanh vào phần mềm kế toán.",
    category: "data",
    groups: ["csv"],
    icon: "pdf",
    available: false,
    keywords: ["pdf sang csv", "pdf to csv", "convert pdf to csv", "bảng kê"],
    badge: COMING_SOON,
  },
  {
    slug: "chuyen-json-sang-csv",
    title: "Chuyển JSON sang CSV",
    description:
      "Làm phẳng JSON từ API hoặc phần mềm bán hàng thành file CSV gọn nhẹ để mở bằng Excel.",
    category: "data",
    groups: ["csv", "json"],
    icon: "code",
    available: false,
    keywords: ["json sang csv", "json to csv", "convert json to csv"],
    badge: COMING_SOON,
  },
  {
    slug: "chuyen-xml-sang-csv",
    title: "Chuyển XML sang CSV",
    description:
      "Đọc dữ liệu XML hóa đơn hoặc bảng kê và xuất thành file CSV dễ tính tổng, dễ chia sẻ.",
    category: "data",
    groups: ["csv", "xml"],
    icon: "code",
    available: false,
    keywords: ["xml sang csv", "xml to csv", "convert xml to csv"],
    badge: COMING_SOON,
  },

  // JSON Converters (the ones not listed above)
  {
    slug: "dinh-dang-json",
    title: "Định dạng JSON",
    description:
      "Làm đẹp, thụt lề file JSON bị dính một dòng để dễ đọc, dễ kiểm tra trước khi đưa vào hệ thống.",
    category: "data",
    groups: ["json"],
    icon: "code",
    available: false,
    keywords: ["json formatter", "format json", "làm đẹp json", "định dạng json"],
    badge: COMING_SOON,
  },
  {
    slug: "kiem-tra-json",
    title: "Kiểm tra JSON hợp lệ",
    description:
      "Phát hiện lỗi thiếu dấu phẩy, thừa ngoặc kép và chỉ đúng vị trí dòng cột bằng tiếng Việt.",
    category: "data",
    groups: ["json"],
    icon: "code",
    available: false,
    keywords: ["json validator", "kiểm tra json", "validate json", "lỗi json"],
    badge: COMING_SOON,
  },

  // XML Converters (the ones not listed above)
  {
    slug: "chuyen-excel-sang-xml",
    title: "Chuyển Excel sang XML",
    description:
      "Tạo file XML nộp tờ khai Thuế/BHXH từ bảng tính với cấu trúc chuẩn, không phải gõ tay.",
    category: "data",
    groups: ["xml"],
    icon: "code",
    available: false,
    keywords: ["excel sang xml", "excel to xml", "convert excel to xml", "tờ khai thuế", "bhxh"],
    badge: COMING_SOON,
  },
  {
    slug: "chuyen-xml-sang-json",
    title: "Chuyển XML sang JSON",
    description:
      "Chuyển dữ liệu XML hóa đơn hoặc bảng kê sang JSON để dùng cho API và hệ thống mới.",
    category: "data",
    groups: ["xml", "json"],
    icon: "code",
    available: false,
    keywords: ["xml sang json", "xml to json", "convert xml to json"],
    badge: COMING_SOON,
  },
  {
    slug: "sua-loi-ky-tu-xml",
    title: "Sửa lỗi ký tự XML",
    description:
      "Xử lý ký tự đặc biệt (&, <, >) khiến phần mềm thuế hoặc hệ thống không đọc được file XML.",
    category: "data",
    groups: ["xml"],
    icon: "pdf",
    available: false,
    keywords: ["fix xml escaping", "sửa lỗi xml", "escape xml", "ký tự đặc biệt"],
    badge: COMING_SOON,
  },

  // SQL / Parquet / JSONL
  {
    slug: "chuyen-excel-sang-sql",
    title: "Chuyển Excel sang SQL",
    description:
      "Sinh câu lệnh CREATE TABLE và INSERT từ bảng tính để nạp dữ liệu vào cơ sở dữ liệu.",
    category: "data",
    groups: ["sql"],
    icon: "database",
    available: false,
    keywords: ["excel sang sql", "excel to sql", "convert excel to sql", "insert"],
    badge: COMING_SOON,
  },
  {
    slug: "chuyen-csv-sang-sql",
    title: "Chuyển CSV sang SQL",
    description:
      "Biến file CSV thành câu lệnh SQL chèn hàng loạt, tiện cho sale admin và vận hành.",
    category: "data",
    groups: ["sql"],
    icon: "database",
    available: false,
    keywords: ["csv sang sql", "csv to sql", "convert csv to sql"],
    badge: COMING_SOON,
  },
  {
    slug: "chuyen-jsonl-sang-excel",
    title: "Chuyển JSONL sang Excel",
    description:
      "Đọc file JSONL (mỗi dòng một JSON) thành bảng Excel sạch cột để lọc và tính tổng.",
    category: "data",
    groups: ["sql"],
    icon: "spreadsheet",
    available: false,
    keywords: ["jsonl sang excel", "jsonl to excel", "convert jsonl to excel"],
    badge: COMING_SOON,
  },
  {
    slug: "chuyen-excel-sang-jsonl",
    title: "Chuyển Excel sang JSONL",
    description:
      "Xuất mỗi dòng bảng tính thành một dòng JSON để nạp vào hệ thống lớn hoặc công cụ AI.",
    category: "data",
    groups: ["sql"],
    icon: "code",
    available: false,
    keywords: ["excel sang jsonl", "excel to jsonl", "convert excel to jsonl"],
    badge: COMING_SOON,
  },
  {
    slug: "chuyen-parquet-sang-excel",
    title: "Chuyển Parquet sang Excel",
    description:
      "Đọc file dữ liệu Parquet lớn và xuất ra bảng Excel để xem nhanh mà không cần cài công cụ chuyên dụng.",
    category: "data",
    groups: ["sql"],
    icon: "database",
    available: false,
    keywords: ["parquet sang excel", "parquet to excel", "convert parquet to excel"],
    badge: COMING_SOON,
  },

  // ===== Documents =====
  // PDF Converters
  {
    slug: "chuyen-pdf-sang-word",
    title: "Chuyển PDF sang Word",
    description:
      "Bóc chữ từ hợp đồng, công văn PDF ra file Word để chỉnh sửa nội dung mà không phải gõ lại.",
    category: "documents",
    groups: ["pdf", "office"],
    icon: "document",
    available: false,
    keywords: ["pdf sang word", "pdf to word", "convert pdf to word", "hợp đồng", "công văn"],
    badge: COMING_SOON,
  },
  {
    slug: "chuyen-word-sang-pdf",
    title: "Chuyển Word sang PDF",
    description:
      "Chốt file trình ký, chống sửa nội dung và giữ đúng font chữ, bố cục khi gửi đối tác.",
    category: "documents",
    groups: ["pdf", "office"],
    icon: "document",
    available: false,
    keywords: ["word sang pdf", "word to pdf", "convert word to pdf", "trình ký"],
    badge: COMING_SOON,
  },
  {
    slug: "nen-file-pdf",
    title: "Nén file PDF",
    description:
      "Giảm dung lượng hồ sơ nộp dịch vụ công xuống dưới 1MB mà vẫn giữ chữ và dấu rõ nét.",
    category: "documents",
    groups: ["pdf"],
    icon: "pdf",
    available: false,
    keywords: ["nén pdf", "compress pdf", "giảm dung lượng pdf", "dịch vụ công"],
    badge: COMING_SOON,
  },
  {
    slug: "chuyen-excel-sang-pdf",
    title: "Chuyển Excel sang PDF",
    description:
      "Xuất bảng lương, báo cáo chuẩn trang in để gửi đối tác hoặc lưu hồ sơ không bị vỡ bố cục.",
    category: "documents",
    groups: ["pdf", "office"],
    icon: "spreadsheet",
    available: false,
    keywords: ["excel sang pdf", "excel to pdf", "convert excel to pdf", "bảng lương", "in ấn"],
    badge: COMING_SOON,
  },
  {
    slug: "chuyen-jpg-sang-pdf",
    title: "Chuyển JPG sang PDF",
    description:
      "Gộp ảnh CCCD, chứng từ, hóa đơn chụp bằng điện thoại thành một file PDF gọn gàng.",
    category: "documents",
    groups: ["pdf"],
    icon: "image",
    available: false,
    keywords: ["jpg sang pdf", "jpg to pdf", "convert jpg to pdf", "gộp ảnh", "cccd"],
    badge: COMING_SOON,
  },
  {
    slug: "nen-anh-nop-ho-so",
    title: "Nén & cắt ảnh hồ sơ",
    description:
      "Nén ảnh dưới 1MB để nộp dịch vụ công, cắt ảnh thẻ 3x4 – 4x6 và gộp nhiều ảnh thành một file PDF gọn gàng.",
    category: "documents",
    groups: ["pdf"],
    icon: "image",
    available: false,
    keywords: ["nén ảnh", "ảnh thẻ", "3x4", "4x6", "gộp pdf", "dịch vụ công", "hồ sơ"],
    badge: COMING_SOON,
  },

  // Office Converters (the ones not listed above)
  {
    slug: "chuyen-powerpoint-sang-pdf",
    title: "Chuyển PowerPoint sang PDF",
    description:
      "Xuất slide thuyết trình, báo cáo họp thành PDF dễ gửi và xem trên mọi thiết bị.",
    category: "documents",
    groups: ["office"],
    icon: "document",
    available: false,
    keywords: ["powerpoint sang pdf", "ppt to pdf", "convert powerpoint to pdf", "slide"],
    badge: COMING_SOON,
  },
  {
    slug: "chuyen-word-pdf-sang-markdown",
    title: "Chuyển Word & PDF sang Markdown",
    description:
      "Kéo thả file Word (.docx) hoặc PDF để nhận nội dung Markdown sạch: giữ tiêu đề, in đậm/nghiêng, danh sách và bảng, tải về .md hoặc copy dán ngay.",
    category: "documents",
    groups: ["office", "pdf"],
    icon: "document",
    available: true,
    keywords: [
      "word sang markdown",
      "pdf sang markdown",
      "docx sang markdown",
      "chuyển word sang md",
      "chuyển pdf sang md",
      "word to markdown",
      "pdf to markdown",
      "docx to md",
      "markdown",
    ],
    badge: "Word / PDF → MD",
  },
  {
    slug: "xem-truoc-markdown",
    title: "Xem trước Markdown",
    description:
      "Dán hoặc mở file .md để xem ngay bản dàn trang: tiêu đề, bảng, danh sách, khối mã, mục lục và thống kê từ — 100% xử lý tại trình duyệt.",
    category: "documents",
    groups: ["office"],
    icon: "document",
    available: true,
    keywords: [
      "xem trước markdown",
      "markdown preview",
      "preview markdown",
      "đọc file md",
      "mở file md",
      "trình xem markdown",
      "markdown online",
      "md",
    ],
    badge: "Markdown",
  },
  {
    slug: "doi-so-thanh-chu",
    title: "Đổi số tiền thành chữ",
    description:
      "Nhập số tiền là ra câu chữ chuẩn kế toán Việt – Anh, dán nguyên cột từ Excel để đổi hàng trăm dòng trong một nốt nhạc.",
    category: "documents",
    groups: ["office"],
    icon: "money",
    available: true,
    keywords: ["số thành chữ", "đọc số tiền", "viết số tiền bằng chữ", "USD", "phiếu thu", "phiếu chi"],
    badge: "Số → chữ",
  },
];

export const INVOICE_TOOL = TOOLS[0];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}

export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return TOOLS.filter((tool) => tool.category === category);
}

export function getGroupsByCategory(category: ToolCategory): ToolGroupInfo[] {
  return TOOL_GROUPS.filter((group) => group.category === category);
}

export function getToolsByGroup(groupId: ToolGroupId): ToolDefinition[] {
  return TOOLS.filter((tool) => tool.groups.includes(groupId));
}

export function getToolGroups(tool: ToolDefinition): ToolGroupInfo[] {
  return TOOL_GROUPS.filter((group) => tool.groups.includes(group.id));
}

export const SITE = {
  name: "BinnaKit",
  tagline: "Trạm tiện ích văn phòng & kế toán thuần Việt",
  description:
    "BinnaKit là bộ công cụ miễn phí giúp kế toán và nhân viên văn phòng xử lý hóa đơn XML, đổi số thành chữ, quy đổi tiền tệ, làm sạch Excel, nén ảnh hồ sơ ngay trên trình duyệt – không cần đăng ký, không gửi dữ liệu lên mạng.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://binnakit.vn").replace(/\/$/, ""),
  locale: "vi_VN",
  email: "hotro@binnakit.vn",
} as const;

export function absoluteUrl(path: string): string {
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}

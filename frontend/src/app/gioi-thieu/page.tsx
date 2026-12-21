import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
} from "@/components/icons/HandIcons";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE, absoluteUrl } from "@/lib/site";
import { TOOLS } from "@/lib/tools";

const PAGE_PATH = "/gioi-thieu";
const PAGE_TITLE = "Giới thiệu BinnaKit – Bộ công cụ văn phòng & kế toán thuần Việt";
const PAGE_DESCRIPTION =
  "BinnaKit là bộ công cụ miễn phí dành cho kế toán và nhân viên văn phòng Việt Nam: gộp hóa đơn XML, đổi số thành chữ, làm sạch Excel, quy đổi tiền tệ. Xử lý 100% tại trình duyệt, không cần đăng ký.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: ["giới thiệu binnakit", "công cụ văn phòng miễn phí", "công cụ kế toán việt nam"],
  alternates: { canonical: `${PAGE_PATH}/` },
  openGraph: {
    type: "website",
    locale: SITE.locale,
    url: absoluteUrl(`${PAGE_PATH}/`),
    siteName: SITE.name,
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
};

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Dữ liệu ở lại máy bạn",
    body: "Mọi file hóa đơn, Excel hay danh sách bạn xử lý đều được đọc ngay trong trình duyệt. BinnaKit không có chức năng tải file lên máy chủ và không lưu dữ liệu người dùng.",
  },
  {
    icon: Sparkles,
    title: "Mở là dùng, không cần đăng ký",
    body: "Không tài khoản, không cài phần mềm, không giới hạn số file. Chỉ cần Chrome, Edge, Cốc Cốc hoặc Safari là dùng được ngay, kể cả trên máy công ty bị khóa quyền cài đặt.",
  },
  {
    icon: Banknote,
    title: "Làm đúng thói quen kế toán Việt",
    body: "Cách đọc số tiền theo chuẩn “lẻ, mốt, lăm, tư”, định dạng ngày DD/MM/YYYY, tiền VND 12.500.000 và bảng kê hóa đơn theo mẫu quen thuộc của kế toán Việt Nam.",
  },
];

export default function AboutPage() {
  const availableTools = TOOLS.filter((tool) => tool.available);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      url: absoluteUrl(`${PAGE_PATH}/`),
      inLanguage: "vi-VN",
      isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
      about: {
        "@type": "Organization",
        name: SITE.name,
        url: SITE.url,
        email: SITE.email,
        description: SITE.description,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE.url },
        { "@type": "ListItem", position: 2, name: "Giới thiệu", item: absoluteUrl(`${PAGE_PATH}/`) },
      ],
    },
  ];

  return (
    <>
      <JsonLd data={structuredData} />

      <div className="container-page py-6 sm:py-10">
        <nav aria-label="Bạn đang ở đây" className="mb-4 flex items-center gap-2 text-sm text-slate-500">
          <Link href="/" className="focus-ring inline-flex items-center gap-1 rounded hover:text-brand-700">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Trang chủ
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-700">Giới thiệu</span>
        </nav>

        <header className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Về BinnaKit
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Trạm tiện ích văn phòng &amp; kế toán thuần Việt
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-600">
            BinnaKit ra đời từ những việc lặp đi lặp lại mỗi ngày của kế toán và nhân viên văn phòng
            Việt Nam: gộp hàng trăm hóa đơn XML, đổi số tiền thành chữ, làm sạch bảng Excel bị lỗi
            font, quy đổi tiền tệ hay chuyển dữ liệu JSON, sao kê sang Excel. Thay vì cài phần mềm
            nặng hoặc đăng ký tài khoản, bạn mở trình duyệt là làm được ngay.
          </p>
        </header>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {PRINCIPLES.map((item) => (
            <article key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-3 text-base font-bold text-slate-900">{item.title}</h2>
              <p className="mt-1.5 text-sm leading-6 text-slate-600">{item.body}</p>
            </article>
          ))}
        </div>

        <div className="prose-vietnamese mt-10 max-w-3xl">
          <h2 className="mb-3 text-2xl font-extrabold tracking-tight text-slate-900">
            BinnaKit giúp bạn làm gì?
          </h2>
          <p>
            Hiện tại BinnaKit cung cấp các công cụ miễn phí sau, tất cả đều chạy hoàn toàn trên trình
            duyệt của bạn:
          </p>
          <ul>
            {availableTools.map((tool) => (
              <li key={tool.slug}>
                <Link href={`/${tool.slug}`} className="font-semibold text-brand-700 hover:underline">
                  {tool.title}
                </Link>{" "}
                – {tool.description}
              </li>
            ))}
          </ul>

          <h2 className="mb-3 mt-8 text-2xl font-extrabold tracking-tight text-slate-900">
            Chúng tôi xử lý dữ liệu của bạn như thế nào?
          </h2>
          <p>
            Khi bạn kéo thả file XML, Excel, ảnh hoặc dán dữ liệu vào BinnaKit, trình duyệt trên máy
            bạn đọc và xử lý trực tiếp. Không có file nào được gửi lên máy chủ của BinnaKit và chúng
            tôi không lưu nội dung dữ liệu của bạn. Riêng công cụ quy đổi tiền tệ có tải bảng tỷ giá
            công khai từ nguồn bên ngoài, nhưng chỉ gửi yêu cầu lấy tỷ giá, không gửi số tiền hay dữ
            liệu bạn nhập.
          </p>
          <p>
            Chi tiết về cookie, quảng cáo và quyền riêng tư được trình bày trong{" "}
            <Link href="/chinh-sach-bao-mat/" className="font-semibold text-brand-700 hover:underline">
              Chính sách bảo mật
            </Link>
            .
          </p>

          <h2 className="mb-3 mt-8 text-2xl font-extrabold tracking-tight text-slate-900">
            Cam kết về nội dung và độ chính xác
          </h2>
          <p>
            Các công cụ và bài hướng dẫn trên BinnaKit được biên soạn dựa trên quy ước kế toán, hóa
            đơn điện tử và thực tế sử dụng văn phòng tại Việt Nam. Chúng tôi cố gắng kiểm tra kỹ từng
            tính năng bằng dữ liệu mẫu thực tế trước khi đưa lên trang, đồng thời ghi rõ giới hạn của
            từng công cụ. Tuy nhiên, kết quả chỉ mang tính hỗ trợ soạn thảo; với chứng từ, hợp đồng
            hoặc số liệu quan trọng, bạn vẫn nên kiểm tra lại trước khi ký hoặc hạch toán.
          </p>
          <p>
            BinnaKit là công cụ miễn phí và được duy trì nhờ doanh thu quảng cáo từ các đối tác như
            Google AdSense. Quảng cáo được đặt ở vị trí riêng, có nhãn rõ ràng và không che khuất vùng
            thao tác của bạn.
          </p>

          <h2 className="mb-3 mt-8 text-2xl font-extrabold tracking-tight text-slate-900">
            Liên hệ và góp ý
          </h2>
          <p>
            Nếu bạn phát hiện lỗi, muốn đề xuất công cụ mới hoặc có câu hỏi về cách xử lý dữ liệu,
            hãy gửi email tới{" "}
            <a href={`mailto:${SITE.email}`} className="font-semibold text-brand-700 hover:underline">
              {SITE.email}
            </a>{" "}
            hoặc xem thêm tại trang{" "}
            <Link href="/lien-he/" className="font-semibold text-brand-700 hover:underline">
              Liên hệ
            </Link>
            . Chúng tôi đọc mọi góp ý và ưu tiên sửa các lỗi ảnh hưởng đến số liệu.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-4 text-sm text-brand-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
          <p className="min-w-0 flex-1">
            Dùng thử một công cụ bất kỳ ngay trên trình duyệt – không cần đăng ký, không cần cài đặt.
          </p>
          <Link
            href="/#cong-cu"
            className="focus-ring rounded-xl bg-brand-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-700"
          >
            Xem tất cả công cụ
          </Link>
        </div>
      </div>
    </>
  );
}

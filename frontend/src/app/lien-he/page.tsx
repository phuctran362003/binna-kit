import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ClipboardCopy, Info } from "@/components/icons/HandIcons";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE, absoluteUrl } from "@/lib/site";

const PAGE_PATH = "/lien-he";
const PAGE_TITLE = "Liên hệ – BinnaKit";
const PAGE_DESCRIPTION =
  "Liên hệ BinnaKit để báo lỗi công cụ, đề xuất tính năng mới, hỏi về xử lý dữ liệu hoặc hợp tác. Email hỗ trợ: hotro@binnakit.vn.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: ["liên hệ binnakit", "hỗ trợ binnakit", "báo lỗi công cụ"],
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

const CONTACT_REASONS = [
  {
    icon: Info,
    title: "Báo lỗi công cụ",
    body: "Cho biết tên công cụ, trình duyệt đang dùng và mô tả ngắn tình huống gặp lỗi. Vui lòng không gửi kèm file chứa dữ liệu thật của công ty hoặc khách hàng.",
  },
  {
    icon: ClipboardCopy,
    title: "Đề xuất tính năng",
    body: "Mô tả công việc bạn đang làm thủ công mỗi ngày và kết quả bạn mong muốn. Những góp ý cụ thể giúp chúng tôi ưu tiên đúng công cụ cần làm tiếp.",
  },
  {
    icon: Info,
    title: "Câu hỏi về dữ liệu & quảng cáo",
    body: "Nếu bạn cần biết dữ liệu được xử lý thế nào, cookie hay quảng cáo hoạt động ra sao, hãy xem Chính sách bảo mật hoặc gửi email để được giải đáp.",
  },
];

export default function ContactPage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      url: absoluteUrl(`${PAGE_PATH}/`),
      inLanguage: "vi-VN",
      isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
      mainEntity: {
        "@type": "Organization",
        name: SITE.name,
        url: SITE.url,
        email: SITE.email,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: SITE.email,
          availableLanguage: ["vi"],
        },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE.url },
        { "@type": "ListItem", position: 2, name: "Liên hệ", item: absoluteUrl(`${PAGE_PATH}/`) },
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
          <span className="text-slate-700">Liên hệ</span>
        </nav>

        <header className="max-w-3xl">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Liên hệ BinnaKit
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-600">
            BinnaKit luôn lắng nghe góp ý từ người dùng. Cách nhanh nhất để liên hệ là gửi email tới
            địa chỉ hỗ trợ bên dưới; chúng tôi thường phản hồi trong vài ngày làm việc.
          </p>
        </header>

        <section className="mt-8 max-w-3xl rounded-2xl border border-brand-200 bg-brand-50 p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-wide text-brand-700">Email hỗ trợ</p>
          <a
            href={`mailto:${SITE.email}`}
            className="focus-ring mt-1 inline-block break-all text-2xl font-extrabold text-brand-900 hover:underline sm:text-3xl"
          >
            {SITE.email}
          </a>
          <p className="mt-2 text-sm leading-6 text-brand-800/90">
            Dùng cho báo lỗi, góp ý tính năng, câu hỏi về quyền riêng tư hoặc yêu cầu hợp tác. Vui
            lòng không đính kèm file hóa đơn, bảng lương hay dữ liệu khách hàng thật.
          </p>
        </section>

        <div className="mt-6 grid max-w-3xl gap-4 md:grid-cols-3">
          {CONTACT_REASONS.map((item) => (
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
          <h2>Thông tin nên có trong email</h2>
          <ul>
            <li>Tên công cụ bạn đang dùng (ví dụ: Gộp hóa đơn XML, Quy đổi tiền tệ).</li>
            <li>Trình duyệt và thiết bị (Chrome trên Windows, Safari trên iPhone…).</li>
            <li>Mô tả ngắn các bước dẫn đến lỗi và kết quả bạn mong đợi.</li>
            <li>Ảnh chụp màn hình đã che dữ liệu nhạy cảm nếu có thể.</li>
          </ul>
          <p>
            Trước khi gửi email, bạn có thể xem thêm{" "}
            <Link href="/gioi-thieu/">Giới thiệu</Link>,{" "}
            <Link href="/chinh-sach-bao-mat/">Chính sách bảo mật</Link> và{" "}
            <Link href="/dieu-khoan-su-dung/">Điều khoản sử dụng</Link> để nắm rõ cách BinnaKit hoạt
            động.
          </p>
        </div>
      </div>
    </>
  );
}

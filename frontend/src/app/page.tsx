import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  FileSpreadsheet,
  Gift,
  ShieldCheck,
  Sparkles,
  Timer,
  Zap,
} from "@/components/icons/HandIcons";
import { AdSlot } from "@/components/ads/AdSlot";
import { ToolExplorer } from "@/components/home/ToolExplorer";
import { FileToolFinder } from "@/components/home/FileToolFinder";
import { JsonLd } from "@/components/seo/JsonLd";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { INVOICE_TOOL, TOOLS } from "@/lib/tools";
import { SITE, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} – ${SITE.tagline}` },
  description: SITE.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: SITE.locale,
    url: SITE.url,
    siteName: SITE.name,
    title: `${SITE.name} – ${SITE.tagline}`,
    description: SITE.description,
  },
};

const HOME_FAQ = [
  {
    question: "BinnaKit có miễn phí không?",
    answer:
      "Có. Tất cả công cụ đều miễn phí, không giới hạn số file và không cần đăng ký tài khoản.",
  },
  {
    question: "File của tôi có được gửi lên máy chủ không?",
    answer:
      "Không. Mọi file được xử lý ngay trong trình duyệt trên máy bạn. Trang không có chức năng tải file lên máy chủ.",
  },
  {
    question: "Dùng BinnaKit có cần cài phần mềm không?",
    answer:
      "Không cần. Chỉ cần Chrome, Edge, Cốc Cốc hoặc Safari là dùng được, kể cả máy công ty bị khóa quyền Admin.",
  },
  {
    question: "Có gộp được hóa đơn XML từ cổng Thuế không?",
    answer:
      "Có. Bạn kéo thả file .xml hoặc .zip tải từ cổng Thuế, BinnaKit đọc từng hóa đơn và xuất bảng kê Excel có dòng tổng cộng.",
  },
];

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Dữ liệu ở lại máy bạn",
    description: "Xử lý ngay trong trình duyệt, không tải lên máy chủ.",
    tone: "bg-brand-100 text-brand-700 ring-brand-200",
  },
  {
    icon: Zap,
    title: "Mở là dùng ngay",
    description: "Không đăng ký, không cài phần mềm, không chờ đợi.",
    tone: "bg-amber-100 text-amber-800 ring-amber-200",
  },
  {
    icon: Gift,
    title: "Miễn phí hoàn toàn",
    description: "Dùng thoải mái hằng ngày, không giới hạn số file.",
    tone: "bg-sky-100 text-sky-800 ring-sky-200",
  },
];

const WHY_ITEMS = [
  {
    icon: ShieldCheck,
    title: "Không sợ lộ dữ liệu",
    description: "File không rời khỏi máy, đóng tab là xong.",
  },
  {
    icon: Timer,
    title: "Máy khóa Admin vẫn chạy",
    description: "Chỉ cần trình duyệt, không cần cài đặt.",
  },
  {
    icon: FileSpreadsheet,
    title: "Thuần Việt, hợp thói quen Excel",
    description: "Tiền đồng, ngày DD/MM/YYYY, copy dán thẳng vào Excel.",
  },
];

export default function HomePage() {
  const availableTools = TOOLS.filter((tool) => tool.available);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE.name,
      url: SITE.url,
      description: SITE.description,
      inLanguage: "vi-VN",
      publisher: {
        "@type": "Organization",
        name: SITE.name,
        url: SITE.url,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: SITE.name,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: SITE.url,
      description: SITE.description,
      inLanguage: "vi-VN",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
      publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: HOME_FAQ.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Bộ công cụ BinnaKit",
      itemListElement: availableTools.map((tool, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: tool.title,
        description: tool.description,
        url: absoluteUrl(`/${tool.slug}`),
      })),
    },
  ];

  return (
    <>
      <JsonLd data={structuredData} />

      {/* Hero */}
      <section className="hero-animated relative overflow-hidden border-b-4 border-brand-500">
        <div className="container-page py-12 sm:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-brand-50 backdrop-blur">
              <Timer className="h-4 w-4" aria-hidden="true" />
              Dành cho kế toán &amp; dân văn phòng
            </span>
            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl md:text-[2.85rem]">
              <span className="hero-title-line">Công cụ văn phòng &amp; kế toán</span>
              <span className="hero-title-line hero-title-highlight">chạy ngay trên trình duyệt</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-brand-50/90 sm:text-lg">
              Gộp hóa đơn XML, chuyển PDF/Excel/JSON, nén hồ sơ — miễn phí, không cần đăng ký.
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={`/${INVOICE_TOOL.slug}`}
                className="focus-ring inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-brand-800 shadow-lg transition hover:bg-brand-50 active:scale-[0.99] sm:w-auto"
              >
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                Gộp hóa đơn XML ra Excel
              </Link>
              <Link
                href="#cong-cu"
                className="focus-ring inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20 sm:w-auto"
              >
                Xem tất cả công cụ
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-black/20 px-3 py-1 text-xs font-semibold text-brand-50 sm:text-sm">
              <ShieldCheck className="h-4 w-4 text-brand-300" aria-hidden="true" />
              100% xử lý tại trình duyệt – Không gửi dữ liệu lên mạng
            </p>

            <FileToolFinder />
          </div>
        </div>
      </section>

      <div className="container-page">
        <AdSlot variant="leaderboard" className="mt-6" label="Quảng cáo đầu trang chủ" />

        {/* Highlights */}
        <section aria-label="Ưu điểm của BinnaKit" className="grid gap-4 sm:grid-cols-3">
          {HIGHLIGHTS.map((item) => (
            <div
              key={item.title}
              className="flex items-center gap-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-card"
            >
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${item.tone}`}
              >
                <item.icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900">{item.title}</h2>
                <p className="mt-1 text-sm leading-6 text-slate-700">{item.description}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Tool list */}
        <section id="cong-cu" className="scroll-mt-24 py-12" aria-labelledby="cong-cu-title">
          <div className="mb-8 text-center">
            <h2
              id="cong-cu-title"
              className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
            >
              Chọn việc bạn cần làm
            </h2>
            <p className="mx-auto mt-2 flex max-w-2xl flex-wrap items-center justify-center gap-2 text-sm leading-6 text-slate-700 sm:text-base">
              <span className="inline-flex items-center gap-1.5 font-bold text-emerald-800">
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                Data &amp; Spreadsheets
              </span>
              <span className="text-slate-400" aria-hidden="true">
                •
              </span>
              <span className="inline-flex items-center gap-1.5 font-bold text-sky-800">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Documents
              </span>
            </p>
          </div>
          <ToolExplorer tools={TOOLS} />
        </section>

        {/* Why */}
        <section className="pb-4" aria-labelledby="vi-sao-title">
          <h2 id="vi-sao-title" className="text-2xl font-extrabold tracking-tight text-slate-900">
            Vì sao dân văn phòng chọn BinnaKit?
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {WHY_ITEMS.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-slate-300 bg-white p-5 shadow-card"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700 ring-1 ring-inset ring-brand-200">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-700">{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <AdSlot variant="in-article" className="mt-8" label="Quảng cáo giữa trang chủ" />

        {/* SEO content */}
        <section
          className="prose-vietnamese mx-auto max-w-3xl pb-8"
          aria-labelledby="gioi-thieu-title"
        >
          <h2
            id="gioi-thieu-title"
            className="mb-3 text-2xl font-extrabold tracking-tight text-slate-900"
          >
            BinnaKit giúp gì cho công việc hằng ngày?
          </h2>
          <p>
            Kế toán, hành chính – nhân sự và sale admin mỗi ngày đều phải xử lý một lượng lớn file:
            hóa đơn điện tử XML, bảng kê ngân hàng, danh sách nhân sự, ảnh chụp giấy tờ. BinnaKit
            biến những thao tác lặp lại đó thành một cú kéo thả, ngay trong trình duyệt và không gửi
            file lên máy chủ.
          </p>
          <p>
            Toàn bộ công cụ chia thành hai nhóm: <strong>Data &amp; Spreadsheets</strong> để chuyển
            đổi Excel, CSV, JSON, XML và dữ liệu hệ thống; <strong>Documents</strong> để chuyển đổi,
            nén và gộp PDF, Word, Excel, PowerPoint, hình ảnh.
          </p>

          <h2>Câu hỏi thường gặp</h2>
          <FaqAccordion items={HOME_FAQ} className="not-prose" />
        </section>
      </div>
    </>
  );
}

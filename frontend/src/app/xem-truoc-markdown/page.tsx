import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCopy,
  FileText,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  type HandIcon,
} from "@/components/icons/HandIcons";
import { AdSlot } from "@/components/ads/AdSlot";
import { JsonLd } from "@/components/seo/JsonLd";
import { MarkdownPreviewTool } from "@/components/tools/MarkdownPreviewTool";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { MARKDOWN_PREVIEW_FAQ } from "@/lib/markdown/preview-faq";
import { SITE, absoluteUrl } from "@/lib/site";

const PAGE_PATH = "/xem-truoc-markdown";
const PAGE_TITLE = "Xem trước Markdown – Dán hoặc mở file .md, miễn phí";
const PAGE_DESCRIPTION =
  "Dán nội dung Markdown hoặc kéo thả file .md để xem ngay bản dàn trang: tiêu đề, bảng, danh sách, khối mã, mục lục và thống kê từ. Miễn phí, 100% xử lý tại trình duyệt, không gửi dữ liệu lên mạng.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "xem trước markdown",
    "markdown preview",
    "preview markdown",
    "đọc file md",
    "mở file md",
    "trình xem markdown",
    "markdown online",
    "xem markdown",
  ],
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

const STEPS: { icon: HandIcon; title: string; body: string }[] = [
  {
    icon: ClipboardCopy,
    title: "1. Dán Markdown hoặc mở file .md",
    body: "Dán trực tiếp nội dung Markdown vào khung nhập, hoặc chuyển sang thẻ “Mở file .md” để kéo thả file .md, .markdown hay .txt từ máy. Không cần đăng ký, không cần cài phần mềm.",
  },
  {
    icon: ScanSearch,
    title: "2. Xem bản dàn trang và mục lục",
    body: "Bản xem trước hiển thị tiêu đề, chữ đậm/nghiêng, danh sách, bảng, khối mã và trích dẫn. Mục lục bên cạnh giúp bạn nhảy nhanh tới từng phần; phía trên có thống kê từ, ký tự và thời gian đọc.",
  },
  {
    icon: UploadCloud,
    title: "3. Chuyển tab hoặc copy mã nguồn",
    body: "Chuyển sang tab “Mã Markdown” để xem đúng nội dung gốc kèm số dòng, hoặc bấm Copy để dán sang Notion, Obsidian, GitHub hay trình soạn thảo bất kỳ.",
  },
];

const SUPPORTED_SYNTAX = [
  "Tiêu đề các cấp (#, ##, ###…) và đường kẻ ngang.",
  "Chữ in đậm (**chữ**), in nghiêng (*chữ*), gạch ngang (~~chữ~~) và chữ trong khối mã (`code`).",
  "Danh sách dấu đầu dòng, danh sách đánh số và danh sách việc cần làm (- [x]).",
  "Bảng kiểu GitHub có căn trái, giữa hoặc phải cho từng cột.",
  "Khối mã có nhãn ngôn ngữ và nút copy nhanh từng đoạn.",
  "Trích dẫn (>), liên kết web an toàn và hình ảnh hiển thị dưới dạng nhãn mô tả.",
];

export default function MarkdownPreviewPage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Xem trước Markdown – BinnaKit",
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Văn phòng – Tài liệu",
      operatingSystem: "Web",
      url: absoluteUrl(`${PAGE_PATH}/`),
      description: PAGE_DESCRIPTION,
      inLanguage: "vi-VN",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
      featureList: [
        "Dán nội dung Markdown hoặc mở file .md, .markdown, .txt",
        "Xem trước bản dàn trang: tiêu đề, bảng, danh sách, khối mã, trích dẫn",
        "Mục lục bấm để cuộn nhanh tới từng phần",
        "Thống kê số từ, ký tự, thời gian đọc và số tiêu đề",
        "Xem mã nguồn kèm số dòng và copy nội dung",
        "Xử lý 100% tại trình duyệt, không gửi dữ liệu lên máy chủ",
      ],
      publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: MARKDOWN_PREVIEW_FAQ.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE.url },
        {
          "@type": "ListItem",
          position: 2,
          name: "Xem trước Markdown",
          item: absoluteUrl(`${PAGE_PATH}/`),
        },
      ],
    },
  ];

  return (
    <>
      <JsonLd data={structuredData} />

      <div className="container-page py-6 sm:py-8">
        <nav aria-label="Bạn đang ở đây" className="mb-4 flex items-center gap-2 text-sm text-slate-500">
          <Link href="/" className="focus-ring inline-flex items-center gap-1 rounded hover:text-brand-700">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Trang chủ
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-700">Xem trước Markdown</span>
        </nav>

        <AdSlot variant="leaderboard" label="Quảng cáo đầu trang công cụ" />

        <header className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Công cụ miễn phí · Không cần đăng ký
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Xem trước Markdown
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Dán nội dung <strong>Markdown</strong> hoặc kéo thả file <strong>.md</strong> để xem ngay
            bản dàn trang với tiêu đề, bảng, danh sách, khối mã và mục lục. Không cần mở phần mềm
            nào khác.
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Xem trước &amp; mã nguồn kèm số dòng
            </li>
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Không gửi dữ liệu lên mạng
            </li>
            <li className="inline-flex items-center gap-1.5">
              <FileText className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Dán trực tiếp hoặc mở file .md
            </li>
          </ul>
        </header>

        <section
          id="bat-dau"
          aria-label="Khu vực xem trước Markdown"
          className="mx-auto mt-7 max-w-4xl scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-4 shadow-card sm:p-6"
        >
          <MarkdownPreviewTool />
        </section>

        <section id="huong-dan" className="mx-auto mt-12 max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Cách xem trước Markdown trong 3 bước
          </h2>
          <p className="mt-2 text-slate-600">
            Không cần cài tiện ích trình duyệt hay phần mềm soạn thảo. Chỉ cần dán nội dung hoặc
            chọn file và xem kết quả ngay.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {STEPS.map((step) => (
              <article key={step.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <step.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-base font-bold text-slate-900">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">{step.body}</p>
              </article>
            ))}
          </div>

          <div className="prose-vietnamese mt-8 max-w-3xl">
            <h2 className="mb-3 text-2xl font-extrabold tracking-tight text-slate-900">
              Vì sao cần công cụ xem trước Markdown riêng?
            </h2>
            <p>
              Markdown là định dạng văn bản thuần rất gọn, nhưng mở file <code>.md</code> bằng
              Notepad hay Word thì bạn chỉ thấy các ký hiệu <code>#</code>, <code>**</code>,{" "}
              <code>|</code> chen giữa chữ, rất khó kiểm tra bố cục. Công cụ này dựng lại đúng
              những gì bạn sẽ thấy khi đưa nội dung lên GitHub, Notion, Obsidian, trang wiki nội bộ
              hoặc các công cụ AI: tiêu đề phân cấp, đoạn văn, danh sách, bảng và khối mã. Bạn dùng
              nó để soát lỗi cú pháp trước khi gửi tài liệu cho đồng nghiệp hoặc đăng lên website.
            </p>
            <p>
              Công cụ nhận nội dung theo hai cách. Bạn có thể dán trực tiếp từ trình soạn thảo hoặc
              từ một trang AI (Ctrl + V), hoặc kéo thả file <code>.md</code>,{" "}
              <code>.markdown</code>, <code>.txt</code> từ máy. Bản xem trước tự cập nhật sau khi
              bạn ngừng gõ, nên chỉ cần sửa một dấu sao hay thêm một dòng bảng là thấy kết quả
              ngay. Với tài liệu dài, mục lục bên phải giúp bạn nhảy nhanh tới từng phần, còn dòng
              thống kê phía trên cho biết số từ, số ký tự và thời gian đọc ước tính.
            </p>
            <p>Các thành phần Markdown được hỗ trợ gồm:</p>
            <ul>
              {SUPPORTED_SYNTAX.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p>
              Vì lý do bảo mật, hình ảnh liên kết từ Internet không được tải về mà chỉ hiện nhãn mô
              tả, còn liên kết lạ được mở ở tab mới kèm thuộc tính an toàn. Bạn cũng có thể chuyển
              sang tab “Mã Markdown” để đối chiếu mã nguồn kèm số dòng, hoặc bấm Copy để mang nội
              dung sang nơi khác. Toàn bộ quá trình đọc và dàn trang diễn ra ngay trong trình duyệt:
              không có nội dung nào được tải lên máy chủ, không lưu lịch sử và không cần đăng nhập.
              Bạn có thể ngắt mạng sau khi trang tải xong mà công cụ vẫn hoạt động bình thường.
            </p>
          </div>
        </section>

        <AdSlot variant="in-article" label="Quảng cáo trong bài viết" />

        <section id="faq" className="mx-auto max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Câu hỏi thường gặp
          </h2>
          <p className="mt-2 text-slate-600">
            Những thắc mắc phổ biến khi xem trước nội dung Markdown.
          </p>

          <FaqAccordion items={MARKDOWN_PREVIEW_FAQ} />
        </section>

        <section className="mx-auto mt-10 max-w-4xl rounded-2xl border border-brand-200 bg-brand-50 p-6 text-center">
          <div className="flex justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-700">
              <ScanSearch className="h-6 w-6" aria-hidden="true" />
            </span>
          </div>
          <h2 className="mt-3 text-lg font-bold text-brand-950">
            Xem trước nội dung Markdown ngay
          </h2>
          <p className="mx-auto mt-1 max-w-xl text-sm leading-6 text-brand-800">
            Dán Markdown hoặc chọn file .md ở phía trên, hoặc bấm “Dùng thử dữ liệu mẫu” để xem
            ngay.
          </p>
          <a
            href="#bat-dau"
            className="focus-ring mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            Xem trước Markdown ngay
          </a>
        </section>
      </div>
    </>
  );
}

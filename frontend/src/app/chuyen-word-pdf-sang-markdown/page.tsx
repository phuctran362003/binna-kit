import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCopy,
  Download,
  FileCheck2,
  FileText,
  ShieldCheck,
  Sparkles,
  type HandIcon,
} from "@/components/icons/HandIcons";
import { AdSlot } from "@/components/ads/AdSlot";
import { JsonLd } from "@/components/seo/JsonLd";
import { WordPdfToMarkdownTool } from "@/components/tools/WordPdfToMarkdownTool";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { MARKDOWN_FAQ } from "@/lib/markdown/faq";
import { SITE, absoluteUrl } from "@/lib/site";

const PAGE_PATH = "/chuyen-word-pdf-sang-markdown";
const PAGE_TITLE = "Chuyển Word & PDF sang Markdown – Miễn phí, xử lý tại trình duyệt";
const PAGE_DESCRIPTION =
  "Kéo thả file Word (.docx) hoặc PDF để chuyển thành Markdown sạch: giữ tiêu đề, in đậm/nghiêng, danh sách và bảng. Tải file .md, copy hoặc tải tất cả dạng ZIP. Miễn phí, 100% xử lý tại trình duyệt.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "chuyển word sang markdown",
    "word sang markdown",
    "pdf sang markdown",
    "docx sang markdown",
    "chuyển pdf sang md",
    "word to markdown",
    "pdf to markdown",
    "docx to md",
    "đổi word sang md",
    "markdown",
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
    icon: FileText,
    title: "1. Kéo thả file Word hoặc PDF",
    body: "Chọn một hoặc nhiều file .docx, .pdf (hoặc file nén .zip chứa chúng). Không cần đăng ký, không cần cài phần mềm.",
  },
  {
    icon: FileCheck2,
    title: "2. Xem trước nội dung Markdown",
    body: "BinnaKit đọc file ngay trên máy, giữ tiêu đề, chữ đậm/nghiêng, danh sách, bảng và hiển thị bản xem trước dàn trang kèm mục lục, thống kê từ và thời gian đọc. Bạn cũng chuyển được sang tab Mã Markdown để xem đúng nội dung sẽ ghi vào file.",
  },
  {
    icon: Download,
    title: "3. Tải file .md hoặc copy",
    body: "Tải từng file .md, tải tất cả thành một file .zip khi có nhiều file, hoặc bấm Copy để dán thẳng vào Notion, Obsidian hay công cụ AI.",
  },
];

const KEPT_FORMATTING = [
  "Tiêu đề các cấp (Heading 1–6, Title) thành #, ##, ###…",
  "Chữ in đậm (**chữ**), in nghiêng (*chữ*), gạch ngang (~~chữ~~).",
  "Danh sách dấu đầu dòng (-) và danh sách đánh số (1., 2., …).",
  "Bảng trong Word thành bảng Markdown kiểu GitHub.",
  "Liên kết web trong Word thành cú pháp [tên](địa chỉ).",
  "Đoạn văn, ngắt dòng và thứ tự nội dung giữ đúng như bản gốc.",
];

export default function WordPdfToMarkdownPage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Chuyển Word & PDF sang Markdown – BinnaKit",
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Văn phòng – Tài liệu",
      operatingSystem: "Web",
      url: absoluteUrl(`${PAGE_PATH}/`),
      description: PAGE_DESCRIPTION,
      inLanguage: "vi-VN",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
      featureList: [
        "Chuyển file Word (.docx) sang Markdown",
        "Bóc chữ từ file PDF sang Markdown",
        "Giữ tiêu đề, chữ đậm/nghiêng, danh sách, bảng và liên kết",
        "Nhận nhiều file cùng lúc hoặc file nén .zip",
        "Tải file .md, tải tất cả dạng .zip hoặc copy nội dung",
        "Xử lý 100% tại trình duyệt, không gửi file lên máy chủ",
      ],
      publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: MARKDOWN_FAQ.map((item) => ({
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
          name: "Chuyển Word & PDF sang Markdown",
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
          <span className="text-slate-700">Chuyển Word &amp; PDF sang Markdown</span>
        </nav>

        <AdSlot variant="leaderboard" label="Quảng cáo đầu trang công cụ" />

        <header className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Công cụ miễn phí · Không cần đăng ký
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Chuyển Word và PDF sang Markdown
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Kéo thả file <strong>.docx</strong> hoặc <strong>.pdf</strong> để nhận nội dung{" "}
            <strong>Markdown</strong> sạch: giữ tiêu đề, chữ đậm/nghiêng, danh sách, bảng và liên
            kết. Tải về file <strong>.md</strong> hoặc copy dán ngay vào Notion, Obsidian, ChatGPT.
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Giữ tiêu đề, danh sách và bảng
            </li>
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Không gửi file lên mạng
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Download className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Tải .md hoặc cả thư mục .zip
            </li>
          </ul>
        </header>

        <section
          id="bat-dau"
          aria-label="Khu vực chuyển Word và PDF sang Markdown"
          className="mx-auto mt-7 max-w-4xl scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-4 shadow-card sm:p-6"
        >
          <WordPdfToMarkdownTool />
        </section>

        <section id="huong-dan" className="mx-auto mt-12 max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Cách chuyển Word hoặc PDF sang Markdown trong 3 bước
          </h2>
          <p className="mt-2 text-slate-600">
            Không cần cài phần mềm, không cần tài khoản, không cần biết cú pháp Markdown. Chỉ cần
            kéo thả file và tải kết quả.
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
              Markdown là gì và vì sao nên chuyển tài liệu sang Markdown?
            </h2>
            <p>
              Markdown là định dạng văn bản thuần (file <code>.md</code>) dùng những ký hiệu đơn giản
              như <code>#</code> cho tiêu đề, <code>**chữ**</code> cho in đậm hay <code>-</code> cho
              danh sách. Vì là văn bản thuần, file Markdown nhẹ, mở được trên mọi máy, dễ đưa vào
              GitHub, Notion, Obsidian, trang wiki nội bộ hoặc dán vào các công cụ AI để tóm tắt,
              dịch và tạo đề cương. Nhiều doanh nghiệp còn dùng Markdown làm kho tri thức nội bộ,
              nên nhu cầu chuyển hợp đồng, công văn, quy trình đang lưu ở Word hay PDF sang
              Markdown ngày càng phổ biến.
            </p>
            <p>
              Với file Word (.docx), BinnaKit đọc trực tiếp cấu trúc tài liệu nên giữ được khá đầy
              đủ định dạng gốc:
            </p>
            <ul>
              {KEPT_FORMATTING.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p>
              Với file PDF, công cụ bóc lớp chữ trên từng trang rồi dựng lại bố cục: dòng nào có cỡ
              chữ lớn hơn phần thân bài sẽ được đưa thành tiêu đề, các dòng bắt đầu bằng dấu đầu
              dòng hoặc số thứ tự thành danh sách, còn các dòng liền mạch được ghép lại thành đoạn
              văn. Cách này phù hợp với hợp đồng, công văn, báo cáo xuất PDF từ Word hoặc Google
              Docs. Bảng phức tạp trong PDF có thể bị trải thành các dòng chữ nên bạn nên xem lại
              phần xem trước trước khi tải. Nếu PDF là bản scan hoặc ảnh chụp, file không có lớp chữ
              để đọc — khi đó BinnaKit sẽ báo rõ để bạn chạy OCR trước.
            </p>
            <p>
              Bạn có thể kéo thả nhiều file cùng lúc hoặc cả file nén <code>.zip</code>. File nào lỗi
              hoặc không đúng định dạng (ví dụ file Word đời cũ <code>.doc</code>) sẽ được liệt kê
              kèm lý do bằng tiếng Việt, còn các file hợp lệ vẫn chuyển bình thường. Sau khi xong,
              mỗi file có nút tải <code>.md</code> riêng; khi có từ hai file trở lên, bạn có thể tải
              tất cả thành một file <code>.zip</code> hoặc bấm Copy để dán nội dung vào bất kỳ trình
              soạn thảo Markdown nào. Toàn bộ việc đọc file, bóc chữ và tạo file diễn ra ngay trong
              trình duyệt: không có file nào được tải lên máy chủ, không lưu lịch sử và không cần
              đăng nhập. Bạn có thể ngắt mạng sau khi trang tải xong và công cụ vẫn hoạt động bình
              thường.
            </p>
          </div>
        </section>

        <AdSlot variant="in-article" label="Quảng cáo trong bài viết" />

        <section id="faq" className="mx-auto max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Câu hỏi thường gặp
          </h2>
          <p className="mt-2 text-slate-600">
            Những thắc mắc phổ biến khi chuyển Word và PDF sang Markdown.
          </p>

          <FaqAccordion items={MARKDOWN_FAQ} />
        </section>

        <section className="mx-auto mt-10 max-w-4xl rounded-2xl border border-brand-200 bg-brand-50 p-6 text-center">
          <div className="flex justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-700">
              <ClipboardCopy className="h-6 w-6" aria-hidden="true" />
            </span>
          </div>
          <h2 className="mt-3 text-lg font-bold text-brand-950">
            Chuyển tài liệu của bạn sang Markdown ngay
          </h2>
          <p className="mx-auto mt-1 max-w-xl text-sm leading-6 text-brand-800">
            Kéo thả file Word hoặc PDF ở phía trên, hoặc bấm “Dùng thử dữ liệu mẫu” để xem trước.
          </p>
          <a
            href="#bat-dau"
            className="focus-ring mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            Chuyển sang Markdown ngay
          </a>
        </section>
      </div>
    </>
  );
}

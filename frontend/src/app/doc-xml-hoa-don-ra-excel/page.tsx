import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Download,
  FileArchive,
  FileCheck2,
  FileSpreadsheet,
  ScanSearch,
  ShieldCheck,
  Sparkles,
} from "@/components/icons/HandIcons";
import { AdSlot } from "@/components/ads/AdSlot";
import { JsonLd } from "@/components/seo/JsonLd";
import { InvoiceTool } from "@/components/tools/InvoiceTool";
import { INVOICE_FAQ } from "@/lib/invoice/faq";
import { SITE, absoluteUrl } from "@/lib/site";

const PAGE_PATH = "/doc-xml-hoa-don-ra-excel";
const PAGE_TITLE = "Gộp hóa đơn XML ra Excel – Bảng kê hóa đơn điện tử";
const PAGE_DESCRIPTION =
  "Kéo thả hàng loạt file XML hóa đơn điện tử hoặc file ZIP tải từ cổng Thuế để nhận bảng kê Excel đầy đủ cột, tổng tiền tự động. Miễn phí, xử lý 100% tại trình duyệt.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "gộp hóa đơn xml",
    "đọc hóa đơn điện tử",
    "hóa đơn xml ra excel",
    "bảng kê hóa đơn",
    "hóa đơn điện tử xml",
    "chuyển xml sang excel",
    "gộp file zip hóa đơn",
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

const STEPS = [
  {
    icon: FileArchive,
    title: "Bước 1 – Chọn file hóa đơn",
    body: "Kéo thả các file .xml hoặc file nén .zip tải từ cổng Thuế vào khung phía trên. Bạn có thể chọn nhiều file cùng lúc, kéo cả thư mục, hoặc bấm “Dùng thử với 3 hóa đơn mẫu” để xem trước kết quả.",
  },
  {
    icon: ScanSearch,
    title: "Bước 2 – Kiểm tra bảng kê",
    body: "Công cụ tự đọc từng hóa đơn, sắp xếp theo ngày lập và cộng sẵn dòng tổng cộng. Nếu có file lỗi hoặc không phải hóa đơn, hệ thống bỏ qua file đó và ghi rõ tên file để bạn kiểm tra lại.",
  },
  {
    icon: Download,
    title: "Bước 3 – Tải Excel hoặc copy",
    body: "Bấm nút xanh lá “Tải file Excel (.xlsx)” để nhận bảng kê có sẵn tiêu đề, kẻ khung và định dạng số. Hoặc bấm “Copy bảng để dán vào Excel” rồi mở Excel và nhấn Ctrl + V.",
  },
];

const EXTRACTED_FIELDS = [
  "Ký hiệu hóa đơn và số hóa đơn (giữ nguyên số 0 ở đầu)",
  "Ngày lập hóa đơn theo chuẩn DD/MM/YYYY",
  "Tên và mã số thuế người bán",
  "Tên người mua và mã số thuế người mua (nếu có)",
  "Tiền hàng chưa thuế GTGT",
  "Tiền thuế GTGT",
  "Tổng tiền thanh toán",
  "Trạng thái chữ ký số của hóa đơn",
];

export default function InvoiceXmlToolPage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Gộp hóa đơn XML ra bảng kê Excel – BinnaKit",
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Kế toán – Hóa đơn",
      operatingSystem: "Web",
      url: absoluteUrl(`${PAGE_PATH}/`),
      description: PAGE_DESCRIPTION,
      inLanguage: "vi-VN",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "VND",
      },
      featureList: [
        "Đọc hàng loạt file XML hóa đơn điện tử",
        "Tự giải nén file ZIP tải từ cổng Thuế",
        "Xuất bảng kê Excel có định dạng",
        "Copy bảng dán trực tiếp vào Excel",
        "Xử lý 100% tại trình duyệt, không gửi file lên máy chủ",
      ],
      publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: INVOICE_FAQ.map((item) => ({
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
          name: "Gộp hóa đơn XML ra Excel",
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
          <Link href="/" className="focus-ring inline-flex items-center gap-1 rounded hover:text-emerald-700">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Trang chủ
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-700">Gộp hóa đơn XML ra Excel</span>
        </nav>

        {/* Ads 1: leaderboard above the title, no chance of accidental clicks. */}
        <AdSlot variant="leaderboard" label="Quảng cáo đầu trang công cụ" />

        <header className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Công cụ miễn phí · Không cần đăng ký
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Gộp hàng loạt hóa đơn XML ra bảng kê Excel
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Kéo thả hàng chục đến hàng trăm file hóa đơn điện tử <strong>.xml</strong> hoặc file nén{" "}
            <strong>.zip</strong> tải từ cổng Thuế. BinnaKit đọc hết trong vài giây và trả về một
            bảng kê Excel gọn gàng, có sẵn tổng tiền.
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <li className="inline-flex items-center gap-1.5">
              <FileCheck2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Nhận .xml và .zip
            </li>
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Không gửi file lên mạng
            </li>
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Dùng thử bằng 3 hóa đơn mẫu
            </li>
          </ul>
        </header>

        {/* Workspace */}
        <section
          id="bat-dau"
          aria-label="Khu vực xử lý hóa đơn"
          className="mx-auto mt-7 max-w-5xl scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-4 shadow-card sm:p-6"
        >
          <InvoiceTool />
        </section>

        {/* SEO guide zone */}
        <section id="huong-dan" className="mx-auto mt-12 max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Cách gộp hóa đơn XML ra Excel trong 3 bước
          </h2>
          <p className="mt-2 text-slate-600">
            Không cần cài phần mềm, không cần biết XML là gì. Bạn chỉ cần làm đúng ba bước sau.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {STEPS.map((step) => (
              <article key={step.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <step.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-base font-bold text-slate-900">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">{step.body}</p>
              </article>
            ))}
          </div>

          <div className="prose-vietnamese mt-8 max-w-3xl">
            <h2 className="mb-3 text-2xl font-extrabold tracking-tight text-slate-900">
              Bảng kê gồm những thông tin nào?
            </h2>
            <p>
              Mỗi dòng trong bảng kê tương ứng với một hóa đơn. Công cụ tự bóc tách các trường quan
              trọng nhất mà kế toán thường phải nhập tay:
            </p>
            <ul>
              {EXTRACTED_FIELDS.map((field) => (
                <li key={field}>{field}</li>
              ))}
            </ul>
            <h3>Vì sao nên dùng công cụ thay vì mở từng file?</h3>
            <p>
              Một file XML hóa đơn điện tử chỉ là dữ liệu có cấu trúc, mở bằng Excel thông thường sẽ
              ra những dòng chữ khó đọc. Nếu mở từng file để chép sang bảng kê, bạn vừa mất thời gian
              vừa dễ nhầm số hóa đơn hoặc nhầm tiền thuế. Công cụ đọc toàn bộ file trong một lượt,
              giữ nguyên số 0 ở đầu số hóa đơn, tự cộng tổng và xếp theo ngày lập nên hạn chế tối đa
              lỗi nhập tay.
            </p>
            <h3>Lưu ý khi đối chiếu hóa đơn điện tử</h3>
            <p>
              Hóa đơn điện tử theo Nghị định 123/2020 và Thông tư 78/2021 thường có hai bản: bản XML
              (dữ liệu gốc dùng để kê khai) và bản PDF (bản hiển thị để đọc). Công cụ này đọc bản
              XML, vì vậy bạn hãy tải file XML hoặc file ZIP chứa XML từ cổng Thuế, không dùng bản
              PDF. Sau khi có bảng kê, nên đối chiếu nhanh số hóa đơn và tổng thanh toán với hóa đơn
              gốc trước khi nhập vào phần mềm kế toán.
            </p>
            <p>
              Trường “Chữ ký số” chỉ phản ánh việc file XML có chứa dữ liệu chữ ký hay không. Để
              chắc chắn hóa đơn còn hiệu lực, bạn vẫn nên tra cứu trên cổng tra cứu hóa đơn của Tổng
              cục Thuế. BinnaKit là công cụ hỗ trợ đọc và tổng hợp dữ liệu, không thay thế phần mềm
              kê khai thuế chính thức.
            </p>
          </div>
        </section>

        {/* Ads 3: in-article between guide and FAQ. */}
        <AdSlot variant="in-article" label="Quảng cáo trong bài viết" />

        <section id="faq" className="mx-auto max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Câu hỏi thường gặp
          </h2>
          <p className="mt-2 text-slate-600">
            Những thắc mắc phổ biến của kế toán khi dùng công cụ đọc hóa đơn XML.
          </p>

          <div className="mt-5 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {INVOICE_FAQ.map((item, index) => (
              <details key={item.question} className="group" open={index === 0}>
                <summary className="focus-ring flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-slate-900 marker:hidden hover:bg-slate-50">
                  <span>{item.question}</span>
                  <ChevronDown
                    className="h-5 w-5 shrink-0 text-slate-400 transition group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="px-5 pb-5 text-sm leading-6 text-slate-600">{item.answer}</div>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-10 max-w-4xl rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <div className="flex justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-emerald-700">
              <FileSpreadsheet className="h-6 w-6" aria-hidden="true" />
            </span>
          </div>
          <h2 className="mt-3 text-lg font-bold text-emerald-950">
            Sẵn sàng gộp bảng kê hóa đơn của bạn?
          </h2>
          <p className="mx-auto mt-1 max-w-xl text-sm leading-6 text-emerald-800">
            Kéo thả file XML hoặc ZIP ở phía trên, hoặc dùng 3 hóa đơn mẫu để xem kết quả trước khi
            làm với dữ liệu thật.
          </p>
          <a
            href="#bat-dau"
            className="focus-ring mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Làm bảng kê ngay
          </a>
        </section>
      </div>
    </>
  );
}

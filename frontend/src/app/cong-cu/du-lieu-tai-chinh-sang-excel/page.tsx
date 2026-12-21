import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  FileSpreadsheet,
  Landmark,
  ShieldCheck,
  Sparkles,
  type HandIcon,
} from "@/components/icons/HandIcons";
import { AdSlot } from "@/components/ads/AdSlot";
import { JsonLd } from "@/components/seo/JsonLd";
import { FinanceDataTool } from "@/components/tools/FinanceDataTool";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { FINANCE_FAQ } from "@/lib/finance/faq";
import { SITE, absoluteUrl } from "@/lib/site";

const PAGE_PATH = "/cong-cu/du-lieu-tai-chinh-sang-excel";
const PAGE_TITLE = "Chuyển dữ liệu tài chính & giao dịch sang Excel – JSON/XML";
const PAGE_DESCRIPTION =
  "Chuyển JSON/XML giao dịch ngân hàng, sổ cái hoặc sao kê sang Excel sạch cột. Tự làm phẳng dữ liệu lồng nhau, giữ đúng số tiền, số dư và chiều ghi nợ – ghi có. Miễn phí, xử lý 100% tại trình duyệt.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "dữ liệu tài chính sang excel",
    "giao dịch ngân hàng sang excel",
    "sao kê ngân hàng sang excel",
    "json sang excel",
    "xml sang excel",
    "camt sang excel",
    "iso 20022 excel",
    "sổ cái sang excel",
    "đối chiếu giao dịch",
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
};

const STEPS: { icon: HandIcon; title: string; body: string }[] = [
  {
    icon: Landmark,
    title: "1. Thêm file giao dịch",
    body: "Dán JSON/XML hoặc kéo thả file xuất từ ngân hàng, phần mềm kế toán. BinnaKit tự tìm danh sách giao dịch, kể cả thẻ Ntry trong CAMT.",
  },
  {
    icon: FileSpreadsheet,
    title: "2. Chọn cách trình bày",
    body: "Chọn mỗi giao dịch một dòng để lọc và làm PivotTable, hoặc giữ phân cấp tài khoản. Bỏ tick cột không cần và sửa tiêu đề.",
  },
  {
    icon: ShieldCheck,
    title: "3. Tải Excel, CSV hoặc copy",
    body: "Tải file Excel, CSV hoặc copy dán thẳng vào Excel.",
  },
];

export default function FinancialDataToExcelPage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Chuyển dữ liệu tài chính sang Excel – BinnaKit",
      applicationCategory: "FinanceApplication",
      applicationSubCategory: "Kế toán – Dữ liệu giao dịch",
      operatingSystem: "Web",
      url: absoluteUrl(`${PAGE_PATH}/`),
      description: PAGE_DESCRIPTION,
      inLanguage: "vi-VN",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
      featureList: [
        "Nhận JSON, XML và file CAMT / ISO 20022",
        "Tự tìm danh sách giao dịch trong file",
        "Làm phẳng dữ liệu lồng nhau thành cột",
        "Giữ số tiền, số dư đúng kiểu số",
        "Đổi bút toán DBIT thành số âm",
        "Chọn cột và đổi tên tiêu đề trước khi tải",
        "Xuất Excel, CSV hoặc copy dán vào Excel",
      ],
      publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FINANCE_FAQ.map((item) => ({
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
          name: "Chuyển dữ liệu tài chính sang Excel",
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
          <span className="text-slate-700">Chuyển dữ liệu tài chính sang Excel</span>
        </nav>

        <AdSlot variant="leaderboard" label="Quảng cáo đầu trang công cụ" />

        <header className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Công cụ miễn phí · Không cần đăng ký
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Chuyển dữ liệu tài chính và giao dịch sang Excel
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Dán JSON/XML xuất từ ngân hàng hoặc phần mềm kế toán, BinnaKit tự tìm giao dịch, làm
            phẳng dữ liệu và giữ đúng số tiền, số dư, chiều ghi nợ – ghi có.
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <li className="inline-flex items-center gap-1.5">
              <Landmark className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Nhận JSON, XML và CAMT
            </li>
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Không gửi dữ liệu lên mạng
            </li>
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Dùng thử bằng sao kê mẫu
            </li>
          </ul>
        </header>

        <section
          id="bat-dau"
          aria-label="Khu vực chuyển dữ liệu tài chính sang Excel"
          className="mx-auto mt-7 max-w-5xl scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-4 shadow-card sm:p-6"
        >
          <FinanceDataTool />
        </section>

        <section id="huong-dan" className="mx-auto mt-12 max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Cách chuyển giao dịch sang Excel trong 3 bước
          </h2>
          <p className="mt-2 text-slate-600">
            Không cần cài phần mềm, không cần viết công thức. Chỉ cần thêm file và chọn cách trình
            bày.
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
              Khi nào bạn cần chuyển dữ liệu tài chính sang Excel?
            </h2>
            <p>
              Sao kê ngân hàng, sổ cái, file giao dịch từ cổng thanh toán thường ở dạng JSON hoặc XML
              — thuận cho hệ thống đọc nhưng không thể dùng trực tiếp bằng mắt. BinnaKit đọc file, tìm
              danh sách giao dịch, đưa từng giao dịch thành một dòng và mỗi trường thành một cột.
              Công cụ tự nhận diện các tên quen thuộc như <code>transactions</code>,{" "}
              <code>entries</code>, <code>payments</code> hoặc thẻ <code>Ntry</code> của CAMT.
            </p>
            <p>
              Chọn “Mỗi giao dịch một dòng” nếu cần lọc, cộng tổng hoặc làm PivotTable; chọn “Giữ phân
              cấp tài khoản” nếu muốn nhìn bảng như một sao kê. Số tiền, số dư được ghi dạng số để
              cộng trừ trực tiếp; với CAMT, bút toán ghi nợ (CdtDbtInd) được đổi thành số âm. Số tài
              khoản và mã giao dịch vẫn giữ dạng chữ để không mất số 0 ở đầu.
            </p>
            <p>
              Công cụ tập trung vào file JSON hoặc XML có cấu trúc, không đọc PDF. Toàn bộ quá trình
              xử lý diễn ra ngay trong trình duyệt: không tải file lên máy chủ, không lưu lịch sử,
              không cần đăng nhập.
            </p>
          </div>
        </section>

        <AdSlot variant="in-article" label="Quảng cáo trong bài viết" />

        <section id="faq" className="mx-auto max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Câu hỏi thường gặp
          </h2>
          <p className="mt-2 text-slate-600">
            Những thắc mắc phổ biến khi chuyển giao dịch ngân hàng, sổ cái hoặc dữ liệu tài chính
            sang Excel.
          </p>

          <FaqAccordion items={FINANCE_FAQ} />
        </section>

        <section className="mx-auto mt-10 max-w-4xl rounded-2xl border border-brand-200 bg-brand-50 p-6 text-center">
          <div className="flex justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-700">
              <FileSpreadsheet className="h-6 w-6" aria-hidden="true" />
            </span>
          </div>
          <h2 className="mt-3 text-lg font-bold text-brand-950">
            Chuyển file giao dịch thành bảng ngay
          </h2>
          <p className="mx-auto mt-1 max-w-xl text-sm leading-6 text-brand-800">
            Dán JSON/XML hoặc tải file ở phía trên để bắt đầu.
          </p>
          <a
            href="#bat-dau"
            className="focus-ring mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            Chuyển dữ liệu tài chính sang Excel
          </a>
        </section>
      </div>
    </>
  );
}

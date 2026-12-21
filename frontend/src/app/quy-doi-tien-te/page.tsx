import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRightLeft,
  Banknote,
  CheckCircle2,
  ClipboardCopy,
  Download,
  ShieldCheck,
  Sparkles,
} from "@/components/icons/HandIcons";
import { AdSlot } from "@/components/ads/AdSlot";
import { JsonLd } from "@/components/seo/JsonLd";
import { CurrencyConverterTool } from "@/components/tools/CurrencyConverterTool";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { CURRENCY_FAQ } from "@/lib/currency/faq";
import { SITE, absoluteUrl } from "@/lib/site";

const PAGE_PATH = "/quy-doi-tien-te";
const PAGE_TITLE = "Quy đổi tiền tệ – Tỷ giá cập nhật tự động, miễn phí";
const PAGE_DESCRIPTION =
  "Quy đổi VNĐ, USD, EUR, JPY, KRW, CNY và nhiều đồng tiền khác theo tỷ giá cập nhật tự động từ nguồn công khai. Xem kết quả kèm phiên âm bằng chữ tiếng Việt, nhập tỷ giá ngân hàng nếu cần, tải Excel. Miễn phí, không cần đăng ký.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "quy đổi tiền tệ",
    "đổi tiền",
    "tỷ giá",
    "đổi usd sang vnd",
    "đổi vnd sang usd",
    "quy đổi ngoại tệ",
    "tỷ giá ngoại tệ",
    "đổi euro sang vnd",
    "tính tiền ngoại tệ",
    "đọc số tiền bằng chữ",
    "phiên âm số tiền",
    "đổi số tiền thành chữ",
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
    icon: Banknote,
    title: "Bước 1 – Nhập số tiền",
    body: "Gõ số tiền cần đổi, công cụ tự thêm dấu chấm phân cách nghìn. Có thể dán số từ Excel.",
  },
  {
    icon: ArrowRightLeft,
    title: "Bước 2 – Chọn hai đơn vị tiền",
    body: "Chọn đơn vị nguồn và đích, hoặc bấm nút đổi chiều. Kết quả hiện ngay kèm phiên âm bằng chữ.",
  },
  {
    icon: ClipboardCopy,
    title: "Bước 3 – Copy hoặc tải Excel",
    body: "Copy số tiền hoặc phần đọc bằng chữ, hoặc copy bảng / tải Excel cho bảng quy đổi nhiều đồng tiền.",
  },
];

export default function CurrencyConverterPage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Quy đổi tiền tệ – BinnaKit",
      applicationCategory: "FinanceApplication",
      applicationSubCategory: "Quy đổi ngoại tệ",
      operatingSystem: "Web",
      url: absoluteUrl(`${PAGE_PATH}/`),
      description: PAGE_DESCRIPTION,
      inLanguage: "vi-VN",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
      featureList: [
        "Quy đổi 15 đồng tiền phổ biến, gồm VNĐ, USD, EUR, JPY, KRW, CNY",
        "Bảng tỷ giá cập nhật tự động từ nguồn công khai, có ghi ngày cập nhật",
        "Tùy chọn nhập tỷ giá ngân hàng của riêng bạn",
        "Phiên âm kết quả quy đổi bằng chữ tiếng Việt, copy nhanh",
        "Bảng quy đổi nhanh sang mọi đồng tiền, kèm cột đọc bằng chữ và xuất Excel",
        "Số tiền không bao giờ rời khỏi trình duyệt",
      ],
      publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: CURRENCY_FAQ.map((item) => ({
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
          name: "Quy đổi tiền tệ",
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
          <span className="text-slate-700">Quy đổi tiền tệ</span>
        </nav>

        <AdSlot variant="leaderboard" label="Quảng cáo đầu trang công cụ" />

        <header className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Công cụ miễn phí · Không cần đăng ký
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Quy đổi tiền tệ nhanh, miễn phí
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Nhập <strong>1.000 USD</strong> là biết ngay bao nhiêu <strong>VNĐ</strong>, kèm phiên âm
            bằng chữ và bảng quy đổi sang 14 đồng tiền khác. Có thể nhập tỷ giá ngân hàng của bạn.
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-brand-600" aria-hidden="true" />
              15 đồng tiền phổ biến
            </li>
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Số tiền không rời khỏi máy
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Download className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Copy nhanh hoặc tải Excel
            </li>
          </ul>
        </header>

        <section
          id="bat-dau"
          aria-label="Khu vực quy đổi tiền tệ"
          className="mx-auto mt-7 max-w-4xl scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-4 shadow-card sm:p-6"
        >
          <CurrencyConverterTool />
        </section>

        <section id="huong-dan" className="mx-auto mt-12 max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Cách quy đổi tiền tệ trong 3 bước
          </h2>
          <p className="mt-2 text-slate-600">
            Không cần cài ứng dụng ngân hàng, không cần đăng ký. Chỉ cần ba bước sau.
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
              Quy đổi ngoại tệ sao cho đúng khi làm việc
            </h2>
            <p>
              Công cụ tính trực tiếp giữa hai đồng tiền bất kỳ, không bắt đổi vòng qua USD, và hiển
              thị luôn số tiền đó quy ra tất cả đồng tiền đang hỗ trợ để bạn tiện đối chiếu.
            </p>
            <p>
              Tỷ giá trên trang được lấy tự động từ nguồn công khai mỗi khi mở công cụ, kèm ngày cập
              nhật. Đây là tỷ giá tham khảo, không phải tỷ giá giao dịch trực tuyến. Khi hạch toán,
              mỗi ngân hàng dùng tỷ giá mua/bán khác nhau, nên con số có thể lệch vài đồng. Bạn có
              thể bật <strong>“Dùng tỷ giá tự nhập”</strong> để tính theo đúng tỷ giá ngân hàng của
              mình. Nếu mất mạng, công cụ tự chuyển sang bảng dự phòng và vẫn hoạt động bình thường.
            </p>
            <p>
              Bảng quy đổi nhanh cho phép copy hoặc tải Excel có tiêu đề, định dạng số, nguồn tỷ giá
              và ngày cập nhật. Phần đọc bằng chữ dùng đúng quy ước kế toán Việt Nam và làm tròn theo
              đồng tiền đích. Kết quả chỉ mang tính tham khảo; với chứng từ quan trọng, hãy dùng tỷ
              giá do ngân hàng hoặc chính sách kế toán của đơn vị quy định.
            </p>
          </div>
        </section>

        <AdSlot variant="in-article" label="Quảng cáo trong bài viết" />

        <section id="faq" className="mx-auto max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Câu hỏi thường gặp
          </h2>
          <p className="mt-2 text-slate-600">
            Những thắc mắc phổ biến khi quy đổi tiền tệ cho công việc văn phòng và kế toán.
          </p>

          <FaqAccordion items={CURRENCY_FAQ} />
        </section>

        <section className="mx-auto mt-10 max-w-4xl rounded-2xl border border-brand-200 bg-brand-50 p-6 text-center">
          <div className="flex justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-700">
              <ArrowRightLeft className="h-6 w-6" aria-hidden="true" />
            </span>
          </div>
          <h2 className="mt-3 text-lg font-bold text-brand-950">Quy đổi tiền ngay</h2>
          <p className="mx-auto mt-1 max-w-xl text-sm leading-6 text-brand-800">
            Nhập số tiền ở phía trên để bắt đầu.
          </p>
          <a
            href="#bat-dau"
            className="focus-ring mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            Quy đổi tiền ngay
          </a>
        </section>
      </div>
    </>
  );
}

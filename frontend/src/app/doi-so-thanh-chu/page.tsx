import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  ChevronDown,
  ClipboardCopy,
  Download,
  Languages,
  ShieldCheck,
  Sparkles,
} from "@/components/icons/HandIcons";
import { AdSlot } from "@/components/ads/AdSlot";
import { JsonLd } from "@/components/seo/JsonLd";
import { NumberToWordsTool } from "@/components/tools/NumberToWordsTool";
import { WORDS_FAQ } from "@/lib/words/faq";
import { SITE, absoluteUrl } from "@/lib/site";

const PAGE_PATH = "/doi-so-thanh-chu";
const PAGE_TITLE = "Đổi số tiền thành chữ – Việt & Anh, chuẩn kế toán";
const PAGE_DESCRIPTION =
  "Nhập số tiền là ra câu chữ chuẩn kế toán Việt – Anh, hỗ trợ VNĐ/USD/EUR, dán cả cột từ Excel để đổi hàng trăm dòng trong một lần. Miễn phí, xử lý 100% tại trình duyệt.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "đổi số thành chữ",
    "số tiền thành chữ",
    "viết số tiền bằng chữ",
    "đọc số tiền",
    "số thành chữ tiếng anh",
    "phiếu thu phiếu chi",
    "đổi số ra chữ excel",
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
    body: "Gõ số tiền vào ô lớn, công cụ tự thêm dấu chấm phân cách nghìn. Bạn cũng có thể dán số tiền copy từ Excel để khỏi gõ lại.",
  },
  {
    icon: Languages,
    title: "Bước 2 – Chọn cách đọc",
    body: "Chọn Tiếng Việt hoặc English, chọn đơn vị VNĐ / USD / EUR, bật “Viết hoa chữ đầu” hoặc “Thêm chữ chẵn” tùy loại chứng từ bạn đang làm.",
  },
  {
    icon: ClipboardCopy,
    title: "Bước 3 – Copy hoặc tải Excel",
    body: "Bấm “Copy câu chữ” để dán vào phiếu thu, phiếu chi, hợp đồng. Với danh sách dài, bấm “Copy bảng” hoặc tải file Excel có sẵn cột số tiền và cột bằng chữ.",
  },
];

const READING_RULES = [
  "Số 5 ở hàng đơn vị sau “mười”, “hai mươi”… đọc là “lăm” (15 = mười lăm, 25 = hai mươi lăm).",
  "Số 1 ở hàng đơn vị sau hàng chục lớn hơn 1 đọc là “mốt” (21 = hai mươi mốt, 101 = một trăm lẻ một).",
  "Số 4 sau hàng chục lớn hơn 1 đọc là “tư” (24 = hai mươi tư) theo cách đọc quen thuộc trên chứng từ.",
  "Nhóm số ở giữa được đọc đủ hàng trăm, ví dụ 1.005 = “một nghìn không trăm lẻ năm”.",
  "Phần lẻ sau dấu phẩy được đọc sau chữ “phẩy”, ví dụ 1.234,5 = “một nghìn hai trăm ba mươi tư phẩy năm”.",
];

export default function NumberToWordsPage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Đổi số tiền thành chữ – BinnaKit",
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Kế toán – Hóa đơn",
      operatingSystem: "Web",
      url: absoluteUrl(`${PAGE_PATH}/`),
      description: PAGE_DESCRIPTION,
      inLanguage: "vi-VN",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
      featureList: [
        "Đổi số tiền thành chữ tiếng Việt và tiếng Anh",
        "Hỗ trợ VNĐ, USD và EUR",
        "Dán cả cột số tiền từ Excel để đổi hàng loạt",
        "Copy câu chữ hoặc xuất file Excel",
        "Xử lý 100% tại trình duyệt, không gửi dữ liệu lên máy chủ",
      ],
      publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: WORDS_FAQ.map((item) => ({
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
          name: "Đổi số tiền thành chữ",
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
          <span className="text-slate-700">Đổi số tiền thành chữ</span>
        </nav>

        <AdSlot variant="leaderboard" label="Quảng cáo đầu trang công cụ" />

        <header className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Công cụ miễn phí · Không cần đăng ký
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Đổi số tiền thành chữ chuẩn kế toán
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Nhập <strong>12.500.000</strong> là ra ngay{" "}
            <strong>“Mười hai triệu năm trăm nghìn đồng”</strong>. Hỗ trợ tiếng Việt và tiếng Anh,
            đổi được cả cột số tiền dán từ Excel chỉ trong một lần bấm.
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Đọc chuẩn “lẻ / mốt / lăm / tư”
            </li>
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Không gửi dữ liệu lên mạng
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Download className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Tải Excel hoặc copy dán ngay
            </li>
          </ul>
        </header>

        <section
          id="bat-dau"
          aria-label="Khu vực đổi số thành chữ"
          className="mx-auto mt-7 max-w-4xl scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-4 shadow-card sm:p-6"
        >
          <NumberToWordsTool />
        </section>

        <section id="huong-dan" className="mx-auto mt-12 max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Cách đổi số tiền thành chữ trong 3 bước
          </h2>
          <p className="mt-2 text-slate-600">
            Không cần cài phần mềm, không cần biết công thức Excel. Chỉ cần làm đúng ba bước sau.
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
              Quy tắc đọc số tiền trên chứng từ
            </h2>
            <p>
              Trong kế toán, số tiền bằng chữ là phần không thể thiếu trên phiếu thu, phiếu chi, ủy
              nhiệm chi, hợp đồng và hóa đơn. Câu chữ giúp đối chiếu khi con số bị mờ hoặc bị sửa,
              đồng thời hạn chế tranh chấp về số tiền thanh toán. Tuy nhiên, cách đọc tiếng Việt có
              vài quy ước riêng mà nếu viết theo kiểu “đọc từng chữ số” sẽ sai chuẩn.
            </p>
            <p>Công cụ đang áp dụng các quy tắc đọc quen thuộc sau:</p>
            <ul>
              {READING_RULES.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>

            <h3>Đơn vị tiền và chữ “chẵn”</h3>
            <p>
              Với đồng Việt Nam, câu chữ thường kết thúc bằng “đồng”. Khi số tiền là số tròn, không
              có phần lẻ, nhiều đơn vị thêm chữ “chẵn” thành “đồng chẵn” để khẳng định không thiếu
              phần lẻ. Bạn có thể bật tùy chọn này nếu chứng từ của công ty yêu cầu. Với USD và EUR,
              công cụ đọc theo đơn vị tương ứng, và bản tiếng Anh đọc phần lẻ theo kiểu “point” như
              thông lệ quốc tế.
            </p>

            <h3>Đổi hàng loạt cho bảng lương, bảng kê</h3>
            <p>
              Nếu bạn có cả cột số tiền trong Excel, đừng gõ lại từng dòng. Hãy chuyển sang thẻ “Dán
              cả cột từ Excel”, copy cột số tiền rồi dán vào khung. Công cụ đổi tất cả các dòng và
              cho bạn copy ngược lại thành ba cột STT – Số tiền – Bằng chữ. Dán vào Excel là xong,
              không phải chỉnh định dạng.
            </p>
            <p>
              Với dữ liệu quan trọng như hợp đồng hoặc chứng từ thanh toán, bạn nên kiểm tra lại câu
              chữ một lần trước khi ký. BinnaKit là công cụ hỗ trợ soạn thảo, không thay thế trách
              nhiệm kiểm tra của người lập chứng từ.
            </p>
          </div>
        </section>

        <AdSlot variant="in-article" label="Quảng cáo trong bài viết" />

        <section id="faq" className="mx-auto max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Câu hỏi thường gặp
          </h2>
          <p className="mt-2 text-slate-600">
            Những thắc mắc phổ biến khi đổi số tiền thành chữ cho chứng từ và bảng tính.
          </p>

          <div className="mt-5 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {WORDS_FAQ.map((item, index) => (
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
              <Banknote className="h-6 w-6" aria-hidden="true" />
            </span>
          </div>
          <h2 className="mt-3 text-lg font-bold text-emerald-950">
            Đổi số tiền cho chứng từ ngay
          </h2>
          <p className="mx-auto mt-1 max-w-xl text-sm leading-6 text-emerald-800">
            Nhập số tiền ở phía trên, hoặc dán cả cột từ Excel nếu bạn đang làm bảng lương, bảng kê.
          </p>
          <a
            href="#bat-dau"
            className="focus-ring mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Đổi số thành chữ ngay
          </a>
        </section>
      </div>
    </>
  );
}

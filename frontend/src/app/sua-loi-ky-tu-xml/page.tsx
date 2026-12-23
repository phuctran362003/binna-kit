import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Braces,
  CheckCircle2,
  Download,
  FileCheck2,
  ShieldCheck,
  Sparkles,
  type HandIcon,
} from "@/components/icons/HandIcons";
import { AdSlot } from "@/components/ads/AdSlot";
import { JsonLd } from "@/components/seo/JsonLd";
import { FixXmlTool } from "@/components/tools/FixXmlTool";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { SITE, absoluteUrl } from "@/lib/site";
import { XML_FIX_FAQ } from "@/lib/xmlfix/faq";

const PAGE_PATH = "/sua-loi-ky-tu-xml";
const PAGE_TITLE = "Sửa lỗi ký tự XML – Xử lý &, <, > khiến phần mềm thuế không đọc được";
const PAGE_DESCRIPTION =
  "Dán hoặc kéo thả file XML để tự động mã hóa ký tự đặc biệt (&, <, >), giữ nguyên entity hợp lệ và kiểm tra cấu trúc XML. Sửa nhiều file hoặc ZIP cùng lúc, tải file đã sửa về ngay. Miễn phí, xử lý 100% tại trình duyệt.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "sửa lỗi xml",
    "sửa lỗi ký tự xml",
    "fix xml escaping",
    "escape xml",
    "ký tự đặc biệt xml",
    "xml lỗi dấu &",
    "xml không đọc được",
    "file xml thuế lỗi",
    "sửa xml hóa đơn điện tử",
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
    icon: Braces,
    title: "1. Dán XML hoặc kéo thả file",
    body: "Dán nội dung XML hoặc kéo thả nhiều file .xml / file nén .zip xuất từ phần mềm thuế, hóa đơn điện tử.",
  },
  {
    icon: FileCheck2,
    title: "2. Tự động sửa và kiểm tra",
    body: "Dấu &, <, > chưa đúng chuẩn được mã hóa an toàn; entity hợp lệ, CDATA và comment được giữ nguyên. Công cụ kiểm tra lại cấu trúc và báo vị trí còn lỗi.",
  },
  {
    icon: Download,
    title: "3. Tải file đã sửa về",
    body: "Tải file XML đã sửa (hoặc file ZIP nếu có nhiều file), mở bằng Notepad để xem trước hoặc nộp thẳng lên cổng Thuế.",
  },
];

export default function FixXmlPage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Sửa lỗi ký tự XML – BinnaKit",
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Văn phòng – Dữ liệu",
      operatingSystem: "Web",
      url: absoluteUrl(`${PAGE_PATH}/`),
      description: PAGE_DESCRIPTION,
      inLanguage: "vi-VN",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
      featureList: [
        "Mã hóa dấu &, <, > chưa đúng chuẩn XML",
        "Không escape hai lần entity hợp lệ",
        "Giữ nguyên CDATA, comment và khai báo XML",
        "Đổi entity HTML như &nbsp; sang dạng XML hợp lệ",
        "Bỏ ký tự điều khiển và chỉnh encoding về UTF-8",
        "Kiểm tra cấu trúc XML và báo lỗi bằng tiếng Việt",
        "Xử lý nhiều file .xml hoặc file nén .zip",
        "Tải file đã sửa hoặc copy nội dung",
      ],
      publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: XML_FIX_FAQ.map((item) => ({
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
          name: "Sửa lỗi ký tự XML",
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
          <span className="text-slate-700">Sửa lỗi ký tự XML</span>
        </nav>

        <AdSlot variant="leaderboard" label="Quảng cáo đầu trang công cụ" />

        <header className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Công cụ miễn phí · Không cần đăng ký
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Sửa lỗi ký tự XML khiến phần mềm thuế không đọc được file
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Dấu <code className="font-mono">&amp;</code>, <code className="font-mono">&lt;</code>,{" "}
            <code className="font-mono">&gt;</code> chưa được mã hóa trong tên công ty, địa chỉ hay
            ghi chú là nguyên nhân phổ biến khiến file XML bị từ chối. Dán hoặc kéo thả file để
            BinnaKit sửa đúng chuẩn và kiểm tra lại cấu trúc.
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <li className="inline-flex items-center gap-1.5">
              <Braces className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Không escape hai lần entity hợp lệ
            </li>
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Không gửi XML lên mạng
            </li>
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Sửa nhiều file hoặc ZIP cùng lúc
            </li>
          </ul>
        </header>

        <section
          id="bat-dau"
          aria-label="Khu vực sửa lỗi ký tự XML"
          className="mx-auto mt-7 max-w-5xl scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-4 shadow-card sm:p-6"
        >
          <FixXmlTool />
        </section>

        <section id="huong-dan" className="mx-auto mt-12 max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Cách sửa lỗi ký tự XML trong 3 bước
          </h2>
          <p className="mt-2 text-slate-600">
            Không cần cài phần mềm hay hiểu về lập trình. Chỉ cần dán nội dung hoặc chọn file XML.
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
              Vì sao file XML “nhìn bình thường” mà phần mềm thuế lại không đọc được?
            </h2>
            <p>
              File XML là văn bản thuần, bạn mở bằng Notepad vẫn thấy đầy đủ tên công ty, địa chỉ
              và ghi chú. Thế nhưng XML có một bộ quy tắc rất nghiêm: dấu{" "}
              <code>&amp;</code> được dùng để bắt đầu một entity (như{" "}
              <code>&amp;amp;</code>), còn dấu <code>&lt;</code> và <code>&gt;</code> dùng để mở
              và đóng thẻ. Khi tên đơn vị có “A &amp; B”, ghi chú có “đơn giá &lt; 100.000đ” hoặc
              địa chỉ có “&lt; Quận 1 &gt;” mà các ký tự này chưa được mã hóa, phần mềm đọc XML sẽ
              hiểu sai cấu trúc và báo file lỗi, dù mắt thường không thấy gì bất thường.
            </p>
            <p>
              Tình huống này rất hay gặp với hóa đơn điện tử, tờ khai thuế, bảng kê XML hay dữ liệu
              xuất từ phần mềm kế toán khi người dùng nhập ký tự đặc biệt vào ô diễn giải. Nếu tự
              sửa bằng tay, bạn dễ gặp hai rủi ro: sửa thiếu một chỗ khiến file vẫn lỗi, hoặc
              escape nhầm cả những entity đã đúng khiến nội dung hiển thị thành{" "}
              <code>&amp;amp;amp;</code>. BinnaKit xử lý theo từng đoạn của file: nội dung trong
              thẻ và thuộc tính được quét để mã hóa đúng dấu <code>&amp;</code>,{" "}
              <code>&lt;</code>, <code>&gt;</code> chưa hợp lệ, còn các entity chuẩn như{" "}
              <code>&amp;amp;</code>, <code>&amp;lt;</code>, <code>&amp;#8364;</code> được giữ
              nguyên.
            </p>
            <p>
              Công cụ cũng tôn trọng các phần đặc biệt của XML: comment <code>&lt;!-- ... --&gt;</code>,
              khối CDATA <code>&lt;![CDATA[ ... ]]&gt;</code> và khai báo{" "}
              <code>&lt;?xml ... ?&gt;</code> không bị thay đổi nội dung. Entity HTML quen thuộc như{" "}
              <code>&amp;nbsp;</code> được đổi sang dạng số hợp lệ với XML, ký tự điều khiển không
              được phép bị loại bỏ, và nếu khai báo encoding đang ghi UTF-16 trong khi file lưu về
              là UTF-8 thì công cụ tự chỉnh lại cho khớp. Nhờ vậy file tải về mở đúng tiếng Việt và
              được phần mềm thuế chấp nhận.
            </p>
            <p>
              Sau khi sửa, BinnaKit kiểm tra lại toàn bộ cấu trúc XML và hiển thị rõ nếu còn lỗi
              như thiếu thẻ đóng hoặc thẻ đóng không khớp. Những lỗi đó không phải lỗi ký tự nên
              công cụ chỉ báo vị trí dòng, cột bằng tiếng Việt để bạn kiểm tra file gốc. Toàn bộ
              quá trình đọc, sửa, kiểm tra và tạo file tải về diễn ra ngay trong trình duyệt: dữ
              liệu không rời khỏi máy bạn, không lưu lịch sử và không cần đăng nhập. Với nhiều file
              XML hoặc file nén ZIP, bạn có thể tải tất cả kết quả về trong một file ZIP duy nhất.
            </p>
          </div>
        </section>

        <AdSlot variant="in-article" label="Quảng cáo trong bài viết" />

        <section id="faq" className="mx-auto max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Câu hỏi thường gặp
          </h2>
          <p className="mt-2 text-slate-600">
            Những thắc mắc phổ biến khi sửa lỗi ký tự đặc biệt trong file XML.
          </p>

          <FaqAccordion items={XML_FIX_FAQ} />
        </section>

        <section className="mx-auto mt-10 max-w-4xl rounded-2xl border border-brand-200 bg-brand-50 p-6 text-center">
          <div className="flex justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-700">
              <FileCheck2 className="h-6 w-6" aria-hidden="true" />
            </span>
          </div>
          <h2 className="mt-3 text-lg font-bold text-brand-950">
            Sửa file XML để nộp thuế ngay
          </h2>
          <p className="mx-auto mt-1 max-w-xl text-sm leading-6 text-brand-800">
            Dán nội dung XML hoặc tải file .xml / .zip ở phía trên để bắt đầu.
          </p>
          <a
            href="#bat-dau"
            className="focus-ring mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            Sửa lỗi ký tự XML ngay
          </a>
        </section>
      </div>
    </>
  );
}

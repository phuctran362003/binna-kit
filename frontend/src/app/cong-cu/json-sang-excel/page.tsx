import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Braces,
  CheckCircle2,
  ChevronDown,
  FileSpreadsheet,
  ShieldCheck,
  Sparkles,
  type HandIcon,
} from "@/components/icons/HandIcons";
import { AdSlot } from "@/components/ads/AdSlot";
import { JsonLd } from "@/components/seo/JsonLd";
import { JsonToExcelTool } from "@/components/tools/JsonToExcelTool";
import { JSON_FAQ } from "@/lib/json/faq";
import { SITE, absoluteUrl } from "@/lib/site";

const PAGE_PATH = "/cong-cu/json-sang-excel";
const PAGE_TITLE = "Chuyển JSON sang Excel – Dán JSON là ra bảng tính";
const PAGE_DESCRIPTION =
  "Dán JSON hoặc kéo thả file .json để chuyển thành bảng Excel, CSV sạch cột. Tự tìm danh sách trong data/items/results, tách chi tiết món để làm PivotTable. Miễn phí, xử lý 100% tại trình duyệt.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "json sang excel",
    "chuyển json sang excel",
    "đổi json thành excel",
    "json to excel",
    "api sang excel",
    "json sang csv",
    "làm phẳng json",
    "tách json lồng nhau",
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
    icon: Braces,
    title: "1. Dán JSON hoặc kéo file .json",
    body: "Copy nội dung JSON từ API, email hoặc phần mềm bán hàng rồi dán vào khung. Bạn cũng có thể kéo thả file .json tải về từ hệ thống.",
  },
  {
    icon: FileSpreadsheet,
    title: "2. Chọn cách chuyển và cột cần lấy",
    body: "Chọn mỗi bản ghi một dòng hoặc tách từng món hàng thành dòng riêng. Bỏ tick cột không cần và sửa tiêu đề cột cho dễ đọc.",
  },
  {
    icon: ShieldCheck,
    title: "3. Tải Excel, CSV hoặc copy",
    body: "Bấm “Tải file Excel (.xlsx)” để nhận bảng có định dạng sẵn, tải CSV nếu cần nhập sang phần mềm khác, hoặc copy dán thẳng vào Excel.",
  },
];

export default function JsonToExcelPage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Chuyển JSON sang Excel – BinnaKit",
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Văn phòng – Dữ liệu",
      operatingSystem: "Web",
      url: absoluteUrl(`${PAGE_PATH}/`),
      description: PAGE_DESCRIPTION,
      inLanguage: "vi-VN",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
      featureList: [
        "Dán JSON hoặc kéo thả file .json",
        "Tự tìm danh sách trong data, items, results",
        "Làm phẳng object và mảng lồng nhau",
        "Tách chi tiết món hàng thành nhiều dòng",
        "Chọn cột và đổi tên tiêu đề trước khi tải",
        "Xuất Excel, CSV hoặc copy dán vào Excel",
      ],
      publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: JSON_FAQ.map((item) => ({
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
          name: "Chuyển JSON sang Excel",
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
          <span className="text-slate-700">Chuyển JSON sang Excel</span>
        </nav>

        <AdSlot variant="leaderboard" label="Quảng cáo đầu trang công cụ" />

        <header className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Công cụ miễn phí · Không cần đăng ký
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Chuyển JSON và dữ liệu API sang Excel trong vài giây
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Dán đoạn JSON từ API hoặc kéo thả file .json, BinnaKit tự tìm danh sách chính, làm phẳng
            các trường lồng nhau và trả về bảng Excel sạch cột. Không cần biết lập trình, không gửi
            dữ liệu lên máy chủ.
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <li className="inline-flex items-center gap-1.5">
              <Braces className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Tự nhận diện data / items / results
            </li>
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Không gửi JSON lên mạng
            </li>
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Dùng thử bằng đơn hàng mẫu
            </li>
          </ul>
        </header>

        <section
          id="bat-dau"
          aria-label="Khu vực chuyển JSON sang Excel"
          className="mx-auto mt-7 max-w-5xl scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-4 shadow-card sm:p-6"
        >
          <JsonToExcelTool />
        </section>

        <section id="huong-dan" className="mx-auto mt-12 max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Cách chuyển JSON sang Excel trong 3 bước
          </h2>
          <p className="mt-2 text-slate-600">
            Không cần cài phần mềm, không cần viết công thức. Chỉ cần dán dữ liệu và chọn cột muốn
            lấy.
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
              JSON là gì và vì sao dân văn phòng ngày càng gặp?
            </h2>
            <p>
              JSON là một cách lưu dữ liệu dạng “tên trường – giá trị” mà các phần mềm, website và
              ứng dụng dùng để trao đổi thông tin với nhau. Nếu bạn từng bấm “Xuất dữ liệu” trên một
              trang quản lý bán hàng, nhận file từ đối tác hoặc nhờ bộ phận IT gửi số liệu, rất có
              thể bạn đã nhận được một file .json. Nội dung file trông giống như một đoạn mã với các
              dấu ngoặc nhọn, dấu phẩy và dấu hai chấm.
            </p>
            <p>
              Với kế toán, hành chính – nhân sự hay sale admin, JSON rất khó đọc trực tiếp và càng
              khó cộng, lọc hay làm báo cáo. Trong khi đó Excel lại là nơi mọi người quen thao tác.
              Vì vậy nhu cầu chuyển JSON sang Excel xuất hiện mỗi khi cần đối chiếu đơn hàng, danh
              sách khách hàng, chi tiết sản phẩm hoặc dữ liệu xuất từ API.
            </p>

            <h3>Dữ liệu lồng nhau được làm phẳng như thế nào?</h3>
            <p>
              JSON thường có các trường nằm trong trường khác, ví dụ một đơn hàng có{" "}
              <code>customer</code> chứa tên và địa chỉ, hoặc <code>line_items</code> chứa danh sách
              món hàng. Ở chế độ “Mỗi dòng một bản ghi”, BinnaKit nối tên các trường bằng dấu chấm:
              <code>customer.name</code>, <code>customer.address.city</code>, còn từng món hàng trở
              thành <code>line_items.0.sku</code>, <code>line_items.0.quantity</code>… Nhờ vậy mỗi
              đơn hàng vẫn nằm gọn trên một dòng và bạn thấy được toàn bộ thông tin.
            </p>

            <h3>Khi nào nên dùng chế độ tách chi tiết?</h3>
            <p>
              Nếu bạn cần tính tổng số lượng theo sản phẩm, đếm số đơn theo khách hàng hoặc làm
              PivotTable, chế độ “Tách chi tiết thành nhiều dòng” sẽ hữu ích hơn. Công cụ nhân bản
              thông tin đơn hàng cho từng món, giữ nguyên mã đơn, ngày đặt, khách hàng rồi thêm các
              cột chi tiết như mã hàng, số lượng, đơn giá và thành tiền. Kết quả là một bảng phẳng
              đúng chuẩn để lọc và tổng hợp trong Excel.
            </p>

            <h3>Vì sao nên kiểm tra lại cột trước khi tải?</h3>
            <p>
              Mỗi API đặt tên trường một kiểu, có nơi dùng tiếng Anh, có nơi viết tắt hoặc dùng tiếng
              Việt không dấu. Phần chọn cột cho phép bạn bỏ những cột không cần như mã kỹ thuật, dấu
              thời gian hay thông tin nội bộ, đồng thời đổi tiêu đề thành tên dễ hiểu. File Excel,
              file CSV và nút copy đều dùng đúng lựa chọn này, nên bạn không phải sửa lại sau khi tải
              về.
            </p>

            <h3>Lỗi JSON thường gặp và cách sửa</h3>
            <p>
              Phần lớn lỗi JSON đến từ việc copy thiếu nội dung, thiếu dấu phẩy giữa hai trường, thừa
              dấu phẩy trước dấu đóng ngoặc hoặc dùng dấu nháy đơn thay cho nháy kép. Khi gặp lỗi,
              BinnaKit chỉ rõ dòng, cột và đoạn gần lỗi bằng tiếng Việt, ví dụ “Dòng 12, cột 5: Có
              dấu phẩy thừa ngay trước dấu ngoặc nhọn”. Bạn chỉ cần sửa đúng chỗ đó rồi dán lại, bảng xem
              trước sẽ tự cập nhật.
            </p>

            <h3>Dữ liệu JSON của bạn được xử lý ở đâu?</h3>
            <p>
              Toàn bộ việc đọc JSON, làm phẳng và tạo file Excel diễn ra ngay trong trình duyệt trên
              máy bạn. Trang không có chức năng tải file lên máy chủ, không lưu lịch sử và không yêu
              cầu đăng nhập. Khi bạn đóng tab, nội dung JSON cũng biến mất khỏi bộ nhớ trình duyệt.
              Bạn có thể ngắt mạng sau khi trang tải xong để kiểm tra: công cụ vẫn hoạt động bình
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
            Những thắc mắc phổ biến khi chuyển JSON sang Excel và làm việc với dữ liệu API.
          </p>

          <div className="mt-5 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {JSON_FAQ.map((item, index) => (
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
            Chuyển đoạn JSON của bạn thành bảng ngay
          </h2>
          <p className="mx-auto mt-1 max-w-xl text-sm leading-6 text-emerald-800">
            Dán JSON hoặc tải file .json ở phía trên. Bấm “Dùng thử dữ liệu đơn hàng mẫu” nếu bạn
            muốn xem trước cách công cụ tách khách hàng và từng món hàng.
          </p>
          <a
            href="#bat-dau"
            className="focus-ring mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Chuyển JSON sang Excel ngay
          </a>
        </section>
      </div>
    </>
  );
}

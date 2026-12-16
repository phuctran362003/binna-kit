import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  Gift,
  ShieldCheck,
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
      "Có. Tất cả công cụ hiện có đều miễn phí, không giới hạn số file và không cần đăng ký tài khoản.",
  },
  {
    question: "File hóa đơn và dữ liệu của tôi có được gửi lên máy chủ không?",
    answer:
      "Không. Mọi file được xử lý bằng JavaScript ngay trong trình duyệt trên máy bạn. Trang không có chức năng tải file lên máy chủ.",
  },
  {
    question: "Dùng BinnaKit có cần cài phần mềm hay quyền quản trị không?",
    answer:
      "Không cần. Chỉ cần mở trang bằng Chrome, Edge, Cốc Cốc hoặc Safari là dùng được, kể cả trên máy công ty bị khóa quyền Admin.",
  },
  {
    question: "Có thể gộp hóa đơn XML từ cổng Thuế không?",
    answer:
      "Có. Bạn kéo thả file .xml hoặc file .zip tải từ cổng Thuế. BinnaKit đọc từng hóa đơn và xếp thành bảng kê có dòng tổng cộng, tải về file Excel hoặc copy dán vào Excel.",
  },
  {
    question: "Quy đổi tiền tệ có cần API hay trả phí không?",
    answer:
      "Không mất phí và không cần đăng ký. Tỷ giá được cập nhật tự động từ nguồn dữ liệu công khai, miễn phí; bạn vẫn có thể tự nhập tỷ giá ngân hàng. Số tiền và phép tính chạy ngay trên trình duyệt, không gửi lên máy chủ nào.",
  },
];

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Dữ liệu ở lại máy bạn",
    description: "File được xử lý ngay trong trình duyệt, không tải lên máy chủ nào.",
  },
  {
    icon: Zap,
    title: "Mở là dùng được ngay",
    description: "Không đăng ký, không cài phần mềm, không chờ đợi.",
  },
  {
    icon: Gift,
    title: "Miễn phí hoàn toàn",
    description: "Dùng thoải mái cho công việc hằng ngày, không giới hạn số file.",
  },
];

export default function HomePage() {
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
      itemListElement: TOOLS.filter((tool) => tool.available).map((tool, index) => ({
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
      <section className="border-b border-slate-200 bg-gradient-to-b from-white via-brand-50/40 to-slate-50">
        <div className="container-page py-12 sm:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-brand-700 shadow-sm">
              <Timer className="h-4 w-4" aria-hidden="true" />
              Dành cho kế toán &amp; dân văn phòng
            </span>
            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl md:text-[2.75rem]">
              Công cụ văn phòng &amp; kế toán
              <span className="block text-brand-700">chạy ngay trên trình duyệt</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              Gộp hàng loạt hóa đơn XML thành bảng kê Excel, đổi số tiền thành chữ, quy đổi tiền tệ,
              làm sạch dữ liệu, chuyển JSON từ API sang bảng và nén ảnh hồ sơ — tất cả miễn phí,
              không cần đăng ký, không gửi file lên mạng.
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={`/${INVOICE_TOOL.slug}`}
                className="focus-ring inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 sm:w-auto"
              >
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                Gộp hóa đơn XML ra Excel
              </Link>
              <Link
                href="#cong-cu"
                className="focus-ring inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-400 hover:bg-slate-50 sm:w-auto"
              >
                Xem tất cả công cụ
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <p className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-brand-700">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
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
            <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-3 text-base font-bold text-slate-900">{item.title}</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">{item.description}</p>
            </div>
          ))}
        </section>

        {/* Tool list */}
        <section id="cong-cu" className="scroll-mt-24 py-12" aria-labelledby="cong-cu-title">
          <div className="mb-8 text-center">
            <h2 id="cong-cu-title" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Chọn việc bạn cần làm
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
              Hai nhóm công cụ chính: <strong>Data &amp; Spreadsheets</strong> (Dữ liệu &amp; Bảng
              tính) và <strong>Documents</strong> (Tài liệu &amp; Văn bản). Công cụ nào đã sẵn sàng
              dùng được ngay; các công cụ còn lại đang được hoàn thiện và sẽ lần lượt mở.
            </p>
          </div>
          <ToolExplorer tools={TOOLS} />
        </section>

        {/* Why */}
        <section className="pb-4" aria-labelledby="vi-sao-title">
          <h2 id="vi-sao-title" className="text-2xl font-extrabold tracking-tight text-slate-900">
            Vì sao dân văn phòng chọn BinnaKit?
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <article>
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <CheckCircle2 className="h-5 w-5 text-brand-600" aria-hidden="true" />
                Không sợ lộ dữ liệu công ty
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Hóa đơn, bảng lương hay ảnh giấy tờ đều được đọc bằng JavaScript ngay trên máy bạn.
                Không có file nào được tải lên máy chủ, nên không có chuyện dữ liệu bị lưu lại hay
                rò rỉ.
              </p>
            </article>
            <article>
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <CheckCircle2 className="h-5 w-5 text-brand-600" aria-hidden="true" />
                Máy công ty bị khóa Admin vẫn dùng được
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                BinnaKit chạy trong Chrome, Edge, Cốc Cốc hoặc Safari. Không cần cài đặt, không cần
                quyền quản trị, mở trang là dùng ngay.
              </p>
            </article>
            <article>
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <CheckCircle2 className="h-5 w-5 text-brand-600" aria-hidden="true" />
                Nói tiếng Việt, làm theo thói quen Excel
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Ngày tháng theo kiểu DD/MM/YYYY, tiền đồng có dấu chấm phân cách, nút tải màu xanh
                lá. Kết quả copy ra dán thẳng vào Excel mà không phải chỉnh định dạng.
              </p>
            </article>
          </div>
        </section>

        <AdSlot variant="in-article" className="mt-8" label="Quảng cáo giữa trang chủ" />

        {/* SEO content */}
        <section className="prose-vietnamese mx-auto max-w-3xl pb-8" aria-labelledby="gioi-thieu-title">
          <h2 id="gioi-thieu-title" className="mb-3 text-2xl font-extrabold tracking-tight text-slate-900">
            BinnaKit giúp gì cho công việc hằng ngày?
          </h2>
          <p>
            Phần lớn nhân viên kế toán, hành chính – nhân sự và sale admin ở Việt Nam mỗi ngày đều
            phải xử lý một lượng lớn file: hóa đơn điện tử XML tải từ cổng Thuế, bảng kê ngân hàng,
            danh sách nhân sự, ảnh chụp giấy tờ. Những việc này không khó, nhưng lặp đi lặp lại và
            rất dễ sai nếu làm thủ công.
          </p>
          <p>
            BinnaKit ra đời để biến những thao tác lặp lại đó thành một cú kéo thả. Bạn không cần
            đăng ký tài khoản, không cần cài phần mềm, cũng không phải chờ máy chủ xử lý. Mọi công
            cụ đều hoạt động trực tiếp trong trình duyệt, nên kể cả máy tính công ty bị giới hạn
            quyền quản trị vẫn dùng được bình thường.
          </p>

          <h3>Công cụ gộp hóa đơn XML ra Excel</h3>
          <p>
            Đây là công cụ được dùng nhiều nhất. Kế toán chỉ cần kéo thả các file{" "}
            <strong>.xml</strong> hoặc file nén <strong>.zip</strong> tải từ cổng Thuế, hệ thống sẽ
            tự đọc từng hóa đơn, bóc tách ký hiệu, số hóa đơn, ngày lập, người bán, mã số thuế,
            tiền hàng, tiền thuế và tổng thanh toán rồi xếp thành một bảng kê gọn gàng. Bảng kê có
            sẵn dòng tổng cộng, tải về file Excel có định dạng hoặc copy dán thẳng vào Excel.
          </p>

          <h3>Đổi số tiền thành chữ</h3>
          <p>
            Công cụ thứ hai dành cho người hay lập phiếu thu, phiếu chi, hợp đồng: nhập số tiền là ra
            câu chữ chuẩn kế toán Việt – Anh, hỗ trợ VNĐ, USD, EUR và đổi được cả cột số tiền dán từ
            Excel. Cách đọc tuân theo quy ước “lẻ”, “mốt”, “lăm”, “tư” nên câu chữ dùng được ngay
            trên chứng từ.
          </p>

          <h3>Quy đổi tiền tệ</h3>
          <p>
            Công cụ dành cho người thường xuyên nhận báo giá, hóa đơn nước ngoài hoặc làm hợp đồng
            thanh toán bằng ngoại tệ: nhập số tiền là ra ngay kết quả VNĐ, USD, EUR, JPY, KRW, CNY và
            nhiều đồng tiền khác. Tỷ giá được cập nhật tự động từ nguồn công khai, miễn phí và có ghi
            ngày cập nhật, nên bạn không phải mở thêm trang tỷ giá nào. Nếu mạng chặn nguồn ngoài,
            công cụ tự dùng bảng dự phòng và vẫn chạy bình thường. Khi cần khớp tỷ giá ngân hàng, bạn
            bật “Dùng tỷ giá tự nhập” và gõ đúng con số đang áp dụng; kết quả và bảng quy đổi tải
            Excel sẽ tính theo tỷ giá đó.
          </p>

          <h3>Làm sạch dữ liệu Excel</h3>
          <p>
            Công cụ thứ ba giúp dọn những lỗi quen thuộc trong bảng tính: chữ Việt bị lỗi font TCVN3
            hoặc VNI, khoảng trắng thừa, tên riêng viết hoa lung tung, số điện thoại và mã số thuế
            viết không thống nhất, ngày tháng lộn xộn. Bạn chỉ cần dán bảng hoặc tải file .xlsx,
            chọn việc cần sửa rồi tải về bảng đã sạch.
          </p>

          <h3>Chuyển JSON và dữ liệu API sang Excel</h3>
          <p>
            Công cụ thứ tư dành cho dữ liệu xuất từ API, phần mềm bán hàng hoặc các trang quản lý.
            Bạn dán đoạn JSON hoặc kéo thả file .json, BinnaKit tự tìm danh sách chính trong các
            trường như data, items, results, làm phẳng các trường lồng nhau và tách từng món hàng
            thành dòng riêng nếu cần tính tổng. Bảng kết quả cho phép bỏ cột, đổi tiêu đề rồi tải
            Excel, tải CSV hoặc copy dán thẳng vào Excel.
          </p>

          <h3>Những công cụ đang được hoàn thiện</h3>
          <p>
            BinnaKit đang xây dựng thêm công cụ nén – cắt ảnh hồ sơ và gộp ảnh thành PDF để nộp dịch
            vụ công. Tất cả đều giữ nguyên nguyên tắc: miễn phí, không cần đăng ký và xử lý 100% tại
            máy người dùng.
          </p>

          <h3>Dùng BinnaKit an toàn không?</h3>
          <p>
            Có. Trang không có chức năng tải file lên máy chủ, không lưu lịch sử file và không yêu
            cầu thông tin cá nhân. Khi bạn đóng tab, toàn bộ dữ liệu đang xử lý cũng biến mất khỏi
            bộ nhớ trình duyệt. Bạn có thể kiểm tra điều này bằng cách ngắt mạng sau khi trang đã
            tải xong — công cụ gộp hóa đơn vẫn hoạt động bình thường.
          </p>

          <h2>Câu hỏi thường gặp</h2>
          <FaqAccordion items={HOME_FAQ} className="not-prose" />
        </section>
      </div>
    </>
  );
}

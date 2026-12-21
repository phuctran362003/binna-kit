import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "@/components/icons/HandIcons";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE, absoluteUrl } from "@/lib/site";

const PAGE_PATH = "/chinh-sach-bao-mat";
const PAGE_TITLE = "Chính sách bảo mật – BinnaKit";
const PAGE_DESCRIPTION =
  "Chính sách bảo mật của BinnaKit: công cụ xử lý file ngay tại trình duyệt, không lưu dữ liệu người dùng, giải thích cookie, quảng cáo Google AdSense và cách tắt quảng cáo cá nhân hóa.";

const UPDATED_AT = "21/12/2026";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: ["chính sách bảo mật", "bảo mật binnakit", "cookie", "quảng cáo google"],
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

export default function PrivacyPolicyPage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      url: absoluteUrl(`${PAGE_PATH}/`),
      inLanguage: "vi-VN",
      dateModified: "2026-12-21",
      isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
      publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE.url },
        {
          "@type": "ListItem",
          position: 2,
          name: "Chính sách bảo mật",
          item: absoluteUrl(`${PAGE_PATH}/`),
        },
      ],
    },
  ];

  return (
    <>
      <JsonLd data={structuredData} />

      <div className="container-page py-6 sm:py-10">
        <nav aria-label="Bạn đang ở đây" className="mb-4 flex items-center gap-2 text-sm text-slate-500">
          <Link href="/" className="focus-ring inline-flex items-center gap-1 rounded hover:text-brand-700">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Trang chủ
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-700">Chính sách bảo mật</span>
        </nav>

        <header className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Cập nhật lần cuối: {UPDATED_AT}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Chính sách bảo mật
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-600">
            Chính sách này giải thích BinnaKit thu thập, sử dụng và bảo vệ thông tin gì khi bạn truy
            cập và sử dụng các công cụ trên website. Chúng tôi thiết kế sản phẩm theo hướng xử lý tối
            đa ngay trên trình duyệt của bạn.
          </p>
        </header>

        <div className="prose-vietnamese mt-8 max-w-3xl">
          <h2>1. Dữ liệu bạn xử lý trong công cụ</h2>
          <p>
            Các công cụ của BinnaKit (gộp hóa đơn XML, đổi số thành chữ, làm sạch Excel, chuyển JSON
            hoặc dữ liệu tài chính sang Excel, quy đổi tiền tệ) đọc và xử lý dữ liệu ngay trên trình
            duyệt của bạn. BinnaKit không có chức năng tải file lên máy chủ, không lưu nội dung file,
            không lưu số tiền, tên khách hàng hay bất kỳ dữ liệu nào bạn nhập vào công cụ, và không
            sử dụng lưu trữ cục bộ (localStorage) cho dữ liệu người dùng.
          </p>
          <p>
            Khi bạn đóng hoặc tải lại trang, dữ liệu đang làm việc sẽ mất. Hãy tải file Excel hoặc
            copy kết quả trước khi rời trang nếu bạn cần giữ lại.
          </p>

          <h2>2. Dữ liệu kỹ thuật khi truy cập website</h2>
          <p>
            Giống hầu hết website, máy chủ phục vụ BinnaKit và dịch vụ CDN có thể ghi nhận thông tin
            kỹ thuật phục vụ vận hành và bảo mật như địa chỉ IP, thời điểm truy cập, loại trình duyệt,
            hệ điều hành, trang đã xem và địa chỉ trang giới thiệu. Các bản ghi này không chứa nội
            dung file hay dữ liệu bạn xử lý trong công cụ, được dùng để chẩn đoán lỗi, chống lạm dụng
            và thống kê lưu lượng tổng hợp.
          </p>

          <h2>3. Yêu cầu mạng từ công cụ quy đổi tiền tệ</h2>
          <p>
            Công cụ quy đổi tiền tệ cần lấy bảng tỷ giá tham khảo công khai từ nguồn bên ngoài
            (currency-api qua jsDelivr và open.er-api.com). Yêu cầu này chỉ hỏi bảng tỷ giá, không gửi
            số tiền, đơn vị tiền hay bất kỳ dữ liệu nào bạn nhập. Khi không kết nối được, công cụ tự
            dùng bảng tỷ giá dự phòng đi kèm BinnaKit. Các nguồn bên ngoài này có thể nhận địa chỉ IP
            và thông tin kỹ thuật của kết nối theo chính sách riêng của họ.
          </p>

          <h2>4. Cookie và quảng cáo của bên thứ ba (Google AdSense)</h2>
          <p>
            BinnaKit có thể hiển thị quảng cáo thông qua Google AdSense để duy trì dịch vụ miễn phí.
            Chúng tôi không đặt cookie theo dõi cho riêng mình và không bán dữ liệu cá nhân.
          </p>
          <p>
            Google và các đối tác quảng cáo của Google là bên thứ ba có thể sử dụng cookie hoặc mã
            định danh quảng cáo để hiển thị quảng cáo dựa trên lượt truy cập trước đó của bạn vào
            website này và/hoặc các website khác. Việc sử dụng cookie quảng cáo của Google cho phép
            Google và các đối tác hiển thị quảng cáo phù hợp hơn với người dùng.
          </p>
          <ul>
            <li>
              Bạn có thể tắt quảng cáo cá nhân hóa của Google tại{" "}
              <a
                href="https://www.google.com/settings/ads"
                rel="noopener noreferrer"
                target="_blank"
              >
                Cài đặt quảng cáo Google
              </a>
              .
            </li>
            <li>
              Bạn có thể tìm hiểu cách Google sử dụng dữ liệu từ các trang web đối tác tại{" "}
              <a
                href="https://policies.google.com/technologies/ads"
                rel="noopener noreferrer"
                target="_blank"
              >
                chính sách quảng cáo của Google
              </a>
              .
            </li>
            <li>
              Bạn có thể tắt cookie của một số bên thứ ba khác tại{" "}
              <a href="https://www.aboutads.info/choices/" rel="noopener noreferrer" target="_blank">
                aboutads.info/choices
              </a>{" "}
              hoặc quản lý cookie trong phần cài đặt trình duyệt của mình.
            </li>
          </ul>
          <p>
            Việc tắt cookie quảng cáo không ảnh hưởng đến khả năng sử dụng các công cụ của BinnaKit.
            Bạn vẫn có thể dùng đầy đủ tính năng như bình thường.
          </p>

          <h2>5. Thống kê truy cập</h2>
          <p>
            BinnaKit có thể sử dụng công cụ thống kê tổng hợp (như Google Analytics 4) để biết trang
            nào được dùng nhiều, phát hiện lỗi và cải thiện nội dung. Dữ liệu thống kê được xem dưới
            dạng tổng hợp và không dùng để nhận diện cá nhân hay nội dung file bạn xử lý.
          </p>

          <h2>6. Chia sẻ thông tin</h2>
          <p>
            Chúng tôi không bán, trao đổi hay cho thuê thông tin cá nhân của bạn. Thông tin kỹ thuật
            chỉ được chia sẻ với nhà cung cấp hạ tầng lưu trữ, CDN và đối tác quảng cáo (như Google)
            trong phạm vi cần thiết để vận hành website, hoặc khi pháp luật yêu cầu.
          </p>

          <h2>7. Trẻ em và người dùng dưới 18 tuổi</h2>
          <p>
            BinnaKit là công cụ dành cho công việc văn phòng, kế toán và không hướng tới trẻ em. Chúng
            tôi không chủ đích thu thập thông tin cá nhân của trẻ em. Nếu phụ huynh hoặc người giám hộ
            phát hiện thông tin của trẻ em được gửi tới chúng tôi, hãy liên hệ để được xóa.
          </p>

          <h2>8. Quyền của bạn và cách liên hệ</h2>
          <p>
            Bạn có thể yêu cầu biết thông tin nào được lưu, đề nghị xóa hoặc phản đối việc xử lý dữ
            liệu bằng cách gửi email tới{" "}
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. Chúng tôi sẽ phản hồi trong thời gian
            hợp lý và hỗ trợ bạn trong phạm vi dữ liệu chúng tôi thực sự kiểm soát.
          </p>

          <h2>9. Thay đổi chính sách</h2>
          <p>
            Chính sách này có thể được cập nhật khi BinnaKit bổ sung tính năng hoặc khi quy định pháp
            luật thay đổi. Ngày cập nhật mới nhất luôn hiển thị ở đầu trang. Việc tiếp tục sử dụng
            website sau khi chính sách được cập nhật được hiểu là bạn đồng ý với phiên bản mới.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-600">
          <span>Xem thêm:</span>
          <Link href="/gioi-thieu/" className="font-semibold text-brand-700 hover:underline">
            Giới thiệu
          </Link>
          <Link href="/dieu-khoan-su-dung/" className="font-semibold text-brand-700 hover:underline">
            Điều khoản sử dụng
          </Link>
          <Link href="/lien-he/" className="font-semibold text-brand-700 hover:underline">
            Liên hệ
          </Link>
        </div>
      </div>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileCheck2 } from "@/components/icons/HandIcons";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE, absoluteUrl } from "@/lib/site";

const PAGE_PATH = "/dieu-khoan-su-dung";
const PAGE_TITLE = "Điều khoản sử dụng – BinnaKit";
const PAGE_DESCRIPTION =
  "Điều khoản sử dụng BinnaKit: phạm vi dịch vụ miễn phí, trách nhiệm khi kiểm tra kết quả, giới hạn trách nhiệm, quyền sở hữu nội dung và liên hệ hỗ trợ.";

const UPDATED_AT = "21/12/2026";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: ["điều khoản sử dụng", "miễn trừ trách nhiệm", "binnakit"],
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

export default function TermsOfUsePage() {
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
          name: "Điều khoản sử dụng",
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
          <span className="text-slate-700">Điều khoản sử dụng</span>
        </nav>

        <header className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
            Cập nhật lần cuối: {UPDATED_AT}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Điều khoản sử dụng
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-600">
            Khi truy cập và sử dụng BinnaKit, bạn đồng ý với các điều khoản dưới đây. Nếu bạn không
            đồng ý, vui lòng ngừng sử dụng website.
          </p>
        </header>

        <div className="prose-vietnamese mt-8 max-w-3xl">
          <h2>1. Phạm vi dịch vụ</h2>
          <p>
            BinnaKit cung cấp bộ công cụ văn phòng và kế toán miễn phí, chạy trực tiếp trên trình
            duyệt của người dùng. Chúng tôi có thể bổ sung, thay đổi, tạm ngưng hoặc ngừng một tính
            năng bất kỳ lúc nào để bảo trì, nâng cấp hoặc vì lý do kỹ thuật mà không cần báo trước.
          </p>
          <p>
            Dịch vụ được cung cấp nguyên trạng theo khả năng hiện có. Chúng tôi không cam kết website
            luôn hoạt động liên tục, không lỗi hoặc tương thích với mọi phiên bản trình duyệt, thiết
            bị.
          </p>

          <h2>2. Sử dụng hợp lệ</h2>
          <p>Bạn đồng ý không sử dụng BinnaKit để:</p>
          <ul>
            <li>Xử lý dữ liệu trái pháp luật hoặc xâm phạm quyền của người khác.</li>
            <li>Tấn công, dò quét, gây quá tải hoặc cố gắng truy cập trái phép hệ thống.</li>
            <li>Sao chép, bán lại hoặc dựng lại dịch vụ để trục lợi khi chưa được phép bằng văn bản.</li>
            <li>Đăng tải nội dung độc hại hoặc lợi dụng quảng cáo trên trang để trục lợi bất chính.</li>
          </ul>

          <h2>3. Trách nhiệm kiểm tra kết quả</h2>
          <p>
            Các công cụ hỗ trợ tính toán, chuyển đổi và định dạng dữ liệu nhưng không thay thế trách
            nhiệm chuyên môn của người sử dụng. Với hóa đơn, chứng từ, hợp đồng, bút toán hoặc số
            liệu tài chính quan trọng, bạn cần tự kiểm tra lại kết quả và đối chiếu với quy định, tỷ
            giá ngân hàng hoặc chính sách kế toán của đơn vị mình trước khi sử dụng chính thức.
          </p>
          <p>
            Tỷ giá quy đổi chỉ mang tính tham khảo, được lấy từ nguồn công khai hoặc bảng dự phòng đi
            kèm và có thể chênh lệch so với tỷ giá giao dịch thực tế của ngân hàng.
          </p>

          <h2>4. Dữ liệu và quyền riêng tư</h2>
          <p>
            Dữ liệu bạn xử lý trong công cụ không được gửi lên máy chủ BinnaKit. Bạn tự chịu trách
            nhiệm sao lưu kết quả trước khi đóng trang. Chi tiết về cách website xử lý thông tin truy
            cập, cookie và quảng cáo được nêu trong{" "}
            <Link href="/chinh-sach-bao-mat/">Chính sách bảo mật</Link>.
          </p>

          <h2>5. Sở hữu trí tuệ</h2>
          <p>
            Tên gọi, logo, giao diện, mã nguồn giao diện và nội dung hướng dẫn trên BinnaKit thuộc
            quyền của BinnaKit hoặc được sử dụng hợp pháp. Bạn được phép dùng công cụ cho mục đích cá
            nhân và công việc; việc sao chép toàn bộ hoặc phần lớn nội dung, giao diện để phát hành
            sản phẩm khác cần có sự đồng ý trước.
          </p>
          <p>
            Kết quả do công cụ tạo ra từ dữ liệu của bạn (file Excel, bảng kê, câu chữ, bảng tỷ giá)
            thuộc về bạn.
          </p>

          <h2>6. Quảng cáo và liên kết bên thứ ba</h2>
          <p>
            Website có thể hiển thị quảng cáo từ Google AdSense hoặc chứa liên kết tới website bên
            ngoài. Chúng tôi không kiểm soát nội dung, sản phẩm hay chính sách của bên thứ ba và không
            chịu trách nhiệm về các giao dịch bạn thực hiện với họ.
          </p>

          <h2>7. Giới hạn trách nhiệm</h2>
          <p>
            Trong phạm vi pháp luật cho phép, BinnaKit không chịu trách nhiệm cho bất kỳ thiệt hại
            trực tiếp, gián tiếp, ngẫu nhiên hay hệ quả nào phát sinh từ việc sử dụng hoặc không thể
            sử dụng website, kể cả sai sót trong kết quả tính toán, mất dữ liệu chưa lưu hoặc gián
            đoạn dịch vụ.
          </p>

          <h2>8. Thay đổi điều khoản</h2>
          <p>
            Chúng tôi có thể cập nhật điều khoản này khi cần. Phiên bản mới có hiệu lực kể từ ngày
            hiển thị ở đầu trang. Việc bạn tiếp tục sử dụng BinnaKit sau khi cập nhật được xem là
            chấp nhận các thay đổi đó.
          </p>

          <h2>9. Luật áp dụng và liên hệ</h2>
          <p>
            Điều khoản này được điều chỉnh theo pháp luật Việt Nam. Mọi câu hỏi hoặc thắc mắc, vui
            lòng gửi tới{" "}
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a> hoặc xem trang{" "}
            <Link href="/lien-he/">Liên hệ</Link>.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-600">
          <span>Xem thêm:</span>
          <Link href="/gioi-thieu/" className="font-semibold text-brand-700 hover:underline">
            Giới thiệu
          </Link>
          <Link href="/chinh-sach-bao-mat/" className="font-semibold text-brand-700 hover:underline">
            Chính sách bảo mật
          </Link>
          <Link href="/lien-he/" className="font-semibold text-brand-700 hover:underline">
            Liên hệ
          </Link>
        </div>
      </div>
    </>
  );
}

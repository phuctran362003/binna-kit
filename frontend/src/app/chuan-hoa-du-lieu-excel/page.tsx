import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  FileSpreadsheet,
  Languages,
  ShieldCheck,
  Sparkles,
  Sparkles as SparklesIcon,
  Wand2,
} from "@/components/icons/HandIcons";
import { AdSlot } from "@/components/ads/AdSlot";
import { JsonLd } from "@/components/seo/JsonLd";
import { CleanExcelTool } from "@/components/tools/CleanExcelTool";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { CLEAN_FAQ } from "@/lib/clean/faq";
import { SITE, absoluteUrl } from "@/lib/site";

const PAGE_PATH = "/chuan-hoa-du-lieu-excel";
const PAGE_TITLE = "Làm sạch dữ liệu Excel – Sửa lỗi font, chính tả, vị trí dấu tiếng Việt";
const PAGE_DESCRIPTION =
  "Dán bảng từ Excel hoặc tải file .xlsx/.csv để tự động sửa lỗi font TCVN3 – VNI, xóa khoảng trắng thừa, chuẩn hóa tên riêng, số điện thoại, mã số thuế, ngày tháng và vị trí dấu tiếng Việt (hòa / hoà). Duyệt từng gợi ý trước khi áp dụng. Miễn phí, xử lý tại trình duyệt.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "làm sạch dữ liệu excel",
    "chuẩn hóa dữ liệu excel",
    "sửa lỗi font tcvn3",
    "chuyển vni sang unicode",
    "chuẩn hóa ngày tháng excel",
    "xóa khoảng trắng thừa excel",
    "chuẩn hóa số điện thoại",
    "chuẩn hóa mã số thuế",
    "chuẩn hóa vị trí dấu tiếng việt",
    "lỗi chính tả tiếng việt excel",
    "hòa hay hoà",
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
    icon: FileSpreadsheet,
    title: "Bước 1 – Đưa dữ liệu vào",
    body: "Copy nguyên bảng trong Excel rồi dán vào khung, hoặc kéo thả file .xlsx / .csv. Dòng đầu tiên nên là tên cột để công cụ biết cột nào là tên, điện thoại, mã số thuế hay ngày tháng.",
  },
  {
    icon: Wand2,
    title: "Bước 2 – Chọn việc cần sửa",
    body: "Bật/tắt từng nhóm làm sạch: lỗi font TCVN3 – VNI, khoảng trắng thừa, tên riêng, số điện thoại, mã số thuế, ngày tháng và dòng trống. Kết quả cập nhật ngay khi bạn đổi lựa chọn.",
  },
  {
    icon: CheckCircle2,
    title: "Bước 3 – Duyệt lỗi và tải về",
    body: "Bảng “Duyệt lỗi” liệt kê từng gợi ý sửa. Bấm “Chấp nhận” để áp dụng (ô sẽ tô vàng) hoặc “Bỏ qua” để giữ nguyên; dùng “Chọn tất cả” để duyệt nhanh các lỗi vị trí dấu. Sau đó copy bảng hoặc tải Excel, kèm sheet “Thay doi” ghi lại mọi thay đổi.",
  },
];

const FIXED_ITEMS = [
  "Chữ Việt bị lỗi font TCVN3 (ABC, .VnTime) hoặc VNI-Windows chuyển về Unicode",
  "Khoảng trắng thừa ở đầu, cuối ô và nhiều khoảng trắng liền nhau",
  "Tên riêng viết hoa lung tung được đưa về dạng “Nguyễn Văn An”",
  "Số điện thoại có gạch nối, khoảng trắng hoặc đầu số +84",
  "Mã số thuế 10 số và 13 số được nhóm lại cho dễ đọc",
  "Ngày tháng nhiều kiểu (1990-05-12, 12.5.90, 2024/3/8…) về DD/MM/YYYY",
  "Vị trí dấu tiếng Việt lệch kiểu (hòa / hoà, thúy / thuỷ, khỏe / khoẻ…) được đưa về một kiểu bạn chọn",
  "Nghi ngờ sai dấu tên riêng: các tên giống nhau khi bỏ dấu nhưng khác dấu thanh (Đỗ / Đổ) được gom để duyệt",
  "Dòng trống nằm giữa bảng được loại bỏ",
];

export default function CleanExcelPage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Làm sạch dữ liệu Excel – BinnaKit",
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Văn phòng – Dữ liệu",
      operatingSystem: "Web",
      url: absoluteUrl(`${PAGE_PATH}/`),
      description: PAGE_DESCRIPTION,
      inLanguage: "vi-VN",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
      featureList: [
        "Sửa lỗi font TCVN3 và VNI sang Unicode",
        "Chuẩn hóa tên riêng, số điện thoại, mã số thuế",
        "Đưa ngày tháng về định dạng DD/MM/YYYY",
        "Chuẩn hóa vị trí dấu tiếng Việt theo kiểu cũ hoặc kiểu mới",
        "Soát nghi ngờ sai dấu tên riêng theo khóa không dấu",
        "Duyệt từng gợi ý trước khi áp dụng, ô đã duyệt được tô vàng",
        "Tùy chọn quét AI thông minh qua máy chủ, mặc định tắt",
        "Đọc trực tiếp file .xlsx và .csv trong trình duyệt",
        "Xuất Excel có tô màu các ô đã sửa",
      ],
      publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: CLEAN_FAQ.map((item) => ({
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
          name: "Làm sạch dữ liệu Excel",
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
          <span className="text-slate-700">Làm sạch dữ liệu Excel</span>
        </nav>

        <AdSlot variant="leaderboard" label="Quảng cáo đầu trang công cụ" />

        <header className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Công cụ miễn phí · Không cần đăng ký
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Làm sạch dữ liệu Excel trong một lần bấm
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Chữ Việt bị lỗi font, ngày tháng lộn xộn, tên viết hoa lung tung, số điện thoại có gạch
            nối… BinnaKit tự nhận diện và sửa hàng loạt, trả về bảng sạch để bạn copy hoặc tải Excel.
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <li className="inline-flex items-center gap-1.5">
              <Languages className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Sửa font TCVN3 – VNI
            </li>
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Không gửi file lên mạng
            </li>
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Dùng thử bằng dữ liệu mẫu
            </li>
          </ul>
        </header>

        <section
          id="bat-dau"
          aria-label="Khu vực làm sạch dữ liệu Excel"
          className="mx-auto mt-7 max-w-5xl scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-4 shadow-card sm:p-6"
        >
          <CleanExcelTool />
        </section>

        <section id="huong-dan" className="mx-auto mt-12 max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Cách làm sạch bảng Excel trong 3 bước
          </h2>
          <p className="mt-2 text-slate-600">
            Không cần cài phần mềm, không cần viết công thức. Chỉ cần dán bảng và chọn việc cần sửa.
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
              Những lỗi dữ liệu quen thuộc được sửa tự động
            </h2>
            <p>
              Dữ liệu xuất từ phần mềm cũ, file Excel chuyển qua nhiều đời máy tính hoặc bảng nhập
              tay thường mắc cùng một nhóm lỗi. Công cụ tập trung xử lý các lỗi phổ biến nhất:
            </p>
            <ul>
              {FIXED_ITEMS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <h3>Vì sao chữ Việt lại bị lỗi font?</h3>
            <p>
              Trước khi Unicode phổ biến, phần mềm Việt dùng các bảng mã TCVN3 (thường đi với font
              ABC, .VnTime) hoặc VNI-Windows. Mỗi bảng mã vẽ dấu tiếng Việt bằng những ký tự Latin
              khác, nên khi mở bằng font Unicode, chữ “Cộng hoà” biến thành “Céng hoµ” hoặc
              “Nguyễn” thành “Nguyeãn”. Nếu sửa tay từng ô thì rất dễ sót, nhất là với danh sách
              hàng nghìn dòng.
            </p>
            <p>
              Công cụ đọc toàn bộ bảng, chấm điểm các ký tự đặc trưng để đoán bảng mã cũ, rồi chuyển
              từng ô về Unicode. Những ô đã đúng tiếng Việt được giữ nguyên, nên bạn không phải lo
              trộn lẫn hai bảng mã.
            </p>

            <h3>Dựa vào tên cột để sửa đúng chỗ</h3>
            <p>
              Không phải cột nào cũng nên “viết hoa chữ đầu” hay “bỏ số 0”. Vì vậy công cụ đọc tên cột
              trước: cột có chữ “tên”, “họ” được chuẩn hóa tên riêng; cột “điện thoại”, “sđt” được
              nhóm số; cột “mã số thuế”, “MST” được giữ đúng 10 hoặc 13 chữ số; cột “ngày” được đưa
              về DD/MM/YYYY. Các cột còn lại chỉ được xóa khoảng trắng thừa, không bị đổi nội dung.
            </p>

            <h3>Kiểm tra lại trước khi dùng dữ liệu</h3>
            <p>
              Mọi ô bị sửa đều được tô vàng và có ghi chú nội dung cũ, cả trên màn hình lẫn trong
              file Excel tải về. Bạn nên xem qua các ô này, đặc biệt là mã số thuế và ngày tháng,
              trước khi nhập vào phần mềm kế toán hoặc gửi cho đối tác. BinnaKit là công cụ hỗ trợ
              làm sạch dữ liệu, không thay thế bước kiểm tra nghiệp vụ của bạn.
            </p>

            <h3>Vì sao cần thống nhất vị trí dấu tiếng Việt?</h3>
            <p>
              Với các vần oa, oe, uy, tiếng Việt đang tồn tại song song hai cách đặt dấu: kiểu cũ
              viết “hòa”, “thúy”, “khỏe”, “tỏa”, “xóa” (dấu nằm ở nguyên âm đầu), còn kiểu mới
              viết “hoà”, “thuỷ”, “khoẻ”, “toả”, “xoá” (dấu nằm ở nguyên âm chính). Nhìn bằng mắt
              gần như giống nhau nhưng Excel coi đây là hai chuỗi khác nhau. Hậu quả là Remove
              Duplicates không gom được dòng trùng, VLOOKUP hoặc XLOOKUP trả về #N/A, còn SUMIFS
              cộng thiếu chỉ vì một ô ghi “Hòa” còn ô kia ghi “Hoà”.
            </p>
            <p>
              Công cụ quét toàn bộ ô văn bản, đưa các từ về đúng một kiểu do bạn chọn (Kiểu cũ hoặc
              Kiểu mới) mà không đổi chữ cái hay nội dung. Kết quả không tự động ghi đè: từng gợi
              ý hiện trong bảng “Duyệt lỗi” để bạn bấm Chấp nhận, Bỏ qua hoặc Chọn tất cả. Chỉ ô
              được chấp nhận mới tô vàng và ghi vào sheet “Thay doi”.
            </p>

            <h3>Soát nghi ngờ sai dấu tên riêng bằng khóa không dấu</h3>
            <p>
              Với cột Họ và tên hoặc Tên công ty, công cụ bỏ toàn bộ dấu tiếng Việt để tạo một khóa
              so khớp ngầm. Nếu hai dòng trở lên giống hệt nhau khi bỏ dấu nhưng khác dấu thanh —
              chẳng hạn “Nguyễn Văn Đỗ” và “Nguyễn Văn Đổ” — nghĩa là nhiều khả năng một trong hai
              bị gõ nhầm. Công cụ gom nhóm, chọn cách viết xuất hiện nhiều nhất làm chuẩn và đưa
              các ô lệch vào bảng duyệt để bạn quyết định. Bạn nên đối chiếu với hồ sơ gốc trước
              khi chấp nhận, vì đây chỉ là dấu hiệu nghi ngờ chứ chưa khẳng định ai đúng.
            </p>

            <h3>Quét AI thông minh: mặc định tắt, bạn chủ động bật</h3>
            <p>
              Công cụ luôn ưu tiên xử lý tại trình duyệt. Nếu muốn soát thêm các lỗi chính tả khó,
              bạn có thể bật công tắc “Quét AI thông minh (Server)” rồi bấm quét. Khi đó, chỉ danh
              sách cụm từ nghi ngờ đã phát hiện ở bước quét tại trình duyệt cùng tên cột mới được
              gửi tới máy chủ AI; file gốc không được gửi, và các cột nhạy cảm như lương, số điện
              thoại, mã số thuế hay CCCD bị loại khỏi yêu cầu. Nếu máy chủ chưa cấu hình hoặc mất
              kết nối, công cụ hiện thông báo tiếng Việt và giữ nguyên kết quả quét tại trình duyệt
              để bạn tiếp tục làm việc.
            </p>
          </div>
        </section>

        <AdSlot variant="in-article" label="Quảng cáo trong bài viết" />

        <section id="faq" className="mx-auto max-w-4xl scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Câu hỏi thường gặp
          </h2>
          <p className="mt-2 text-slate-600">
            Những thắc mắc phổ biến khi làm sạch dữ liệu Excel và chuyển lỗi font.
          </p>

          <FaqAccordion items={CLEAN_FAQ} />
        </section>

        <section className="mx-auto mt-10 max-w-4xl rounded-2xl border border-brand-200 bg-brand-50 p-6 text-center">
          <div className="flex justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-700">
              <SparklesIcon className="h-6 w-6" aria-hidden="true" />
            </span>
          </div>
          <h2 className="mt-3 text-lg font-bold text-brand-950">
            Dọn sạch bảng dữ liệu của bạn ngay
          </h2>
          <p className="mx-auto mt-1 max-w-xl text-sm leading-6 text-brand-800">
            Dán bảng từ Excel hoặc tải file .xlsx / .csv ở phía trên. Bấm “Dùng thử dữ liệu mẫu” nếu
            bạn muốn xem trước cách công cụ sửa lỗi font TCVN3.
          </p>
          <a
            href="#bat-dau"
            className="focus-ring mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            Làm sạch dữ liệu ngay
          </a>
        </section>
      </div>
    </>
  );
}

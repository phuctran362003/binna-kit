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
    body: "Dán JSON/XML hoặc kéo thả file xuất từ ngân hàng, phần mềm kế toán. BinnaKit tự nhận diện danh sách giao dịch, kể cả thẻ Ntry trong file CAMT.",
  },
  {
    icon: FileSpreadsheet,
    title: "2. Chọn cách trình bày",
    body: "Chọn mỗi giao dịch một dòng để lọc và làm PivotTable, hoặc giữ phân cấp tài khoản để nhìn như một sao kê. Bỏ tick cột không cần và sửa tiêu đề.",
  },
  {
    icon: ShieldCheck,
    title: "3. Tải Excel, CSV hoặc copy",
    body: "Bấm “Tải file Excel (.xlsx)” để nhận bảng có định dạng sẵn, tải CSV nếu cần nhập sang phần mềm khác, hoặc copy dán thẳng vào Excel.",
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
          <Link href="/" className="focus-ring inline-flex items-center gap-1 rounded hover:text-emerald-700">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Trang chủ
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-700">Chuyển dữ liệu tài chính sang Excel</span>
        </nav>

        <AdSlot variant="leaderboard" label="Quảng cáo đầu trang công cụ" />

        <header className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Công cụ miễn phí · Không cần đăng ký
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Chuyển dữ liệu tài chính và giao dịch sang Excel
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Dán JSON/XML xuất từ ngân hàng hoặc phần mềm kế toán, BinnaKit tự tìm danh sách giao
            dịch, làm phẳng các trường lồng nhau và trả về bảng Excel sạch cột. Số tiền, số dư và
            chiều ghi nợ – ghi có được giữ đúng để bạn đối chiếu ngay.
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <li className="inline-flex items-center gap-1.5">
              <Landmark className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Nhận JSON, XML và CAMT
            </li>
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Không gửi dữ liệu lên mạng
            </li>
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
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
            bày phù hợp với báo cáo của bạn.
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
              Khi nào bạn cần chuyển dữ liệu tài chính sang Excel?
            </h2>
            <p>
              Kế toán, thủ quỹ và bộ phận vận hành thường xuyên nhận sao kê ngân hàng, sổ cái, file
              giao dịch từ cổng thanh toán hoặc dữ liệu xuất từ phần mềm kế toán. Những file này
              thường ở dạng JSON hoặc XML — rất thuận cho hệ thống đọc, nhưng gần như không thể
              dùng trực tiếp bằng mắt. Muốn đối chiếu, cộng tổng hay lọc theo ngày, bạn cần dữ liệu
              đó nằm trong các dòng và cột của Excel.
            </p>
            <p>
              BinnaKit giải quyết đúng khâu đó: đọc file, tìm danh sách giao dịch, đưa từng giao
              dịch thành một dòng và mỗi trường thành một cột. Việc này đặc biệt hữu ích khi bạn
              phải xử lý nhiều kỳ sao kê, nhiều tài khoản hoặc file xuất từ hệ thống của đối tác
              với tên trường khác nhau.
            </p>

            <h3>JSON, XML và sao kê ngân hàng khác nhau ở đâu?</h3>
            <p>
              JSON là cách đặt tên trường và giá trị, thường gặp khi bạn gọi API hoặc tải dữ liệu
              từ phần mềm bán hàng. XML dùng các thẻ mở và đóng, phổ biến trong trao đổi dữ liệu
              ngân hàng như ISO 20022 / CAMT. Dù hình thức khác nhau, cả hai đều có điểm chung:
              thông tin tài khoản thường nằm ở cấp cha, còn danh sách giao dịch nằm trong một mảng
              hoặc một nhóm thẻ lặp lại. Công cụ tự nhận diện các tên quen thuộc như{" "}
              <code>transactions</code>, <code>entries</code>, <code>payments</code> hoặc thẻ{" "}
              <code>Ntry</code> để bắt đầu bóc tách.
            </p>

            <h3>Nên chọn “mỗi giao dịch một dòng” hay “giữ phân cấp tài khoản”?</h3>
            <p>
              Nếu mục tiêu là lọc, cộng tổng, làm PivotTable hoặc nạp vào phần mềm khác, hãy chọn
              mỗi giao dịch một dòng. Thông tin tài khoản, tiền tệ và kỳ sao kê sẽ được lặp lại
              trên từng dòng để không dòng nào bị thiếu ngữ cảnh. Ngược lại, nếu bạn muốn nhìn bảng
              như một sao kê để đọc và đối chiếu, chế độ giữ phân cấp sẽ ghi thông tin tài khoản một
              lần ở dòng đầu, rồi liệt kê các giao dịch bên dưới. Cả hai chế độ đều dùng chung một
              bộ cột nên bạn có thể đổi qua lại mà không mất dữ liệu.
            </p>

            <h3>Số tiền, ghi nợ và ghi có được xử lý thế nào?</h3>
            <p>
              Các trường số tiền, số dư, số lượng được nhận diện và ghi vào Excel dưới dạng số, căn
              phải và có định dạng hàng nghìn, nên bạn cộng trừ trực tiếp được. Với file CAMT, số
              tiền thường luôn dương và chiều phát sinh nằm ở chỉ tiêu <code>CdtDbtInd</code>.
              BinnaKit đọc chỉ tiêu này và đổi bút toán ghi nợ thành số âm để cột số tiền phản ánh
              đúng biến động số dư. Riêng số tài khoản, mã giao dịch và mã tham chiếu vẫn được giữ
              dạng chữ để không mất số 0 ở đầu.
            </p>

            <h3>Mẹo đối chiếu và làm báo cáo nhanh</h3>
            <p>
              Sau khi tải file, bạn có thể bật AutoFilter ở dòng tiêu đề để lọc theo ngày, đối
              tượng hoặc loại giao dịch. Với bố cục phẳng, tạo PivotTable theo cột đối tượng để
              tổng hợp thu chi, hoặc theo cột tháng để so sánh dòng tiền. Nếu cần kiểm tra số dư,
              hãy cộng dồn cột số tiền và so với cột số dư của ngân hàng. Những cột kỹ thuật không
              dùng đến như mã tham chiếu nội bộ hay đường dẫn XML có thể bỏ tick trước khi tải để
              bảng gọn hơn.
            </p>

            <h3>Nếu bạn chỉ có sao kê PDF thì sao?</h3>
            <p>
              Công cụ này tập trung vào file có cấu trúc là JSON hoặc XML, loại file ngân hàng và
              phần mềm kế toán thường cung cấp khi bạn chọn “Xuất dữ liệu”. Với sao kê PDF hoặc ảnh
              chụp bảng kê, bạn nên tải lại file JSON/XML từ ngân hàng, hoặc dùng một công cụ nhận
              dạng tài liệu để chuyển PDF sang bảng trước. BinnaKit không đọc PDF và không gửi file
              lên máy chủ, nên bạn không cần lo dữ liệu tài chính bị lộ trong quá trình chuyển đổi.
            </p>

            <h3>Dữ liệu tài chính của bạn được xử lý ở đâu?</h3>
            <p>
              Toàn bộ việc đọc file, làm phẳng dữ liệu và tạo Excel diễn ra ngay trong trình duyệt
              trên máy bạn. Trang không có chức năng tải file lên máy chủ, không lưu lịch sử giao
              dịch và không yêu cầu đăng nhập. Khi bạn đóng tab, nội dung file cũng biến mất khỏi
              bộ nhớ trình duyệt. Bạn có thể ngắt mạng sau khi trang tải xong để kiểm tra: công cụ
              vẫn hoạt động bình thường.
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

        <section className="mx-auto mt-10 max-w-4xl rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <div className="flex justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-emerald-700">
              <FileSpreadsheet className="h-6 w-6" aria-hidden="true" />
            </span>
          </div>
          <h2 className="mt-3 text-lg font-bold text-emerald-950">
            Chuyển file giao dịch của bạn thành bảng ngay
          </h2>
          <p className="mx-auto mt-1 max-w-xl text-sm leading-6 text-emerald-800">
            Dán JSON/XML hoặc tải file ở phía trên. Bấm “Dùng thử JSON ngân hàng mẫu” nếu bạn muốn
            xem trước cách công cụ tách thông tin tài khoản và từng giao dịch.
          </p>
          <a
            href="#bat-dau"
            className="focus-ring mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Chuyển dữ liệu tài chính sang Excel
          </a>
        </section>
      </div>
    </>
  );
}

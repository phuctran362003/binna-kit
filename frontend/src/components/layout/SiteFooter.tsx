import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { ShieldCheck } from "@/components/icons/HandIcons";
import { SITE } from "@/lib/site";
import { TOOLS } from "@/lib/tools";

export function SiteFooter() {
  const year = new Date().getFullYear();
  const availableTools = TOOLS.filter((tool) => tool.available);

  return (
    <footer className="mt-16 border-t border-brand-950 bg-brand-950 text-brand-100">
      <div className="container-page grid gap-10 py-12 md:grid-cols-3">
        <div>
          <div className="rounded-2xl bg-white/95 p-3">
            <Logo markClassName="h-9 w-9" showTagline />
          </div>
          <p className="mt-4 max-w-sm text-sm leading-6 text-brand-100/80">
            Bộ công cụ văn phòng &amp; kế toán Việt. Xử lý ngay trên trình duyệt, không lưu dữ liệu
            lên máy chủ.
          </p>
        </div>

        <div>
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-400" aria-hidden="true" />
            Công cụ đã có
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            {availableTools.map((tool) => (
              <li key={tool.slug}>
                <Link
                  href={`/${tool.slug}`}
                  className="focus-ring rounded text-brand-100/90 transition hover:text-white hover:underline"
                >
                  {tool.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-white">
            <ShieldCheck className="h-4 w-4 text-brand-300" aria-hidden="true" />
            Cam kết của BinnaKit
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-brand-100/85">
            <li>Miễn phí, không cần đăng ký.</li>
            <li>Không gửi file của bạn lên máy chủ.</li>
            <li>Chạy trên Chrome, Edge, Cốc Cốc, Safari.</li>
            <li>
              Góp ý:{" "}
              <a
                href={`mailto:${SITE.email}`}
                className="focus-ring rounded font-semibold text-white hover:underline"
              >
                {SITE.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-brand-100/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE.name}. Công cụ miễn phí cho cộng đồng văn phòng Việt.
          </p>
          <nav aria-label="Thông tin website" className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="/gioi-thieu/" className="focus-ring rounded hover:text-white hover:underline">
              Giới thiệu
            </Link>
            <Link href="/lien-he/" className="focus-ring rounded hover:text-white hover:underline">
              Liên hệ
            </Link>
            <Link
              href="/chinh-sach-bao-mat/"
              className="focus-ring rounded hover:text-white hover:underline"
            >
              Chính sách bảo mật
            </Link>
            <Link
              href="/dieu-khoan-su-dung/"
              className="focus-ring rounded hover:text-white hover:underline"
            >
              Điều khoản sử dụng
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

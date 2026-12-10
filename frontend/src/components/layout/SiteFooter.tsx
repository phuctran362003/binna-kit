import Link from "next/link";
import { Sparkles } from "@/components/icons/HandIcons";
import { SITE } from "@/lib/site";
import { TOOLS } from "@/lib/tools";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="container-page grid gap-10 py-12 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-base font-bold text-slate-900">
              Binna<span className="text-emerald-600">Kit</span>
            </span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500">
            Bộ công cụ nhỏ gọn dành cho kế toán và nhân viên văn phòng Việt Nam. Mọi dữ liệu được xử
            lý ngay trên trình duyệt của bạn, không lưu lại máy chủ.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-900">Công cụ</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {TOOLS.map((tool) => (
              <li key={tool.slug}>
                {tool.available ? (
                  <Link
                    href={`/${tool.slug}`}
                    className="focus-ring rounded text-slate-600 hover:text-emerald-700"
                  >
                    {tool.title}
                  </Link>
                ) : (
                  <span className="text-slate-400">
                    {tool.title} <span className="text-xs">(sắp ra mắt)</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-900">Cam kết của BinnaKit</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>Không cần đăng ký, không thu phí.</li>
            <li>Không gửi file của bạn lên máy chủ.</li>
            <li>Dùng được trên Chrome, Edge, Cốc Cốc, Safari.</li>
            <li>
              Góp ý:{" "}
              <a
                href={`mailto:${SITE.email}`}
                className="focus-ring rounded font-medium text-emerald-700 hover:underline"
              >
                {SITE.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-100">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE.name}. Công cụ miễn phí cho cộng đồng văn phòng Việt.
          </p>
          <p>Dữ liệu của bạn không bao giờ rời khỏi thiết bị.</p>
        </div>
      </div>
    </footer>
  );
}

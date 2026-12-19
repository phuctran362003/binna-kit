# AGENTS.md – BinnaKit

> Trạm tiện ích văn phòng & kế toán thuần Việt. Monorepo: `frontend/` (Next.js SSG, code chính) + `backend/` (ASP.NET Core 9, **không thuộc MVP**). Chiến lược: Client-Side First, UX cho người không rành kỹ thuật, SEO + AdSense.

**Đọc thêm khi cần** (chỉ nạp khi làm việc trong phạm vi đó):
- `frontend/AGENTS.md` — bản đồ code, hợp đồng module, template trang, gotchas. **Bắt buộc đọc trước khi sửa `frontend/`.**
- `backend/AGENTS.md` — chỉ khi đụng `backend/` (mặc định không thêm gì).
- `docs/SRS_BinnaKit_MVP.md` — nguồn sự thật; đọc trước khi làm tool/tính năng mới.

## Cấu trúc repo

- `docs/SRS_BinnaKit_MVP.md` — tính năng, UX, phạm vi MVP.
- `frontend/` — Next.js App Router + TypeScript strict + Tailwind. `public/samples/` (file mẫu), `src/app/` (route SSG), `src/components/` (UI), `src/lib/` (logic thuần).
- `backend/` — tùy chọn, chỉ ở `--profile full`.
- `deploy/` — `nginx/default.conf`, `docker-compose.yml` (VPS 1 vCPU / 2 GB RAM).

## Quy tắc bất biến

1. **100% xử lý tại trình duyệt.** Không API route, không upload, không lưu dữ liệu người dùng (kể cả `localStorage`), không backend/DB/auth. Ngoại lệ duy nhất: công cụ quy đổi tiền tệ được `fetch` bảng tỷ giá công khai (không gửi dữ liệu người dùng, phải có bảng dự phòng).
2. **Batch lớn** (100+ XML, nhiều ảnh): Web Worker hoặc chunk async + progress để UI không đơ.
3. **Logic thuần** (parser, số thành chữ, chuyển mã TCVN3/VNI, format…) nằm trong `frontend/src/lib/`, không import React/DOM, ưu tiên hàm thuần dễ test.
4. **Không hiển thị lỗi kỹ thuật thô** (`SyntaxError`, `error.message`, stack trace, mã lỗi). File lỗi thì bỏ qua, vẫn xử lý file hợp lệ, báo tên file + lý do bằng tiếng Việt.
5. UI copy/thông báo: tiếng Việt tự nhiên. Identifier/comment/commit: tiếng Anh.

## UX bắt buộc cho mọi tool

- Dropzone/ô nhập ngay trên màn hình đầu (above the fold). Ẩn cấu hình kỹ thuật; mặc định Unicode, `DD/MM/YYYY`, VND `12.500.000`.
- Nhận `.zip` (giải nén bằng `jszip`); hỗ trợ dán trực tiếp từ Excel (`Ctrl+V`).
- Nút **"Dùng thử dữ liệu mẫu"** (dữ liệu Việt thực tế, 1 click, không cần file thật).
- Nút tải **"Tải file Excel (.xlsx)"** màu `bg-emerald-600 hover:bg-emerald-700`.
- Nút **"Copy bảng để dán vào Excel"** (TSV sạch) + toast `"Đã copy! Mở Excel và bấm Ctrl + V để dán"`.
- Trust badge gần vùng upload: `"100% xử lý tại trình duyệt – Không gửi dữ liệu lên mạng"`.

## SEO & AdSense

- Slug tiếng Việt không dấu, kebab-case (vd `/doc-xml-hoa-don-ra-excel`, `/doi-so-thanh-chu`).
- Mỗi trang tool: `metadata` tĩnh (title, description, OpenGraph) + JSON-LD `SoftwareApplication` & `FAQPage`; 500–800 từ hướng dẫn + FAQ.
- `<AdSlot />`: luôn có `min-height` (CLS = 0), cách nút hành động (`Upload`, `Tải Excel`, `Copy`) ≥ 24px.

## Thư viện được duyệt (client-side)

`fast-xml-parser` / `DOMParser` · `jszip` · `exceljs` / `xlsx` (SheetJS) · `browser-image-compression` · `pdf-lib` · Canvas. Icon dùng bộ nội bộ `HandIcons` (hạn chế thêm `lucide-react`).

## Trước khi báo xong

- `cd frontend && npm run typecheck && npm run build` sạch, tạo `out/` (static export).
- Tool chạy offline (trừ fetch tỷ giá), có nút mẫu, Copy dán ra cột đúng, không lộ lỗi thô, không có `app/api/*`.

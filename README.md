# BinnaKit – Trạm Tiện Ích Văn Phòng & Kế Toán Thuần Việt

Bộ công cụ web miễn phí giúp nhân viên kế toán, HR và văn phòng xử lý hóa đơn, bảng tính, JSON/XML và ảnh hồ sơ ngay trên trình duyệt — **không đăng ký, không cài đặt, không gửi dữ liệu lên máy chủ**.

- **Kiến trúc:** Client-Side First + Static Site Generation (Next.js static export)
- **Mô hình:** SEO + Google AdSense, chi phí hạ tầng tối thiểu (VPS 1–2 vCPU / 2 GB RAM + Cloudflare)
- **Ngôn ngữ:** Giao diện tiếng Việt, tối ưu cho người dùng không rành kỹ thuật

## Công cụ hiện có

| # | Công cụ | Route | Trạng thái |
|---|---------|-------|-----------|
| 1 | Gộp hóa đơn XML/ZIP → bảng kê Excel | `/doc-xml-hoa-don-ra-excel/` | ✅ Hoạt động |
| 2 | Đổi số tiền thành chữ (Việt – Anh) | `/doi-so-thanh-chu/` | ✅ Hoạt động |
| 3 | Làm sạch dữ liệu Excel (TCVN3/VNI, ngày, SĐT, MST) | `/chuan-hoa-du-lieu-excel/` | ✅ Hoạt động |
| 4 | Chuyển JSON/API → Excel/CSV | `/cong-cu/json-sang-excel/` | ✅ Hoạt động |
| 5 | Quy đổi tiền tệ (15 đồng tiền, tỷ giá tự cập nhật) | `/quy-doi-tien-te/` | ✅ Hoạt động |
| 6 | Dữ liệu tài chính & giao dịch (JSON/XML/CAMT) → Excel | `/cong-cu/du-lieu-tai-chinh-sang-excel/` | ✅ Hoạt động |
| 7 | Nén & cắt ảnh hồ sơ + gộp PDF | `/nen-anh-nop-ho-so/` | 🚧 Sắp ra mắt |

Các trang thông tin: `/gioi-thieu/`, `/lien-he/`, `/chinh-sach-bao-mat/`, `/dieu-khoan-su-dung/`.

### Điểm chung của mọi công cụ

- **Xử lý 100% tại trình duyệt** – file người dùng chỉ được đọc trong RAM, không upload, không lưu `localStorage`.
- **Nhận `.zip`** (tự giải nén bằng JSZip) và **dán trực tiếp từ Excel** (`Ctrl + V`).
- Nút **"Dùng thử dữ liệu mẫu"** 1 click, không cần file thật.
- Xuất **Excel `.xlsx`** (có định dạng), **Copy bảng dán vào Excel** (TSV sạch), có nơi hỗ trợ **CSV UTF-8 BOM**.
- File lỗi/không liên quan bị bỏ qua kèm tên file + lý do bằng tiếng Việt; file hợp lệ vẫn được xử lý.
- Không hiển thị lỗi kỹ thuật thô (`SyntaxError`, stack trace, mã lỗi).
- Ngoại lệ mạng duy nhất: công cụ quy đổi tiền tệ tải bảng tỷ giá công khai (không gửi dữ liệu người dùng, có bảng dự phòng khi mất mạng).

## Công nghệ

- **Next.js 15** (App Router) + **React 19** + **TypeScript strict** + **Tailwind CSS 3**
- Static export (`output: "export"`, `trailingSlash: true`) → thư mục `out/`, Nginx phục vụ trực tiếp
- Thư viện client-side: `fast-xml-parser`, `jszip`, `exceljs`
- SEO: metadata tĩnh, OpenGraph, JSON-LD (`SoftwareApplication`, `FAQPage`), `sitemap.xml`, `robots.txt`
- `backend/` (ASP.NET Core) là tùy chọn, **không thuộc MVP** — frontend phải chạy đầy đủ khi không có backend

## Cấu trúc repo

```text
binna-kit/
├── docs/
│   └── SRS_BinnaKit_MVP.md     # Đặc tả yêu cầu phần mềm (nguồn sự thật)
├── frontend/                   # Toàn bộ ứng dụng web (Next.js SSG)
│   ├── public/samples/         # Dữ liệu mẫu cho nút "Dùng thử"
│   ├── src/app/                # Route từng công cụ + trang thông tin + SEO
│   ├── src/components/         # UI dùng chung (Dropzone, AdSlot, bảng, FAQ…)
│   ├── src/lib/                # Logic thuần (parser, chuyển mã, xuất Excel…)
│   └── README.md               # Chi tiết từng module & công cụ
├── backend/                    # Tùy chọn – không thuộc MVP
├── AGENTS.md                   # Quy tắc bất biến & hướng dẫn phát triển
└── frontend/AGENTS.md          # Bản đồ code frontend, template trang, checklist
```

## Chạy nhanh

Yêu cầu: Node.js 20+ và npm.

```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
```

Các lệnh khác:

```bash
npm run typecheck  # tsc --noEmit (strict)
npm run build      # next build → tạo thư mục out/
npm run start      # serve thử thư mục out/ (npx serve)
```

## Cấu hình môi trường

Sao chép `frontend/.env.example` thành `frontend/.env.local` khi cần đổi domain (chỉ dùng lúc build, không chứa secret):

| Biến | Mặc định | Mô tả |
|------|----------|-------|
| `NEXT_PUBLIC_SITE_URL` | `https://binnakit.vn` | Domain dùng cho canonical, OpenGraph, sitemap |
| `NEXT_PUBLIC_BASE_PATH` | (trống) | Chỉ đặt khi deploy dưới thư mục con |

## Triển khai

```bash
cd frontend
npm run build
# Deploy nội dung thư mục frontend/out lên Nginx (hoặc CDN tĩnh)
```

Không cần server ứng dụng, API hay database. Có thể đặt sau Cloudflare Cache để phục vụ hàng chục nghìn lượt truy cập/ngày trên VPS nhỏ.

## Đóng góp & phát triển

Trước khi sửa code, đọc theo thứ tự:

1. [`AGENTS.md`](AGENTS.md) – quy tắc bất biến, UX bắt buộc, SEO, thư viện được duyệt
2. [`docs/SRS_BinnaKit_MVP.md`](docs/SRS_BinnaKit_MVP.md) – phạm vi tính năng & yêu cầu
3. [`frontend/AGENTS.md`](frontend/AGENTS.md) – bản đồ code, hợp đồng module, recipe thêm tool mới
4. [`frontend/README.md`](frontend/README.md) – mô tả chi tiết từng công cụ

Điều kiện hoàn thành trước khi báo xong:

- `cd frontend && npm run typecheck && npm run build` sạch, sinh `out/`
- Không thêm `app/api/*`, không gửi file/dữ liệu người dùng ra mạng, không lưu `localStorage`
- Tool có nút dữ liệu mẫu, Copy dán ra cột đúng, không lộ lỗi thô

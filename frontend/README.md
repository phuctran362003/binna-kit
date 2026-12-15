# BinnaKit – Frontend

Next.js (App Router) + TypeScript + Tailwind CSS, xuất tĩnh hoàn toàn (`output: "export"`).
Toàn bộ công cụ chạy 100% trong trình duyệt, không có API/backend call. Ngoại lệ duy nhất: công cụ quy
đổi tiền tệ tải bảng tỷ giá từ nguồn công khai (không gửi dữ liệu người dùng, có bảng dự phòng).

## Lệnh thường dùng

```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # kiểm tra TypeScript strict
npm run build      # tạo thư mục out/ để Nginx phục vụ
```

## Cấu trúc

```text
frontend/
├── public/samples/                  # 3 hóa đơn XML mẫu cho nút "Dùng thử"
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Trang chủ lưới công cụ + tìm kiếm + tab
│   │   ├── doc-xml-hoa-don-ra-excel/ # Công cụ 1
│   │   ├── doi-so-thanh-chu/        # Công cụ 2
│   │   ├── chuan-hoa-du-lieu-excel/ # Công cụ 3
│   │   ├── cong-cu/json-sang-excel/ # Công cụ 4
│   │   ├── quy-doi-tien-te/         # Công cụ 5
│   │   ├── cong-cu/du-lieu-tai-chinh-sang-excel/ # Công cụ 6
│   │   ├── sitemap.ts, robots.ts    # SEO kỹ thuật (xuất tĩnh)
│   │   └── layout.tsx, globals.css
│   ├── components/
│   │   ├── ads/AdSlot.tsx           # Khung quảng cáo min-height chống CLS
│   │   ├── home/ToolExplorer.tsx    # Tìm kiếm + lọc công cụ
│   │   ├── layout/                  # Header, Footer
│   │   ├── seo/JsonLd.tsx
│   │   ├── tools/                   # Dropzone, SampleDataButton, Copy..., Excel...
│   │   └── ui/TrustBadge.tsx
│   └── lib/
│       ├── invoice/                 # Parser XML, đọc ZIP, TSV, xuất Excel
│       ├── clean/                   # Làm sạch bảng, bảng mã TCVN3/VNI, đọc .xlsx
│       ├── words/                   # Đổi số thành chữ hàng loạt, xuất Excel
│       ├── json/                    # Dữ liệu mẫu, FAQ và xuất Excel cho công cụ JSON
│       ├── finance/                 # Parser JSON/XML giao dịch, làm phẳng, TSV/CSV, xuất Excel
│       ├── currency/                # Tỷ giá tham khảo, quy đổi, định dạng, xuất Excel
│       ├── jsonToTableParser.ts     # Làm phẳng JSON, tách chi tiết, TSV/CSV
│       ├── number-to-words.ts       # Đọc số tiền tiếng Việt / Anh
│       ├── format.ts                # Tiền VND, ngày DD/MM/YYYY, parse số/ngày
│       ├── download.ts              # Tải file, copy clipboard, asset path
│       ├── site.ts, tools.ts        # Cấu hình site & danh mục công cụ
│       └── cn.ts
```

## Biến môi trường

Sao chép `.env.example` thành `.env.local` khi cần đổi domain:

- `NEXT_PUBLIC_SITE_URL`: domain thật, dùng cho canonical/OpenGraph/sitemap.
- `NEXT_PUBLIC_BASE_PATH`: chỉ đặt khi deploy dưới thư mục con.

## Công cụ 1 – Gộp hóa đơn XML ra Excel

- Nhận nhiều file `.xml`, file nén `.zip` (tự giải nén bằng JSZip) và cả thư mục kéo thả.
- Đọc theo cấu trúc hóa đơn điện tử Nghị định 123/2020 – Thông tư 78/2021, chấp nhận khác biệt
  nhỏ về tên thẻ giữa các nhà cung cấp, hỗ trợ UTF-8/UTF-16.
- Bỏ qua file lỗi kèm lý do tiếng Việt, vẫn xử lý các file hợp lệ; tự loại hóa đơn trùng.
- Đọc theo từng đợt nhỏ để UI không đơ với hàng trăm file.
- Xuất `.xlsx` có tiêu đề, kẻ khung, định dạng số, dòng tổng cộng; copy TSV dán thẳng vào Excel.

## Công cụ 2 – Đổi số tiền thành chữ

- Đọc số theo quy ước kế toán Việt Nam: “lẻ”, “mốt”, “lăm”, “tư”, nhóm “không trăm” ở giữa.
- Hỗ trợ tiếng Việt và tiếng Anh, đơn vị VNĐ / USD / EUR, tùy chọn viết hoa chữ đầu và thêm “chẵn”.
- Nhập một số xem ngay câu chữ, hoặc dán cả cột từ Excel để đổi hàng loạt.
- Copy câu chữ / copy bảng TSV / tải Excel có cột số tiền và cột bằng chữ.
- Có ví dụ nhanh và nút “Dùng thử 7 số tiền mẫu”.

## Công cụ 3 – Làm sạch dữ liệu Excel

- Dán bảng từ Excel (tự nhận dấu phân cách tab/`;`/`,`) hoặc tải file `.xlsx` / `.csv`.
- Tự nhận diện bảng mã TCVN3 và VNI để chuyển về Unicode, không làm hỏng ô đã đúng.
- Chuẩn hóa theo tên cột: họ tên, số điện thoại, mã số thuế, ngày tháng về `DD/MM/YYYY`.
- Bỏ khoảng trắng thừa, dòng trống; giữ nguyên dòng tiêu đề (chỉ sửa font/khoảng trắng).
- Tô vàng các ô đã sửa trên màn hình và trong file Excel, kèm sheet “Thay doi” để đối chiếu.
- Copy TSV hoặc tải `.xlsx` đã làm sạch.

## Công cụ 4 – Chuyển JSON và dữ liệu API sang Excel

- Dán JSON trực tiếp hoặc kéo thả file `.json`; tự tìm danh sách chính trong `data`, `items`,
  `results`, `records`, `rows`, `orders`, `invoices`, `danh_sach`, `du_lieu`…
- Hai chế độ: mỗi bản ghi một dòng (trường lồng nhau nối bằng dấu chấm) hoặc tách mảng chi tiết
  (`line_items`, `items`, `details`) thành nhiều dòng để làm PivotTable.
- Chọn/bỏ cột và đổi tiêu đề trước khi tải; cột số giữ đúng kiểu số trong Excel.
- Lỗi cú pháp JSON được báo bằng tiếng Việt kèm dòng, cột và gợi ý sửa.
- Tải `.xlsx`, tải `.csv` (UTF-8 BOM) hoặc copy TSV dán thẳng vào Excel.

## Công cụ 6 – Chuyển dữ liệu tài chính & giao dịch sang Excel

- Dán JSON/XML hoặc kéo thả file `.json`, `.xml`, `.txt` xuất từ ngân hàng, phần mềm kế toán.
- Tự tìm danh sách giao dịch trong `transactions`, `entries`, `payments`, thẻ `Ntry` (CAMT/ISO 20022)
  và gộp nhiều tài khoản/kỳ sao kê lồng nhau.
- Hai cách trình bày: mỗi giao dịch một dòng (lặp thông tin tài khoản) hoặc giữ phân cấp tài khoản.
- Số tiền, số dư được nhận diện thành kiểu số; bút toán `DBIT` trong CAMT được đổi thành số âm.
- Chọn/bỏ cột, đổi tiêu đề, tải `.xlsx`, tải `.csv` (UTF-8 BOM) hoặc copy TSV dán vào Excel.

## Công cụ bổ sung – Quy đổi tiền tệ

- Hỗ trợ 15 đồng tiền: VNĐ, USD, EUR, JPY, KRW, CNY, GBP, AUD, SGD, THB, TWD, HKD, CAD, MYR, CHF;
  mọi cặp tiền quy đổi trực tiếp, không cần đổi trung gian qua USD.
- **Tỷ giá cập nhật tự động, miễn phí**: khi mở trang, công cụ tải bảng tỷ giá công khai, không cần key
  (`src/lib/currency/live-rates.ts`: currency-api qua jsDelivr, dự phòng `open.er-api.com`), cache RAM 30 phút.
  Dòng “Tỷ giá cập nhật” lấy đúng ngày công bố của nguồn, kèm nút “Làm mới tỷ giá”.
- Bảng tỷ giá **dự phòng** đóng gói sẵn trong `src/lib/currency/currencies.ts`, dùng khi mất mạng hoặc
  nguồn ngoài bị chặn — mọi phép tính vẫn chạy bằng TypeScript trong trình duyệt.
- Bật “Dùng tỷ giá tự nhập” để dùng đúng tỷ giá mua/bán hoặc tỷ giá ghi sổ của ngân hàng/công ty;
  tỷ giá tự nhập áp cho cả bảng quy đổi chéo.
- Bảng quy đổi nhanh sang 14 đồng tiền còn lại, có nút copy TSV và tải `.xlsx` kèm nguồn tỷ giá.
- Chỉ bảng tỷ giá được tải về; số tiền, kết quả và file Excel không bao giờ rời khỏi trình duyệt.
- Bảng dự phòng chỉ cần cập nhật khi muốn số liệu khởi điểm mới: sửa `fallbackPerUsd` trong
  `src/lib/currency/currencies.ts` và `STATIC_RATE_DATE` trong `src/lib/currency/rates.ts`, rồi build lại.

## Triển khai tĩnh

```bash
npm run build
# Nội dung cần deploy: frontend/out
```

Có thể phục vụ thử bằng `npx serve out` hoặc trỏ Nginx `root` tới thư mục `out`.

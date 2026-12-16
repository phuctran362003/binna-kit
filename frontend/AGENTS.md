# AGENTS.md — Frontend (`frontend/`)

> File này là bản đồ thực thi: nói rõ code đang ở đâu, luồng dữ liệu nào là bất biến, và cách thêm/sửa một công cụ mà không phá kiến trúc.

## 0. TL;DR cho agent

- Stack: **Next.js 15 (App Router)** + **React 19** + **TypeScript strict** + **Tailwind CSS 3**. Alias `@/*` → `src/*`.
- Toàn bộ app **static export** (`output: "export"`, `trailingSlash: true`). Nginx phục vụ thư mục `out/`.
- **Không fetch, không API route, không server action, không upload.** Mọi file do người dùng chọn chỉ được đọc bằng `File.arrayBuffer()` / `File.text()` trong trình duyệt. **Ngoại lệ duy nhất:** công cụ quy đổi tiền tệ được `fetch()` bảng tỷ giá công khai, miễn phí, không cần key (chỉ tải tỷ giá — không gửi số tiền, file hay bất kỳ dữ liệu người dùng nào) và phải có bảng tỷ giá dự phòng đi kèm.
- Người dùng là kế toán/văn phòng **non-tech**. UI tiếng Việt tự nhiên, không lộ thuật ngữ và không lộ lỗi thô.
- Mỗi công cụ phải có: Dropzone → "Dùng thử dữ liệu mẫu" → bảng xem trước → **Tải Excel (.xlsx)** + **Copy dán vào Excel** → thông báo lỗi thân thiện → trust badge.
- Trước khi báo xong: chạy `npm run typecheck` và `npm run build` trong `frontend/`.

## 1. Trạng thái 7 công cụ MVP

| # | Công cụ | Route | Trạng thái |
|---|---------|-------|-----------|
| 1 | Gộp hóa đơn XML/ZIP ra Excel | `/doc-xml-hoa-don-ra-excel/` | ✅ Đã có |
| 2 | Đổi số tiền thành chữ (Việt–Anh) | `/doi-so-thanh-chu/` | ✅ Đã có |
| 3 | Làm sạch dữ liệu Excel (TCVN3/VNI) | `/chuan-hoa-du-lieu-excel/` | ✅ Đã có |
| 4 | JSON/API sang Excel | `/cong-cu/json-sang-excel/` | ✅ Đã có |
| 5 | Quy đổi tiền tệ (tỷ giá tự động từ nguồn công khai + bảng dự phòng) | `/quy-doi-tien-te/` | ✅ Đã có |
| 6 | Dữ liệu tài chính & giao dịch sang Excel | `/cong-cu/du-lieu-tai-chinh-sang-excel/` | ✅ Đã có |
| 7 | Nén & cắt ảnh hồ sơ + gộp PDF | `/nen-anh-nop-ho-so/` | 🚧 Chưa làm — card đang `available: false` trong `src/lib/tools.ts` |

Khi làm công cụ 7: tạo route mới, đặt `available: true`, thêm vào `src/app/sitemap.ts`, dùng `browser-image-compression` + Canvas + `pdf-lib` (cài thêm dependency), và tuân thủ đúng checklist ở mục 7.

## 2. Quy tắc bất biến (đừng vi phạm)

**ĐƯỢC:**
- Thêm hàm thuần vào `src/lib/**` rồi gọi từ client component.
- Dùng `"use client"` cho component có state/event/setTimeout/File API.
- Import ExcelJS **động** (`await import("exceljs")`) bên trong hàm export, như hiện tại, để giảm bundle ban đầu.
- Dùng `cn()` từ `@/lib/cn`, các helper format từ `@/lib/format`.
- Icon lấy từ `@/components/icons/HandIcons` (bộ icon SVG nội bộ). Không tự thêm `lucide-react` trừ khi thật cần và đã thống nhất.

**KHÔNG:**
- Không tạo `app/api/*`, không `fetch()` tới backend, không gửi file qua mạng dưới bất kỳ hình thức nào.
- Không dùng `next/image` với loader mặc định (đã tắt optimization), không dùng tính năng cần server (middleware, ISR, cookies, headers động).
- Không dùng `localStorage` cho dữ liệu người dùng (MVP không lưu trữ). State chỉ sống trong component.
- Không hiển thị `error.message`, `SyntaxError`, stack trace, mã lỗi kỹ thuật cho người dùng.
- Không dùng `any` tùy tiện; ưu tiên type rõ ràng trong `types.ts` của từng module.
- Không hard-code domain; dùng `SITE.url` / `absoluteUrl()` trong `@/lib/site`.
- Không đặt quảng cáo sát nút hành động; giữ tối thiểu `mt-6` (24px) quanh `AdSlot`.

## 3. Bản đồ thư mục & trách nhiệm

```text
frontend/
├── public/samples/                 # 3 XML hóa đơn mẫu (nút "Dùng thử")
├── src/app/
│   ├── layout.tsx                  # metadata gốc, header/footer
│   ├── page.tsx                    # trang chủ: search + tab + lưới thẻ
│   ├── globals.css                 # Tailwind + .container-page/.focus-ring/.prose-vietnamese
│   ├── sitemap.ts, robots.ts       # SEO tĩnh (force-static)
│   └── <route>/page.tsx            # 1 trang/công cụ: metadata + JSON-LD + guide + FAQ
├── src/components/
│   ├── tools/                      # UI tương tác của từng công cụ (client)
│   │   ├── Dropzone.tsx            # kéo-thả file/thư mục, accessible
│   │   ├── SampleDataButton.tsx    # nút dùng dữ liệu mẫu
│   │   ├── ExcelExportButton.tsx   # nút xanh lá tải .xlsx
│   │   ├── CopyToClipboardButton.tsx # copy TSV + toast tiếng Việt
│   │   └── <Tool>Tool.tsx          # InvoiceTool, CleanExcelTool, NumberToWordsTool, JsonToExcelTool
│   ├── ads/AdSlot.tsx              # khung ads min-height chống CLS
│   ├── seo/JsonLd.tsx              # render JSON-LD
│   ├── ui/TrustBadge.tsx, FaqAccordion.tsx # badge tin cậy, dropdown FAQ accessible
│   │   └── SegmentedControl.tsx, SummaryStats.tsx, OptionChip.tsx, EmptyHint.tsx # UI icon-first dùng chung
│   ├── layout/, home/, icons/
├── src/lib/                        # LOGIC THUẦN — không import React, không đụng DOM*
│   ├── invoice/                    # parse XML, đọc ZIP, sort, TSV, export Excel, FAQ, samples
│   ├── clean/                      # parse bảng, font TCVN3/VNI, normalize, clean-table, export
│   ├── words/                      # batch đổi số, export Excel, FAQ, samples
│   ├── json/                       # samples, FAQ, export Excel
│   ├── finance/                    # parser JSON/XML giao dịch, làm phẳng, TSV/CSV, export Excel
│   ├── currency/                   # currencies, rates (toán quy đổi), live-rates (fetch tỷ giá công khai), export Excel
│   ├── jsonToTableParser.ts        # làm phẳng JSON, explode mảng, CSV/TSV
│   ├── number-to-words.ts          # đọc số tiếng Việt/Anh
│   ├── format.ts                   # tiền VND, ngày DD/MM/YYYY, parse số/ngày, buildTsv
│   ├── download.ts                 # tải blob, copy clipboard, assetPath
│   ├── site.ts, tools.ts, cn.ts
```

\* Ngoại lệ có chủ đích: `download.ts`, `read-invoices.ts` và `currency/live-rates.ts` dùng `Blob`/`File`/`TextDecoder`/`fetch`. Phần còn lại phải thuần để dễ test.

### Luồng dữ liệu chuẩn của một công cụ

```text
File / paste / sample
  → lib/<module> đọc & chuẩn hóa (async, có thể chia chunk)
  → state kết quả trong <Tool>Tool.tsx
  → render bảng xem trước + tổng cộng
  → export:
      • Excel: lib/<module>/export-excel.ts (dynamic import exceljs)
      • Copy:  buildTsv(...) → CopyToClipboardButton
      • CSV:   UTF-8 BOM (chỉ công cụ JSON)
```

### Hợp đồng module quan trọng

- `parseInvoiceXml(xml, sourceFile): InvoiceRecord` — ném `InvoiceParseError` với message **tiếng Việt thân thiện**. Không bao giờ trả record rỗng.
- `processInvoiceFiles(files, { onProgress, chunkDelayMs })` — **không ném lỗi theo từng file**; file lỗi vào `skipped: { fileName, reason }`, file hợp lệ vẫn trả về. Chia chunk (12 file/lượt) + `await` nhả UI. Duplicate được đếm riêng.
- `parsePastedTable(text)` — tự nhận tab/`;`/`,`. `readTableFromFile(file)` cho `.xlsx`/`.csv`.
- `cleanTable(input, DEFAULT_CLEAN_OPTIONS)` — trả `CleanTableResult` gồm dữ liệu mới, danh sách ô đã sửa, thống kê. Excel export tô vàng ô đã sửa + sheet "Thay doi".
- `convertAmountLines(...)` / `amountToWords(...)` — quy ước kế toán Việt: "lẻ", "mốt", "lăm", "tư", nhóm "không trăm".
- `buildJsonTable(value, mode)` / `buildJsonTableData(...)` — `flat` (mỗi bản ghi 1 dòng, key lồng nối bằng dấu chấm, mảng đánh index) hoặc `explode` (mảng chi tiết thành nhiều dòng). Cột số phải giữ kiểu number.
- `parseJsonText(text)` — lỗi trả về thông tin dòng/cột + gợi ý tiếng Việt, không ném `JSON.parse` thô ra UI.
- `format.ts`: `normalizeKey` (bỏ dấu, lowercase, bỏ separator), `parseMoneyValue` (hiểu `1.100.000` và `1,100,000.50`), `parseDateValue` (ISO, `YYYYMMDD`, `DD/MM/YYYY`), `buildTsv`.
- `currency/live-rates.ts`: `fetchLiveRates(force?)` — gọi lần lượt `currency-api` (jsDelivr) rồi `open.er-api.com`, timeout 8 giây/nguồn, cache RAM 30 phút, **không bao giờ ném lỗi**: trả `LiveRateTable | null`. Khi `null`, UI dùng `STATIC_RATES` và hiện cảnh báo nhẹ. Dòng "Tỷ giá cập nhật" lấy `updatedLabel` từ chính nguồn đó (dd/mm/yyyy); chỉ fallback về `STATIC_RATE_DATE` khi không có mạng.

## 4. Quy ước code

- Component: `PascalCase.tsx`, export named (không default) trừ page/layout Next.
- Hàm/lib: `camelCase.ts`, export named, ưu tiên hàm thuần.
- Tên file/route: tiếng Việt không dấu, kebab-case; giữ đúng slug SRS.
- Chuỗi UI: tiếng Việt, xưng "bạn", câu ngắn, không viết tắt kỹ thuật. Comment/identifier: tiếng Anh.
- Class Tailwind: dùng token sẵn có (`container-page`, `focus-ring`, `shadow-card`); màu hành động chính `bg-emerald-600 hover:bg-emerald-700`; chữ tối thiểu `text-sm` (14px) cho bảng dữ liệu.
- Accessibility: mọi control có `aria-label`/text; trạng thái async có `aria-busy`; toast có `role="status" aria-live="polite"`.
- Không thêm thư viện state management; `useState` + `useMemo` là đủ.
- Số tiền luôn format bằng `formatVnd`; ngày bằng `formatDateDdMmYyyy`.

## 5. Thêm một công cụ mới (recipe)

1. **Đăng ký**: thêm entry vào `TOOLS` trong `src/lib/tools.ts` (slug, title, description 1 dòng lợi ích, category, icon, keywords, badge, `available: true`). Nếu cần icon mới, thêm vào `HandIcons.tsx` và mở rộng `ToolIcon`.
2. **Logic thuần**: tạo `src/lib/<module>/` gồm `types.ts`, parser/processor, `samples.ts`, `faq.ts`, `export-excel.ts`.
3. **UI**: tạo `src/components/tools/<Name>Tool.tsx` (`"use client"`), tái sử dụng `Dropzone`, `SampleDataButton`, `ExcelExportButton`, `CopyToClipboardButton`, `TrustBadge`, `AdSlot`.
4. **Trang**: tạo `src/app/<slug>/page.tsx` theo template mục 6.
5. **SEO**: thêm URL vào `src/app/sitemap.ts`; thêm sample vào `public/samples/` nếu là file.
6. **Kiểm tra**: sample chạy được, copy dán ra đúng cột, file lỗi bị bỏ qua kèm tên, `npm run typecheck && npm run build`.

## 6. Template bắt buộc cho trang công cụ

Mỗi `page.tsx` phải có, theo đúng thứ tự:

1. `export const metadata` đầy đủ: title, description, keywords, canonical (`${PAGE_PATH}/`), OpenGraph, Twitter.
2. `<JsonLd>` với `SoftwareApplication` + `FAQPage` (+ `BreadcrumbList` nếu có breadcrumb).
3. Breadcrumb về Trang chủ.
4. `AdSlot variant="leaderboard"` — phía trên tiêu đề, cách xa vùng thao tác.
5. Header: badge "miễn phí/không đăng ký", `H1`, mô tả, 3 gạch đầu dòng lợi ích.
6. Workspace (`id="bat-dau"`) chứa component công cụ.
7. Hướng dẫn 3 bước + 500–800 từ nội dung tiếng Việt hữu ích (dùng `.prose-vietnamese`).
8. `AdSlot variant="in-article"` giữa hướng dẫn và FAQ.
9. FAQ render từ `src/lib/<module>/faq.ts` qua `<FaqAccordion items={...} />` (`src/components/ui/FaqAccordion.tsx`) — item đầu mở sẵn, mỗi lần chỉ mở một câu.
10. CTA cuối trang quay lại `#bat-dau`.

FAQ dùng chung một nguồn cho cả UI và JSON-LD — không viết nội dung hai nơi.

## 7. Checklist UX/SEO trước khi merge

- [ ] Dropzone hiện ngay above-the-fold, hỗ trợ kéo cả thư mục và `.zip` khi phù hợp.
- [ ] Nút "Dùng thử dữ liệu mẫu" hoạt động trong 1 click, không cần file thật.
- [ ] Bảng kết quả có tổng cộng, cột số căn phải, cỡ chữ ≥ 14px.
- [ ] Nút tải Excel màu xanh lá, nhãn rõ "Tải file Excel (.xlsx)".
- [ ] Copy xuất TSV sạch (không tab/xuống dòng trong ô), toast đúng câu hướng dẫn.
- [ ] File lỗi/không liên quan bị bỏ qua, vẫn xử lý file hợp lệ, hiện tên file + lý do tiếng Việt.
- [ ] Không có lời gọi mạng nào (kiểm tra Network tab khi chạy `npm run dev`), trừ bảng tỷ giá công khai của công cụ quy đổi tiền tệ.
- [ ] `AdSlot` có `min-height`, cách nút ≥ 24px.
- [ ] `npm run typecheck` và `npm run build` sạch; `out/` được tạo.

## 8. Lỗi thường gặp & cách tránh

- **Mất số 0 đầu hóa đơn**: `fast-xml-parser` phải để `parseTagValue: false`; số hóa đơn giữ dạng string.
- **XML UTF-16 từ cổng Thuế**: luôn decode qua `decodeXmlBuffer` (xử lý BOM UTF-8/UTF-16LE/BE), không dùng `file.text()` trực tiếp.
- **UI đơ khi 100+ file**: giữ mô hình chunk + `onProgress`; không xử lý tuần tự tất cả trong một microtask.
- **ExcelJS làm bundle phình**: chỉ import động trong `export-excel.ts`; không import ở top-level page.
- **Copy lỗi trên Safari/HTTP**: dùng `copyTextToClipboard` (đã có fallback `execCommand`), không tự gọi `navigator.clipboard` trực tiếp.
- **Sai ngày MM/DD vs DD/MM**: luôn qua `parseDateValue`; hiển thị qua `formatDateDdMmYyyy`.
- **Route tĩnh hỏng khi thiếu dấu `/` cuối**: giữ `trailingSlash: true` và canonical có `/`.
- **Link asset trong `out/`**: dùng `assetPath()` để tôn trọng `NEXT_PUBLIC_BASE_PATH`.

## 9. Lệnh kiểm tra

```bash
cd frontend
npm run typecheck   # tsc --noEmit, strict
npm run build       # next build -> out/ (static export)
npm run dev         # http://localhost:3000
```

Hiện chưa có test runner. Nếu thêm test cho `src/lib`, ưu tiên Vitest + môi trường node, và giữ test cạnh module (`*.test.ts`). Không thêm test cần DOM cho logic thuần.

## 10. Biến môi trường

- `NEXT_PUBLIC_SITE_URL` — domain thật cho canonical/OG/sitemap (mặc định `https://binnakit.vn`).
- `NEXT_PUBLIC_BASE_PATH` — chỉ đặt khi deploy dưới thư mục con.

Cả hai chỉ dùng ở build time. Không thêm secret vào frontend.

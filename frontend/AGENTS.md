# AGENTS.md — Frontend (`frontend/`)

> Bản đồ thực thi: code ở đâu, luồng nào bất biến, cách thêm/sửa tool không phá kiến trúc.
> Quy tắc chung (client-side, UX, SEO) ở `../AGENTS.md` — không lặp lại ở đây.

## 0. TL;DR

- **Next.js 15 (App Router)** + **React 19** + **TypeScript strict** + **Tailwind CSS 3**; alias `@/*` → `src/*`.
- **Static export** (`output: "export"`, `trailingSlash: true`) → `out/`, Nginx phục vụ.
- Không fetch/API route/server action/upload (ngoại lệ duy nhất: bảng tỷ giá công khai của tool quy đổi tiền tệ, có bảng dự phòng). File người dùng chỉ đọc bằng `File.arrayBuffer()` / `File.text()` trong trình duyệt.
- Xong việc: chạy `npm run typecheck` và `npm run build` trong `frontend/`.

## 1. Trạng thái 7 công cụ MVP

| # | Công cụ | Route | Trạng thái |
|---|---------|-------|-----------|
| 1 | Gộp hóa đơn XML/ZIP → Excel | `/doc-xml-hoa-don-ra-excel/` | ✅ |
| 2 | Đổi số tiền thành chữ (Việt–Anh) | `/doi-so-thanh-chu/` | ✅ |
| 3 | Làm sạch Excel (TCVN3/VNI) | `/chuan-hoa-du-lieu-excel/` | ✅ |
| 4 | JSON/API → Excel | `/cong-cu/json-sang-excel/` | ✅ |
| 5 | Quy đổi tiền tệ | `/quy-doi-tien-te/` | ✅ |
| 6 | Dữ liệu tài chính & giao dịch → Excel | `/cong-cu/du-lieu-tai-chinh-sang-excel/` | ✅ |
| 7 | Nén/cắt ảnh hồ sơ + gộp PDF | `/nen-anh-nop-ho-so/` | 🚧 chưa làm (`available: false` trong `src/lib/tools.ts`) |

Tool 7: tạo route mới, `available: true`, thêm `src/app/sitemap.ts`, dùng `browser-image-compression` + Canvas + `pdf-lib`, theo checklist mục 7.

## 2. Bất biến (frontend)

**ĐƯỢC:** thêm hàm thuần vào `src/lib/**`; `"use client"` cho component có state/event/File API; `await import("exceljs")` động trong hàm export; `cn()` (`@/lib/cn`), helper format (`@/lib/format`); icon từ `@/components/icons/HandIcons`.

**KHÔNG:**
- `app/api/*`, `fetch()` tới backend, gửi file qua mạng, lưu dữ liệu người dùng (`localStorage`) — state chỉ sống trong component.
- `next/image` loader mặc định, middleware/ISR/cookies/headers động.
- Hiện `error.message`, `SyntaxError`, stack trace, mã lỗi kỹ thuật.
- `any` tùy tiện — type rõ ràng trong `types.ts` của module.
- Hard-code domain — dùng `SITE.url` / `absoluteUrl()` (`@/lib/site`).
- Ad sát nút hành động — giữ `mt-6` (24px) quanh `AdSlot`.

## 3. Bản đồ thư mục

```text
public/samples/                 # 3 XML hóa đơn mẫu
src/app/
  layout.tsx, page.tsx, globals.css
  sitemap.ts, robots.ts         # SEO tĩnh (force-static)
  <route>/page.tsx              # metadata + JSON-LD + guide + FAQ
src/components/
  tools/    Dropzone, SampleDataButton, ExcelExportButton, CopyToClipboardButton, <Tool>Tool.tsx
  ads/AdSlot.tsx, seo/JsonLd.tsx, layout/, home/, icons/
  ui/       TrustBadge, FaqAccordion, SegmentedControl, SummaryStats, OptionChip, EmptyHint
src/lib/                        # logic thuần (không React/DOM*)
  invoice/ clean/ words/ json/ finance/ currency/
  jsonToTableParser.ts, number-to-words.ts, format.ts, download.ts, site.ts, tools.ts, cn.ts
```

\* Ngoại lệ có chủ đích: `download.ts`, `read-invoices.ts`, `currency/live-rates.ts` dùng `Blob`/`File`/`TextDecoder`/`fetch`.

**Luồng chuẩn:** input (file/paste/sample) → `lib/<module>` đọc & chuẩn hóa (async, chunk nếu lớn) → state trong `<Tool>Tool.tsx` → bảng xem trước + tổng → export: Excel (`lib/<module>/export-excel.ts`, dynamic import `exceljs`) · Copy (`buildTsv` + `CopyToClipboardButton`) · CSV UTF-8 BOM (chỉ tool JSON).

### Hợp đồng module quan trọng

- `parseInvoiceXml(xml, sourceFile)` → `InvoiceRecord`; ném `InvoiceParseError` message tiếng Việt thân thiện; không trả record rỗng.
- `processInvoiceFiles(files, { onProgress, chunkDelayMs })` — không ném lỗi theo file; file lỗi vào `skipped: { fileName, reason }`, file hợp lệ vẫn trả về; chunk 12 file/lượt + `await` nhả UI; đếm duplicate riêng.
- `parsePastedTable(text)` tự nhận tab/`;`/`,`; `readTableFromFile(file)` cho `.xlsx`/`.csv`.
- `cleanTable(input, DEFAULT_CLEAN_OPTIONS)` → `CleanTableResult` (dữ liệu mới, ô đã sửa, thống kê). Excel tô vàng ô đã sửa + sheet "Thay doi".
- `convertAmountLines(...)` / `amountToWords(...)` — quy ước kế toán Việt: "lẻ", "mốt", "lăm", "tư", nhóm "không trăm".
- `buildJsonTable(value, mode)` / `buildJsonTableData(...)` — `flat` (1 bản ghi/dòng, key lồng nối dấu chấm, mảng đánh index) hoặc `explode` (mảng chi tiết thành nhiều dòng); cột số giữ kiểu number.
- `parseJsonText(text)` — lỗi kèm dòng/cột + gợi ý tiếng Việt, không ném `JSON.parse` thô ra UI.
- `format.ts`: `normalizeKey` (bỏ dấu, lowercase, bỏ separator), `parseMoneyValue` (hiểu `1.100.000` và `1,100,000.50`), `parseDateValue` (ISO, `YYYYMMDD`, `DD/MM/YYYY`), `buildTsv`.
- `currency/live-rates.ts`: `fetchLiveRates(force?)` — thử `currency-api` (jsDelivr) rồi `open.er-api.com`, timeout 8s/nguồn, cache RAM 30 phút, **không bao giờ ném lỗi** → `LiveRateTable | null`. `null` thì UI dùng `STATIC_RATES` + cảnh báo nhẹ. "Tỷ giá cập nhật" lấy `updatedLabel` từ nguồn (dd/mm/yyyy), chỉ fallback `STATIC_RATE_DATE` khi mất mạng.

## 4. Quy ước code

- Component `PascalCase.tsx` export named (trừ page/layout Next); lib `camelCase.ts` export named, ưu tiên hàm thuần.
- File/route: tiếng Việt không dấu, kebab-case, đúng slug SRS.
- Chuỗi UI: tiếng Việt, xưng "bạn", câu ngắn. Comment/identifier: tiếng Anh.
- Tailwind: token sẵn có (`container-page`, `focus-ring`, `shadow-card`); nút chính `bg-emerald-600 hover:bg-emerald-700`; chữ bảng ≥ `text-sm` (14px).
- A11y: mọi control có `aria-label`/text; async có `aria-busy`; toast `role="status" aria-live="polite"`.
- Không thêm state library; `useState` + `useMemo` đủ. Tiền dùng `formatVnd`, ngày dùng `formatDateDdMmYyyy`.

## 5. Recipe thêm tool mới

1. **Đăng ký**: entry trong `TOOLS` (`src/lib/tools.ts`) — slug, title, description 1 dòng, category, icon, keywords, badge, `available: true`. Icon mới thêm vào `HandIcons.tsx` + `ToolIcon`.
2. **Logic thuần**: `src/lib/<module>/` gồm `types.ts`, parser/processor, `samples.ts`, `faq.ts`, `export-excel.ts`.
3. **UI**: `src/components/tools/<Name>Tool.tsx` (`"use client"`), tái dùng `Dropzone`, `SampleDataButton`, `ExcelExportButton`, `CopyToClipboardButton`, `TrustBadge`, `AdSlot`.
4. **Trang**: `src/app/<slug>/page.tsx` theo template mục 6.
5. **SEO**: thêm URL vào `src/app/sitemap.ts`; sample vào `public/samples/` nếu là file.
6. **Kiểm tra**: sample chạy được, copy dán đúng cột, file lỗi bị bỏ qua kèm tên + lý do, `npm run typecheck && npm run build`.

## 6. Template trang công cụ (đúng thứ tự)

1. `export const metadata`: title, description, keywords, canonical (`${PAGE_PATH}/`), OpenGraph, Twitter.
2. `<JsonLd>`: `SoftwareApplication` + `FAQPage` (+ `BreadcrumbList` nếu có breadcrumb).
3. Breadcrumb về Trang chủ.
4. `AdSlot variant="leaderboard"` trên tiêu đề, xa vùng thao tác.
5. Header: badge "miễn phí/không đăng ký", `H1`, mô tả, 3 gạch đầu dòng lợi ích.
6. Workspace `id="bat-dau"` chứa component tool.
7. Hướng dẫn 3 bước + 500–800 từ tiếng Việt hữu ích (`.prose-vietnamese`).
8. `AdSlot variant="in-article"` giữa hướng dẫn và FAQ.
9. FAQ từ `src/lib/<module>/faq.ts` qua `<FaqAccordion items={...} />` — item đầu mở sẵn, mỗi lần mở 1 câu.
10. CTA cuối trang quay lại `#bat-dau`.

FAQ là nguồn chung cho cả UI và JSON-LD — không viết nội dung 2 nơi.

## 7. Checklist trước khi merge

- [ ] Dropzone above-the-fold, kéo được thư mục và `.zip` khi phù hợp; nút mẫu 1 click; badge tin cậy.
- [ ] Bảng kết quả có tổng cộng, cột số căn phải, chữ ≥ 14px; nút Excel xanh lá đúng nhãn; Copy TSV sạch (không tab/xuống dòng trong ô) + toast đúng câu.
- [ ] File lỗi/không liên quan bị bỏ qua, file hợp lệ vẫn xử lý, hiện tên file + lý do tiếng Việt.
- [ ] Không có lời gọi mạng nào (kiểm Network tab), trừ bảng tỷ giá công khai của tool quy đổi tiền tệ.
- [ ] `AdSlot` có `min-height`, cách nút ≥ 24px.
- [ ] `npm run typecheck` và `npm run build` sạch, có `out/`.

## 8. Lỗi thường gặp

- **Mất số 0 đầu hóa đơn**: `fast-xml-parser` để `parseTagValue: false`; số hóa đơn giữ string.
- **XML UTF-16 từ cổng Thuế**: luôn decode qua `decodeXmlBuffer` (BOM UTF-8/UTF-16LE/BE), không dùng `file.text()` trực tiếp.
- **UI đơ khi 100+ file**: giữ mô hình chunk + `onProgress`, không xử lý tuần tự trong một microtask.
- **ExcelJS phình bundle**: chỉ dynamic import trong `export-excel.ts`; không import top-level ở page.
- **Copy lỗi Safari/HTTP**: dùng `copyTextToClipboard` (có fallback `execCommand`), không gọi `navigator.clipboard` trực tiếp.
- **Ngày MM/DD vs DD/MM**: luôn qua `parseDateValue`; hiển thị qua `formatDateDdMmYyyy`.
- **Route tĩnh thiếu `/` cuối**: giữ `trailingSlash: true`, canonical có `/`.
- **Link asset trong `out/`**: dùng `assetPath()` (tôn trọng `NEXT_PUBLIC_BASE_PATH`).

## 9. Lệnh & môi trường

```bash
cd frontend
npm run typecheck   # tsc --noEmit, strict
npm run build       # next build -> out/
npm run dev         # http://localhost:3000
```

Chưa có test runner; nếu thêm test cho `src/lib`: Vitest + môi trường node, test cạnh module (`*.test.ts`), không test cần DOM cho logic thuần.

Env (chỉ build time, không thêm secret): `NEXT_PUBLIC_SITE_URL` (mặc định `https://binnakit.vn`), `NEXT_PUBLIC_BASE_PATH` (chỉ khi deploy dưới thư mục con).

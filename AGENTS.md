# AGENTS.md – BinnaKit Development Guidelines

> **Project:** BinnaKit – Trạm Tiện Ích Văn Phòng & Kế Toán Thuần Việt  
> **Architecture:** Monorepo (`frontend/` Next.js SSG + `backend/` ASP.NET Core 9 Modular Monolith)  
> **Core Strategy:** Client-Side First (100% browser processing), Zero-Friction UX for non-tech office users, SEO & AdSense optimized.

---

## 1. PROJECT CONTEXT & REPOSITORY STRUCTURE

Always read `docs/SRS_BinnaKit_MVP.md` before implementing any new tool or major feature.

```text
binnakit/
├── docs/
│   └── SRS_BinnaKit_MVP.md        # Source of truth for features, UX rules, and MVP scope
├── frontend/                      # Primary codebase (Next.js App Router, TypeScript, Tailwind CSS)
│   ├── public/
│   │   └── samples/               # Sample XML/Excel files for "1-Click Try Sample" buttons
│   ├── src/
│   │   ├── app/                   # SSG tool routes (e.g., /doc-xml-hoa-don-ra-excel)
│   │   ├── components/            # Shared UI (Dropzone, ResultTable, ExcelExportBtn, AdSlot)
│   │   └── lib/                   # Pure client-side parsers, converters, and formatters
├── backend/                       # Optional ASP.NET Core 9 API (Only used in --profile full)
└── deploy/
    ├── nginx/default.conf
    └── docker-compose.yml         # Optimized for 1 vCPU / 2GB RAM VPS
```

### Context files for subfolders

When working inside a subfolder, also read its local instructions **before** editing:

- `frontend/AGENTS.md` — file map, tool contracts, SEO page template, UX checklist, build commands.
- `backend/AGENTS.md` — backend is **not part of MVP**; hard rules forbidding upload endpoints and user-data storage.

---

## 2. NON-NEGOTIABLE ARCHITECTURAL RULES

1. **Client-Side First (Privacy & Zero Server Cost):**
   * All MVP tools (XML invoice parsing, `.zip` extraction, number-to-words conversion, Excel data cleaning, image compression/PDF merging) **MUST execute 100% in the browser** using JavaScript/WebAssembly.
   * **NEVER** create backend upload endpoints for MVP tools. User files must never leave their device.
   * **Allowed exception — public reference data:** the currency converter may `fetch()` a **public, free, key-less exchange-rate table** (e.g. `cdn.jsdelivr.net/npm/@fawazahmed0/currency-api`, fallback `open.er-api.com`). Only the rate table may be requested; never send the user's amount, files, or any other input. A bundled fallback table MUST exist so the tool still works offline or when the network is blocked, and the UI must show the provider's update date.
   * Keep `frontend/` compatible with Next.js Static Export (`output: 'export'`) so Nginx serves static HTML/JS/CSS directly with minimal RAM (<80MB).
2. **No Authentication / No Database for MVP:**
   * Do not implement login, user accounts, or persistent storage. Every tool must be immediately usable upon page load.
3. **Heavy Batch Processing Protection:**
   * When parsing large batches of files (e.g., 100+ XML invoices or multiple high-res images), offload processing to Web Workers or chunked async loops so the browser UI never freezes.

---

## 3. UX/UI STANDARDS FOR NON-TECH OFFICE USERS

Target users are Vietnamese accountants, HR, and office staff (non-tech, >85% on Desktop). Every tool page **MUST** follow these UX rules:

1. **Single-Task Focus (Above the Fold):**
   * Render the primary Dropzone or Input box immediately at the top center of the viewport.
   * Hide technical configurations (UTF-8 encoding, CSV delimiters, XML schemas) by default. Default to Vietnamese standards: Unicode, `DD/MM/YYYY` dates, VND currency formatting (`12.500.000`).
2. **1-Click Sample Data ("Dùng thử dữ liệu mẫu"):**
   * Every tool MUST include a prominent secondary link/button right below the main dropzone that loads realistic Vietnamese sample data (from `frontend/public/samples/` or in-memory mock) so users can see the output in 1 click.
3. **Forgiving Input & Plain-Vietnamese Error Handling:**
   * Always accept `.zip` archives alongside `.xml` files (auto-extract via `jszip`).
   * Support direct pasting from Excel (`Ctrl + V` / `onPaste` tab-separated values).
   * **NEVER** display raw technical errors (`SyntaxError`, `Invalid XML`, `undefined`). If 1 out of 15 files is invalid (e.g., a `.pdf` dropped into an XML tool), skip the invalid file, still process the 14 valid files, and show a friendly Vietnamese notice naming the skipped file.
4. **Familiar Office Actions & Visual Cues:**
   * Primary download button must be Excel Green (`bg-emerald-600 hover:bg-emerald-700`) with clear label: `"Tải file Excel (.xlsx)"`.
   * Always provide a 1-click `"Copy bảng để dán vào Excel"` button that copies TSV/HTML table data to clipboard and shows a toast: `"Đã copy! Mở Excel và bấm Ctrl + V để dán"`.
   * Always display a trust badge near the upload area: `"100% xử lý tại trình duyệt – Không gửi dữ liệu lên mạng"`.

---

## 4. SEO & ADSENSE LAYOUT REQUIREMENTS

1. **URL & Metadata:**
   * Use clean, accent-free Vietnamese slugs (e.g., `/doc-xml-hoa-don-ra-excel`, `/doi-so-thanh-chu`, `/chuan-hoa-du-lieu-excel`, `/nen-anh-nop-ho-so`).
   * Every tool page must export static `Metadata` (Title, Description, OpenGraph) and render JSON-LD structured data (`SoftwareApplication` and `FAQPage`).
2. **Zero-CLS Ad Slots (`<AdSlot />`):**
   * Reserve explicit `min-height` on all advertisement containers to guarantee `CLS = 0`.
   * Keep at least `24px` margin between any ad slot and primary action buttons (`Upload`, `Tải Excel`, `Copy`) to prevent accidental clicks.
   * Place 500–800 words of helpful Vietnamese usage guides and FAQs below the tool workspace to support SEO ranking and natural In-Article ad placement.

---

## 5. CODING CONVENTIONS & TECH STACK

* **Frontend Stack:** Next.js (App Router), TypeScript (strict mode), Tailwind CSS, `lucide-react`.
* **Approved Client-Side Libraries:**
  * XML Parsing: `fast-xml-parser` or native browser `DOMParser`
  * Archive Handling: `jszip`
  * Excel Generation/Parsing: `exceljs` or `xlsx` (SheetJS)
  * Image/PDF Processing: `browser-image-compression`, `pdf-lib`, HTML5 Canvas
* **Code Organization:**
  * Keep pure business logic (parsers, Vietnamese number-to-words rules, TCVN3/VNI to Unicode converters) inside `frontend/src/lib/` as pure, unit-testable TypeScript functions decoupled from React components.
  * Write all UI copy, labels, tooltips, and error messages in natural, polite Vietnamese. Write code identifiers, comments, and commit messages in English.

---

## 6. VERIFICATION CHECKLIST FOR AGENTS

Before marking any task complete, verify:
- [ ] Does `npm run build` succeed cleanly with static export (`output: 'export'`)?
- [ ] Does the tool work offline / without any backend API calls? (The only allowed outbound call is the public exchange-rate table for the currency converter; every computation must still run in the browser and fall back to bundled data.)
- [ ] Is there a working `"Dùng thử dữ liệu mẫu"` button?
- [ ] Does `"Copy để dán vào Excel"` produce clean tab-separated columns when pasted into Excel/Google Sheets?
- [ ] Are all user-facing strings in natural Vietnamese with zero technical jargon?
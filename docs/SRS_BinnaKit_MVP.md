# TÀI LIỆU ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS)
**Dự án:** BinnaKit – Trạm Tiện Ích Văn Phòng & Kế Toán Thuần Việt  
**Phiên bản:** 1.2 (MVP – Minimum Viable Product)  
**Mô hình kinh doanh:** Tối ưu Traffic SEO & Doanh thu Quảng cáo (Google AdSense)  
**Kiến trúc cốt lõi:** Client-Side First (Xử lý 100% tại trình duyệt) + Static Site Generation (SSG)

> **Cập nhật 1.1:** Bổ sung Công cụ 6 – Quy đổi tiền tệ (tỷ giá cập nhật tự động từ nguồn công khai, miễn phí, có bảng dự phòng).
>
> **Cập nhật 1.2:** Bổ sung Công cụ 7 – Chuyển dữ liệu tài chính & giao dịch sang Excel (JSON/XML/CAMT).

---

## 1. TỔNG QUAN DỰ ÁN (PROJECT OVERVIEW)

### 1.1. Mục tiêu sản phẩm
**BinnaKit** là nền tảng web cung cấp bộ công cụ xử lý giấy tờ, số liệu, hóa đơn và hình ảnh tốc độ cao dành riêng cho nhân viên văn phòng, hành chính nhân sự (HR) và kế toán tại Việt Nam. 

Lấy cảm hứng từ sự tinh gọn, trực quan và thao tác tức thì của các bộ công cụ hiện đại (như *JellyKit*), BinnaKit giải quyết triệt để các "nỗi đau" (pain points) lặp lại hàng ngày của dân văn phòng mà **không yêu cầu đăng ký tài khoản, không cần cài đặt phần mềm** và đảm bảo **bảo mật tuyệt đối** nhờ cơ chế xử lý trực tiếp trên trình duyệt người dùng.

### 1.2. Đối tượng người dùng mục tiêu (Target Persona)
* **Chân dung chính:** Nhân viên kế toán, hành chính – nhân sự (HR), thu mua, sale admin, nhân viên văn phòng độ tuổi 22–45 tại Việt Nam.
* **Đặc điểm hành vi:**
  * Sử dụng máy tính (Desktop/Laptop) chiếm >85% thời gian làm việc.
  * Trình độ kỹ thuật ở mức phổ thông (**Non-tech**): Thao tác tốt trên Excel/Word, ngại các thuật ngữ kỹ thuật (UTF-8, Delimiter, XML Schema...), sợ bấm nhầm làm hỏng file gốc hoặc lộ dữ liệu công ty.
  * Máy tính công ty thường bị giới hạn quyền Admin (không tự cài được phần mềm ngoài) hoặc lo ngại virus khi tải công cụ trôi nổi.

### 1.3. Nguyên tắc thiết kế cốt lõi (Core Design Principles)
1. **Zero-Friction UX (Không ma sát):** Mở trang là dùng được ngay trên màn hình đầu tiên (Above the fold). Không popup ép đăng nhập, không đếm ngược chờ tải file.
2. **Client-Side Privacy (Bảo mật tại máy):** Mọi file hóa đơn, bảng lương, hình ảnh đều được xử lý bằng JavaScript/WebAssembly ngay trên RAM trình duyệt, tuyệt đối không gửi dữ liệu về server.
3. **Thân thiện như đồng nghiệp:** Ngôn ngữ thuần Việt, nút bấm to rõ theo màu nhận diện quen thuộc (màu xanh lá cho Excel, xanh dương cho Word/Hành chính), hỗ trợ kéo-thả cả file nén `.zip` hoặc dán trực tiếp từ Excel (`Ctrl + V`).
4. **Hạ tầng siêu nhẹ (Low-Cost Scaling):** Tối ưu để chạy mượt mà trên VPS cấu hình tối thiểu (2 vCPU / 2GB RAM) kết hợp Cloudflare Cache, đảm bảo biên lợi nhuận tối đa từ quảng cáo.

---

## 2. PHẠM VI TÍNH NĂNG MVP (CORE PAIN POINTS)

Giai đoạn MVP tập trung vào **7 nhóm công cụ có lượng tìm kiếm cao nhất và giải quyết trực diện nỗi đau hàng ngày của dân văn phòng Việt Nam**:

### 2.1. Công cụ 1: Đọc & Gộp Hàng Loạt File XML Hóa Đơn Điện Tử ra Excel
* **Nỗi đau:** Kế toán tải hàng chục/hàng trăm file `.xml` hóa đơn (theo Nghị định 123 / Thông tư 78) từ trang Thuế về, nhưng không thể đọc nhanh bằng mắt thường hoặc phải mở từng file để nhập tay vào bảng kê Excel.
* **Yêu cầu chức năng:**
  * **FR-1.1 (Đầu vào đa năng):** Hỗ trợ kéo thả nhiều file `.xml` cùng lúc, kéo thả cả thư mục, hoặc kéo thả trực tiếp file nén `.zip` tải từ cổng Thuế (hệ thống tự động giải nén bằng `JSZip`).
  * **FR-1.2 (Dữ liệu mẫu):** Cung cấp nút *"Dùng thử với 3 hóa đơn mẫu"* để người dùng trải nghiệm ngay trong 1 giây.
  * **FR-1.3 (Trích xuất thông tin chuẩn):** Tự động bóc tách các trường thông tin quan trọng: Ký hiệu hóa đơn, Số hóa đơn, Ngày lập (`DD/MM/YYYY`), Tên đơn vị bán, Mã số thuế người bán, Tên người mua, Tiền hàng chưa thuế, Tiền thuế GTGT, Tổng tiền thanh toán, Trạng thái chữ ký số.
  * **FR-1.4 (Xem trước & Xuất dữ liệu):** Hiển thị bảng xem trước trực quan ngay trên web với dòng tổng cộng tự động. Cho phép tải về file `.xlsx` (định dạng sẵn tiêu đề, kẻ khung, định dạng số) hoặc bấm nút **"Copy bảng để dán vào Excel"** (`Ctrl + V`).
  * **FR-1.5 (Xử lý lỗi thông minh):** Nếu người dùng kéo nhầm file `.pdf` hoặc file lỗi, hệ thống tự động bỏ qua file đó, vẫn xuất kết quả các file hợp lệ và hiển thị thông báo tiếng Việt rõ ràng tên file bị bỏ qua.

### 2.2. Công cụ 2: Đổi Số Tiền Thành Chữ Chuẩn Kế Toán & Song Ngữ (Việt – Anh)
* **Nỗi đau:** Khi làm phiếu thu/chi, hợp đồng, ủy nhiệm chi, dân văn phòng hay viết sai quy tắc chính tả tiếng Việt (nhầm lẫn giữa *"lẻ"* và *"linh"*, *"mươi"* và *"mười"*, *"đồng chẵn"*) hoặc tốn thời gian dịch số tiền sang tiếng Anh chuẩn tài chính.
* **Yêu cầu chức năng:**
  * **FR-2.1 (Chế độ nhập đơn lẻ):** Nhập số tiền (tự động thêm dấu phân cách hàng nghìn khi gõ) -> Hiển thị tức thì (real-time) kết quả chữ tiếng Việt và tiếng Anh.
  * **FR-2.2 (Chế độ xử lý hàng loạt cho Excel):** Cho phép người dùng copy nguyên 1 cột gồm hàng trăm dòng số từ Excel dán vào (`Ctrl + V`) -> Tự động trả về cột chữ tương ứng để copy ngược lại vào Excel chỉ bằng 1 cú click.
  * **FR-2.3 (Tùy chọn đơn vị & quy tắc):** Mặc định đơn vị *Việt Nam Đồng (đồng)*, hỗ trợ chuyển nhanh sang *USD / EUR* và tùy chọn viết hoa chữ cái đầu hoặc thêm chữ *"chẵn"* cuối câu.

### 2.3. Công cụ 3: Chuẩn Hóa & Làm Sạch Dữ Liệu Excel Văn Phòng (1-Click Clean)
* **Nỗi đau:** Dữ liệu xuất từ phần mềm bán hàng, sao kê ngân hàng hoặc file cũ hay bị lỗi định dạng ngày tháng (`MM/DD/YYYY` lẫn lộn `DD/MM/YYYY`), dính khoảng trắng thừa, viết hoa/thường lộn xộn tên khách hàng, hoặc lỗi font chữ cũ (TCVN3 `.VnTime`, VNI-Windows) sang Unicode.
* **Yêu cầu chức năng:**
  * **FR-3.1 (Dán trực tiếp hoặc tải file):** Hỗ trợ dán bảng trực tiếp từ Excel hoặc tải lên file `.xlsx` / `.csv`.
  * **FR-3.2 (Bộ nút làm sạch 1 chạm):**
    * *Chuyển mã font:* Tự động nhận diện và chuyển đổi TCVN3 / VNI sang chuẩn Unicode.
    * *Chuẩn hóa Họ Tên / Tên công ty:* Xóa khoảng trắng thừa hai đầu/giữa từ, viết hoa chữ cái đầu mỗi từ (`nguyễn văn a` $\rightarrow$ `Nguyễn Văn A`).
    * *Chuẩn hóa Số điện thoại & MST:* Tự động thêm số `0` bị mất ở đầu số điện thoại, tách chuỗi số dính liền.
    * *Chuẩn hóa Ngày tháng:* Đưa toàn bộ cột ngày về chuẩn `DD/MM/YYYY`.
  * **FR-3.3 (Xuất kết quả):** Copy trực tiếp bảng đã làm sạch hoặc tải file Excel mới.

### 2.4. Công cụ 4: Nén & Cắt Ảnh Chuẩn Hồ Sơ Hành Chính / Dịch Vụ Công
* **Nỗi đau:** Khi nộp hồ sơ trên Cổng Dịch vụ công Quốc gia, bảo hiểm xã hội, thuế hoặc làm hồ sơ nhân sự, hệ thống thường giới hạn dung lượng ảnh dưới `1MB` hoặc `2MB`, hoặc yêu cầu đúng tỷ lệ ảnh thẻ `3x4`, `4x6`.
* **Yêu cầu chức năng:**
  * **FR-4.1 (Preset theo mục đích thực tế):** Thay vì bắt nhập thông số pixel khó hiểu, cung cấp sẵn các nút chọn theo nhu cầu:
    * *Nộp Dịch vụ công / Thuế (Tự động nén dưới 1MB, giữ rõ nét chữ).*
    * *Gửi Zalo / Email nhanh (Nén nhẹ ~300KB).*
    * *Cắt ảnh thẻ chuẩn 3x4 cm / 4x6 cm.*
  * **FR-4.2 (Xử lý hàng loạt & Gộp PDF):** Cho phép nén nhiều ảnh cùng lúc và có tùy chọn **"Gộp các ảnh thành 1 file PDF"** (cực kỳ hữu ích khi chụp ảnh CCCD 2 mặt hoặc giấy tờ nhiều trang bằng điện thoại gửi lên máy tính).

### 2.5. Công cụ 5: Chuyển JSON & Dữ Liệu API Sang Excel / CSV
* **Nỗi đau:** Kế toán, sale admin và nhân viên văn phòng ngày càng nhận dữ liệu từ API, phần mềm bán hàng hoặc trang quản lý dưới dạng file `.json`. Nội dung JSON có các trường lồng nhau và mảng chi tiết nên không thể đọc, cộng hay lọc trực tiếp bằng mắt; mở bằng Excel cũng không ra bảng.
* **Yêu cầu chức năng:**
  * **FR-5.1 (Đầu vào đa năng):** Hỗ trợ dán trực tiếp nội dung JSON hoặc kéo thả file `.json`. Tự động nhận diện danh sách chính khi JSON được bọc trong các trường quen thuộc như `data`, `items`, `results`, `records`, `rows`, `orders`, `invoices`, `danh_sach`, `du_lieu`.
  * **FR-5.2 (Hai chế độ làm phẳng):**
    * *Mỗi dòng một bản ghi:* Giữ mỗi bản ghi trên một dòng, nối các trường lồng nhau bằng dấu chấm (`customer.name`, `customer.address.city`) và đánh chỉ số cho mảng con (`line_items.0.sku`).
    * *Tách chi tiết thành nhiều dòng:* Nhân bản thông tin bản ghi cha theo từng phần tử của mảng chi tiết (ví dụ mỗi `line_items` thành một dòng) để tính tổng, đếm số lượng hoặc làm PivotTable.
  * **FR-5.3 (Chọn cột & đổi tiêu đề):** Hiển thị danh sách cột để người dùng tick/bỏ tick và sửa tiêu đề trước khi tải. Các cột số được giữ đúng kiểu số trong Excel để tính toán.
  * **FR-5.4 (Xem trước & Xuất dữ liệu):** Bảng xem trước trực tiếp, nút xanh lá **"Tải file Excel (.xlsx)"**, nút **"Tải CSV (.csv)"** có BOM UTF-8 và nút **"Copy bảng dán vào Excel"**.
  * **FR-5.5 (Lỗi JSON thân thiện):** Không hiển thị lỗi kỹ thuật thô. Khi JSON sai cú pháp, chỉ rõ dòng, cột và gợi ý tiếng Việt (thiếu dấu phẩy, thiếu dấu đóng ngoặc, dùng nháy đơn, dấu phẩy thừa…).

### 2.6. Công cụ 6: Quy Đổi Tiền Tệ Nhanh & Bảng Tỷ Giá Tham Khảo
* **Nỗi đau:** Kế toán, thu mua và sale admin thường xuyên phải quy đổi ngoại tệ khi đọc báo giá, hóa đơn dịch vụ nước ngoài, hợp đồng thanh toán bằng USD/EUR hoặc lên dự toán. Các trang quy đổi hiện nay thường nhồi quảng cáo, bắt đăng ký, hoặc gọi API tỷ giá trả phí và không dùng được khi máy công ty chặn mạng ngoài.
* **Yêu cầu chức năng:**
  * **FR-6.1 (Quy đổi trực tiếp mọi cặp tiền):** Hỗ trợ 15 đồng tiền phổ biến: VNĐ, USD, EUR, JPY, KRW, CNY, GBP, AUD, SGD, THB, TWD, HKD, CAD, MYR, CHF. Nhập số tiền (tự thêm dấu phân cách nghìn) và chọn đơn vị nguồn/đích, kết quả hiện tức thì theo tỷ giá chéo, không cần đổi trung gian qua USD.
  * **FR-6.2 (Không gọi API – không mất phí):** Công cụ dùng bảng tỷ giá tham khảo đóng gói sẵn trong mã nguồn, ghi rõ ngày cập nhật. Toàn bộ phép tính chạy bằng TypeScript trên trình duyệt, không phát sinh lời gọi mạng, không cần khóa API và hoạt động cả khi mất mạng.
  * **FR-6.3 (Tỷ giá tự nhập theo ngân hàng):** Cho phép bật “Dùng tỷ giá tự nhập” để gõ đúng tỷ giá mua/bán hoặc tỷ giá ghi sổ của đơn vị. Tỷ giá tự nhập áp cho cả cặp tiền chính lẫn tỷ giá chéo sang các đồng tiền khác trong bảng.
  * **FR-6.4 (Bảng quy đổi & xuất dữ liệu):** Hiển thị bảng quy đổi số tiền đang nhập sang 14 đồng tiền còn lại kèm tỷ giá tương ứng. Hỗ trợ nút **“Copy bảng để dán vào Excel”** (TSV sạch) và **“Tải bảng quy đổi Excel (.xlsx)”** có tiêu đề, kẻ khung, định dạng số, nguồn tỷ giá và ngày cập nhật.
  * **FR-6.5 (Minh bạch & an toàn):** Ghi rõ tỷ giá chỉ mang tính tham khảo và khuyến nghị đối chiếu tỷ giá ngân hàng khi hạch toán. Số tiền người dùng nhập không bao giờ rời khỏi trình duyệt.

### 2.7. Công cụ 7: Chuyển Dữ Liệu Tài Chính & Giao Dịch Sang Excel (JSON/XML)
* **Nỗi đau:** Sao kê ngân hàng, sổ cái, file giao dịch từ cổng thanh toán hoặc phần mềm kế toán thường được xuất ra JSON/XML. Dữ liệu có thông tin tài khoản ở cấp cha và danh sách giao dịch lồng bên trong, nên kế toán không thể lọc, cộng tổng hay đối chiếu trực tiếp; mở bằng Excel cũng không ra bảng.
* **Yêu cầu chức năng:**
  * **FR-7.1 (Đầu vào JSON/XML):** Hỗ trợ dán trực tiếp hoặc kéo thả file `.json`, `.xml`, `.txt` xuất từ ngân hàng, phần mềm kế toán hoặc API giao dịch. Tự nhận diện các danh sách quen thuộc như `transactions`, `entries`, `payments`, `Ntry` (CAMT/ISO 20022) và các tài khoản/kỳ sao kê lồng nhau.
  * **FR-7.2 (Hai cách trình bày):**
    * *Mỗi giao dịch một dòng:* Lặp thông tin tài khoản, tiền tệ, kỳ sao kê trên từng dòng để lọc, cộng tổng và làm PivotTable.
    * *Giữ phân cấp tài khoản:* Ghi thông tin tài khoản một lần ở dòng đầu, liệt kê giao dịch bên dưới như một sao kê; có thể đổi qua lại mà không mất dữ liệu.
  * **FR-7.3 (Chuẩn hóa số tiền):** Nhận diện các trường số tiền, số dư, số lượng và ghi vào Excel dưới dạng số, căn phải, định dạng hàng nghìn. Số tài khoản, mã giao dịch, mã tham chiếu giữ dạng chữ để bảo toàn số 0 ở đầu.
  * **FR-7.4 (Chiều ghi nợ – ghi có):** Với XML CAMT, đọc chỉ tiêu `CdtDbtInd` / `CreditDebitIndicator` và đổi bút toán ghi nợ (`DBIT`/`DR`) thành số âm để cột số tiền phản ánh đúng biến động số dư.
  * **FR-7.5 (Chọn cột & xuất dữ liệu):** Cho phép tick/bỏ cột và đổi tiêu đề trước khi tải. Bảng xem trước trực tiếp, nút xanh lá **"Tải file Excel (.xlsx)"**, nút **"Tải CSV (.csv)"** có BOM UTF-8 và nút **"Copy bảng dán vào Excel"**. File Excel giữ định dạng tiêu đề, kẻ khung, tô dòng phân cấp và ghi chú nguồn.
  * **FR-7.6 (Lỗi thân thiện):** Không hiển thị lỗi kỹ thuật thô. Khi JSON/XML sai cú pháp, báo bằng tiếng Việt kèm gợi ý kiểm tra dấu phẩy, dấu ngoặc hoặc thẻ đóng; khi không tìm thấy danh sách giao dịch, hiển thị cảnh báo rõ ràng và vẫn xử lý dữ liệu hợp lệ.

---

## 3. YÊU CẦU THIẾT KẾ UX/UI CHI TIẾT (NON-TECH OPTIMIZED)

### 3.1. Bố cục trang chủ (Dashboard kiểu JellyKit)
* **Thanh tìm kiếm nhanh ở đầu trang:** Gõ từ khóa đời thường (ví dụ: *"gộp hóa đơn"*, *"số thành chữ"*, *"nén ảnh dưới 1mb"*) để lọc công cụ ngay lập tức.
* **Lưới thẻ công cụ (Tool Cards):**
  * Mỗi công cụ là một thẻ lớn, bo góc mềm mại, có icon nhận diện rõ ràng, tiêu đề ngắn gọn và **1 dòng mô tả lợi ích thực tế** (Ví dụ: *"Kéo thả hàng loạt file XML hoặc ZIP để xuất ngay ra bảng kê Excel"*).
  * Phân nhóm theo 3 tab đơn giản: **Tất cả**, **Kế toán – Hóa đơn**, **Văn phòng – Giấy tờ**.

### 3.2. Bố cục trang chi tiết công cụ & Vị trí đặt Quảng cáo (AdSense Ready)
Thiết kế theo cấu trúc **3 vùng chuẩn SEO & Tối ưu hiển thị quảng cáo** mà không làm phiền người dùng:

1. **Vùng 1 – Khu vực thao tác chính (Above the fold):**
   * Tiêu đề `H1` rõ ràng + Huy hiệu cam kết bảo mật: *"100% xử lý tại trình duyệt – Không lưu dữ liệu của bạn"*.
   * Khung kéo-thả (Dropzone) lớn ở trung tâm + Nút *"Dùng thử dữ liệu mẫu"*.
   * **Vị trí Ads 1:** Banner ngang gọn gàng phía trên tiêu đề (728x90 trên Desktop) hoặc 2 cột **Sticky Sidebar** ở hai bên lề màn hình Desktop (160x600 / 300x600) với khoảng cách an toàn tối thiểu `24px` so với vùng thao tác để tránh bấm nhầm.
2. **Vùng 2 – Bảng kết quả & Nút hành động (Xuất hiện ngay sau khi có dữ liệu):**
   * Bảng dữ liệu rõ ràng, cỡ chữ tối thiểu `14px`, các cột số tiền căn lề phải.
   * Hai nút hành động chính đặt cạnh nhau: Nút xanh lá **"Tải file Excel (.xlsx)"** và nút phụ **"Copy để dán vào Excel"**.
   * **Vị trí Ads 2:** Banner ngang đặt bên dưới khu vực nút tải về.
3. **Vùng 3 – Nội dung hướng dẫn & Hỏi đáp SEO (Below the fold):**
   * Bài hướng dẫn sử dụng 3 bước kèm hình minh họa, giải thích quy định/công thức liên quan và mục Câu hỏi thường gặp (FAQ Schema) giúp lên Top Google.
   * **Vị trí Ads 3:** Quảng cáo trong bài viết (In-article Ads) xen kẽ tự nhiên giữa phần hướng dẫn và FAQ.

---

## 4. KIẾN TRÚC KỸ THUẬT & HẠ TẦNG TRIỂN KHAI

### 4.1. Tech Stack đề xuất
* **Framework Frontend:** Next.js (App Router) cấu hình xuất trang tĩnh (`output: 'export'` hoặc ISR) để tối đa hóa tốc độ tải trang và điểm Core Web Vitals.
* **Styling & UI:** Tailwind CSS + Lucide Icons (giao diện sáng, độ tương phản cao, thân thiện mắt nhìn văn phòng).
* **Thư viện xử lý Client-side (Không cần Backend):**
  * Đọc XML: `fast-xml-parser` hoặc `DOMParser` thuần của trình duyệt.
  * Giải nén ZIP: `jszip`.
  * Đọc & Xuất Excel có định dạng: `exceljs` hoặc `xlsx` (SheetJS).
  * Nén ảnh & Cắt ảnh: `browser-image-compression` + HTML5 Canvas API.
  * Tạo PDF từ ảnh: `pdf-lib`.
  * Quy đổi tiền tệ: bảng tỷ giá dự phòng đi kèm + `fetch` bảng tỷ giá công khai, miễn phí, không cần key (currency-api qua jsDelivr, dự phòng open.er-api.com) và phép chia tỷ giá thuần TypeScript. Chỉ tải tỷ giá, không gửi dữ liệu người dùng.
* **Phân tích & Quảng cáo:** Google Analytics 4 (GA4), Google Search Console, Google AdSense (khai báo trước khung `min-height` cho thẻ chứa Ads để chỉ số CLS = `0`).

### 4.2. Hạ tầng Server & Chi phí vận hành (Minimum Spec)
* **Cấu hình VPS:** 2 vCPU, 2 GB RAM, 20–30 GB NVMe SSD, Ubuntu 22.04 LTS (bật sẵn 2 GB Swap).
* **Web Server:** Nginx phục vụ trực tiếp các file tĩnh HTML/JS/CSS (tiêu thụ < 50 MB RAM).
* **CDN & Bảo mật:** Cloudflare (gói Free) bật Proxy (mây cam) và thiết lập Cache Rules tối đa cho tài nguyên tĩnh, giúp gánh được **20.000+ lượt truy cập/ngày** mà không quá tải VPS.
* **Chi phí API & dịch vụ ngoài:** `0 đồng`. Không dùng API tỷ giá, không dùng dịch vụ trả phí; các công cụ chỉ dùng thư viện mã nguồn mở chạy phía trình duyệt.

---

## 5. YÊU CẦU PHI CHỨC NĂNG (NON-FUNCTIONAL REQUIREMENTS)

* **NFR-1 (Hiệu năng):**
  * Thời gian tải trang đầu tiên (FCP) dưới `1.0 giây` tại Việt Nam.
  * Tốc độ xử lý 100 file XML hóa đơn điện tử ra bảng xem trước dưới `1.5 giây` trên máy tính văn phòng cấu hình trung bình (Core i3/i5, 8GB RAM).
* **NFR-2 (Khả năng tương thích):** Hoạt động ổn định trên Google Chrome, Microsoft Edge, Cốc Cốc và Safari (phiên bản 2 năm gần nhất).
* **NFR-3 (Chuẩn SEO kỹ thuật):**
  * Mỗi công cụ có URL thuần Việt không dấu, ngắn gọn (ví dụ: `/doc-xml-hoa-don-ra-excel`, `/doi-so-thanh-chu`, `/quy-doi-tien-te`, `/chuan-hoa-du-lieu-excel`, `/cong-cu/json-sang-excel`, `/cong-cu/du-lieu-tai-chinh-sang-excel`, `/nen-anh-nop-ho-so`).
  * Tích hợp đầy đủ thẻ Meta Title, Description, OpenGraph, `sitemap.xml`, `robots.txt` và JSON-LD Schema (`SoftwareApplication`, `FAQPage`).

---

## 6. LỘ TRÌNH TRIỂN KHAI MVP (4 TUẦN)

| Giai đoạn | Thời gian | Nội dung công việc trọng tâm | Tiêu chí hoàn thành (DoD) |
| :--- | :--- | :--- | :--- |
| **Tuần 1** | Ngày 1–7 | Dựng khung dự án Next.js SSG, thiết kế Layout chuẩn UX Non-tech, xây dựng **Công cụ 1 (Đọc XML Hóa đơn ra Excel)** & **Công cụ 2 (Đổi số thành chữ)**. | Kéo thả file `.zip`/`.xml` thật của Tổng cục Thuế xuất ra file Excel khớp 100% số liệu. |
| **Tuần 2** | Ngày 8–14 | Xây dựng **Công cụ 3 (Làm sạch dữ liệu Excel)** & **Công cụ 4 (Nén/Cắt ảnh hồ sơ + Gộp PDF)**. Hoàn thiện Trang chủ kiểu lưới thẻ. | Cả 4 công cụ chạy mượt trên Chrome/Edge/Cốc Cốc, có đầy đủ nút "Dữ liệu mẫu" và "Copy 1 chạm". |
| **Tuần 3** | Ngày 15–21 | Viết nội dung SEO (500–800 từ/công cụ), gắn Schema FAQ, tối ưu tốc độ PageSpeed > 95 điểm. Deploy lên VPS + Cloudflare. | Web chạy ổn định trên domain chính thức, submit Sitemap lên Google Search Console. |
| **Tuần 4** | Ngày 22–30 | Chia sẻ công cụ lên các hội nhóm Kế toán/Văn phòng & làm video ngắn demo 15s để kéo traffic đầu tiên. Đăng ký Google AdSense. | Đạt những lượt truy cập tự nhiên đầu tiên và hoàn tất phê duyệt tài khoản AdSense. |

> **Bổ sung bản 1.1:** Công cụ Quy đổi tiền tệ được triển khai cùng đợt với nhóm công cụ kế toán. Công cụ không cần backend và không phát sinh chi phí vận hành; từ bản 1.3 tỷ giá được lấy tự động từ nguồn công khai, miễn phí (có bảng dự phòng đi kèm) nên vẫn không làm thay đổi kiến trúc tĩnh hay tiến độ 4 tuần.
>
> **Bổ sung bản 1.2:** Công cụ Chuyển dữ liệu tài chính & giao dịch sang Excel dùng `fast-xml-parser` và `exceljs` chạy hoàn toàn phía trình duyệt, không thêm endpoint, không lưu dữ liệu và không thay đổi mô hình triển khai tĩnh.
# AGENTS.md — Backend (`backend/`)

> **Trạng thái hiện tại: thư mục `backend/` CHƯA tồn tại và KHÔNG thuộc phạm vi MVP.**
> Đọc theo thứ tự: `AGENTS.md` (root) → `docs/SRS_BinnaKit_MVP.md` → **file này**.
> Nếu bạn được yêu cầu làm một tính năng mà có thể giải quyết ở `frontend/`, hãy dừng lại và làm ở frontend trước.

## 0. Vì sao backend gần như không cần

BinnaKit là **Client-Side First**:

- Mọi file người dùng (XML hóa đơn, Excel, ảnh, JSON) phải được xử lý **100% trong trình duyệt**.
- Website là **static export**, Nginx phục vụ trực tiếp `frontend/out/`.
- Không đăng nhập, không tài khoản, không database, không lưu dữ liệu người dùng.
- Mục tiêu hạ tầng: VPS 1–2 vCPU / 2 GB RAM, < 80 MB RAM cho web server.

Vì vậy mặc định **không thêm endpoint nào**. Chỉ tạo backend khi có yêu cầu rõ ràng và tính năng đó **không thể** chạy client-side (ví dụ: nội dung cần cập nhật tập trung, webhook nhận thông báo vận hành, hoặc health check).

## 1. Quy tắc bất biến (non-negotiable)

**KHÔNG ĐƯỢC:**
- ❌ Tạo endpoint upload/nhận file (XML, ZIP, XLSX, ảnh, PDF, JSON) — dù chỉ để "xử lý giúp".
- ❌ Gửi, log, cache hoặc lưu nội dung file / dữ liệu cá nhân của người dùng.
- ❌ Thêm login, JWT, user table, session, payment, admin CRUD cho MVP.
- ❌ Thêm database/ORM khi chưa có yêu cầu được duyệt.
- ❌ Đặt business logic xử lý hóa đơn/Excel/ảnh ở backend.
- ❌ Proxy hoặc phục vụ file tĩnh của frontend (Nginx lo việc đó).
- ❌ Trả stack trace, exception message thô hoặc lỗi tiếng Anh cho người dùng cuối.

**ĐƯỢC (và chỉ khi thật cần):**
- ✅ `GET /health` (liveness/readiness, không lộ thông tin nội bộ).
- ✅ Endpoint rất nhẹ, không state, không file, có rate limit và validation chặt.
- ✅ Cấu hình CORS chỉ cho đúng domain `https://binnakit.vn` (+ localhost khi dev).

Nếu một endpoint mới khiến phải thêm DB, auth, hoặc upload file → **không làm**, giải thích lại với người dùng.

## 2. Kiến trúc đề xuất (nếu buộc phải dựng)

ASP.NET Core 9 **Modular Monolith**, tối giản, một process:

```text
backend/
├── BinnaKit.Api/
│   ├── Program.cs                 # DI, middleware, CORS, rate limit, health
│   ├── appsettings.json
│   └── Modules/
│       └── <Module>/
│           ├── <Module>Endpoints.cs   # minimal API, map route
│           ├── <Module>Service.cs     # logic nhỏ, thuần, dễ test
│           └── <Module>Contracts.cs   # request/response DTO
├── BinnaKit.Api.Tests/            # xUnit, test service/validation
└── Dockerfile
```

- Một module = một thư mục, tự đăng ký trong `Program.cs`. Không tạo shared "Common" quá sớm.
- Dùng **minimal API** thay vì controller khi module nhỏ; chỉ tách controller nếu thực sự nhiều route.
- DTO là `record`; không trả entity/domain object ra ngoài.

## 3. Quy ước code C#

- `Nullable` bật, `ImplicitUsings` bật, warnings-as-errors nếu build sạch.
- Mọi I/O là `async` và nhận `CancellationToken`; không `.Result`/`.Wait()`.
- Validation ở biên (endpoint), trả `ValidationProblemDetails` hoặc `ProblemDetails` chuẩn RFC 7807.
- Không dùng exception cho luồng điều khiển thông thường.
- Identifier/comment/commit: tiếng Anh. Message trả cho người dùng cuối (nếu có): tiếng Việt tự nhiên, không mã lỗi kỹ thuật.
- Log có cấu trúc (`ILogger`), **không log payload người dùng**, không log PII.
- Cấu hình qua environment variables; không commit secret. Thêm `.env.example` nếu cần.
- Bật rate limiting cho mọi endpoint public; giới hạn body size (`MaxRequestBodySize`) rất nhỏ.
- Không thêm package nặng (ORM, auth server, message bus) nếu không có lý do được ghi trong PR.

## 4. Thêm một module (recipe)

1. Xác nhận tính năng **không thể** làm client-side; ghi lý do ngắn trong PR.
2. Tạo `Modules/<Module>/` với `Contracts`, `Service`, `Endpoints`.
3. Đăng ký DI + `Map<Module>Endpoints()` trong `Program.cs`.
4. Thêm validation, rate limit, CORS áp dụng đúng route.
5. Viết test cho service và happy/error path của endpoint.
6. Cập nhật `deploy/docker-compose.yml` (profile phù hợp) và tài liệu vận hành.
7. Chạy `dotnet build`, `dotnet test`, thử `docker compose up` ở profile backend.

## 5. Triển khai & vận hành

- Frontend tĩnh do **Nginx** phục vụ (root → `frontend/out`). Backend là process riêng, chỉ bind nội bộ.
- Giữ RAM thấp: bật `ServerGarbageCollection=false` (workstation GC) cho VPS nhỏ; không bật metric/telemetry nặng.
- Health check: `GET /health` trả `200` + `{"status":"ok"}`, không chi tiết phiên bản/hạ tầng.
- Log ra stdout để Docker thu gom; không ghi file log trong container.
- Secrets qua env; không bake vào image.
- Nếu backend không chạy, **toàn bộ công cụ vẫn phải hoạt động bình thường**. Không được để frontend phụ thuộc backend.

## 6. Kiểm tra trước khi báo xong

```bash
cd backend
dotnet build
dotnet test
```

- [ ] Không có endpoint upload/file.
- [ ] Không có DB/auth mới ngoài phạm vi được duyệt.
- [ ] Không log dữ liệu người dùng.
- [ ] CORS + rate limit + giới hạn body đã bật.
- [ ] Frontend vẫn build và chạy khi tắt backend.
- [ ] `docs/SRS_BinnaKit_MVP.md` không bị mâu thuẫn (nếu có thay đổi phạm vi, cập nhật SRS trước).

## 7. Khi nào nên từ chối / hỏi lại

Hãy dừng và hỏi người dùng nếu yêu cầu dẫn tới:
- Upload file lên server, xử lý hóa đơn/Excel/ảnh phía server.
- Thêm đăng nhập, phân quyền, lưu lịch sử người dùng.
- Thêm database, cron job, queue.
- Thay đổi kiến trúc static export sang SSR/ISR.

Mặc định đúng cho BinnaKit: **xử lý tại trình duyệt, không backend**.

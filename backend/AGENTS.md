# AGENTS.md — Backend (`backend/`)

> **Thư mục `backend/` CHƯA tồn tại và KHÔNG thuộc MVP.** Nếu yêu cầu có thể giải quyết ở `frontend/`, dừng lại và làm ở frontend trước.
> Đọc theo thứ tự: `AGENTS.md` (root) → `docs/SRS_BinnaKit_MVP.md` → file này.

## Nguyên tắc

BinnaKit là **Client-Side First**: file người dùng xử lý 100% trong trình duyệt; web là static export do Nginx phục vụ (`frontend/out/`); không đăng nhập/tài khoản/DB/lưu dữ liệu; mục tiêu VPS 1–2 vCPU / 2 GB RAM.

Mặc định **không thêm endpoint nào**. Chỉ dựng backend khi được yêu cầu rõ ràng và tính năng **không thể** chạy client-side (vd: nội dung cập nhật tập trung, webhook vận hành, health check).

**KHÔNG ĐƯỢC:**
- Endpoint upload/nhận file (XML, ZIP, XLSX, ảnh, PDF, JSON) — dù chỉ để "xử lý giúp".
- Gửi/log/cache/lưu nội dung file hoặc dữ liệu cá nhân người dùng.
- Login/JWT/user table/session/payment/admin CRUD/DB/ORM khi chưa được duyệt.
- Business logic hóa đơn/Excel/ảnh ở backend; proxy hoặc phục vụ file tĩnh frontend (Nginx lo).
- Trả stack trace/exception message tiếng Anh ra người dùng cuối.

**ĐƯỢC (chỉ khi thật cần):** `GET /health` (`200 {"status":"ok"}`, không lộ thông tin nội bộ); endpoint rất nhẹ, stateless, có rate limit + validation chặt; CORS chỉ `https://binnakit.vn` (+ localhost khi dev).

Nếu endpoint mới kéo theo DB/auth/upload file → **không làm**, giải thích lại với người dùng.

## Kiến trúc (nếu buộc phải dựng)

ASP.NET Core 9 **Modular Monolith**, một process:

```text
backend/
  BinnaKit.Api/
    Program.cs                 # DI, middleware, CORS, rate limit, health
    appsettings.json
    Modules/<Module>/          # <Module>Endpoints.cs (minimal API), <Module>Service.cs, <Module>Contracts.cs
  BinnaKit.Api.Tests/          # xUnit
  Dockerfile
```

- Một module = một thư mục, tự đăng ký trong `Program.cs`; chưa cần shared "Common". Ưu tiên minimal API, chỉ tách controller khi nhiều route. DTO là `record`; không trả entity ra ngoài.

## Quy ước C#

- `Nullable` + `ImplicitUsings` bật; warnings-as-errors nếu sạch.
- I/O `async` + `CancellationToken`; không `.Result`/`.Wait()`.
- Validation ở biên → `ValidationProblemDetails`/`ProblemDetails` (RFC 7807); không dùng exception cho luồng thường.
- Identifier/comment/commit: tiếng Anh. Message cho người dùng: tiếng Việt tự nhiên, không mã lỗi kỹ thuật.
- Log có cấu trúc (`ILogger`) ra stdout; **không log payload người dùng/PII**; không ghi file log trong container.
- Cấu hình qua env, không commit secret (thêm `.env.example` nếu cần); không bake secret vào image.
- Rate limit mọi endpoint public; `MaxRequestBodySize` rất nhỏ; không thêm package nặng (ORM, auth server, message bus) nếu không có lý do ghi trong PR.
- VPS nhỏ: `ServerGarbageCollection=false`, không metric/telemetry nặng; backend bind nội bộ. **Backend tắt thì toàn bộ tool frontend vẫn phải chạy bình thường.**

## Recipe thêm module

1. Xác nhận tính năng **không thể** làm client-side; ghi lý do ngắn trong PR.
2. Tạo `Modules/<Module>/` với `Contracts`, `Service`, `Endpoints`.
3. Đăng ký DI + `Map<Module>Endpoints()` trong `Program.cs`.
4. Thêm validation, rate limit, CORS đúng route.
5. Test service + happy/error path của endpoint.
6. Cập nhật `deploy/docker-compose.yml` (profile phù hợp) + tài liệu vận hành.
7. Chạy `dotnet build`, `dotnet test`, thử `docker compose up` ở profile backend.

## Trước khi báo xong

```bash
cd backend && dotnet build && dotnet test
```

- [ ] Không có endpoint upload/file; không có DB/auth mới ngoài phạm vi duyệt.
- [ ] Không log dữ liệu người dùng; CORS + rate limit + giới hạn body đã bật.
- [ ] Frontend vẫn build và chạy khi tắt backend.
- [ ] Không mâu thuẫn `docs/SRS_BinnaKit_MVP.md` (đổi phạm vi thì cập nhật SRS trước).

## Dừng và hỏi người dùng nếu yêu cầu dẫn tới

Upload file/xử lý phía server · đăng nhập/phân quyền/lưu lịch sử · database/cron/queue · chuyển static export sang SSR/ISR.

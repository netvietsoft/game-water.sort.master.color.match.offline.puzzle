# ADR-002: Lựa Chọn Node.js + TypeScript + SQLite3 (Relational & OLAP) Và Cơ Chế Dò Cổng Tự Động (1000..10000)

- **Mã quyết định:** `ADR-002`
- **Trạng thái:** `APPROVED`
- **Ngày ban hành:** `2026-10-27`
- **Người đề xuất:** `Agent 1 — ARCHITECT`, `Agent 2 — BACKEND`
- **Áp dụng tại:** `CONVERT/Backend/`

---

## 1. Bối Cảnh (Context)

Theo yêu cầu số 5 của Chủ tịch Tony trong `VAN-HANH/Task.txt`:
- Thay thế toàn bộ 13 API/endpoint bên ngoài bằng hệ thống API nội bộ tự dựng tại `CONVERT/Backend/`.
- Sử dụng **TypeScript + Node.js**, tự động kiểm tra và chạy trên cổng trống trong dải `1000 -> 10000`.
- Tích hợp hệ thống quản trị **NextAI Admin CMS** và cơ sở dữ liệu phục vụ cả giao dịch thời gian thực (OLTP) lẫn báo cáo phân tích (OLAP).

---

## 2. Quyết Định Kiến Trúc (Decision)

1. **Nền tảng Máy chủ (`Node.js 20 LTS + TypeScript 5.x + Express`):**
   - Đảm bảo kiểm tra kiểu tĩnh chặt chẽ cho toàn bộ 15 endpoints nội bộ (`/api/v1/health`, `/api/v1/ab/*`, `/api/v1/lwg/*`, `/api/v1/ddf/buckskin`, `/api/v1/upg/config`, `/api/v1/iap/verify`, `/api/v1/cdn/bundles/:key`, `/api/v1/cms/overview`).
2. **Thuật toán Tự Động Dò Cổng Trống (`Auto-Port Discovery 1000..10000`):**
   - Máy chủ thử gắn kết (`net.Server.listen`) vào cổng ưu tiên `4580` (hoặc `process.env.PORT` nếu nằm trong `[1000, 10000]`).
   - Nếu cổng đang được sử dụng bởi tiến trình khác (`EADDRINUSE`), bộ dò tự động quét tuần tự từ `4580` lên `10000` (và từ `1000` đến `4579`) để chọn cổng trống đầu tiên, đồng thời lưu thông tin cổng vào `CONVERT/Backend/data/active_port.json`.
3. **Cơ Sở Dữ Liệu Nhúng Lai (`SQLite3 Relational + OLAP Views`):**
   - Sử dụng SQLite3 không cần cài đặt dịch vụ DB rời bên ngoài, tự động tạo bảng, chỉ mục và các khung nhìn phân tích (`vw_olap_cohort_ltv`, `vw_olap_mode_popularity`, `vw_olap_iap_revenue_summary`) ngay khi khởi động.

---

## 3. Hệ Quả & Lợi Ích (Consequences)

- **Không bao giờ lỗi xung đột cổng (`Zero Port Collision`):** Dù chạy trên máy trạm phát triển có nhiều dịch vụ đang mở, Backend luôn tự tìm được cổng hợp lệ trong dải `1000..10000`.
- **Triển khai một lệnh duy nhất (`Zero External Dependency`):** Không yêu cầu cài đặt máy chủ cơ sở dữ liệu bên ngoài, toàn bộ dữ liệu bền vững nằm gọn trong `CONVERT/Backend/data/`.

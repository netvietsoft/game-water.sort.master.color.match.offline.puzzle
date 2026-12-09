# Docs/Architecture/security.md — KIẾN TRÚC BẢO MẬT, LÀM SẠCH THƯƠNG HIỆU & LOẠI BỎ MÃ ĐỘC HẠI / DRM CŨ

**Phiên bản:** 2.1.2  
**Chủ trì thiết kế:** Agent 1 — ARCHITECT & Agent 9 — SECURITY  

---

## 1. Xử Lý Triệt Để Các Lỗ Hổng Bảo Mật Của Bản Gốc

Qua quá trình phân tích chuyên sâu bản gốc, chúng tôi đã phát hiện nhiều rủi ro bảo mật nghiêm trọng (khóa đối xứng AES-256/128 cứng trong tệp thực thi, khóa dịch vụ bên thứ ba lộ công khai, tệp cấu hình máy trạm phát triển đóng gói nhầm vào APK, và lớp kiểm tra giấy phép gây đóng băng khởi động khi offline). Toàn bộ các vấn đề này được xử lý dứt điểm tại `CONVERT/`:

| # | Rủi Ro Trong Bản Gốc | Giải Pháp Kiến Trúc Bảo Mật Tại `CONVERT/` | Trạng Thái |
| :-: | :--- | :--- | :---: |
| 1 | Lớp bọc DRM kiểm tra bản quyền chặn khởi động ngoại tuyến và làm chậm thời gian mở ứng dụng. | Loại bỏ hoàn toàn khỏi `AndroidManifest.xml` và cây mã nguồn Kotlin; khởi chạy trực tiếp `com.nextai.watersort.master.MainActivity` tốc độ cao. | **Đã Xóa 100%** |
| 2 | Trình làm rối tên ký hiệu gây khó khăn khi bảo trì và kiểm toán mã nguồn. | Tái cấu trúc sang mã nguồn Kotlin 1.9.24 và TypeScript 5.x trong sáng, rõ nghĩa theo chuẩn Clean Architecture. | **Đã Xóa 100%** |
| 3 | Tiền tố 12-byte giả (`UnityFS\0\0\0\0\x05`) gắn tĩnh trên đầu các gói `.ab`. | Viết công cụ giải mã `extract_salted_ab.cjs` gỡ bỏ hoàn toàn 12-byte giả và trích xuất sang JSON chuẩn hóa có kiểm tra mã băm `SHA-256`. | **Đã Chuẩn Hóa** |
| 4 | Lộ khóa đối xứng AES, khóa theo dõi quảng cáo và tệp cấu hình đám mây thừa trong gói cài đặt. | Xóa bỏ 100% khóa cứng bị lộ; thay thế bằng biến môi trường trên máy chủ và **Khóa Quảng Cáo Test Chính Thức (`ca-app-pub-3940256099942544~3347511713`)**. | **Đã Làm Sạch** |
| 5 | Kết nối tới 13 máy chủ bên ngoài không thuộc quyền kiểm soát. | Chuyển hướng 100% lưu lượng về máy chủ nội bộ `CONVERT/Backend` chạy trên cổng trống `1000..10000`. | **Đã Nội Bộ Hóa** |

---

## 2. Các Lớp Phòng Thủ Trên Máy Chủ Nội Bộ (`CONVERT/Backend/`)

1. **Chống SQL Injection (Parameterized Queries 100%):**
   - Toàn bộ truy vấn SQLite3 trong `CONVERT/Backend/src/db.ts` và các bộ định tuyến đều sử dụng câu lệnh chuẩn bị trước (`Prepared Statements` với tham số `?`), tuyệt đối không nối chuỗi SQL trực tiếp từ dữ liệu người dùng.
2. **Bảo vệ Tính Toàn Vẹn Giao Dịch IAP (`Idempotency & Atomic Transactions`):**
   - Mọi yêu cầu tới `POST /api/v1/iap/verify` đều được bọc trong giao dịch cơ sở dữ liệu nguyên tử (`BEGIN IMMEDIATE TRANSACTION ... COMMIT`) kèm ràng buộc `UNIQUE` trên `transaction_id` và `idempotency_key`.
3. **Kiểm Soát Kích Thước Gói Tin & Chống Tấn Công Từ Chối Dịch Vụ Cục Bộ:**
   - Giới hạn kích thước JSON body tối đa `1MB` (`express.json({ limit: '1mb' })`), lọc bỏ ký tự điều khiển nguy hiểm và kiểm tra hợp lệ kiểu dữ liệu đầu vào trước khi ghi vào bảng `telemetry_events`.
4. **Chống Leo Thang Thư Mục Khi Tải Tài Nguyên (`Path Traversal Prevention`):**
   - Endpoint `GET /api/v1/cdn/bundles/:key` chỉ chấp nhận tên khóa khớp biểu thức chính quy `^[a-zA-Z0-9_.-]+$` và xác minh đường dẫn tuyệt đối nằm bên trong thư mục cho phép (`data/clean_bundles` hoặc `data/extracted_assets`).

---

## 3. Cổng Kiểm Toán Tự Động (`verify_brand_and_security.cjs`)

Mọi bản dựng trước khi nghiệm thu đều phải vượt qua kịch bản kiểm toán tự động `CONVERT/scripts/verify_brand_and_security.cjs`, đảm bảo:
- **0 kết quả** khi quét các chuỗi thương hiệu cũ hoặc khóa bí mật cũ trên toàn bộ mã nguồn ứng dụng Android, Web và Backend.
- **100% kết quả hợp lệ** cho việc sử dụng bộ khóa quảng cáo kiểm thử Google AdMob (`ca-app-pub-3940256099942544/*`).

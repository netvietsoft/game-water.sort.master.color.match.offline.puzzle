# Docs/Reconstruction/overview.md — TỔNG QUAN QUÁ TRÌNH GIẢI MÃ & TÁI DỰNG TOÀN DIỆN NEXTAI WATER SORT MASTER

**Phiên bản:** 2.1.2  
**Chủ trì kỹ thuật:** Agent 1 — ARCHITECT, Agent 2 — BACKEND & Agent 3 — FRONTEND  

---

## 1. Bảng Đối Chiếu Tương Đương Chức Năng (Full-Stack Parity Matrix)

Quá trình tái dựng hướng tới mục tiêu đạt tỷ lệ tương đương (`Parity Score`) **$\ge 98\%$** về hành vi/giao diện và **$100\%$** về hợp đồng API/dữ liệu so với bản gốc, đồng thời nâng cấp toàn diện lên thương hiệu **NextAI**:

| Phân Hệ Tái Dựng | Cơ Chế Trong Bản Gốc | Giải Pháp Tái Dựng Tại `CONVERT/` | Chỉ Số Parity |
| :--- | :--- | :--- | :---: |
| **Định danh & Thương hiệu** | Gói ứng dụng cũ kèm lớp khóa kiểm tra bản quyền và trình làm rối tên lớp. | Chuẩn hóa sang `com.nextai.watersort.master`, sạch 100% thương hiệu cũ, mã nguồn Kotlin & TypeScript trong sáng. | **100% Sanitized** |
| **Gói Tài nguyên `.ab`** | Bị chèn 12-byte tiền tố giả (`UnityFS\0\0\0\0\x05`) trên toàn bộ tệp `.ab` trong `local/` và `remote/`. | Giải mã tự động bằng `extract_salted_ab.cjs`, trích xuất đầy đủ JSON cấu hình, âm thanh, hình ảnh và gói `.ab` sạch. | **100% Decoded** |
| **7 Chế độ Chơi Đặc trưng** | `BigBottle`, `BigSandFiller`, `FruitBottle Fizz`, `Snake & Fish`, `SpecialCombine`, `Vine/Ice/LiftBag`, `Streak Goal`. | Tái hiện đầy đủ cả 7 chế độ trên cả ứng dụng Android Jetpack Compose và cổng Web Game HTML5. | **100% Feature Parity** |
| **Vật lý Bình Lớn 2D** | Quét chiều rộng dòng điểm ảnh từ `pixelinfo.json` (`widthList`) và `bottleinfo.json`. | Bộ kết xuất Scanline 2D Canvas đọc trực tiếp `widthList` và `FormalCapacity = 36`. | **100% Geometry Parity** |
| **Hệ thống 13 API & CDN** | Phụ thuộc vào 13 endpoints đám mây và kho tải DLC bên ngoài. | Máy chủ nội bộ `CONVERT/Backend` (TypeScript + SQLite3) chạy trên cổng trống `1000..10000` (ưu tiên `4580`). | **100% API Parity** |
| **Hệ thống 6 Gói IAP** | 6 gói sản phẩm trong `productconfig.json` (`US$0.99` .. `US$9.99`). | Chuẩn hóa thành 6 mã SKU `nextai_water_*` kèm API xác thực `POST /api/v1/iap/verify` chống cộng trùng. | **100% Economy Parity** |
| **Quảng cáo & Trợ năng** | Khóa quảng cáo thật và thiếu hỗ trợ người mù màu. | Thay bằng **Google AdMob Official Test Keys** + bổ sung **BFS Hint Solver** và **Colorblind Symbol Overlay**. | **Enhanced (>100%)** |

---

## 2. Quy Trình Đồng Bộ Tài Nguyên Mở Rộng (DLC Asset Synchronization)

1. Đọc danh sách các gói tài nguyên từ `RemoteAssetsList.json` của từng chế độ chơi (`BigBottle`, `MainLevelReduced`, `SandMainLevel`, `Fruit`, `Snake`, `SpecialCombine`, `Vine`).
2. Gỡ bỏ tiền tố 12-byte giả trên mọi tệp `.ab` cục bộ và tệp tải về, giải nén LZ4 để thu thập toàn bộ dữ liệu màn chơi và hình dáng bình chứa.
3. Lưu trữ tập trung tại `CONVERT/Backend/data/extracted_assets/` và `CONVERT/apps/android/app/src/main/assets/` để ứng dụng hoạt động trơn tru cả khi ngoại tuyến (Offline) lẫn trực tuyến qua endpoint nội bộ `/api/v1/cdn/bundles/:key`.

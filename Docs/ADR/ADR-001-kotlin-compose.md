# ADR-001: Lựa Chọn Kotlin 1.9 + Jetpack Compose + Canvas 2D Cho Ứng Dụng Android NextAI

- **Mã quyết định:** `ADR-001`
- **Trạng thái:** `APPROVED`
- **Ngày ban hành:** `2026-10-27`
- **Người đề xuất:** `Agent 1 — ARCHITECT`, `Agent 11 — DESIGNER`
- **Áp dụng tại:** `CONVERT/apps/android/` (`package com.nextai.watersort.master`)

---

## 1. Bối Cảnh (Context)

Bản ứng dụng gốc được đóng gói từ engine 3D nặng nề (`~99.09 MB` APK) kèm theo các lớp bọc kiểm tra bản quyền và làm rối ký hiệu, trong khi toàn bộ cơ chế gameplay thực chất là kết xuất 2D:
- Các ống nghiệm tiêu chuẩn 4 tầng màu.
- Các bình nghệ thuật điêu khắc (`BigBottle`) sử dụng mảng chiều rộng từng dòng điểm ảnh 2D (`widthList` trong `pixelinfo.json`).
- Các lát trái cây và viên đá lạnh va chạm trong đa giác 2D (`innerPoints` trong `fruitcollider.json`).
- Hệ thống màn hình quản lý chuỗi ngày chơi (`Streak`), cửa hàng (`Shop`), và bảng chọn chế độ chơi.

Chủ tịch Tony yêu cầu tại mục 1 của `Task.txt`: **"Dựng lại game, app bằng Kotlin + Jetpack Compose + tùy chọn tốt nhất"**.

---

## 2. Quyết Định Kiến Trúc (Decision)

Chúng tôi quyết định xây dựng ứng dụng Android hoàn toàn bằng **Native Kotlin 1.9.24 + Jetpack Compose (Material 3)** kết hợp **Compose 2D Canvas Engine tùy chỉnh**:

1. **Tầng Giao Diện & Điều Hướng:** Sử dụng Jetpack Compose khai báo phản ứng (`Reactive Declarative UI`) với hiệu ứng **Glassmorphism**, hỗ trợ mượt mà cả màn hình điện thoại tỷ lệ `9:16`..`20:9` (bao gồm thiết bị mục tiêu **Samsung Galaxy A50**) và máy tính bảng.
2. **Tầng Đồ Họa Chất Lỏng, Cát & Bình Nghệ Thuật (`Compose Canvas`):**
   - Trực tiếp đọc dữ liệu `bottleinfo.json` và `pixelinfo.json` để vẽ từng lát cắt ngang của chất lỏng/cát theo mảng `widthList` ở tốc độ `60 FPS`.
   - Vẽ trực tiếp đường viền sáng mặt nước (`Meniscus color_light`) và biểu tượng trợ năng mù màu (`Colorblind Symbol Overlay`) lên từng tầng màu.
3. **Tầng Âm Thanh & Tài Nguyên:** Tái sử dụng nguyên bản các tệp âm thanh `.ogg/.mp3` và cấu hình JSON đã được giải mã từ các gói `.ab` gốc.

---

## 3. Hệ Quả & Lợi Ích (Consequences)

- **Ưu điểm vượt trội:**
  - Giảm kích thước tệp APK xuống cực nhẹ, thời gian khởi động lạnh (`Cold Start`) dưới `400ms`.
  - Loại bỏ 100% mã nhị phân bị làm rối và DRM cũ, đạt độ sạch thương hiệu tuyệt đối cho `com.nextai.watersort.master`.
  - Dễ dàng kiểm thử tự động trên JVM (Unit Test cho `BFS Solver`, luật rót nước, nạp JSON) và cài đặt trực tiếp qua ADB lên thiết bị thật **Samsung A50**.
- **Rủi ro & Biện pháp giảm thiểu:**
  - Cần đảm bảo độ chính xác của phép nội suy dòng quét `widthList` khi co giãn trên nhiều mật độ điểm ảnh (`dpi`). Giải pháp: chuẩn hóa hệ tọa độ khung vẽ gốc `640x644` của `bottleinfo.json` rồi nhân tỷ lệ đồng nhất (`Uniform Scale Transform`) trên `Canvas`.

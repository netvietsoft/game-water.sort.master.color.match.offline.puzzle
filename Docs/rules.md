# Docs/rules.md — QUY TẮC KỸ THUẬT & TIÊU CHUẨN MÃ NGUỒN TOÀN DỰ ÁN

**Phiên bản:** 2.1.2  
**Áp dụng cho:** Toàn bộ các Agent (`Agent 0` → `Agent 13`) làm việc trên `CONVERT/`

---

## 1. Công Nghệ & Framework Chuẩn

- **Android Native (`apps/android/`):**
  - Ngôn ngữ: **Kotlin 1.9.24** (`jvmTarget = "17"`).
  - Giao diện: **Jetpack Compose** (Material3, Canvas 2D custom rendering cho bình thủy tinh `BigBottle`, hạt cát `SandFiller`, lát trái cây `FruitBottle`, rắn/cá `SnakeFish`).
  - Kiến trúc: **Clean Architecture + MVVM / MVI** (`ui`, `domain`, `data`, `engine`).
  - Package Name gốc sau làm sạch: `com.nextai.watersort.master`.
- **Backend & CMS (`Backend/`):**
  - Runtime: **Node.js 20 LTS** + **TypeScript 5.x**.
  - Framework: **Express.js** + **CORS** + **SQLite3 Relational & OLAP Schema**.
  - Cổng vận hành: Tự động kiểm tra và chạy trên cổng trống trong dải `1000 -> 10000` (ưu tiên `4580`).
- **Web Game Portal (`apps/web/` & `Game-Collection-Catalog/`):**
  - Chuẩn HTML5 Canvas + ES2022 Modules + CSS3 Glassmorphism + Responsive Mobile/Desktop.

---

## 2. Quy Tắc Làm Sạch Thương Hiệu (Brand Sanitization Policy — BẮT BUỘC 100%)

- **CẤM TUYỆT ĐỐI** xuất hiện bất kỳ từ khóa thương hiệu gốc nào trong code, package, class, hàm, biến, comment, cấu hình tại `CONVERT/`:
  - Danh sách từ cấm: `flyfox`, `flyfoxgames`, `litewater`, `lwg`, `bobodoo`, `pairip`, `beebyte`, `water.sort.master.color.match.offline.puzzle`.
- **THAY THẾ BẰNG** hệ nhận diện thương hiệu **NextAI**:
  - `next`, `nextai`, `next.ai`, `nextai.solution`, `nextai.technology`, `nextai.global`, `nextaiglobal`, `nextaitechnology`, `nextaisolution`.

---

## 3. Quy Tắc Quảng Cáo & Khóa Bảo Mật (Test Ad Keys Policy)

- Toàn bộ các khóa quảng cáo trong ứng dụng Android, Backend và Web phải dùng **Khóa Quảng Cáo Test Chính Thức**:
  - **Google AdMob Test App ID:** `ca-app-pub-3940256099942544~3347511713`
  - **AdMob Banner Test ID:** `ca-app-pub-3940256099942544/6300978111`
  - **AdMob Interstitial Test ID:** `ca-app-pub-3940256099942544/1033173712`
  - **AdMob Rewarded Video Test ID:** `ca-app-pub-3940256099942544/5224354917`
  - **AppLovin MAX / Analytics:** Dùng khóa `NEXTAI_TEST_*` sandbox.

---

## 4. Quy Ước Đặt Tên, Comment & Xử Lý Lỗi

- **Tên biến, hàm:** `camelCase`.
- **Tên Class, Interface, Composable:** `PascalCase`.
- **Tên hằng số:** `UPPER_SNAKE_CASE`.
- **Comment / KDoc / JSDoc:** Chỉ bắt buộc cho Public API, thuật toán phức tạp (như quét dòng điểm ảnh `pixelinfo.json`, giải mã `.ab` 12-byte salt, thuật toán giải `BFS GetMinSteps`), và logic bảo mật. Giải thích **WHY**, contract và rủi ro.
- **Xử lý lỗi:** Nếu gặp lỗi, bắt buộc tra cứu [`PROJECT_ERROR.md`](../PROJECT_ERROR.md) trước. Nếu vướng mắc quá 3 lần trên cùng một nguyên nhân, dừng và báo cáo `[NEED_HUMAN_INTERVENTION]`.
- **Trung thực tuyệt đối:** Cấm báo cáo bịa đặt kết quả build/test/thiết bị.

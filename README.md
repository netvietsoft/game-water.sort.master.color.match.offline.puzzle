# NextAI Water Sort Master (`com.nextai.watersort.master`)

> **Tiêu chuẩn Vận hành:** Development Workspace Standard V2.1.2 (`RECONSTRUCTION` + `PRODUCT` Profile)  
> **Thương hiệu Đích:** **NextAI Global / NextAI Technology / NextAI Solution** (`next`, `nextai`, `next.ai`, `nextai.solution`, `nextai.technology`, `nextai.global`)  
> **Phiên bản:** `2.0.0` (Tái dựng 100% từ kiến trúc *LiteWater v1.3.9* — đã loại bỏ hoàn toàn brand gốc & DRM, nâng cấp sang Kotlin Jetpack Compose + Node.js/TypeScript Backend + Multi-Game HTML5 Web Portal)

---

## 1. Giới Thiệu Dự Án & Mục Tiêu

**NextAI Water Sort Master** là hệ sinh thái game giải đố phân loại màu sắc chất lỏng & hạt cát nghệ thuật đa nền tảng, bao gồm:
1. **Ứng dụng Android Native ([`apps/android/`](apps/android/))**: Xây dựng bằng **Kotlin + Jetpack Compose**, tích hợp bộ dựng hình **2D Pixel-Contoured BigBottle (`pixelinfo.json` scanline `widthList`)**, **Rót Cát (`BigSandFiller`)**, **Ly Nước Trái Cây Đá Viên Sủi Bọt (`FruitBottle` + `fruitcollider.json`)**, **Bình Rắn & Cá Bơi (`Snake & Fish`)**, **Bình Ghép Đa Tầng (`SpecialCombineContainer`)**, **Chướng Ngại Vật (`Vine / Ice / LiftBag`)**, và **Chuỗi Ngày Chơi Liên Tiếp (`Streak Goal 7..90 Days`)**.
2. **Hệ thống Backend Nội bộ & CMS ([`Backend/`](Backend/))**: Xây dựng bằng **TypeScript + Node.js + Express + SQLite3 (Relational & OLAP Schema)** chạy trên cổng tự động trong dải `1000..10000` (mặc định `4580`), thay thế hoàn toàn 13 API endpoints bên ngoài, cung cấp kho tải DLC AssetBundles nội bộ và xác thực hóa đơn IAP.
3. **Thư mục Tổng hợp Các Game Riêng ([`Game-Collection-Catalog/`](Game-Collection-Catalog/))**: Đóng gói riêng biệt 3 tựa game Water Sort đã phân tích và chuẩn hóa thương hiệu NextAI.
4. **Cổng Web Game HTML5 Tổng Hợp ([`apps/web/`](apps/web/))**: Chơi trực tiếp cả 3 tựa game & 7 chế độ đặc trưng ngay trên trình duyệt, tích hợp thuật toán giải tối ưu **BFS Hint Solver (`GetMinSteps`)** và lớp phủ **Colorblind Accessibility Symbols**.

---

## 2. Tech Stack

| Tầng Kiến Trúc | Công Nghệ Sử Dụng | Vị Trí Thư Mục |
| :--- | :--- | :--- |
| **Android Client** | Kotlin 1.9.24, Jetpack Compose (Material3, Canvas 2D), Coroutines/Flow, OkHttp/Retrofit | [`apps/android/`](apps/android/) |
| **Backend API & CMS** | Node.js 20, TypeScript 5, Express, SQLite3 (`better-sqlite3` / Native SQLite JSON + OLAP Views) | [`Backend/`](Backend/) |
| **Web Game Portal** | HTML5 Canvas 2D, CSS3 Glassmorphism, Vanilla ES2022 Modules, Web Audio API Synthesizer | [`apps/web/`](apps/web/) |
| **Game Collection** | 3 Standalone Game Packages (Configs, Levels, Decoded Assets, HTML5 & Android Modules) | [`Game-Collection-Catalog/`](Game-Collection-Catalog/) |
| **Asset Pipeline** | 12-Byte Salted UnityFS (`.ab`) Stripper + LZ4 Block Decompressor + CloudFront DLC Sync | [`scripts/`](scripts/) |

---

## 3. Hướng Dẫn Cài Đặt & Khởi Chạy

### A. Khởi chạy Backend API, CMS & Web Game Portal (Port `4580` trong dải `1000..10000`)
```bash
cd Backend
npm install
npm run build
npm start
```
- **API Healthcheck:** `http://localhost:4580/api/v1/health`
- **NextAI Admin CMS:** `http://localhost:4580/cms`
- **NextAI Multi-Game HTML5 Web Portal:** `http://localhost:4580/play`

### B. Biên dịch & Kiểm thử Ứng dụng Android (Kotlin + Jetpack Compose)
```bash
cd apps/android
./gradlew assembleDebug testDebugUnitTest
```

---

## 4. Liên Kết Tài Liệu Chuẩn V2.1.2

- **Hiến pháp AI Agent:** [`AGENTS.md`](AGENTS.md)
- **Luật Code & Quy ước Chung:** [`Docs/rules.md`](Docs/rules.md)
- **Bộ nhớ Lỗi Bền vững:** [`PROJECT_ERROR.md`](PROJECT_ERROR.md)
- **Tri thức Dự án Chưng cất:** [`ACQUIREMENTS.md`](ACQUIREMENTS.md)
- **Tiến độ & Trạng thái Dự án:** [`UPDATETODOS.md`](UPDATETODOS.md)
- **Danh mục Cấu hình Cần User Bổ sung:** [`Tasksrequiring.md`](Tasksrequiring.md)
- **Kiến trúc Hệ thống:** [`Docs/Architecture/overview.md`](Docs/Architecture/overview.md)
- **OpenAPI 3.0 Contract:** [`Docs/Contracts/openapi.yaml`](Docs/Contracts/openapi.yaml)
- **Design System:** [`Docs/Design/DESIGN_SYSTEM.md`](Docs/Design/DESIGN_SYSTEM.md)
- **Testing Strategy:** [`Docs/Testing/testing-strategy.md`](Docs/Testing/testing-strategy.md)
- **Deployment Runbook:** [`Docs/Runbooks/deploy.md`](Docs/Runbooks/deploy.md)

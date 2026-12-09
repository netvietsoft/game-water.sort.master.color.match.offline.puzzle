# Docs/Architecture/overview.md — KIẾN TRÚC TỔNG THỂ HỆ THỐNG NEXTAI WATER SORT MASTER

**Phiên bản:** 2.1.2  
**Mã gói ứng dụng:** `com.nextai.watersort.master`  
**Thương hiệu:** NextAI (`nextai.technology`, `nextai.global`, `nextai.solution`)  
**Chủ trì thiết kế:** Agent 1 — ARCHITECT  

---

## 1. Tầm Nhìn Kiến Trúc & Mục Tiêu Tái Dựng

Hệ thống **NextAI Water Sort Master** được tái thiết kế toàn diện từ bản giải mã gốc sang kiến trúc **Full-Stack Native & Web hiện đại**, loại bỏ hoàn toàn các lớp khóa DRM/Obfuscator cũ và thay thế 100% dịch vụ đám mây bên ngoài bằng hệ sinh thái máy chủ nội bộ tự chủ của **NextAI**:

1. **Ứng dụng Android Native (`CONVERT/apps/android/`):** Xây dựng bằng **Kotlin 1.9.24 + Jetpack Compose**, sử dụng bộ kết xuất đồ họa 2D tùy chỉnh trên `Canvas` kết hợp thuật toán quét dòng điểm ảnh (`widthList` trong `pixelinfo.json`) để tái hiện chính xác 7 chế độ chơi đặc trưng mà không cần phụ thuộc runtime cồng kềnh.
2. **Cổng Web Game HTML5 Tổng Hợp (`CONVERT/apps/web/` & `CONVERT/Game-Collection-Catalog/`):** Tích hợp cả 3 dòng game Water Sort cùng 7 chế độ chơi vào nền tảng HTML5 Canvas tốc độ cao, dùng chung dữ liệu cấu hình và kết nối trực tiếp tới Backend nội bộ.
3. **Hệ thống Máy chủ & CMS Nội bộ (`CONVERT/Backend/`):** Vận hành trên **Node.js + TypeScript + Express + SQLite3 (Relational & OLAP)**, tự động chọn cổng trống trong dải `1000 -> 10000` (ưu tiên `4580`), cung cấp đầy đủ 13+2 API endpoints nội bộ, kho phân phối DLC CDN cục bộ và bảng điều khiển **NextAI Admin CMS**.

---

## 2. Sơ Đồ Kiến Trúc Tổng Thể (System Context & Container Diagram)

```mermaid
flowchart TD
    subgraph Clients["Tầng Ứng Dụng Khách (NextAI Clients)"]
        AndroidApp["Android App (Kotlin + Jetpack Compose)\nPackage: com.nextai.watersort.master"]
        WebPortal["NextAI Web Game Portal (HTML5 Canvas)\n3 Game Titles + 7 Signature Modes"]
        AdminBrowser["NextAI Admin CMS Dashboard\n(/cms UI)"]
    end

    subgraph EngineLayer["Tầng Động Cơ Gameplay & Giải Mã (Shared Domain Logic)"]
        PixelScan["2D Scanline Liquid/Sand Renderer\n(bottleinfo.json + pixelinfo.json)"]
        Physics2D["2D Polygon Fruit & Ice Physics\n(fruitcollider.json)"]
        BFSSolver["Optimal Step Hint Solver\n(BFS GetMinSteps)"]
        Colorblind["Accessibility Symbol Overlay\n(13 Liquids + Geometric Icons)"]
    end

    subgraph BackendServer["Tầng Máy Chủ Nội Bộ NextAI (Node.js + TypeScript, Port 1000..10000 / 4580)"]
        APIGateway["Express REST API Gateway\n(15 Endpoints: /api/v1/*)"]
        ABEngine["A/B Experiment & Config Service\n(/ab/expconfigv4, /ab/groupv4)"]
        CoreService["Player Auth, Telemetry & Crash Service\n(/lwg/signup, /appconfig, /dots, /ade, /crash)"]
        IAPVerifier["Idempotent IAP Verification Engine\n(/iap/verify + 6 NextAI SKUs)"]
        CDNService["Local AssetBundle & DLC Server\n(/cdn/bundles/:key)"]
    end

    subgraph DataLayer["Tầng Lưu Trữ & Phân Tích (Persistence & OLAP)"]
        SQLiteOLTP["SQLite3 Relational Store\n(Players, IAP Orders, Telemetry, Catalogs)"]
        SQLiteOLAP["SQLite3 Analytical OLAP Views\n(LTV Cohort, Funnel, Mode Popularity)"]
        AssetVault["Extracted JSON & Clean .ab Vault\n(12-Byte Salt Stripped)"]
    end

    AndroidApp --> EngineLayer
    WebPortal --> EngineLayer
    AndroidApp -->|HTTPS / HTTP JSON| APIGateway
    WebPortal -->|HTTP JSON| APIGateway
    AdminBrowser -->|REST /api/v1/cms/overview| APIGateway

    APIGateway --> ABEngine
    APIGateway --> CoreService
    APIGateway --> IAPVerifier
    APIGateway --> CDNService

    ABEngine --> SQLiteOLTP
    CoreService --> SQLiteOLTP
    IAPVerifier --> SQLiteOLTP
    CDNService --> AssetVault
    SQLiteOLTP --> SQLiteOLAP
```

---

## 3. Bảy Chế Độ Chơi Đặc Trưng Được Tái Dựng Đầy Đủ

| Mã Chế Độ | Tên Chế Độ | Cơ Chế Vật Lý & Dữ Liệu Cốt Lõi |
| :--- | :--- | :--- |
| `MAIN_LEVEL_REDUCED` | Chiến Dịch Chính & Điêu Khắc Bình Lớn (`BigBottle`) | Khi hoàn thành một ống màu chuẩn (4 tầng), dòng nước bay vào điêu khắc bình nghệ thuật 2D dựa trên bảng quét `widthList` trong `pixelinfo.json` và `FormalCapacity = 36`. |
| `SAND_MAIN_LEVEL` | Rót Cát Nghệ Thuật (`BigSandFiller`) | Mô phỏng hạt cát đa sắc chảy theo góc nghiêng `PourSingleAngle` và tích tụ dạng đồi cát trong bình thủy tinh. |
| `FRUIT_BOTTLE_FIZZ` | Ly Trái Cây Đá Viên & Sủi Bọt (`FruitBottle`) | Các lát chanh, dâu, kiwi và đá viên nổi trong chất lỏng, va chạm với đa giác `innerPoints` trong `fruitcollider.json` kèm hiệu ứng bọt khí. |
| `SNAKE_FISH_CONTAINER` | Bình Rắn & Cá Bơi (`Snake & Fish`) | Các ống nghiệm có rắn quấn quanh hoặc cá bơi bên trong, mở khóa khi phối đúng màu mục tiêu. |
| `SPECIAL_COMBINE_CONTAINER` | Bình Ghép Đa Tầng (`SpecialCombineContainer`) | Các bình con (`SubBottleId`) ghép chồng theo thứ tự `LayerOrder` từ `specialcombinecontainerinfoconfig.json`. |
| `VINE_ICE_LIFT_BAG` | Chướng Ngại Vật Dây Leo, Băng & Túi Kéo (`Vine/Ice/LiftBag`) | Phá băng khóa tầng nước, cắt dây leo quanh ống và mở khóa túi bí ẩn (`?`). |
| `STREAK_GOAL_META` | Chuỗi Ngày Chơi & Hộp Vàng (`Streak & GoldBox`) | Cam kết mục tiêu chuỗi ngày chơi 7, 14, 30.. 90 ngày nhận thưởng tới `1,050 GoldCoins` từ `streakdayreward.json`. |

---

## 4. Các Thuộc Tính Chất Lượng Trọng Tâm (Quality Attributes)

1. **Khả năng Chơi Ngoại tuyến 100% (Offline-First Resilience):** Mọi tài nguyên màn chơi, bình chứa, cấu hình cửa hàng và thuật toán gợi ý `BFS Solver` đều có bản sao cục bộ trong ứng dụng; khi không có mạng, trò chơi tự động dùng kho dữ liệu nội bộ và đồng bộ hàng đợi (`Telemetry Queue`) khi kết nối lại với Backend.
2. **Làm Sạch Thương Hiệu & Bảo Mật Tuyệt Đối:** Đảm bảo 0% chuỗi nhận diện cũ tồn tại trong mã nguồn đích; sử dụng 100% khóa quảng cáo kiểm thử chính thức của Google AdMob.
3. **Trợ Năng Thị Giác (Colorblind Accessibility):** Bổ sung ký hiệu hình học trực quan trên từng tầng màu giúp người dùng khiếm thị màu phân biệt chính xác cả 13 màu chất lỏng.

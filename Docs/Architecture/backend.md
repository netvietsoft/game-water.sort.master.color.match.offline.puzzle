# Docs/Architecture/backend.md — KIẾN TRÚC BACKEND NỘI BỘ NEXTAI & CMS DASHBOARD

**Phiên bản:** 2.1.2  
**Vị trí mã nguồn:** `CONVERT/Backend/`  
**Công nghệ:** Node.js 20 LTS + TypeScript 5.x + Express + SQLite3  
**Chủ trì thiết kế:** Agent 1 — ARCHITECT & Agent 2 — BACKEND  

---

## 1. Mục Tiêu Kiến Trúc Backend Nội Bộ

Hệ thống `CONVERT/Backend/` được thiết kế để thay thế 100% toàn bộ các máy chủ đám mây và mạng CDN bên ngoài của bản gốc bằng một hạ tầng tự chủ, chạy hoàn toàn cục bộ hoặc trong mạng nội bộ doanh nghiệp của **NextAI**:

1. **Tự động dò tìm cổng trống (`Auto-Port Discovery` trong dải `1000 -> 10000`):**
   - Khi khởi động, máy chủ kiểm tra cổng ưu tiên mặc định `4580` (hoặc biến môi trường `PORT`).
   - Nếu cổng đang bận, thuật toán dò tuần tự trong dải `1000 -> 10000` để chọn cổng trống đầu tiên, sau đó ghi cổng đang hoạt động vào tệp trạng thái runtime (`CONVERT/Backend/data/active_port.json`) để các công cụ kiểm thử và ứng dụng khách tự động kết nối.
2. **Cung cấp đầy đủ 15 API Endpoints nội bộ:** Bao gồm 13 endpoints thay thế tương đương 1:1 các dịch vụ gốc và 2 endpoints quản trị/giám sát (`/api/v1/health`, `/api/v1/cms/overview`).
3. **Phục vụ Trực tiếp Web Game Portal & Admin CMS:**
   - `/play` hoặc `/`: Phục vụ cổng **NextAI Web Game Portal** (`CONVERT/apps/web/`).
   - `/cms`: Phục vụ giao diện quản trị **NextAI Admin CMS Dashboard** trực quan theo dõi người chơi, doanh thu IAP, cấu hình A/B Testing và kho tài nguyên DLC.

---

## 2. Cấu Trúc Mô-đun Backend (`CONVERT/Backend/src/`)

```mermaid
flowchart TD
    Entry["server.ts\n(Auto-Port Scanner 1000..10000 + Express App)"] --> Middleware["Security & Audit Middleware\n(CORS, JSON Limit, Request Logger, Rate Guard)"]
    Middleware --> ABTestRouter["routes/ab.routes.ts\n(/api/v1/ab/expconfigv4, /groupv4)"]
    Middleware --> CoreRouter["routes/core.routes.ts\n(/api/v1/lwg/signup, /appconfig, /dots, /ade, /crash)"]
    Middleware -->AuxRouter["routes/aux.routes.ts\n(/api/v1/ddf/buckskin, /api/v1/upg/config)"]
    Middleware --> IAPRouter["routes/iap.routes.ts\n(/api/v1/iap/verify — Idempotent Receipt Engine)"]
    Middleware --> CDNRouter["routes/cdn.routes.ts\n(/api/v1/cdn/bundles/:key — Clean .ab & JSON Delivery)"]
    Middleware --> CMSRouter["routes/cms.routes.ts\n(/api/v1/cms/overview, /api/v1/health)"]

    ABTestRouter --> DB["db.ts\n(SQLite3 Relational & OLAP Layer)"]
    CoreRouter --> DB
    AuxRouter --> DB
    IAPRouter --> DB
    CMSRouter --> DB
    CDNRouter --> Vault["data/extracted_assets & data/clean_bundles"]
```

---

## 3. Cơ Chế Giải Mã Tài Nguyên & Kho Phân Phối Nội Bộ (Local CDN Vault)

- Trong quá trình chuẩn bị dữ liệu (`TASK-002`), công cụ `CONVERT/scripts/extract_salted_ab.cjs` đọc toàn bộ các gói `.ab` từ `SOURCE/Decompiled/resources/assets/local/` và `remote/`, cắt bỏ 12-byte header giả (`UnityFS\0\0\0\0\x05`), giải nén các khối LZ4 và trích xuất toàn bộ các tệp cấu hình JSON.
- Mọi chuỗi văn bản hoặc mã định danh gói thanh toán trong JSON đều được chuẩn hóa sang thương hiệu **NextAI** (ví dụ: `nextai_water_remove_ads`, `nextai_water_500_coin`..`nextai_water_10000_coin`) trước khi lưu vào `CONVERT/Backend/data/extracted_assets/` và nạp vào cơ sở dữ liệu SQLite3.
- Khi ứng dụng Android hoặc Web yêu cầu tải gói tài nguyên mở rộng qua `GET /api/v1/cdn/bundles/:key`, máy chủ trả về gói tài nguyên sạch cùng mã băm kiểm tra toàn vẹn `SHA-256`, đảm bảo tốc độ phản hồi dưới `15ms` trong mạng nội bộ.

# Docs/Architecture/database.md — KIẾN TRÚC CƠ SỞ DỮ LIỆU HYBRID RELATIONAL & OLAP (SQLITE3)

**Phiên bản:** 2.1.2  
**Hợp đồng dữ liệu:** [`CONVERT/Docs/Contracts/database-schema.md`](../Contracts/database-schema.md)  
**Chủ trì thiết kế:** Agent 1 — ARCHITECT & Agent 2 — BACKEND  

---

## 1. Mô Hình Dữ Liệu Lai (Hybrid Relational OLTP + Analytical OLAP Views)

Cơ sở dữ liệu nội bộ tại `CONVERT/Backend/data/nextai_watersort.db` sử dụng **SQLite3** ở chế độ `WAL (Write-Ahead Logging)` và `foreign_keys = ON`, kết hợp hai tầng xử lý trên cùng một tệp cơ sở dữ liệu nhúng hiệu năng cao:

1. **Tầng Giao Dịch Quan Hệ (Relational OLTP Tables):**
   - `player_profiles`: Quản lý định danh người chơi, nhóm thực nghiệm A/B (`cohort_ab_group`), màn chơi hiện tại, số dư xu vàng (`coins_balance`), số lượng vật phẩm (`undo_props`, `add_bottle_props`, `hint_props`), chuỗi ngày chơi liên tiếp (`streak_days`), và trạng thái VIP không quảng cáo (`is_vip_noads`).
   - `iap_catalog`: Danh mục 6 gói sản phẩm chuẩn hóa thương hiệu **NextAI** (`nextai_water_remove_ads`, `nextai_water_500_coin`..`nextai_water_10000_coin`).
   - `iap_transactions`: Sổ cái giao dịch mua hàng có khóa chống trùng lặp (`transaction_id UNIQUE`, `idempotency_key UNIQUE`), đảm bảo mỗi hóa đơn chỉ được cộng vật phẩm đúng một lần.
   - `game_modes_catalog`: Danh mục 7 chế độ chơi đặc trưng, cấp độ mở khóa và cấu hình vật lý bình chứa.
   - `big_bottles_catalog`: Kho dữ liệu hình học `bottleinfo.json` và mảng quét dòng điểm ảnh `pixelinfo.json` (`widthList`) của các bình điêu khắc.
   - `telemetry_events`: Nhật ký sự kiện màn chơi (`/api/v1/lwg/dots`), quảng cáo (`/api/v1/lwg/ade`) và báo cáo lỗi (`/api/v1/lwg/crash`).
   - `ab_experiments`: Cấu hình các biến thực nghiệm A/B v4 theo từng nhóm người chơi.
   - `asset_bundles_catalog`: Danh mục các gói tài nguyên `.ab` đã loại bỏ 12-byte salt và đồng bộ về máy chủ nội bộ.

2. **Tầng Phân Tích Trực Tuyến (Analytical OLAP Views):**
   - `vw_olap_cohort_ltv`: Tổng hợp số lượng người chơi, cấp độ trung bình, tỷ lệ chuyển đổi VIP, tổng doanh thu IAP và doanh thu quảng cáo ước tính theo từng nhóm `cohort_ab_group`.
   - `vw_olap_mode_popularity`: Phân tích tỷ lệ thắng, số bước đi trung bình so với số bước tối ưu `BFS GetMinSteps`, và tần suất sử dụng vật phẩm trên từng chế độ chơi trong 7 chế độ.
   - `vw_olap_iap_revenue_summary`: Thống kê doanh số, số lượng giao dịch thành công và tổng lượng xu phát hành theo từng mã SKU `nextai_water_*`.

---

## 2. Sơ Đồ Quan Hệ Thực Thể (Entity-Relationship Diagram)

```mermaid
erDiagram
    PLAYER_PROFILES ||--o{ IAP_TRANSACTIONS : "executes"
    PLAYER_PROFILES ||--o{ TELEMETRY_EVENTS : "emits"
    IAP_CATALOG ||--o{ IAP_TRANSACTIONS : "defines_sku"
    GAME_MODES_CATALOG ||--o{ TELEMETRY_EVENTS : "tracks_mode"
    GAME_MODES_CATALOG ||--o{ BIG_BOTTLES_CATALOG : "uses_vessel"

    PLAYER_PROFILES {
        text player_id PK
        text cohort_ab_group
        integer current_level
        integer coins_balance
        integer undo_props
        integer add_bottle_props
        integer hint_props
        integer streak_days
        integer is_vip_noads
        real total_iap_usd
        real total_ad_revenue_usd
        text created_at
        text updated_at
    }

    IAP_CATALOG {
        integer product_id PK
        text sku_code UK
        text product_name
        text product_type
        real price_usd
        integer price_cent
        integer coins_granted
        integer remove_ads_permanent
    }

    IAP_TRANSACTIONS {
        text transaction_id PK
        text idempotency_key UK
        text player_id FK
        text sku_code FK
        real amount_usd
        integer coins_awarded
        integer remove_ads_awarded
        text status
        text verified_at
    }

    BIG_BOTTLES_CATALOG {
        text bottle_key PK
        integer formal_capacity
        integer filler_bottom
        integer filler_top
        integer pour_single_angle
        integer prepare_rotate_angle
        text size_json
        text width_list_json
    }
```

---

## 3. Chiến Lược Khởi Tạo Tự Động & Dữ Liệu Hạt Giống (Idempotent Seeding)

Khi máy chủ `CONVERT/Backend/` khởi chạy, mô-đun `db.ts` tự động thực thi `CREATE TABLE IF NOT EXISTS` và `CREATE VIEW IF NOT EXISTS`, đồng thời nạp dữ liệu hạt giống từ kho `CONVERT/Backend/data/extracted_assets/master_extracted_catalog.json` bằng lệnh `INSERT OR IGNORE`, đảm bảo cơ sở dữ liệu luôn sẵn sàng phục vụ ngay lập tức mà không cần thao tác thủ công.

# Docs/Contracts/database-schema.md — ĐẶC TẢ HỢP ĐỒNG CƠ SỞ DỮ LIỆU RELATIONAL & OLAP (SQLITE3)

**Phiên bản:** 2.1.2  
**Engine:** SQLite3 (`PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;`)  
**Tệp cơ sở dữ liệu:** `CONVERT/Backend/data/nextai_watersort.db`  
**Chủ trì thiết kế:** Agent 1 — ARCHITECT & Agent 2 — BACKEND  

---

## 1. Các Bảng Giao Dịch Quan Hệ (Relational OLTP Tables)

### 1.1. Bảng Hồ Sơ Người Chơi (`player_profiles`)
Lưu trữ trạng thái tiến độ, số dư kinh tế và phân nhóm thực nghiệm A/B của từng người chơi.

```sql
CREATE TABLE IF NOT EXISTS player_profiles (
    player_id TEXT PRIMARY KEY,
    cohort_ab_group TEXT NOT NULL DEFAULT 'ab_v4_default',
    current_level INTEGER NOT NULL DEFAULT 1,
    coins_balance INTEGER NOT NULL DEFAULT 500,
    undo_props INTEGER NOT NULL DEFAULT 3,
    add_bottle_props INTEGER NOT NULL DEFAULT 2,
    hint_props INTEGER NOT NULL DEFAULT 3,
    streak_days INTEGER NOT NULL DEFAULT 1,
    streak_goal_target INTEGER NOT NULL DEFAULT 7,
    is_vip_noads INTEGER NOT NULL DEFAULT 0 CHECK (is_vip_noads IN (0, 1)),
    colorblind_mode INTEGER NOT NULL DEFAULT 0 CHECK (colorblind_mode IN (0, 1)),
    total_iap_usd REAL NOT NULL DEFAULT 0.0,
    total_ad_revenue_usd REAL NOT NULL DEFAULT 0.0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

### 1.2. Bảng Danh Mục 6 Gói Sản Phẩm IAP (`iap_catalog`)
Lưu trữ 6 gói IAP chuẩn hóa từ `productconfig.json` dưới thương hiệu **NextAI**.

```sql
CREATE TABLE IF NOT EXISTS iap_catalog (
    product_id INTEGER PRIMARY KEY,
    sku_code TEXT NOT NULL UNIQUE,
    product_name TEXT NOT NULL,
    product_type TEXT NOT NULL CHECK (product_type IN ('CONSUMABLE', 'NON_CONSUMABLE')),
    price_usd REAL NOT NULL,
    price_cent INTEGER NOT NULL,
    coins_granted INTEGER NOT NULL DEFAULT 0,
    undo_granted INTEGER NOT NULL DEFAULT 0,
    add_bottle_granted INTEGER NOT NULL DEFAULT 0,
    remove_ads_permanent INTEGER NOT NULL DEFAULT 0 CHECK (remove_ads_permanent IN (0, 1))
);
```

### 1.3. Bảng Sổ Cái Giao Dịch IAP Chống Trùng (`iap_transactions`)
Đảm bảo tính chất **Idempotency** tuyệt đối khi xác thực hóa đơn tại `POST /api/v1/iap/verify`.

```sql
CREATE TABLE IF NOT EXISTS iap_transactions (
    transaction_id TEXT PRIMARY KEY,
    idempotency_key TEXT NOT NULL UNIQUE,
    player_id TEXT NOT NULL,
    sku_code TEXT NOT NULL,
    amount_usd REAL NOT NULL,
    coins_awarded INTEGER NOT NULL DEFAULT 0,
    remove_ads_awarded INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'VERIFIED',
    receipt_payload TEXT,
    verified_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (player_id) REFERENCES player_profiles(player_id),
    FOREIGN KEY (sku_code) REFERENCES iap_catalog(sku_code)
);
```

### 1.4. Bảng Danh Mục 7 Chế Độ Chơi Đặc Trưng (`game_modes_catalog`)

```sql
CREATE TABLE IF NOT EXISTS game_modes_catalog (
    mode_id INTEGER PRIMARY KEY,
    mode_code TEXT NOT NULL UNIQUE,
    mode_name_vi TEXT NOT NULL,
    category TEXT NOT NULL,
    unlock_level INTEGER NOT NULL,
    bottle_topology TEXT NOT NULL,
    core_mechanics TEXT NOT NULL,
    level_count_estimate INTEGER NOT NULL
);
```

### 1.5. Bảng Danh Mục Bình Lớn Quét Điểm Ảnh 2D (`big_bottles_catalog`)
Lưu trữ dữ liệu `bottleinfo.json` và mảng `widthList` từ `pixelinfo.json`.

```sql
CREATE TABLE IF NOT EXISTS big_bottles_catalog (
    bottle_key TEXT PRIMARY KEY,
    formal_capacity INTEGER NOT NULL DEFAULT 36,
    filler_bottom INTEGER NOT NULL DEFAULT 152,
    filler_top INTEGER NOT NULL DEFAULT 521,
    pour_single_angle INTEGER NOT NULL DEFAULT 10,
    prepare_rotate_angle INTEGER NOT NULL DEFAULT 63,
    canvas_width INTEGER NOT NULL DEFAULT 640,
    canvas_height INTEGER NOT NULL DEFAULT 644,
    width_list_json TEXT NOT NULL
);
```

### 1.6. Bảng Sự Kiện Telemetry, Quảng Cáo & Báo Lỗi (`telemetry_events`)

```sql
CREATE TABLE IF NOT EXISTS telemetry_events (
    event_id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id TEXT NOT NULL,
    event_category TEXT NOT NULL CHECK (event_category IN ('DOTS', 'ADE', 'CRASH', 'BUCKSKIN')),
    event_name TEXT NOT NULL,
    mode_code TEXT,
    level_id INTEGER,
    steps_taken INTEGER,
    optimal_bfs_steps INTEGER,
    ad_unit_id TEXT,
    payload_json TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

### 1.7. Bảng Danh Mục API Nội Bộ & Kho Tài Nguyên (`api_endpoints` & `asset_bundles_catalog`)

```sql
CREATE TABLE IF NOT EXISTS api_endpoints (
    endpoint_id INTEGER PRIMARY KEY,
    service_group TEXT NOT NULL,
    http_method TEXT NOT NULL,
    route_path TEXT NOT NULL UNIQUE,
    purpose TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS asset_bundles_catalog (
    asset_id INTEGER PRIMARY KEY AUTOINCREMENT,
    bundle_key TEXT NOT NULL UNIQUE,
    relative_path TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    had_12byte_salt INTEGER NOT NULL DEFAULT 1,
    extracted_json_count INTEGER NOT NULL DEFAULT 0
);
```

---

## 2. Các Khung Nhìn Phân Tích Trực Tuyến (Analytical OLAP Views)

### 2.1. Khung Nhìn Giá Trị Vòng Đời Theo Nhóm A/B (`vw_olap_cohort_ltv`)
```sql
CREATE VIEW IF NOT EXISTS vw_olap_cohort_ltv AS
SELECT
    cohort_ab_group,
    COUNT(player_id) AS total_players,
    ROUND(AVG(current_level), 1) AS avg_level,
    SUM(is_vip_noads) AS vip_subscribers,
    ROUND(SUM(total_iap_usd), 2) AS iap_revenue_usd,
    ROUND(SUM(total_ad_revenue_usd), 2) AS ad_revenue_usd,
    ROUND(SUM(total_iap_usd + total_ad_revenue_usd), 2) AS total_ltv_usd
FROM player_profiles
GROUP BY cohort_ab_group;
```

### 2.2. Khung Nhìn Hiệu Suất Chế Độ Chơi & Độ Lệch Bước Giải BFS (`vw_olap_mode_popularity`)
```sql
CREATE VIEW IF NOT EXISTS vw_olap_mode_popularity AS
SELECT
    g.mode_code,
    g.mode_name_vi,
    COUNT(t.event_id) AS total_sessions,
    ROUND(AVG(t.steps_taken), 1) AS avg_steps_taken,
    ROUND(AVG(t.optimal_bfs_steps), 1) AS avg_optimal_bfs_steps
FROM game_modes_catalog g
LEFT JOIN telemetry_events t ON g.mode_code = t.mode_code AND t.event_category = 'DOTS'
GROUP BY g.mode_code, g.mode_name_vi;
```

### 2.3. Khung Nhìn Doanh Thu Theo Gói Sản Phẩm IAP (`vw_olap_iap_revenue_summary`)
```sql
CREATE VIEW IF NOT EXISTS vw_olap_iap_revenue_summary AS
SELECT
    c.sku_code,
    c.product_name,
    c.price_usd,
    COUNT(tx.transaction_id) AS verified_orders,
    ROUND(COALESCE(SUM(tx.amount_usd), 0), 2) AS gross_revenue_usd,
    COALESCE(SUM(tx.coins_awarded), 0) AS total_coins_issued
FROM iap_catalog c
LEFT JOIN iap_transactions tx ON c.sku_code = tx.sku_code
GROUP BY c.sku_code, c.product_name, c.price_usd;
```

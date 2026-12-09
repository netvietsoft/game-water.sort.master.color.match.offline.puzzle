-- ============================================================================
-- NEXTAI WATER SORT MASTER (com.nextai.watersort.master v2.0.0)
-- Relational (OLTP) & Analytical (OLAP) Database Schema (SQLite 3.53+)
-- Owner: Agent 1 (ARCHITECT) & Agent 2 (BACKEND) & Agent 5 (PAYMENT)
-- Brand: NextAI Global (nextai.technology / nextai.global / nextai.solution)
-- ============================================================================

PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

DROP VIEW IF EXISTS vw_olap_cohort_ltv;
DROP VIEW IF EXISTS vw_olap_mode_funnel;
DROP VIEW IF EXISTS vw_olap_iap_revenue;
DROP VIEW IF EXISTS vw_olap_daily_kpis;

DROP TABLE IF EXISTS fact_telemetry_events;
DROP TABLE IF EXISTS fact_ad_impressions;
DROP TABLE IF EXISTS fact_iap_transactions;
DROP TABLE IF EXISTS fact_crash_feedback;
DROP TABLE IF EXISTS dim_dlc_bundles;
DROP TABLE IF EXISTS dim_big_bottles;
DROP TABLE IF EXISTS dim_iap_catalog;
DROP TABLE IF EXISTS dim_game_modes;
DROP TABLE IF EXISTS dim_ab_experiments;
DROP TABLE IF EXISTS dim_internal_endpoints;
DROP TABLE IF EXISTS dim_ad_test_keys;
DROP TABLE IF EXISTS oltp_players;

-- 1. OLTP Players Table (User Auth, Progression, Currency & Anti-Fraud Fingerprint)
CREATE TABLE oltp_players (
    player_id TEXT PRIMARY KEY,
    device_id TEXT NOT NULL UNIQUE,
    auth_token TEXT NOT NULL,
    cohort_group TEXT NOT NULL DEFAULT 'nextai_ab_v4_balanced',
    current_level INTEGER NOT NULL DEFAULT 1,
    active_big_bottle_id INTEGER NOT NULL DEFAULT 122,
    big_bottle_fill_progress INTEGER NOT NULL DEFAULT 0,
    coins_balance INTEGER NOT NULL DEFAULT 500,
    undo_props INTEGER NOT NULL DEFAULT 3,
    add_bottle_props INTEGER NOT NULL DEFAULT 2,
    hint_props INTEGER NOT NULL DEFAULT 3,
    streak_days INTEGER NOT NULL DEFAULT 1,
    streak_goal_selected INTEGER NOT NULL DEFAULT 7,
    is_vip_no_ads INTEGER NOT NULL DEFAULT 0,
    colorblind_mode_enabled INTEGER NOT NULL DEFAULT 1,
    total_iap_usd REAL NOT NULL DEFAULT 0.0,
    total_ad_revenue_usd REAL NOT NULL DEFAULT 0.0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

-- 2. Dimension: NextAI Test Ad Keys Registry (Requirement 4: 100% Test Ad Keys)
CREATE TABLE dim_ad_test_keys (
    ad_slot_id TEXT PRIMARY KEY,
    ad_network TEXT NOT NULL,
    ad_format TEXT NOT NULL,
    test_unit_id TEXT NOT NULL,
    environment TEXT NOT NULL DEFAULT 'TEST_SANDBOX',
    cooldown_sec INTEGER NOT NULL DEFAULT 120
);

INSERT INTO dim_ad_test_keys VALUES
('NEXTAI_ADMOB_APP_ID', 'Google AdMob', 'APPLICATION_ID', 'ca-app-pub-3940256099942544~3347511713', 'TEST_SANDBOX', 0),
('NEXTAI_ADMOB_BANNER', 'Google AdMob', 'BANNER', 'ca-app-pub-3940256099942544/6300978111', 'TEST_SANDBOX', 30),
('NEXTAI_ADMOB_INTERSTITIAL', 'Google AdMob', 'INTERSTITIAL', 'ca-app-pub-3940256099942544/1033173712', 'TEST_SANDBOX', 120),
('NEXTAI_ADMOB_REWARDED', 'Google AdMob', 'REWARDED_VIDEO', 'ca-app-pub-3940256099942544/5224354917', 'TEST_SANDBOX', 0),
('NEXTAI_APPLOVIN_INTER', 'AppLovin MAX', 'INTERSTITIAL', 'NEXTAI_TEST_MAX_INTER_UNIT', 'TEST_SANDBOX', 120),
('NEXTAI_APPLOVIN_REWARDED', 'AppLovin MAX', 'REWARDED_VIDEO', 'NEXTAI_TEST_MAX_REWARDED_UNIT', 'TEST_SANDBOX', 0);

-- 3. Dimension: 13 Internal API Endpoints Mapping (Requirement 5)
CREATE TABLE dim_internal_endpoints (
    endpoint_id INTEGER PRIMARY KEY,
    internal_route TEXT NOT NULL UNIQUE,
    legacy_alias_route TEXT NOT NULL,
    http_method TEXT NOT NULL,
    module_owner TEXT NOT NULL,
    purpose TEXT NOT NULL
);

INSERT INTO dim_internal_endpoints VALUES
(1, '/api/v1/cdn/bundles/:bundleKey', '/litewaterbundles/:bundleKey', 'GET', 'NextAI.CDN', 'Internal DLC AssetBundle delivery (12-byte salt stripped)'),
(2, '/api/v1/ab/expconfigv4', '/ab/expconfigv4', 'POST', 'NextAI.ABTest', 'Fetch production A/B experiment configuration v4'),
(3, '/api/v1/ab/expconfigv4test', '/ab/expconfigv4test', 'POST', 'NextAI.ABTest', 'Fetch QA/Staging A/B experiment configuration v4'),
(4, '/api/v1/ab/groupv4', '/ab/groupv4', 'POST', 'NextAI.ABTest', 'Assign player A/B cohort group v4'),
(5, '/api/v1/ab/groupv4test', '/ab/groupv4test', 'POST', 'NextAI.ABTest', 'Assign staging player A/B cohort group v4'),
(6, '/api/v1/lwg/signup', '/lwg/signup', 'POST', 'NextAI.Auth', 'Player registration & session JWT/token issuance'),
(7, '/api/v1/lwg/appconfig', '/lwg/appconfig', 'POST', 'NextAI.Config', 'Dynamic application, notification & test ad waterfall config'),
(8, '/api/v1/lwg/dots', '/lwg/dots', 'POST', 'NextAI.Telemetry', 'Gameplay progression & funnel telemetry ingestion'),
(9, '/api/v1/lwg/ade', '/lwg/ade', 'POST', 'NextAI.AdAnalytics', 'Test Ad impression & revenue attribution ping'),
(10, '/api/v1/lwg/crash', '/lwg/crash', 'POST', 'NextAI.Diagnostics', 'Client crash logs & player feedback (/lwg/ext, /lwg/feedback)'),
(11, '/api/v1/ddf/buckskin', '/ddf/buckskin', 'POST', 'NextAI.AntiFraud', 'Device fingerprinting & attribution verification'),
(12, '/api/v1/upg/config', '/upg/config', 'GET/POST', 'NextAI.Release', 'App version upgrade & maintenance gate check'),
(13, '/api/v1/iap/verify', '/v1/nweoii', 'POST', 'NextAI.Payment', 'Idempotent server-side IAP receipt verification');

-- 4. Dimension: 7 Signature Game Modes Catalog
CREATE TABLE dim_game_modes (
    mode_id INTEGER PRIMARY KEY,
    mode_code TEXT NOT NULL UNIQUE,
    mode_name_vi TEXT NOT NULL,
    category TEXT NOT NULL,
    unlock_level INTEGER NOT NULL,
    bottle_topology TEXT NOT NULL,
    core_mechanics TEXT NOT NULL,
    level_count INTEGER NOT NULL
);

INSERT INTO dim_game_modes VALUES
(1, 'MAIN_LEVEL_REDUCED', 'Chiến Dịch Chính & Điêu Khắc Bình Lớn (MainLevel + BigBottle)', 'Core Campaign', 1, 'Standard Tubes -> Sculpted BigBottle', 'Pour completed tube colors into 2D pixel-scanned BigBottles (widthList in pixelinfo.json)', 1500),
(2, 'SAND_MAIN_LEVEL', 'Chế Độ Rót Cát Điêu Khắc Bình (BigSandFiller Mode)', 'Visual Variant Mode', 12, 'Granular Sand Tubes + BigSandFillerView', 'Pour multi-colored granular sand into contoured glass art vessels', 1200),
(3, 'FRUIT_BOTTLE_FIZZ', 'Chế Độ Ly Nước Trái Cây Đá Viên & Sủi Bọt (FruitBottle)', 'Themed Physics Mode', 18, 'Fruit Glasses + Ice Cubes + Straw', '2D polygon collider fruit slices (fruitcollider.json) + fizz/ice-cube pouring audio', 300),
(4, 'SNAKE_FISH_CONTAINER', 'Chế Độ Bình Rắn & Cá Bơi (Snake & Fish Spine Mode)', 'Animated Obstacle Mode', 25, 'Snake Coiled Tubes + Swimming Fish', 'Spine-animated snakes & swimming fish inside multi-containers', 200),
(5, 'SPECIAL_COMBINE_CONTAINER', 'Chế Độ Bình Ghép Đa Tầng (SpecialCombineContainer)', 'Special Topology Mode', 30, 'Multi-SubBottle Composite Vessels', 'Composite vessels made of multiple SubBottleId layers', 250),
(6, 'VINE_ICE_LIFT_BAG', 'Chướng Ngại Vật Dây Leo, Đóng Băng & Túi Kéo (Vine / Ice / LiftBag)', 'Obstacle Mechanic', 15, 'Vine-Wrapped & Ice-Locked Tubes', 'Break ice blocks, clear vines, and lift mystery bags', 450),
(7, 'STREAK_GOAL_META', 'Chuỗi Ngày Chơi Liên Tiếp & Hộp Vàng (Streak & GoldBoxPop)', 'Retention Meta', 5, '7/14/30/90-Day Streak Goal Selector', 'Select streak goals for up to 1,050 GoldCoins', 90);

-- 5. Dimension: 6 IAP Products Catalog (Sanitized to NextAI SKUs)
CREATE TABLE dim_iap_catalog (
    product_id INTEGER PRIMARY KEY,
    sku_code TEXT NOT NULL UNIQUE,
    legacy_sku_code TEXT NOT NULL,
    product_name TEXT NOT NULL,
    product_type TEXT NOT NULL,
    price_usd REAL NOT NULL,
    price_cents INTEGER NOT NULL,
    coins_granted INTEGER NOT NULL,
    remove_ads_permanent INTEGER NOT NULL
);

INSERT INTO dim_iap_catalog VALUES
(1, 'nextai_water_remove_ads', 'water_lite_remove_ads_google', 'NextAI Remove Ads Forever (VIP Pass)', 'NON_CONSUMABLE', 3.99, 399, 0, 1),
(2, 'nextai_water_500_coin', 'water_lite_500_coin_google', '500 NextAI Gold Coins Pack', 'CONSUMABLE', 0.99, 99, 500, 0),
(3, 'nextai_water_1200_coin', 'water_lite_1200_coin_google', '1,200 NextAI Gold Coins Pack', 'CONSUMABLE', 1.99, 199, 1200, 0),
(4, 'nextai_water_4000_coin', 'water_lite_4000_coin_google', '4,000 NextAI Gold Coins Pack', 'CONSUMABLE', 4.99, 499, 4000, 0),
(5, 'nextai_water_6300_coin', 'water_lite_6300_coin_google', '6,300 NextAI Gold Coins Pack', 'CONSUMABLE', 6.99, 699, 6300, 0),
(6, 'nextai_water_10000_coin', 'water_lite_10000_coin_google', '10,000 NextAI Gold Coins Pack', 'CONSUMABLE', 9.99, 999, 10000, 0);

-- 6. Dimension: A/B Test Experiments v4
CREATE TABLE dim_ab_experiments (
    exp_id TEXT PRIMARY KEY,
    cohort_group TEXT NOT NULL,
    description TEXT NOT NULL,
    inter_ad_cooldown_sec INTEGER NOT NULL,
    bfs_hint_enabled INTEGER NOT NULL,
    early_fruit_mode_unlock INTEGER NOT NULL
);

INSERT INTO dim_ab_experiments VALUES
('EXP_NEXTAI_V4_01', 'nextai_ab_v4_balanced', 'Balanced Campaign + Pixel BigBottle + BFS Hint HUD', 120, 1, 0),
('EXP_NEXTAI_V4_02', 'nextai_ab_v4_fruit_early', 'Early Fruit Fizz & Ice Cube Physics Unlock at Level 5', 150, 1, 1),
('EXP_NEXTAI_V4_03', 'nextai_ab_v4_sand_sculpture', 'Granular Sand Filler Priority Cohort', 120, 1, 0),
('EXP_NEXTAI_V4_04', 'nextai_ab_v4_snake_vine', 'High Challenge Snake, Fish & Vine Obstacle Cohort', 180, 1, 0);

-- 7. Dimension: 2D Pixel-Scanned BigBottles Catalog (`bottleinfo.json` + `pixelinfo.json`)
CREATE TABLE dim_big_bottles (
    bottle_id INTEGER PRIMARY KEY,
    bottle_name TEXT NOT NULL,
    bottle_category TEXT NOT NULL,
    canvas_width INTEGER NOT NULL,
    canvas_height INTEGER NOT NULL,
    formal_capacity INTEGER NOT NULL,
    filler_bottom INTEGER NOT NULL,
    filler_top INTEGER NOT NULL,
    pour_single_angle INTEGER NOT NULL,
    prepare_rotate_angle INTEGER NOT NULL,
    width_list_json TEXT NOT NULL
);

-- 8. Fact Table: Idempotent IAP Transactions Ledger
CREATE TABLE fact_iap_transactions (
    transaction_id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL UNIQUE,
    player_id TEXT NOT NULL,
    sku_code TEXT NOT NULL,
    price_usd REAL NOT NULL,
    coins_awarded INTEGER NOT NULL,
    vip_awarded INTEGER NOT NULL,
    verification_status TEXT NOT NULL,
    verified_at TEXT NOT NULL,
    FOREIGN KEY (player_id) REFERENCES oltp_players(player_id)
);

-- 9. Fact Table: Gameplay Progression & Funnel Telemetry (`/lwg/dots`)
CREATE TABLE fact_telemetry_events (
    event_id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id TEXT NOT NULL,
    mode_code TEXT NOT NULL,
    level_number INTEGER NOT NULL,
    event_type TEXT NOT NULL,
    moves_taken INTEGER NOT NULL,
    optimal_bfs_moves INTEGER NOT NULL,
    duration_sec INTEGER NOT NULL,
    created_at TEXT NOT NULL
);

-- 10. Fact Table: Ad Impressions & Revenue Attribution (`/lwg/ade`)
CREATE TABLE fact_ad_impressions (
    impression_id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id TEXT NOT NULL,
    ad_slot_id TEXT NOT NULL,
    ad_format TEXT NOT NULL,
    test_unit_id TEXT NOT NULL,
    simulated_ecpm_usd REAL NOT NULL,
    created_at TEXT NOT NULL
);

-- 11. Fact Table: Crash Reports & User Feedback (`/lwg/crash`, `/lwg/feedback`)
CREATE TABLE fact_crash_feedback (
    report_id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id TEXT NOT NULL,
    report_type TEXT NOT NULL,
    app_version TEXT NOT NULL,
    device_model TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
);

-- ============================================================================
-- OLAP ANALYTICAL VIEWS FOR NEXTAI CMS & BI DASHBOARD
-- ============================================================================

-- OLAP View 1: Cohort Retention, Progression & LTV Breakdown
CREATE VIEW vw_olap_cohort_ltv AS
SELECT
    cohort_group,
    COUNT(player_id) AS total_players,
    ROUND(AVG(current_level), 1) AS avg_level_reached,
    ROUND(AVG(streak_days), 1) AS avg_streak_days,
    SUM(is_vip_no_ads) AS vip_players_count,
    ROUND(SUM(total_iap_usd), 2) AS total_iap_revenue_usd,
    ROUND(SUM(total_ad_revenue_usd), 2) AS total_ad_revenue_usd,
    ROUND(SUM(total_iap_usd + total_ad_revenue_usd), 2) AS combined_ltv_usd,
    ROUND(AVG(total_iap_usd + total_ad_revenue_usd), 2) AS arpu_usd
FROM oltp_players
GROUP BY cohort_group;

-- OLAP View 2: Game Mode Funnel & BFS Move Efficiency Analysis
CREATE VIEW vw_olap_mode_funnel AS
SELECT
    m.mode_code,
    m.mode_name_vi,
    m.category,
    COUNT(t.event_id) AS total_sessions,
    SUM(CASE WHEN t.event_type = 'LEVEL_WIN' THEN 1 ELSE 0 END) AS wins_count,
    ROUND(AVG(t.moves_taken), 1) AS avg_player_moves,
    ROUND(AVG(t.optimal_bfs_moves), 1) AS avg_bfs_optimal_moves,
    ROUND(AVG(t.duration_sec), 1) AS avg_duration_sec
FROM dim_game_modes m
LEFT JOIN fact_telemetry_events t ON m.mode_code = t.mode_code
GROUP BY m.mode_code, m.mode_name_vi, m.category;

-- OLAP View 3: IAP SKU Revenue & Conversion Breakdown
CREATE VIEW vw_olap_iap_revenue AS
SELECT
    c.sku_code,
    c.product_name,
    c.price_usd,
    COUNT(f.transaction_id) AS transactions_count,
    ROUND(COALESCE(SUM(f.price_usd), 0.0), 2) AS gross_revenue_usd,
    COALESCE(SUM(f.coins_awarded), 0) AS total_coins_minted
FROM dim_iap_catalog c
LEFT JOIN fact_iap_transactions f ON c.sku_code = f.sku_code AND f.verification_status = 'VERIFIED'
GROUP BY c.sku_code, c.product_name, c.price_usd;

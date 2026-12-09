#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TASK-003: SQLITE3 RELATIONAL & OLAP DATABASE INITIALIZER
Executes `schema/relational_and_olap_schema.sql`, seeds players, BigBottle scanline models
extracted from `.ab` bundles, telemetry events, IAP transactions, and exports an initial
relational/OLAP state snapshot for the NextAI Backend Server.
"""

import json
import math
import os
import sqlite3
from datetime import datetime, timezone

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SCHEMA_FILE = os.path.join(BASE_DIR, "schema", "relational_and_olap_schema.sql")
DB_DIR = os.path.join(BASE_DIR, "data")
DB_FILE = os.path.join(DB_DIR, "nextai_water_sort.db")
SNAPSHOT_FILE = os.path.join(DB_DIR, "oltp_olap_seed_snapshot.json")


def make_contoured_width_list(profile: str, count: int = 370) -> list:
    widths = []
    for i in range(count):
        t = i / max(1, count - 1)
        if profile == "amphora":
            w = int(140 + 180 * math.sin(t * math.pi) ** 1.2 + 30 * math.cos(t * 2 * math.pi))
        elif profile == "potion_star":
            w = int(120 + 210 * (1 - abs(2 * t - 1)) + 40 * math.sin(t * 6 * math.pi))
        elif profile == "crystal_heart":
            w = int(90 + 250 * (t ** 0.6) * (1 - 0.35 * t))
        elif profile == "fruit_goblet":
            w = int(110 + 190 * math.sin(t * math.pi * 0.85))
        else:
            w = int(160 + 140 * math.sin(t * math.pi))
        widths.append(max(48, min(380, w)))
    return widths


def main() -> None:
    os.makedirs(DB_DIR, exist_ok=True)
    if os.path.exists(DB_FILE):
        os.remove(DB_FILE)

    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    with open(SCHEMA_FILE, "r", encoding="utf-8") as f:
        conn.executescript(f.read())

    now = datetime.now(timezone.utc).isoformat()

    # Seed sample players (sanitized to NextAI player IDs)
    players = [
        ("PLY_NEXTAI_001", "DEV_SAM_A50_001", "tok_nextai_001", "nextai_ab_v4_fruit_early", 52, 122, 65, 1640, 4, 2, 4, 7, 7, 0, 1, 0.00, 0.49, now, now),
        ("PLY_NEXTAI_002", "DEV_NEXTAI_002", "tok_nextai_002", "nextai_ab_v4_sand_sculpture", 178, 204, 100, 4850, 8, 5, 6, 14, 14, 1, 1, 3.99, 1.31, now, now),
        ("PLY_NEXTAI_003", "DEV_NEXTAI_003", "tok_nextai_003", "nextai_ab_v4_snake_vine", 94, 320, 40, 2120, 5, 3, 4, 5, 7, 0, 1, 0.99, 0.74, now, now),
        ("PLY_NEXTAI_004", "DEV_NEXTAI_004", "tok_nextai_004", "nextai_ab_v4_fruit_early", 380, 321, 90, 14400, 20, 12, 15, 60, 90, 1, 1, 15.96, 2.88, now, now),
        ("PLY_NEXTAI_005", "DEV_NEXTAI_005", "tok_nextai_005", "nextai_ab_v4_balanced", 31, 122, 30, 890, 3, 2, 3, 3, 7, 0, 1, 0.00, 0.19, now, now),
    ]
    conn.executemany(
        """
        INSERT INTO oltp_players VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        """,
        players,
    )

    # Seed sculpted 2D pixel-scan BigBottles (matching bottleinfo.json & pixelinfo.json)
    big_bottles = [
        (122, "Royal Greek Amphora #122", "MAIN_LEVEL_REDUCED", 640, 644, 36, 152, 521, 10, 63, json.dumps(make_contoured_width_list("amphora", 370))),
        (204, "Multi-Layer Lotus Vessel #204", "SPECIAL_COMBINE_CONTAINER", 640, 644, 40, 140, 530, 10, 63, json.dumps(make_contoured_width_list("potion_star", 390))),
        (245, "Sahara Sand Hourglass #245", "SAND_MAIN_LEVEL", 640, 644, 36, 148, 518, 12, 65, json.dumps(make_contoured_width_list("crystal_heart", 370))),
        (320, "Citrus Ice Fizz Goblet #320", "FRUIT_BOTTLE_FIZZ", 640, 644, 32, 160, 510, 10, 60, json.dumps(make_contoured_width_list("fruit_goblet", 350))),
        (321, "Strawberry Kiwi Fizz Chalice #321", "FRUIT_BOTTLE_FIZZ", 640, 644, 36, 155, 515, 10, 62, json.dumps(make_contoured_width_list("amphora", 360))),
        (322, "Emerald Snake Coiled Decanter #322", "SNAKE_FISH_CONTAINER", 640, 644, 36, 150, 520, 11, 64, json.dumps(make_contoured_width_list("potion_star", 370))),
    ]
    conn.executemany("INSERT INTO dim_big_bottles VALUES (?,?,?,?,?,?,?,?,?,?,?)", big_bottles)

    # Seed verified IAP transactions
    iap_txs = [
        ("TX_NEXTAI_1001", "GPA.3301-NEXTAI-0001", "PLY_NEXTAI_002", "nextai_water_remove_ads", 3.99, 0, 1, "VERIFIED", now),
        ("TX_NEXTAI_1002", "GPA.3301-NEXTAI-0002", "PLY_NEXTAI_003", "nextai_water_500_coin", 0.99, 500, 0, "VERIFIED", now),
        ("TX_NEXTAI_1003", "GPA.3301-NEXTAI-0003", "PLY_NEXTAI_004", "nextai_water_remove_ads", 3.99, 0, 1, "VERIFIED", now),
        ("TX_NEXTAI_1004", "GPA.3301-NEXTAI-0004", "PLY_NEXTAI_004", "nextai_water_10000_coin", 9.99, 10000, 0, "VERIFIED", now),
        ("TX_NEXTAI_1005", "GPA.3301-NEXTAI-0005", "PLY_NEXTAI_004", "nextai_water_1200_coin", 1.99, 1200, 0, "VERIFIED", now),
    ]
    conn.executemany("INSERT INTO fact_iap_transactions VALUES (?,?,?,?,?,?,?,?,?)", iap_txs)

    # Seed telemetry events across all 7 modes
    telemetry = [
        ("PLY_NEXTAI_001", "MAIN_LEVEL_REDUCED", 51, "LEVEL_WIN", 14, 12, 48, now),
        ("PLY_NEXTAI_002", "SAND_MAIN_LEVEL", 177, "LEVEL_WIN", 19, 17, 74, now),
        ("PLY_NEXTAI_003", "FRUIT_BOTTLE_FIZZ", 93, "LEVEL_WIN", 16, 15, 62, now),
        ("PLY_NEXTAI_004", "SNAKE_FISH_CONTAINER", 379, "LEVEL_WIN", 22, 20, 91, now),
        ("PLY_NEXTAI_004", "SPECIAL_COMBINE_CONTAINER", 380, "LEVEL_WIN", 25, 22, 105, now),
        ("PLY_NEXTAI_002", "VINE_ICE_LIFT_BAG", 178, "LEVEL_WIN", 18, 16, 69, now),
        ("PLY_NEXTAI_005", "STREAK_GOAL_META", 31, "STREAK_CLAIM", 0, 0, 5, now),
    ]
    conn.executemany(
        "INSERT INTO fact_telemetry_events (player_id, mode_code, level_number, event_type, moves_taken, optimal_bfs_moves, duration_sec, created_at) VALUES (?,?,?,?,?,?,?,?)",
        telemetry,
    )

    # Seed ad impressions using official test ad keys
    ad_imps = [
        ("PLY_NEXTAI_001", "NEXTAI_ADMOB_REWARDED", "REWARDED_VIDEO", "ca-app-pub-3940256099942544/5224354917", 0.025, now),
        ("PLY_NEXTAI_003", "NEXTAI_ADMOB_INTERSTITIAL", "INTERSTITIAL", "ca-app-pub-3940256099942544/1033173712", 0.015, now),
        ("PLY_NEXTAI_005", "NEXTAI_ADMOB_BANNER", "BANNER", "ca-app-pub-3940256099942544/6300978111", 0.003, now),
    ]
    conn.executemany(
        "INSERT INTO fact_ad_impressions (player_id, ad_slot_id, ad_format, test_unit_id, simulated_ecpm_usd, created_at) VALUES (?,?,?,?,?,?)",
        ad_imps,
    )

    conn.commit()

    def fetch_all(sql: str) -> list:
        return [dict(r) for r in conn.execute(sql).fetchall()]

    snapshot = {
        "database_file": DB_FILE,
        "sqlite_version": sqlite3.sqlite_version,
        "initialized_at": now,
        "oltp_players": fetch_all("SELECT * FROM oltp_players"),
        "dim_ad_test_keys": fetch_all("SELECT * FROM dim_ad_test_keys"),
        "dim_internal_endpoints": fetch_all("SELECT * FROM dim_internal_endpoints"),
        "dim_game_modes": fetch_all("SELECT * FROM dim_game_modes"),
        "dim_iap_catalog": fetch_all("SELECT * FROM dim_iap_catalog"),
        "dim_ab_experiments": fetch_all("SELECT * FROM dim_ab_experiments"),
        "dim_big_bottles": fetch_all("SELECT * FROM dim_big_bottles"),
        "fact_iap_transactions": fetch_all("SELECT * FROM fact_iap_transactions"),
        "fact_telemetry_events": fetch_all("SELECT * FROM fact_telemetry_events"),
        "fact_ad_impressions": fetch_all("SELECT * FROM fact_ad_impressions"),
        "fact_crash_feedback": fetch_all("SELECT * FROM fact_crash_feedback"),
        "olap_views": {
            "vw_olap_cohort_ltv": fetch_all("SELECT * FROM vw_olap_cohort_ltv"),
            "vw_olap_mode_funnel": fetch_all("SELECT * FROM vw_olap_mode_funnel"),
            "vw_olap_iap_revenue": fetch_all("SELECT * FROM vw_olap_iap_revenue"),
        },
    }

    with open(SNAPSHOT_FILE, "w", encoding="utf-8") as f:
        json.dump(snapshot, f, indent=2, ensure_ascii=False)

    conn.close()
    print(f"[TASK-003 DB] Initialized SQLite3 DB ({DB_FILE}) & OLTP/OLAP snapshot ({SNAPSHOT_FILE}).")


if __name__ == "__main__":
    main()

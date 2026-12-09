/**
 * TASK-003: RELATIONAL (OLTP) & ANALYTICAL (OLAP) DATABASE SERVICE
 * Synchronizes SQLite3 (`nextai_water_sort.db`) and live transactional snapshot (`oltp_olap_seed_snapshot.json`).
 */

import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import {
  DatabaseSnapshot,
  PlayerRecord,
  TelemetryEventRecord,
  AdImpressionRecord,
  CrashFeedbackRecord,
} from '../types/domain';

export class DatabaseService {
  private readonly snapshotPath: string;
  private state: DatabaseSnapshot;

  constructor(dataDir: string) {
    this.snapshotPath = path.join(dataDir, 'oltp_olap_seed_snapshot.json');
    this.state = this.loadOrInit();
    this.recomputeOlapViews();
  }

  private loadOrInit(): DatabaseSnapshot {
    if (fs.existsSync(this.snapshotPath)) {
      return JSON.parse(fs.readFileSync(this.snapshotPath, 'utf8')) as DatabaseSnapshot;
    }
    throw new Error(`Database snapshot missing at ${this.snapshotPath}. Run init_sqlite_db.py first.`);
  }

  public persist(): void {
    this.recomputeOlapViews();
    const tmp = `${this.snapshotPath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.state, null, 2), 'utf8');
    fs.renameSync(tmp, this.snapshotPath);
  }

  public getSnapshot(): DatabaseSnapshot {
    this.recomputeOlapViews();
    return this.state;
  }

  public signupOrLoginPlayer(deviceId: string, preferredCohort?: string): PlayerRecord {
    const existing = this.state.oltp_players.find(
      (p) => p.device_id === deviceId || p.player_id === deviceId
    );
    if (existing) {
      existing.updated_at = new Date().toISOString();
      this.persist();
      return existing;
    }

    const now = new Date().toISOString();
    const idx = this.state.oltp_players.length + 1;
    const cohorts = this.state.dim_ab_experiments.map((e) => e.cohort_group);
    const assignedCohort = preferredCohort || cohorts[idx % cohorts.length] || 'nextai_ab_v4_balanced';
    const newPlayer: PlayerRecord = {
      player_id: `PLY_NEXTAI_${String(idx).padStart(3, '0')}`,
      device_id: deviceId || `DEV_NEXTAI_${crypto.randomBytes(3).toString('hex')}`,
      auth_token: `tok_nextai_${crypto.randomBytes(12).toString('hex')}`,
      cohort_group: assignedCohort,
      current_level: 1,
      active_big_bottle_id: 122,
      big_bottle_fill_progress: 0,
      coins_balance: 500,
      undo_props: 3,
      add_bottle_props: 2,
      hint_props: 3,
      streak_days: 1,
      streak_goal_selected: 7,
      is_vip_no_ads: 0,
      colorblind_mode_enabled: 1,
      total_iap_usd: 0.0,
      total_ad_revenue_usd: 0.0,
      created_at: now,
      updated_at: now,
    };
    this.state.oltp_players.push(newPlayer);
    this.persist();
    return newPlayer;
  }

  public recordTelemetry(input: Omit<TelemetryEventRecord, 'event_id' | 'created_at'>): TelemetryEventRecord {
    const now = new Date().toISOString();
    const record: TelemetryEventRecord = {
      event_id: this.state.fact_telemetry_events.length + 1,
      ...input,
      created_at: now,
    };
    this.state.fact_telemetry_events.push(record);

    const player = this.state.oltp_players.find((p) => p.player_id === input.player_id);
    if (player && input.event_type === 'LEVEL_WIN') {
      player.current_level = Math.max(player.current_level, input.level_number + 1);
      player.coins_balance += 25;
      player.big_bottle_fill_progress = Math.min(100, player.big_bottle_fill_progress + 20);
      player.updated_at = now;
    }
    this.persist();
    return record;
  }

  public recordAdImpression(playerId: string, adSlotId: string): AdImpressionRecord {
    const now = new Date().toISOString();
    const slot =
      this.state.dim_ad_test_keys.find((k) => k.ad_slot_id === adSlotId) ||
      this.state.dim_ad_test_keys[1];
    const ecpm = slot.ad_format === 'REWARDED_VIDEO' ? 0.025 : slot.ad_format === 'INTERSTITIAL' ? 0.015 : 0.003;
    const imp: AdImpressionRecord = {
      impression_id: this.state.fact_ad_impressions.length + 1,
      player_id: playerId,
      ad_slot_id: slot.ad_slot_id,
      ad_format: slot.ad_format,
      test_unit_id: slot.test_unit_id,
      simulated_ecpm_usd: ecpm,
      created_at: now,
    };
    this.state.fact_ad_impressions.push(imp);

    const player = this.state.oltp_players.find((p) => p.player_id === playerId);
    if (player) {
      player.total_ad_revenue_usd = Number((player.total_ad_revenue_usd + ecpm).toFixed(4));
      player.updated_at = now;
    }
    this.persist();
    return imp;
  }

  public recordCrashOrFeedback(
    playerId: string,
    reportType: string,
    appVersion: string,
    deviceModel: string,
    message: string
  ): CrashFeedbackRecord {
    const rec: CrashFeedbackRecord = {
      report_id: this.state.fact_crash_feedback.length + 1,
      player_id: playerId,
      report_type: reportType,
      app_version: appVersion,
      device_model: deviceModel,
      message,
      created_at: new Date().toISOString(),
    };
    this.state.fact_crash_feedback.push(rec);
    this.persist();
    return rec;
  }

  public recomputeOlapViews(): void {
    // 1. vw_olap_cohort_ltv
    const cohortMap = new Map<string, PlayerRecord[]>();
    for (const p of this.state.oltp_players) {
      const list = cohortMap.get(p.cohort_group) || [];
      list.push(p);
      cohortMap.set(p.cohort_group, list);
    }
    this.state.olap_views.vw_olap_cohort_ltv = Array.from(cohortMap.entries()).map(([cohort, list]) => {
      const count = list.length || 1;
      const iapSum = list.reduce((s, x) => s + x.total_iap_usd, 0);
      const adSum = list.reduce((s, x) => s + x.total_ad_revenue_usd, 0);
      return {
        cohort_group: cohort,
        total_players: list.length,
        avg_level_reached: Number((list.reduce((s, x) => s + x.current_level, 0) / count).toFixed(1)),
        avg_streak_days: Number((list.reduce((s, x) => s + x.streak_days, 0) / count).toFixed(1)),
        vip_players_count: list.reduce((s, x) => s + (x.is_vip_no_ads ? 1 : 0), 0),
        total_iap_revenue_usd: Number(iapSum.toFixed(2)),
        total_ad_revenue_usd: Number(adSum.toFixed(2)),
        combined_ltv_usd: Number((iapSum + adSum).toFixed(2)),
        arpu_usd: Number(((iapSum + adSum) / count).toFixed(2)),
      };
    });

    // 2. vw_olap_mode_funnel
    this.state.olap_views.vw_olap_mode_funnel = this.state.dim_game_modes.map((m) => {
      const evs = this.state.fact_telemetry_events.filter((e) => e.mode_code === m.mode_code);
      const divisor = evs.length || 1;
      return {
        mode_code: m.mode_code,
        mode_name_vi: m.mode_name_vi,
        category: m.category,
        total_sessions: evs.length,
        wins_count: evs.filter((e) => e.event_type === 'LEVEL_WIN').length,
        avg_player_moves: Number((evs.reduce((s, e) => s + e.moves_taken, 0) / divisor).toFixed(1)),
        avg_bfs_optimal_moves: Number((evs.reduce((s, e) => s + e.optimal_bfs_moves, 0) / divisor).toFixed(1)),
        avg_duration_sec: Number((evs.reduce((s, e) => s + e.duration_sec, 0) / divisor).toFixed(1)),
      };
    });

    // 3. vw_olap_iap_revenue
    this.state.olap_views.vw_olap_iap_revenue = this.state.dim_iap_catalog.map((c) => {
      const txs = this.state.fact_iap_transactions.filter(
        (t) => (t.sku_code === c.sku_code || t.sku_code === c.legacy_sku_code) && t.verification_status === 'VERIFIED'
      );
      return {
        sku_code: c.sku_code,
        product_name: c.product_name,
        price_usd: c.price_usd,
        transactions_count: txs.length,
        gross_revenue_usd: Number(txs.reduce((s, t) => s + t.price_usd, 0).toFixed(2)),
        total_coins_minted: txs.reduce((s, t) => s + t.coins_awarded, 0),
      };
    });
  }
}

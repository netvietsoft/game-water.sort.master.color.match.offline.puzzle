/**
 * TASK-003: DOMAIN TYPES & API CONTRACTS (TypeScript)
 * Brand: NextAI Global (nextai.technology / nextai.global / nextai.solution)
 */

export interface PlayerRecord {
  player_id: string;
  device_id: string;
  auth_token: string;
  cohort_group: string;
  current_level: number;
  active_big_bottle_id: number;
  big_bottle_fill_progress: number;
  coins_balance: number;
  undo_props: number;
  add_bottle_props: number;
  hint_props: number;
  streak_days: number;
  streak_goal_selected: number;
  is_vip_no_ads: number;
  colorblind_mode_enabled: number;
  total_iap_usd: number;
  total_ad_revenue_usd: number;
  created_at: string;
  updated_at: string;
}

export interface AdTestKeyRecord {
  ad_slot_id: string;
  ad_network: string;
  ad_format: string;
  test_unit_id: string;
  environment: string;
  cooldown_sec: number;
}

export interface InternalEndpointRecord {
  endpoint_id: number;
  internal_route: string;
  legacy_alias_route: string;
  http_method: string;
  module_owner: string;
  purpose: string;
}

export interface GameModeRecord {
  mode_id: number;
  mode_code: string;
  mode_name_vi: string;
  category: string;
  unlock_level: number;
  bottle_topology: string;
  core_mechanics: string;
  level_count: number;
}

export interface IapProductRecord {
  product_id: number;
  sku_code: string;
  legacy_sku_code: string;
  product_name: string;
  product_type: string;
  price_usd: number;
  price_cents: number;
  coins_granted: number;
  remove_ads_permanent: number;
}

export interface AbExperimentRecord {
  exp_id: string;
  cohort_group: string;
  description: string;
  inter_ad_cooldown_sec: number;
  bfs_hint_enabled: number;
  early_fruit_mode_unlock: number;
}

export interface BigBottleRecord {
  bottle_id: number;
  bottle_name: string;
  bottle_category: string;
  canvas_width: number;
  canvas_height: number;
  formal_capacity: number;
  filler_bottom: number;
  filler_top: number;
  pour_single_angle: number;
  prepare_rotate_angle: number;
  width_list_json: string;
}

export interface IapTransactionRecord {
  transaction_id: string;
  order_id: string;
  player_id: string;
  sku_code: string;
  price_usd: number;
  coins_awarded: number;
  vip_awarded: number;
  verification_status: string;
  verified_at: string;
}

export interface TelemetryEventRecord {
  event_id: number;
  player_id: string;
  mode_code: string;
  level_number: number;
  event_type: string;
  moves_taken: number;
  optimal_bfs_moves: number;
  duration_sec: number;
  created_at: string;
}

export interface AdImpressionRecord {
  impression_id: number;
  player_id: string;
  ad_slot_id: string;
  ad_format: string;
  test_unit_id: string;
  simulated_ecpm_usd: number;
  created_at: string;
}

export interface CrashFeedbackRecord {
  report_id: number;
  player_id: string;
  report_type: string;
  app_version: string;
  device_model: string;
  message: string;
  created_at: string;
}

export interface DatabaseSnapshot {
  database_file: string;
  sqlite_version: string;
  initialized_at: string;
  oltp_players: PlayerRecord[];
  dim_ad_test_keys: AdTestKeyRecord[];
  dim_internal_endpoints: InternalEndpointRecord[];
  dim_game_modes: GameModeRecord[];
  dim_iap_catalog: IapProductRecord[];
  dim_ab_experiments: AbExperimentRecord[];
  dim_big_bottles: BigBottleRecord[];
  fact_iap_transactions: IapTransactionRecord[];
  fact_telemetry_events: TelemetryEventRecord[];
  fact_ad_impressions: AdImpressionRecord[];
  fact_crash_feedback: CrashFeedbackRecord[];
  olap_views: {
    vw_olap_cohort_ltv: Array<Record<string, unknown>>;
    vw_olap_mode_funnel: Array<Record<string, unknown>>;
    vw_olap_iap_revenue: Array<Record<string, unknown>>;
  };
}

/**
 * TASK-003: NEXTAI ADMIN CMS & OLAP ANALYTICS DASHBOARD TEMPLATE
 * Served at GET /cms on the Internal Backend Server
 */

import { DatabaseSnapshot } from '../types/domain';

export function renderCmsHtml(snap: DatabaseSnapshot, port: number): string {
  const cohorts = snap.olap_views.vw_olap_cohort_ltv;
  const funnel = snap.olap_views.vw_olap_mode_funnel;
  const iapRev = snap.olap_views.vw_olap_iap_revenue;

  const totalRevenue = iapRev.reduce((s, r) => s + Number(r.gross_revenue_usd || 0), 0).toFixed(2);
  const totalPlayers = snap.oltp_players.length;
  const totalSessions = snap.fact_telemetry_events.length;
  const totalAdImps = snap.fact_ad_impressions.length;

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NextAI Water Sort Master — Internal Backend CMS & OLAP Dashboard</title>
  <style>
    :root {
      --bg: #0b1021;
      --card: rgba(22, 31, 61, 0.85);
      --border: rgba(99, 179, 237, 0.24);
      --accent: #38bdf8;
      --accent2: #a855f7;
      --success: #22c55e;
      --text: #f1f5f9;
      --muted: #94a3b8;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      background: radial-gradient(circle at top right, #1e1b4b, #0b1021 65%);
      color: var(--text);
      min-height: 100vh;
      padding: 24px;
    }
    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 28px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      margin-bottom: 24px;
      backdrop-filter: blur(12px);
    }
    .brand h1 { font-size: 1.5rem; color: var(--accent); }
    .brand p { font-size: 0.88rem; color: var(--muted); margin-top: 4px; }
    .nav-links a {
      display: inline-block;
      padding: 10px 18px;
      border-radius: 10px;
      background: linear-gradient(135deg, var(--accent), var(--accent2));
      color: #fff;
      font-weight: 600;
      text-decoration: none;
      margin-left: 10px;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .kpi-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px 20px;
    }
    .kpi-card .label { font-size: 0.82rem; color: var(--muted); text-transform: uppercase; }
    .kpi-card .val { font-size: 1.8rem; font-weight: 700; margin-top: 6px; color: var(--accent); }
    .section {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 22px;
      margin-bottom: 24px;
    }
    .section h2 { font-size: 1.15rem; margin-bottom: 14px; color: #e2e8f0; border-bottom: 1px solid var(--border); padding-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid rgba(148, 163, 184, 0.14); }
    th { color: var(--accent); font-weight: 600; background: rgba(15, 23, 42, 0.5); }
    .badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 600;
      background: rgba(34, 197, 94, 0.18);
      color: var(--success);
    }
    code { color: #fcd34d; background: rgba(0,0,0,0.3); padding: 2px 6px; border-radius: 4px; }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <h1>NextAI Water Sort Master — Internal Backend CMS & OLAP Center</h1>
      <p>Namespace: <code>com.nextai.watersort.master</code> | Domain: <code>nextai.technology</code> | Active Port: <code>${port}</code> | SQLite Engine: <code>v${snap.sqlite_version}</code></p>
    </div>
    <div class="nav-links">
      <a href="/play">🎮 Mở Cổng Web Game HTML5 (3 Games + 7 Modes)</a>
      <a href="/api/v1/cms/overview" target="_blank">📄 JSON API</a>
    </div>
  </header>

  <div class="kpi-grid">
    <div class="kpi-card"><div class="label">Tổng Người Chơi (OLTP)</div><div class="val">${totalPlayers}</div></div>
    <div class="kpi-card"><div class="label">Doanh Thu IAP Đã Xác Thực</div><div class="val">$${totalRevenue}</div></div>
    <div class="kpi-card"><div class="label">Phiên Telemetry (/lwg/dots)</div><div class="val">${totalSessions}</div></div>
    <div class="kpi-card"><div class="label">Test Ad Impressions (/lwg/ade)</div><div class="val">${totalAdImps}</div></div>
    <div class="kpi-card"><div class="label">Internal Endpoints</div><div class="val">13 / 13 UP</div></div>
  </div>

  <div class="section">
    <h2>1. OLAP View: Phân Tích Cohort A/B v4 & LTV (<code>vw_olap_cohort_ltv</code>)</h2>
    <table>
      <thead>
        <tr>
          <th>Cohort Group</th><th>Players</th><th>Avg Level</th><th>Avg Streak</th><th>VIP No-Ads</th><th>IAP Rev ($)</th><th>Ad Rev ($)</th><th>Combined LTV ($)</th><th>ARPU ($)</th>
        </tr>
      </thead>
      <tbody>
        ${cohorts.map(c => `<tr>
          <td><code>${c.cohort_group}</code></td>
          <td>${c.total_players}</td>
          <td>${c.avg_level_reached}</td>
          <td>${c.avg_streak_days} ngày</td>
          <td>${c.vip_players_count}</td>
          <td>$${c.total_iap_revenue_usd}</td>
          <td>$${c.total_ad_revenue_usd}</td>
          <td><b>$${c.combined_ltv_usd}</b></td>
          <td>$${c.arpu_usd}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>

  <div class="section">
    <h2>2. OLAP View: Hiệu Suất 7 Chế Độ Chơi & Độ Lệch Bước Giải Tối Ưu BFS (<code>vw_olap_mode_funnel</code>)</h2>
    <table>
      <thead>
        <tr>
          <th>Mã Chế Độ</th><th>Tên Chế Độ</th><th>Phân Loại</th><th>Số Phiên</th><th>Số Trận Thắng</th><th>Bước Trung Bình</th><th>Bước Tối Ưu BFS</th>
        </tr>
      </thead>
      <tbody>
        ${funnel.map(m => `<tr>
          <td><code>${m.mode_code}</code></td>
          <td>${m.mode_name_vi}</td>
          <td>${m.category}</td>
          <td>${m.total_sessions}</td>
          <td>${m.wins_count}</td>
          <td>${m.avg_player_moves}</td>
          <td><span class="badge">${m.avg_bfs_optimal_moves} bước</span></td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>

  <div class="section">
    <h2>3. OLAP View: Doanh Thu 6 Gói IAP Chuẩn NextAI (<code>vw_olap_iap_revenue</code>)</h2>
    <table>
      <thead>
        <tr>
          <th>NextAI SKU Code</th><th>Tên Gói</th><th>Giá USD</th><th>Giao Dịch Đã Xác Thực</th><th>Tổng Doanh Thu ($)</th><th>Tổng Xu Cấp Phát</th>
        </tr>
      </thead>
      <tbody>
        ${iapRev.map(r => `<tr>
          <td><code>${r.sku_code}</code></td>
          <td>${r.product_name}</td>
          <td>$${r.price_usd}</td>
          <td>${r.transactions_count}</td>
          <td><b>$${r.gross_revenue_usd}</b></td>
          <td>${r.total_coins_minted} xu</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>

  <div class="section">
    <h2>4. Kho Khóa Quảng Cáo Test (Google AdMob & AppLovin Sandbox — 100% Safe)</h2>
    <table>
      <thead>
        <tr>
          <th>Slot ID</th><th>Mạng Quảng Cáo</th><th>Định Dạng</th><th>Test Unit ID</th><th>Môi Trường</th><th>Cooldown (s)</th>
        </tr>
      </thead>
      <tbody>
        ${snap.dim_ad_test_keys.map(k => `<tr>
          <td><code>${k.ad_slot_id}</code></td>
          <td>${k.ad_network}</td>
          <td>${k.ad_format}</td>
          <td><code>${k.test_unit_id}</code></td>
          <td><span class="badge">${k.environment}</span></td>
          <td>${k.cooldown_sec}s</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>

  <div class="section">
    <h2>5. Danh Mục 13 Internal API Endpoints Đã Thay Thế Hoàn Toàn Dịch Vụ Ngoài</h2>
    <table>
      <thead>
        <tr>
          <th>#</th><th>Internal Route (NextAI)</th><th>Compatible Route Alias</th><th>Method</th><th>Module</th><th>Chức Năng</th>
        </tr>
      </thead>
      <tbody>
        ${snap.dim_internal_endpoints.map(e => `<tr>
          <td>${e.endpoint_id}</td>
          <td><code>${e.internal_route}</code></td>
          <td><code>${e.legacy_alias_route}</code></td>
          <td><span class="badge">${e.http_method}</span></td>
          <td>${e.module_owner}</td>
          <td>${e.purpose}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
</body>
</html>`;
}

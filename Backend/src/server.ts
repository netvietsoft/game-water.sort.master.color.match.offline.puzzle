/**
 * TASK-003: NEXTAI WATER SORT MASTER — INTERNAL BACKEND SERVER (TypeScript + Node.js)
 * Standard: Development Workspace Standard V2.1.2
 * Features:
 *   - Dynamic free port discovery in range 1000..10000 (default preferred: 4580)
 *   - Implements all 13 internal API endpoints + CMS (`/cms`) + Multi-Game Web Portal (`/play`)
 *   - Serves decoded `.ab` DLC bundles and `pixelinfo.json` BigBottle scanline models
 *   - Updates `.ai/state.json` with active backend port & health status
 */

import * as http from 'http';
import * as net from 'net';
import * as fs from 'fs';
import * as path from 'path';
import { DatabaseService } from './services/databaseService';
import { IapService } from './services/iapService';
import { renderCmsHtml } from './cms/cmsTemplate';

const BACKEND_ROOT = path.resolve(__dirname, '..');
const CONVERT_ROOT = path.resolve(BACKEND_ROOT, '..');
const DATA_DIR = path.join(BACKEND_ROOT, 'data');
const WEB_PORTAL_DIR = path.join(CONVERT_ROOT, 'apps', 'web');
const GAME_COLLECTION_DIR = path.join(CONVERT_ROOT, 'Game-Collection-Catalog');
const STATE_JSON_PATH = path.join(CONVERT_ROOT, '.ai', 'state.json');

const dbService = new DatabaseService(DATA_DIR);
const iapService = new IapService(dbService);

function findAvailablePort(minPort = 1000, maxPort = 10000, preferred = 4580): Promise<number> {
  const candidates = [preferred];
  for (let p = preferred + 1; p <= maxPort; p++) candidates.push(p);
  for (let p = minPort; p < preferred; p++) candidates.push(p);

  return new Promise((resolve, reject) => {
    let idx = 0;
    const tryNext = () => {
      if (idx >= candidates.length) {
        reject(new Error(`No free port found in range ${minPort}..${maxPort}`));
        return;
      }
      const port = candidates[idx++];
      const tester = net.createServer();
      tester.once('error', () => tryNext());
      tester.once('listening', () => {
        tester.close(() => resolve(port));
      });
      tester.listen(port, '0.0.0.0');
    };
    tryNext();
  });
}

function readJsonBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        resolve(typeof parsed === 'object' && parsed !== null ? parsed : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

function sendJson(res: http.ServerResponse, status: number, payload: unknown): void {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-NextAI-Client',
    'X-Powered-By': 'NextAI-Technology-Backend/2.0.0',
  });
  res.end(body);
}

function serveStaticFile(res: http.ServerResponse, filePath: string): boolean {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) return false;
  const ext = path.extname(filePath).toLowerCase();
  const mimeMap: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.ttf': 'font/ttf',
    '.svg': 'image/svg+xml',
    '.ab': 'application/octet-stream',
  };
  res.writeHead(200, {
    'Content-Type': mimeMap[ext] || 'application/octet-stream',
    'Access-Control-Allow-Origin': '*',
  });
  fs.createReadStream(filePath).pipe(res);
  return true;
}

export async function createNextAiServer(activePort: number): Promise<http.Server> {
  const server = http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-NextAI-Client',
      });
      res.end();
      return;
    }

    const parsedUrl = new URL(req.url || '/', `http://127.0.0.1:${activePort}`);
    const pathname = parsedUrl.pathname.replace(/\/+$/, '') || '/';

    // 0. Healthcheck & Discovery
    if (pathname === '/api/v1/health' || pathname === '/health') {
      const snap = dbService.getSnapshot();
      sendJson(res, 200, {
        status: 'UP',
        brand: 'NextAI Global',
        package_name: 'com.nextai.watersort.master',
        domain: 'nextai.technology',
        port: activePort,
        sqlite_version: snap.sqlite_version,
        endpoints_active: 13,
        players_count: snap.oltp_players.length,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // 1. Admin CMS Dashboard (HTML & JSON)
    if (pathname === '/cms' || pathname === '/') {
      const html = renderCmsHtml(dbService.getSnapshot(), activePort);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
      return;
    }

    if (pathname === '/api/v1/cms/overview') {
      sendJson(res, 200, dbService.getSnapshot());
      return;
    }

    // 2. Web Game Portal (`/play` & static assets)
    if (pathname === '/play') {
      const indexHtml = path.join(WEB_PORTAL_DIR, 'index.html');
      if (serveStaticFile(res, indexHtml)) return;
    }
    if (pathname.startsWith('/play/')) {
      const rel = pathname.slice('/play/'.length);
      const target = path.join(WEB_PORTAL_DIR, rel);
      if (serveStaticFile(res, target)) return;
    }
    if (pathname.startsWith('/assets/')) {
      const rel = pathname.slice('/assets/'.length);
      const target = path.join(WEB_PORTAL_DIR, 'assets', rel);
      if (serveStaticFile(res, target)) return;
    }
    if (pathname.startsWith('/collection/')) {
      const rel = pathname.slice('/collection/'.length);
      const target = path.join(GAME_COLLECTION_DIR, rel);
      if (serveStaticFile(res, target)) return;
    }

    // =========================================================================
    // 13 INTERNAL API ENDPOINTS (Replacing all external endpoints)
    // =========================================================================

    // Endpoint #1: Internal DLC AssetBundle Delivery CDN
    if (pathname.startsWith('/api/v1/cdn/bundles/') || pathname.startsWith('/litewaterbundles/')) {
      const prefix = pathname.startsWith('/api/v1/cdn/bundles/')
        ? '/api/v1/cdn/bundles/'
        : '/litewaterbundles/';
      const key = decodeURIComponent(pathname.slice(prefix.length));
      const cleanPath = path.join(DATA_DIR, 'clean_bundles', 'remote', key.endsWith('.ab') ? key : `${key}.ab`);
      const dlcPath = path.join(DATA_DIR, 'dlc_bundles', key.endsWith('.ab') ? key : `${key}.ab`);
      if (serveStaticFile(res, cleanPath) || serveStaticFile(res, dlcPath)) return;

      // Return structured vessel/level bundle metadata if requested dynamically
      sendJson(res, 200, {
        code: 0,
        provider: 'NextAI Internal CDN',
        bundle_key: key,
        big_bottles: dbService.getSnapshot().dim_big_bottles,
      });
      return;
    }

    // Endpoint #2 & #3: A/B Experiment Configuration v4 (Production & Testing)
    if (
      pathname === '/api/v1/ab/expconfigv4' ||
      pathname === '/ab/expconfigv4' ||
      pathname === '/api/v1/ab/expconfigv4test' ||
      pathname === '/ab/expconfigv4test'
    ) {
      const isTest = pathname.endsWith('test');
      const snap = dbService.getSnapshot();
      sendJson(res, 200, {
        code: 0,
        environment: isTest ? 'TESTING' : 'PRODUCTION',
        provider: 'NextAI.ABTest.v4',
        experiments: snap.dim_ab_experiments,
        ad_test_keys: snap.dim_ad_test_keys,
      });
      return;
    }

    // Endpoint #4 & #5: A/B Cohort Group Assignment v4 (Production & Testing)
    if (
      pathname === '/api/v1/ab/groupv4' ||
      pathname === '/ab/groupv4' ||
      pathname === '/api/v1/ab/groupv4test' ||
      pathname === '/ab/groupv4test'
    ) {
      const body = await readJsonBody(req);
      const deviceId = String(body.device_id || body.player_id || 'DEV_NEXTAI_DEFAULT');
      const player = dbService.signupOrLoginPlayer(deviceId);
      sendJson(res, 200, {
        code: 0,
        player_id: player.player_id,
        cohort_group: player.cohort_group,
        bfs_hint_enabled: true,
        colorblind_overlay_default: true,
      });
      return;
    }

    // Endpoint #6: Player Registration & Authentication (`/api/v1/lwg/signup`)
    if (pathname === '/api/v1/lwg/signup' || pathname === '/lwg/signup') {
      const body = await readJsonBody(req);
      const deviceId = String(body.device_id || body.uid || 'DEV_NEXTAI_001');
      const player = dbService.signupOrLoginPlayer(deviceId);
      sendJson(res, 200, {
        code: 0,
        msg: 'NextAI Auth Success',
        player_profile: player,
      });
      return;
    }

    // Endpoint #7: Dynamic Application, Notification & Test Ad Waterfall Config (`/api/v1/lwg/appconfig`)
    if (pathname === '/api/v1/lwg/appconfig' || pathname === '/lwg/appconfig' || pathname === '/lwg/config') {
      const snap = dbService.getSnapshot();
      sendJson(res, 200, {
        code: 0,
        brand: 'NextAI Water Sort Master',
        aps_in_to_sec_test: 111,
        aps_ba_to_sec_test: 222,
        aps_ba_cd_sec_test: 333,
        noti_trigger_info: '20_300,50_1200,100_7200,200_86400,400_259200,401_604800',
        rateus_info: '50_3,70_3,100_2;70_5,100_2',
        in_it_sec: 10,
        ad_test_keys: snap.dim_ad_test_keys,
        game_modes: snap.dim_game_modes,
        iap_catalog: snap.dim_iap_catalog,
        big_bottles: snap.dim_big_bottles,
      });
      return;
    }

    // Endpoint #8: Gameplay Progression & Funnel Telemetry (`/api/v1/lwg/dots`)
    if (pathname === '/api/v1/lwg/dots' || pathname === '/lwg/dots') {
      const body = await readJsonBody(req);
      const ev = dbService.recordTelemetry({
        player_id: String(body.player_id || 'PLY_NEXTAI_001'),
        mode_code: String(body.mode_code || 'MAIN_LEVEL_REDUCED'),
        level_number: Number(body.level_number || 1),
        event_type: String(body.event_type || 'LEVEL_WIN'),
        moves_taken: Number(body.moves_taken || 14),
        optimal_bfs_moves: Number(body.optimal_bfs_moves || 12),
        duration_sec: Number(body.duration_sec || 45),
      });
      sendJson(res, 200, { code: 0, status: 'TELEMETRY_RECORDED', event: ev });
      return;
    }

    // Endpoint #9: Test Ad Impression & Revenue Attribution Ping (`/api/v1/lwg/ade`)
    if (pathname === '/api/v1/lwg/ade' || pathname === '/lwg/ade') {
      const body = await readJsonBody(req);
      const imp = dbService.recordAdImpression(
        String(body.player_id || 'PLY_NEXTAI_001'),
        String(body.ad_slot_id || 'NEXTAI_ADMOB_REWARDED')
      );
      sendJson(res, 200, { code: 0, status: 'AD_EVENT_RECORDED', impression: imp });
      return;
    }

    // Endpoint #10: Client Crash Logs & Player Feedback (`/api/v1/lwg/crash`, `/lwg/ext`, `/lwg/feedback`)
    if (
      pathname === '/api/v1/lwg/crash' ||
      pathname === '/lwg/crash' ||
      pathname === '/lwg/ext' ||
      pathname === '/lwg/feedback'
    ) {
      const body = await readJsonBody(req);
      const rec = dbService.recordCrashOrFeedback(
        String(body.player_id || 'PLY_NEXTAI_001'),
        String(body.report_type || 'FEEDBACK'),
        String(body.app_version || '2.0.0'),
        String(body.device_model || 'Samsung SM-A505F'),
        String(body.message || 'Client diagnostic ping OK')
      );
      sendJson(res, 200, { code: 0, status: 'REPORT_SAVED', report: rec });
      return;
    }

    // Endpoint #11: Device Fingerprinting & Anti-Fraud Attribution (`/api/v1/ddf/buckskin`)
    if (pathname === '/api/v1/ddf/buckskin' || pathname === '/ddf/buckskin') {
      const body = await readJsonBody(req);
      sendJson(res, 200, {
        code: 0,
        provider: 'NextAI.AntiFraud.Guard',
        device_id: body.device_id || 'DEV_SAM_A50_001',
        risk_score: 0.01,
        verdict: 'TRUSTED_DEVICE',
      });
      return;
    }

    // Endpoint #12: App Version Upgrade & Maintenance Gate (`/api/v1/upg/config`)
    if (pathname === '/api/v1/upg/config' || pathname === '/upg/config') {
      sendJson(res, 200, {
        code: 0,
        latest_version: '2.0.0',
        latest_version_code: 200,
        force_upgrade: false,
        maintenance_mode: false,
        download_url: 'https://nextai.global/games/water-sort-master',
      });
      return;
    }

    // Endpoint #13: Server-Side Idempotent IAP Receipt Verification (`/api/v1/iap/verify` & `/v1/nweoii`)
    if (pathname === '/api/v1/iap/verify' || pathname === '/v1/nweoii') {
      const body = await readJsonBody(req);
      const result = iapService.verifyReceipt({
        player_id: body.player_id as string | undefined,
        order_id: body.order_id as string | undefined,
        sku_code: body.sku_code as string | undefined,
        purchase_token: body.purchase_token as string | undefined,
      });
      sendJson(res, result.code === 0 ? 200 : 400, result);
      return;
    }

    sendJson(res, 404, {
      code: 404,
      error: `Route not found: ${pathname}`,
      available_portals: ['/cms', '/play', '/api/v1/health', '/api/v1/cms/overview'],
    });
  });

  return server;
}

async function bootstrap(): Promise<void> {
  const preferredPort = Number(process.env.BACKEND_PREFERRED_PORT || 4580);
  const port = await findAvailablePort(1000, 10000, preferredPort);
  const server = await createNextAiServer(port);

  server.listen(port, '0.0.0.0', () => {
    console.log(`[NextAI Backend] Server listening on http://127.0.0.1:${port} (CMS: /cms | Web Game: /play)`);
    if (fs.existsSync(STATE_JSON_PATH)) {
      try {
        const state = JSON.parse(fs.readFileSync(STATE_JSON_PATH, 'utf8'));
        state.backend_port = port;
        state.updated_at = new Date().toISOString();
        fs.writeFileSync(STATE_JSON_PATH, JSON.stringify(state, null, 2), 'utf8');
      } catch {}
    }
  });
}

if (require.main === module) {
  bootstrap().catch((err) => {
    console.error('[NextAI Backend] Fatal startup error:', err);
    process.exit(1);
  });
}

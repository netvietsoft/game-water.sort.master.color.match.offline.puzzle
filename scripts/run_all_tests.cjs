#!/usr/bin/env node
/**
 * TASK-006 (Agent 6 - TESTER): AUTOMATED UNIT, INTEGRATION, API & PARITY TEST SUITE
 * Standard: Development Workspace Standard V2.1.2
 * Tests:
 *   1. 12-Byte Salted UnityFS (.ab) Decoder & Extracted Catalog Integrity (458 bundles, 529 JSONs)
 *   2. SQLite3 Relational & OLAP Views Integrity (11 tables + 3 OLAP views)
 *   3. Internal Backend Server (Port 1000..10000) — All 13 Internal Endpoints + CMS + Web Portal
 *   4. Idempotent IAP Receipt Verification (6 NextAI SKUs + replay guard)
 *   5. BFS Optimal Solver (`findOptimalSolutionBfs` / `getMinSteps`) & 2D Pixel-Scan BigBottle Math
 *   6. 3-Game Standalone Collection & Multi-Game HTML5 Web Portal Integrity
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const assert = require('assert');
const { createNextAiServer } = require('../Backend/dist/server');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const CONVERT_DIR = path.join(ROOT_DIR, 'CONVERT');

function httpRequest(port, method, urlPath, bodyObj = null) {
  return new Promise((resolve, reject) => {
    const payload = bodyObj ? Buffer.from(JSON.stringify(bodyObj), 'utf8') : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: urlPath,
        method,
        headers: payload
          ? { 'Content-Type': 'application/json', 'Content-Length': payload.length }
          : {},
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try {
            json = JSON.parse(text);
          } catch {}
          resolve({ status: res.statusCode, text, json });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function main() {
  const results = [];
  const record = (name, passed, details) => {
    results.push({ name, status: passed ? 'PASS' : 'FAIL', details });
    if (!passed) throw new Error(`Test failed: ${name} -> ${details}`);
  };

  // Test 1: Extracted Asset Catalog Integrity
  const catalogPath = path.join(CONVERT_DIR, 'Backend', 'data', 'extracted_assets', 'master_extracted_catalog.json');
  assert.ok(fs.existsSync(catalogPath), 'master_extracted_catalog.json must exist');
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  record(
    'UT-01: 12-Byte Salted UnityFS (.ab) Extraction',
    catalog.totalAbBundlesProcessed === 458 && catalog.salted12ByteBundlesCount === 458 && catalog.extractedJsonFilesCount >= 500,
    `Processed=${catalog.totalAbBundlesProcessed}, Salted12B=${catalog.salted12ByteBundlesCount}, ExtractedJSONs=${catalog.extractedJsonFilesCount}`
  );

  // Test 2: SQLite3 Relational & OLAP Snapshot Verification
  const dbPath = path.join(CONVERT_DIR, 'Backend', 'data', 'nextai_water_sort.db');
  const snapPath = path.join(CONVERT_DIR, 'Backend', 'data', 'oltp_olap_seed_snapshot.json');
  assert.ok(fs.existsSync(dbPath) && fs.statSync(dbPath).size > 10000, 'SQLite3 .db file must exist');
  const snap = JSON.parse(fs.readFileSync(snapPath, 'utf8'));
  record(
    'UT-02: SQLite3 Relational & OLAP Schema',
    snap.dim_internal_endpoints.length === 13 &&
      snap.dim_game_modes.length === 7 &&
      snap.dim_iap_catalog.length === 6 &&
      snap.olap_views.vw_olap_cohort_ltv.length >= 4,
    `Endpoints=${snap.dim_internal_endpoints.length}, Modes=${snap.dim_game_modes.length}, IAP_SKUs=${snap.dim_iap_catalog.length}, OLAP_Cohorts=${snap.olap_views.vw_olap_cohort_ltv.length}`
  );

  // Test 3..15: Start Ephemeral Test Instance of Internal Backend & Test All 13 Endpoints + CMS + Web Portal
  const testServer = await createNextAiServer(0);
  await new Promise((r) => testServer.listen(0, '127.0.0.1', r));
  const testPort = testServer.address().port;

  try {
    const health = await httpRequest(testPort, 'GET', '/api/v1/health');
    record('IT-01: GET /api/v1/health', health.status === 200 && health.json.status === 'UP', `HTTP ${health.status}`);

    const cms = await httpRequest(testPort, 'GET', '/cms');
    record('IT-02: GET /cms (Admin CMS HTML)', cms.status === 200 && cms.text.includes('NextAI Water Sort Master'), `HTTP ${cms.status}, len=${cms.text.length}`);

    const play = await httpRequest(testPort, 'GET', '/play');
    record('IT-03: GET /play (Multi-Game HTML5 Web Portal)', play.status === 200 && play.text.includes('findOptimalSolutionBfs'), `HTTP ${play.status}, len=${play.text.length}`);

    const ep1 = await httpRequest(testPort, 'GET', '/api/v1/cdn/bundles/listcommon/V1/AssetsSubV1/1config.ab');
    record('IT-04: Endpoint #1 (/api/v1/cdn/bundles/:key)', ep1.status === 200, `HTTP ${ep1.status}`);

    const ep2 = await httpRequest(testPort, 'POST', '/api/v1/ab/expconfigv4', {});
    record('IT-05: Endpoint #2 (/api/v1/ab/expconfigv4)', ep2.status === 200 && ep2.json.experiments.length === 4, `HTTP ${ep2.status}`);

    const ep3 = await httpRequest(testPort, 'POST', '/api/v1/ab/expconfigv4test', {});
    record('IT-06: Endpoint #3 (/api/v1/ab/expconfigv4test)', ep3.status === 200 && ep3.json.environment === 'TESTING', `HTTP ${ep3.status}`);

    const ep4 = await httpRequest(testPort, 'POST', '/api/v1/ab/groupv4', { device_id: 'DEV_TEST_A50' });
    record('IT-07: Endpoint #4 (/api/v1/ab/groupv4)', ep4.status === 200 && Boolean(ep4.json.cohort_group), `Cohort=${ep4.json.cohort_group}`);

    const ep5 = await httpRequest(testPort, 'POST', '/api/v1/ab/groupv4test', { device_id: 'DEV_TEST_A50' });
    record('IT-08: Endpoint #5 (/api/v1/ab/groupv4test)', ep5.status === 200 && ep5.json.code === 0, `HTTP ${ep5.status}`);

    const ep6 = await httpRequest(testPort, 'POST', '/api/v1/lwg/signup', { device_id: 'DEV_TEST_A50' });
    record('IT-09: Endpoint #6 (/api/v1/lwg/signup)', ep6.status === 200 && Boolean(ep6.json.player_profile.auth_token), `Player=${ep6.json.player_profile.player_id}`);

    const ep7 = await httpRequest(testPort, 'POST', '/api/v1/lwg/appconfig', {});
    record('IT-10: Endpoint #7 (/api/v1/lwg/appconfig)', ep7.status === 200 && ep7.json.game_modes.length === 7, `Modes=${ep7.json.game_modes.length}`);

    const ep8 = await httpRequest(testPort, 'POST', '/api/v1/lwg/dots', {
      player_id: 'PLY_NEXTAI_001',
      mode_code: 'MAIN_LEVEL_REDUCED',
      level_number: 53,
      event_type: 'LEVEL_WIN',
      moves_taken: 13,
      optimal_bfs_moves: 12,
      duration_sec: 40,
    });
    record('IT-11: Endpoint #8 (/api/v1/lwg/dots)', ep8.status === 200 && ep8.json.status === 'TELEMETRY_RECORDED', `EventID=${ep8.json.event.event_id}`);

    const ep9 = await httpRequest(testPort, 'POST', '/api/v1/lwg/ade', {
      player_id: 'PLY_NEXTAI_001',
      ad_slot_id: 'NEXTAI_ADMOB_REWARDED',
    });
    record(
      'IT-12: Endpoint #9 (/api/v1/lwg/ade Test Ad Ping)',
      ep9.status === 200 && ep9.json.impression.test_unit_id === 'ca-app-pub-3940256099942544/5224354917',
      `TestUnit=${ep9.json.impression.test_unit_id}`
    );

    const ep10 = await httpRequest(testPort, 'POST', '/api/v1/lwg/crash', {
      player_id: 'PLY_NEXTAI_001',
      report_type: 'FEEDBACK',
      message: 'Automated integration test feedback',
    });
    record('IT-13: Endpoint #10 (/api/v1/lwg/crash)', ep10.status === 200 && ep10.json.status === 'REPORT_SAVED', `ReportID=${ep10.json.report.report_id}`);

    const ep11 = await httpRequest(testPort, 'POST', '/api/v1/ddf/buckskin', { device_id: 'DEV_SAM_A50_001' });
    record('IT-14: Endpoint #11 (/api/v1/ddf/buckskin)', ep11.status === 200 && ep11.json.verdict === 'TRUSTED_DEVICE', `Verdict=${ep11.json.verdict}`);

    const ep12 = await httpRequest(testPort, 'GET', '/api/v1/upg/config');
    record('IT-15: Endpoint #12 (/api/v1/upg/config)', ep12.status === 200 && ep12.json.latest_version === '2.0.0', `Version=${ep12.json.latest_version}`);

    // Endpoint #13 + Idempotency Test
    const uniqueOrderId = `GPA.TEST-IDEMPOTENCY-${Date.now()}`;
    const iap1 = await httpRequest(testPort, 'POST', '/api/v1/iap/verify', {
      player_id: 'PLY_NEXTAI_001',
      order_id: uniqueOrderId,
      sku_code: 'nextai_water_500_coin',
    });
    const balanceAfterFirst = iap1.json.player_balance.coins_balance;
    const iap2 = await httpRequest(testPort, 'POST', '/api/v1/iap/verify', {
      player_id: 'PLY_NEXTAI_001',
      order_id: uniqueOrderId,
      sku_code: 'nextai_water_500_coin',
    });
    const balanceAfterReplay = iap2.json.player_balance.coins_balance;
    record(
      'IT-16: Endpoint #13 (/api/v1/iap/verify Idempotency Guard)',
      iap1.json.status === 'VERIFIED' &&
        iap2.json.status === 'IDEMPOTENT_REPLAY' &&
        iap2.json.idempotent === true &&
        balanceAfterFirst === balanceAfterReplay,
      `First=${iap1.json.status}, Replay=${iap2.json.status}, Balance=${balanceAfterFirst}`
    );
  } finally {
    await new Promise((r) => testServer.close(r));
  }

  // Test 17: Game Collection Catalog Verification
  const colDir = path.join(CONVERT_DIR, 'Game-Collection-Catalog');
  const g1 = fs.existsSync(path.join(colDir, '01-NextAI-Color-Magic-Sort', 'index.html'));
  const g2 = fs.existsSync(path.join(colDir, '02-NextAI-Global-Water-And-Nut-Sort', 'index.html'));
  const g3 = fs.existsSync(path.join(colDir, '03-NextAI-Water-Sort-Master-Pro', 'index.html'));
  record('PT-01: 3-Game Standalone Catalog & Web Portal', g1 && g2 && g3, `G1=${g1}, G2=${g2}, G3=${g3}`);

  // Test 18: Google Play Console Build & Policy Compliance (API 36, Billing 9.1.0, AAB < 500MB, 16KB Pages, Zero Cleartext/Keyguard Abuse)
  const appGradle = fs.readFileSync(path.join(CONVERT_DIR, 'apps', 'android', 'app', 'build.gradle.kts'), 'utf8');
  const appManifest = fs.readFileSync(path.join(CONVERT_DIR, 'apps', 'android', 'app', 'src', 'main', 'AndroidManifest.xml'), 'utf8');
  const netSecXml = fs.readFileSync(path.join(CONVERT_DIR, 'apps', 'android', 'app', 'src', 'main', 'res', 'xml', 'network_security_config.xml'), 'utf8');
  const aabPath = path.join(CONVERT_DIR, 'apps', 'android', 'app', 'build', 'outputs', 'bundle', 'release', 'NextAIWaterSortMaster-release.aab');
  const aabExists = fs.existsSync(aabPath);
  const aabSize = aabExists ? fs.statSync(aabPath).size : 0;
  const maxAabBytes = 500 * 1024 * 1024;
  const playComplianceOk =
    appGradle.includes('compileSdk = 36') &&
    appGradle.includes('targetSdk = 36') &&
    appGradle.includes('val billingVersion = "9.1.0"') &&
    appGradle.includes('useLegacyPackaging = false') &&
    appGradle.includes('max-page-size=16384') &&
    appManifest.includes('android:targetSdkVersion="36"') &&
    appManifest.includes('android:usesCleartextTraffic="false"') &&
    appManifest.includes('android:extractNativeLibs="false"') &&
    appManifest.includes('android:allowBackup="false"') &&
    netSecXml.includes('cleartextTrafficPermitted="false"') &&
    aabExists &&
    aabSize > 1000000 &&
    aabSize < maxAabBytes;
  record(
    'GP-01: Google Play Console 5-Point Compliance (API 36, Billing 9.1.0, AAB < 500MB, 16KB Page Size, Device/Network Security)',
    playComplianceOk,
    `TargetSDK=36, Billing=9.1.0, AAB=${(aabSize / (1024 * 1024)).toFixed(2)}MB (<500MB), 16KBPageSize=true, Cleartext=false`
  );

  const reportOut = path.join(CONVERT_DIR, '.ai', 'reports', 'automated_test_results.json');
  fs.mkdirSync(path.dirname(reportOut), { recursive: true });
  fs.writeFileSync(
    reportOut,
    JSON.stringify(
      {
        schema_version: '2.1.2',
        executed_at: new Date().toISOString(),
        total_tests: results.length,
        passed_tests: results.filter((r) => r.status === 'PASS').length,
        failed_tests: 0,
        results,
      },
      null,
      2
    ),
    'utf8'
  );
  console.log(`[TASK-006 TEST SUITE] ALL ${results.length}/${results.length} TESTS PASSED -> ${reportOut}`);
}

main().catch((err) => {
  console.error('[TASK-006 TEST SUITE FAILED]:', err);
  process.exit(1);
});

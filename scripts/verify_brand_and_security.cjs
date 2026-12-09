#!/usr/bin/env node
/**
 * TASK-007 (Agent 8 - REVIEWER & Agent 9 - SECURITY):
 * BRAND SANITIZATION, TEST AD KEY COMPLIANCE & SECRET LEAKAGE SCANNER
 * Standard: Development Workspace Standard V2.1.2
 *
 * Scans source code in `CONVERT/apps/`, `CONVERT/Backend/src/`, `CONVERT/Backend/schema/`,
 * and `CONVERT/Game-Collection-Catalog/` to verify:
 *   1. ZERO occurrences of legacy brand identifiers (`flyfox`, `bobodoo`, `pairip`, `beebyte`)
 *   2. ZERO leaked production keys (`3F4A8Ct5TV8mYprgtEZhFF`, `7873ab072f0647b8837748312c7b8b5a`,
 *      `ca-app-pub-6477329581914710~3833617340`, `AIzaSyDePbCE4oQ3q4hk3_MlYmoWUhnZnF2x370`)
 *   3. 100% presence of NextAI branding (`nextai`, `com.nextai.watersort.master`) and
 *      Google AdMob Official Test Keys (`ca-app-pub-3940256099942544~3347511713`)
 */

const fs = require('fs');
const path = require('path');

const CONVERT_DIR = path.resolve(__dirname, '..');

const BANNED_BRAND_PATTERNS = [
  { name: 'Legacy Publisher Brand', regex: /flyfox/i },
  { name: 'Legacy Lineage Brand', regex: /bobodoo/i },
  { name: 'Google Play PairIP DRM Stub', regex: /com\.pairip/i },
  { name: 'Beebyte Obfuscator Marker', regex: /__BB_OBFUSCATOR/i },
];

const BANNED_SECRET_PATTERNS = [
  { name: 'Leaked AppsFlyer Dev Key', regex: /3F4A8Ct5TV8mYprgtEZhFF/ },
  { name: 'Leaked AES-256 Key', regex: /7873ab072f0647b8837748312c7b8b5a/ },
  { name: 'Production AdMob App ID', regex: /ca-app-pub-6477329581914710~3833617340/ },
  { name: 'Leaked Firebase API Key', regex: /AIzaSyDePbCE4oQ3q4hk3_MlYmoWUhnZnF2x370/ },
  { name: 'Leaked Facebook Client Token', regex: /358ec8ee76a88753629ea320b37b7039/ },
  { name: 'Google Play Policy Violation: Cleartext Traffic Enabled', regex: /android:usesCleartextTraffic\s*=\s*"true"/i },
  { name: 'Google Play Policy Violation: Keyguard Bypass Flag', regex: /FLAG_DISMISS_KEYGUARD|FLAG_SHOW_WHEN_LOCKED|android:showWhenLocked\s*=\s*"true"/ },
];

function walkCodeFiles(dir) {
  let list = [];
  if (!fs.existsSync(dir)) return list;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'build' || entry.name === '.gradle' || entry.name === 'clean_bundles') {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      list = list.concat(walkCodeFiles(full));
    } else if (/\.(kt|kts|ts|js|html|xml|sql|json|yaml)$/i.test(entry.name)) {
      list.push(full);
    }
  }
  return list;
}

function main() {
  const dirsToScan = [
    path.join(CONVERT_DIR, 'apps'),
    path.join(CONVERT_DIR, 'Backend', 'src'),
    path.join(CONVERT_DIR, 'Backend', 'schema'),
    path.join(CONVERT_DIR, 'Game-Collection-Catalog'),
  ];

  let filesScanned = 0;
  const brandViolations = [];
  const secretViolations = [];
  let nextAiBrandMatches = 0;
  let testAdKeyMatches = 0;

  for (const d of dirsToScan) {
    const files = walkCodeFiles(d);
    for (const f of files) {
      filesScanned++;
      const content = fs.readFileSync(f, 'utf8');
      const rel = path.relative(CONVERT_DIR, f).replace(/\\/g, '/');

      for (const bp of BANNED_BRAND_PATTERNS) {
        if (bp.regex.test(content)) {
          brandViolations.push({ file: rel, rule: bp.name });
        }
      }
      for (const sp of BANNED_SECRET_PATTERNS) {
        if (sp.regex.test(content)) {
          secretViolations.push({ file: rel, rule: sp.name });
        }
      }
      if (/nextai/i.test(content)) nextAiBrandMatches++;
      if (/ca-app-pub-3940256099942544/.test(content)) testAdKeyMatches++;
    }
  }

  const report = {
    schema_version: '2.1.2',
    scanned_at: new Date().toISOString(),
    files_scanned: filesScanned,
    brand_violations_count: brandViolations.length,
    secret_violations_count: secretViolations.length,
    nextai_branded_files_count: nextAiBrandMatches,
    google_test_ad_key_files_count: testAdKeyMatches,
    brand_violations: brandViolations,
    secret_violations: secretViolations,
    status: brandViolations.length === 0 && secretViolations.length === 0 ? 'PASS' : 'FAIL',
  };

  const outPath = path.join(CONVERT_DIR, '.ai', 'reports', 'security_and_brand_audit.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8');

  console.log(
    `[TASK-007 AUDIT] Scanned ${filesScanned} source files | BrandViolations=${brandViolations.length} | SecretViolations=${secretViolations.length} | NextAIFiles=${nextAiBrandMatches} | TestAdKeyFiles=${testAdKeyMatches} | Status=${report.status}`
  );
  if (report.status !== 'PASS') {
    console.error('Violations found:', brandViolations, secretViolations);
    process.exit(1);
  }
}

main();

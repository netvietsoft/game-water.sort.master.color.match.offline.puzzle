#!/usr/bin/env node
/**
 * TASK-005 (Requirements 9 & 10): STANDALONE GAME COLLECTION DIRECTORY & UNIFIED HTML5 WEB GAME PORTAL
 * Standard: Development Workspace Standard V2.1.2
 * Owner: Agent 3 (FRONTEND) & Agent 11 (DESIGNER)
 *
 * Builds:
 *   1. `CONVERT/Game-Collection-Catalog/` (inside CONVERT/)
 *   2. `E:\Decompiler\GAME\water sort\NextAI-Water-Sort-Game-Collection\` (top-level multi-game hub)
 * Containing 3 standalone game folders + the unified HTML5 Web Game Portal.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const PARENT_WATER_SORT_DIR = path.resolve(ROOT_DIR, '..');
const WEB_PORTAL_HTML = path.join(ROOT_DIR, 'CONVERT', 'apps', 'web', 'index.html');
const LOCAL_COLLECTION_DIR = path.join(ROOT_DIR, 'CONVERT', 'Game-Collection-Catalog');
const TOP_LEVEL_COLLECTION_DIR = path.join(PARENT_WATER_SORT_DIR, 'NextAI-Water-Sort-Game-Collection');

const GAMES = [
  {
    folder: '01-NextAI-Color-Magic-Sort',
    editionId: 'game1',
    defaultMode: 'VINE_ICE_LIFT_BAG',
    title: 'NextAI Color Magic Sort',
    packageName: 'com.nextai.watersort.colormagic',
    brandDomain: 'nextai.solution',
    signatureFeatures: [
      'Deliver Orders (Thu thập bình màu theo đơn đặt hàng)',
      'Mystery "?" Liquid Layers (Tầng nước ẩn sương mù)',
      'Curtain & Ice Obstacles (Chướng ngại vật Rèm che & Đóng băng)',
      'Botanical Garden Meta (Nâng cấp khu vườn thực vật)',
      'BFS Optimal Move Counter & Colorblind Accessibility Symbols',
    ],
  },
  {
    folder: '02-NextAI-Global-Water-And-Nut-Sort',
    editionId: 'game2',
    defaultMode: 'SPECIAL_COMBINE_CONTAINER',
    title: 'NextAI Global Water & Nut Sort',
    packageName: 'com.nextai.watersort.nutpuzzle',
    brandDomain: 'nextai.global',
    signatureFeatures: [
      'Dual Theme Engine: Liquid Water Sort + Mechanical Nut Sort (colorconfignut)',
      'Color Lock Neck & Lock Tag Obstacles (Khóa cổ bình theo màu)',
      'A/B Experiment v4 Cohort Balancing',
      'GoldBox Treasure Chest Progression',
      'BFS Optimal Move Counter & Colorblind Accessibility Symbols',
    ],
  },
  {
    folder: '03-NextAI-Water-Sort-Master-Pro',
    editionId: 'game3',
    defaultMode: 'MAIN_LEVEL_REDUCED',
    title: 'NextAI Water Sort Master Pro',
    packageName: 'com.nextai.watersort.master',
    brandDomain: 'nextai.technology',
    signatureFeatures: [
      '2D Pixel-Scanned BigBottle Sculpture (widthList from pixelinfo.json)',
      'Granular Sand Pouring Mode (BigSandFiller)',
      'Fruit Slice & Ice Cube 2D Polygon Physics + Fizz Audio (FruitBottle)',
      'Animated Snake & Swimming Fish Multi-Containers',
      '7..90-Day Streak Goal Selector (up to 1,050 GoldCoins)',
    ],
  },
];

function buildCollectionAt(targetRoot, baseHtml) {
  fs.mkdirSync(targetRoot, { recursive: true });

  // Write Master Unified Web Game Portal at root `index.html`
  fs.writeFileSync(path.join(targetRoot, 'index.html'), baseHtml, 'utf8');

  for (const g of GAMES) {
    const gDir = path.join(targetRoot, g.folder);
    fs.mkdirSync(gDir, { recursive: true });

    // Customize index.html to boot directly into that game edition & default mode
    const customizedHtml = baseHtml
      .replace("let currentGameEdition = 'game3';", `let currentGameEdition = '${g.editionId}';`)
      .replace("let currentMode = 'MAIN_LEVEL_REDUCED';", `let currentMode = '${g.defaultMode}';`)
      .replace('<title>NextAI Water Sort Master', `<title>${g.title} — Standalone HTML5 Edition | NextAI`);

    fs.writeFileSync(path.join(gDir, 'index.html'), customizedHtml, 'utf8');

    const manifest = {
      schema_version: '2.1.2',
      title: g.title,
      edition_id: g.editionId,
      package_name: g.packageName,
      brand_domain: g.brandDomain,
      default_mode: g.defaultMode,
      ad_keys_mode: 'GOOGLE_ADMOB_OFFICIAL_TEST_KEYS',
      admob_test_app_id: 'ca-app-pub-3940256099942544~3347511713',
      signature_features: g.signatureFeatures,
      entry_html: 'index.html',
    };
    fs.writeFileSync(path.join(gDir, 'game-manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

    const readme = `# ${g.title} (\`${g.packageName}\`)\n\n` +
      `- **Thương hiệu:** NextAI (\`${g.brandDomain}\`)\n` +
      `- **Chế độ mặc định:** \`${g.defaultMode}\`\n` +
      `- **Chơi ngay trên Web:** Mở [\`index.html\`](index.html) hoặc truy cập qua cổng tổng hợp [\`../index.html\`](../index.html).\n\n` +
      `## Tính năng đặc trưng\n` +
      g.signatureFeatures.map((f) => `- ${f}`).join('\n') +
      '\n';
    fs.writeFileSync(path.join(gDir, 'README.md'), readme, 'utf8');
  }

  const rootReadme = `# NextAI Water Sort Game Collection & HTML5 Web Game Hub\n\n` +
    `Thư mục tổng hợp 3 tựa game Water Sort đã được làm sạch thương hiệu sang **NextAI** và tích hợp cổng **Web Game HTML5 Tổng Hợp**:\n\n` +
    `1. [\`01-NextAI-Color-Magic-Sort/\`](01-NextAI-Color-Magic-Sort/README.md) — **NextAI Color Magic Sort** (\`com.nextai.watersort.colormagic\`)\n` +
    `2. [\`02-NextAI-Global-Water-And-Nut-Sort/\`](02-NextAI-Global-Water-And-Nut-Sort/README.md) — **NextAI Global Water & Nut Sort** (\`com.nextai.watersort.nutpuzzle\`)\n` +
    `3. [\`03-NextAI-Water-Sort-Master-Pro/\`](03-NextAI-Water-Sort-Master-Pro/README.md) — **NextAI Water Sort Master Pro** (\`com.nextai.watersort.master\`)\n\n` +
    `## Cổng Web Game HTML5 Tổng Hợp\n` +
    `- File khởi chạy trực tiếp: [\`index.html\`](index.html)\n` +
    `- URL qua NextAI Backend Server: \`http://127.0.0.1:4581/play\`\n`;
  fs.writeFileSync(path.join(targetRoot, 'README.md'), rootReadme, 'utf8');
}

function main() {
  const baseHtml = fs.readFileSync(WEB_PORTAL_HTML, 'utf8');
  buildCollectionAt(LOCAL_COLLECTION_DIR, baseHtml);
  buildCollectionAt(TOP_LEVEL_COLLECTION_DIR, baseHtml);
  console.log(
    `[TASK-005 COLLECTION] Built 3-Game Catalog & Unified HTML5 Web Portal at:\n  1. ${LOCAL_COLLECTION_DIR}\n  2. ${TOP_LEVEL_COLLECTION_DIR}`
  );
}

main();

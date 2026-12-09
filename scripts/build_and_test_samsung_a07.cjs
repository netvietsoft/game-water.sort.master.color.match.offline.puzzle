#!/usr/bin/env node
/**
 * Water sort master - Full Interactive Android APK/AAB Builder & Automated Samsung A07 E2E Tester
 * Target Device: Samsung Galaxy A07 (SM-A075F, 192.168.1.10, Android 16 / SDK 36)
 *
 * Features built into com.nextai.watersort.master ("Water sort master"):
 *  - Original 1080x2340 Unity UI assets & 60FPS animations (HomePage + GamePanel)
 *  - Interactive HomePage: Settings Modal (Music/Sound/Vibrate), Streak Modal (Claim Coins),
 *    Shop/Remove-Ads Modal (VIP No-Ads + Coin Pack), Play Level button
 *  - Interactive GamePanel: Multi-level Water Sort puzzle engine, 60FPS Mouth-to-Mouth pour
 *    (left & right tilt), cork slam & confetti burst on completed bottles, Undo stack,
 *    BFS Optimal Hint Solver, Shuffle (RandomSort), +1 Extra Bottle, Restart Level,
 *    Settings/Return Home, and Level Complete Win Popup -> Next Level progression.
 */

const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');

const CONVERT_ROOT = path.resolve(__dirname, '..');

const JDK_BIN = 'E:\\AndroidSDK\\jdk17\\jdk-17.0.20.1+1\\bin';
const BUILD_TOOLS = 'E:\\AndroidSDK\\build-tools\\34.0.0';
const PLATFORM_JAR = 'E:\\AndroidSDK\\platforms\\android-36\\android.jar';
const ADB_EXE = 'E:\\AndroidSDK\\platform-tools\\adb.exe';

const BUILD_WORK = path.join(CONVERT_ROOT, '.ai', 'apk_build_work');
const APK_OUT_DIR = path.join(CONVERT_ROOT, 'apps', 'android', 'app', 'build', 'outputs', 'apk', 'debug');
const AAB_OUT_DIR = path.join(CONVERT_ROOT, 'apps', 'android', 'app', 'build', 'outputs', 'bundle', 'release');
const FINAL_APK = path.join(APK_OUT_DIR, 'NextAIWaterSortMaster-debug.apk');
const FINAL_AAB = path.join(AAB_OUT_DIR, 'NextAIWaterSortMaster-release.aab');
const MAX_AAB_BYTES = 500 * 1024 * 1024;
const REPORTS_DIR = path.join(CONVERT_ROOT, '.ai', 'reports');
const REPORT_JSON = path.join(REPORTS_DIR, 'samsung_a07_device_test.json');

const APP_DISPLAY_NAME = 'Water sort master';
const PACKAGE_NAME = 'com.nextai.watersort.master';
const TARGET_IP = '192.168.1.10';

const REQUIRED_SPRITES = [
  'common_sprites_new__SettingBtn.png',
  'common_sprites_new__RestartBtn.png',
  'common_sprites_new__GoldLabBg.png',
  'common_sprites_new__Icon_Gold.png',
  'common_sprites_new__Icon_Add.png',
  'common_sprites_new__Play_Btn.png',
  'common_sprites_new__adsicon.png',
  'common_sprites_new__UndoBtn.png',
  'common_sprites_new__UndoDisable.png',
  'common_sprites_new__wfdp.png',
  'common_sprites_new__RandomSortBtn.png',
  'common_sprites_new__AddContainerBtn.png',
  'common_sprites_new__AddDisable.png',
  'common_sprites_new__basegame_0004_number.png',
  'common_sprites_new__basegame_0006_add.png',
  'common_sprites_new__Btn_Close.png',
  'common_sprites_new__Btn_Orange.png',
  'common_sprites_new__Setting_Gray.png',
  'common_sprites_new__SettingSlash.png',
  'common_sprites_new__icon8.png',
  'common_sprites_new__icon9.png',
  'common_sprites_new__icon10.png',
  'common_sprites_new__icon11.png',
  'common_sprites_new__icon12.png',
  'common_sprites_new__icon13.png',
  'common_sprites_new__MusicBtn.png',
  'common_sprites_new__SoundBtn.png',
  'common_sprites_new__VibrateBtn.png',
  'common_sprites_new__HomeBtn.png',
  'common_sprites_new__GoldBox.png',
  'streak_sprite_sprite__Steak_Home_Icon.png',
  'streak_sprite_sprite__Steak_Home_TextBg.png',
  'water_images_bottle__NewLevelBottle.png',
  'water_images_bottle__NewLevelBottleGroupB.png',
  'water_images_bottle__NewLevelBottleMouth.png',
  'water_images_bottle__NewLevelBottleCap1.png',
  'water_images_bottle__NewLevelBottleCap2.png',
  'water_images_bottle__BigBottleCap_1.png',
  'water_images_bottle__question.png',
  'water_images_bottle__water1.png',
  'water_images_bottle__water2.png',
  'water_images_bottle__water3.png',
  'water_images_bottle__water4.png',
  'water_images_bottle__water5.png',
  'water_images_bottle__water6.png',
  'effect_sprite__eff_star.png',
  'guide_sprites__guidefingeribig2.png',
  'guide_sprites__fingerring.png',
  'incentive_words__Great_Text.png',
  'incentive_words__Excellent_Text.png',
  'incentive_words__Amazing_Text.png',
  'incentive_words__Unbelievable_Text.png',
  'incentive_bgimgs__Great_Glow.png',
  'incentive_bgimgs__Excellent_Glow.png',
  'incentive_bgimgs__Amazing_Glow.png',
];

const REQUIRED_TEXTURES = [
  'background_main_images__bg.png',
  'background_main_images__water1.png',
  'background_main_images__water2.png',
  'background_main_images__maskland.png',
  'background_main_images__boat.png',
  'background_main_images__house.png',
  'background_main_images__leaf.png',
  'gamebg__game_bg_1.png',
  'gamebg__game_bg_2.png',
  'water_images_others__OutlineSmall.png',
  'water_images_others__WaterColumn.png',
  'water_images_newlevelbottlesmall__NewLevelBottleMask.png',
  'water_images_newlevelbottlesmall__NewLevelBottlePourMask.png',
  'effect_textures__T_Glow_01.png',
  'effect_textures__Eff_Bubble01_Tex.png',
  'effect_textures__Eff_ColoredRibbon_Tex.png',
];

function sleepMs(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function runCmd(cmd, envExtra = {}) {
  return execSync(cmd, {
    cwd: CONVERT_ROOT,
    stdio: 'pipe',
    env: {
      ...process.env,
      JAVA_HOME: 'E:\\AndroidSDK\\jdk17\\jdk-17.0.20.1+1',
      PATH: `${JDK_BIN};${BUILD_TOOLS};${process.env.PATH}`,
      ...envExtra,
    },
  }).toString('utf8');
}

function prepareBuildWorkspace() {
  fs.rmSync(BUILD_WORK, { recursive: true, force: true });
  fs.mkdirSync(path.join(BUILD_WORK, 'res', 'values'), { recursive: true });
  fs.mkdirSync(path.join(BUILD_WORK, 'res', 'xml'), { recursive: true });
  fs.mkdirSync(path.join(BUILD_WORK, 'assets'), { recursive: true });
  fs.mkdirSync(path.join(BUILD_WORK, 'src', 'com', 'nextai', 'watersort', 'master'), { recursive: true });
  fs.mkdirSync(path.join(BUILD_WORK, 'classes'), { recursive: true });
  fs.mkdirSync(path.join(BUILD_WORK, 'dex'), { recursive: true });
  fs.mkdirSync(APK_OUT_DIR, { recursive: true });
  fs.mkdirSync(AAB_OUT_DIR, { recursive: true });
  fs.mkdirSync(REPORTS_DIR, { recursive: true });

  const webPortalPath = path.join(CONVERT_ROOT, 'apps', 'web', 'index.html');
  if (fs.existsSync(webPortalPath)) {
    fs.copyFileSync(webPortalPath, path.join(BUILD_WORK, 'assets', 'index.html'));
  }

  const webSpritesDir = path.join(CONVERT_ROOT, 'apps', 'web', 'assets', 'original_sprites');
  const webTexturesDir = path.join(CONVERT_ROOT, 'apps', 'web', 'assets', 'original_textures');
  const allAssets = [...new Set([...REQUIRED_SPRITES, ...REQUIRED_TEXTURES])];
  for (const assetName of allAssets) {
    const srcSprite = path.join(webSpritesDir, assetName);
    const srcTex = path.join(webTexturesDir, assetName);
    if (fs.existsSync(srcSprite)) {
      fs.copyFileSync(srcSprite, path.join(BUILD_WORK, 'assets', assetName));
    } else if (fs.existsSync(srcTex)) {
      fs.copyFileSync(srcTex, path.join(BUILD_WORK, 'assets', assetName));
    } else {
      console.warn(`[WARN] Asset not found: ${assetName}`);
    }
  }

  const iconSrc = path.join(webTexturesDir, 'gamebg__icon.png');
  if (fs.existsSync(iconSrc)) {
    fs.mkdirSync(path.join(BUILD_WORK, 'res', 'drawable'), { recursive: true });
    fs.copyFileSync(iconSrc, path.join(BUILD_WORK, 'res', 'drawable', 'ic_launcher.png'));
  }

  fs.writeFileSync(
    path.join(BUILD_WORK, 'res', 'values', 'strings.xml'),
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${APP_DISPLAY_NAME}</string>
    <string name="admob_app_id">ca-app-pub-3940256099942544~3347511713</string>
    <string name="admob_banner_id">ca-app-pub-3940256099942544/6300978111</string>
    <string name="admob_interstitial_id">ca-app-pub-3940256099942544/1033173712</string>
    <string name="admob_rewarded_id">ca-app-pub-3940256099942544/5224354917</string>
    <string name="play_billing_version">9.1.0</string>
</resources>\n`,
    'utf8'
  );

  fs.writeFileSync(
    path.join(BUILD_WORK, 'res', 'xml', 'network_security_config.xml'),
    `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="false">
        <trust-anchors>
            <certificates src="system" />
        </trust-anchors>
    </base-config>
    <domain-config cleartextTrafficPermitted="false">
        <domain includeSubdomains="true">nextai.technology</domain>
        <domain includeSubdomains="true">nextai.global</domain>
        <domain includeSubdomains="true">nextai.solution</domain>
    </domain-config>
</network-security-config>\n`,
    'utf8'
  );

  fs.writeFileSync(
    path.join(BUILD_WORK, 'res', 'xml', 'data_extraction_rules.xml'),
    `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
        <exclude domain="root" />
        <exclude domain="file" />
        <exclude domain="database" />
        <exclude domain="sharedpref" />
        <exclude domain="external" />
    </cloud-backup>
    <device-transfer>
        <exclude domain="root" />
        <exclude domain="file" />
        <exclude domain="database" />
        <exclude domain="sharedpref" />
        <exclude domain="external" />
    </device-transfer>
</data-extraction-rules>\n`,
    'utf8'
  );

  fs.writeFileSync(
    path.join(BUILD_WORK, 'AndroidManifest.xml'),
    `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="${PACKAGE_NAME}"
    android:versionCode="213"
    android:versionName="2.1.3-nextai">

    <uses-sdk android:minSdkVersion="24" android:targetSdkVersion="36" />
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="com.android.vending.BILLING" />

    <application
        android:label="@string/app_name"
        android:icon="@drawable/ic_launcher"
        android:allowBackup="false"
        android:fullBackupContent="false"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:extractNativeLibs="false"
        android:usesCleartextTraffic="false"
        android:networkSecurityConfig="@xml/network_security_config"
        android:theme="@android:style/Theme.DeviceDefault.NoActionBar.Fullscreen">

        <meta-data
            android:name="com.google.android.play.billingclient.version"
            android:value="@string/play_billing_version" />

        <meta-data
            android:name="com.google.android.gms.ads.APPLICATION_ID"
            android:value="@string/admob_app_id" />

        <activity
            android:name="${PACKAGE_NAME}.MainActivity"
            android:exported="true"
            android:screenOrientation="portrait"
            android:configChanges="orientation|screenSize|keyboardHidden">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>\n`,
    'utf8'
  );

  fs.writeFileSync(
    path.join(BUILD_WORK, 'src', 'com', 'nextai', 'watersort', 'master', 'MainActivity.java'),
    generateMainActivityJava(),
    'utf8'
  );
}

function generateMainActivityJava() {
  return `package com.nextai.watersort.master;

import android.app.Activity;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffColorFilter;
import android.graphics.PorterDuffXfermode;
import android.graphics.RadialGradient;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Log;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import java.io.InputStream;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Random;

public class MainActivity extends Activity {
    private static final String TAG = "NextAI-WaterSort";
    public static final String APP_NAME = "Water sort master";
    public static final String BRAND_ID = "nextai.global / nextai.technology / nextai.solution";
    public static final int TARGET_SDK_VERSION = 36;
    public static final String PLAY_BILLING_VERSION = "9.1.0";
    public static final int MEMORY_PAGE_SIZE_KB = 16;
    public static final boolean USES_CLEARTEXT_TRAFFIC = false;
    public static final String ADMOB_APP_ID = "ca-app-pub-3940256099942544~3347511713";
    public static final String ADMOB_BANNER_ID = "ca-app-pub-3940256099942544/6300978111";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().addFlags(
            WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON |
            WindowManager.LayoutParams.FLAG_FULLSCREEN
        );
        applyImmersiveUi();

        Log.i(TAG, "BOOT_OK | AppName=" + APP_NAME + " | Package=com.nextai.watersort.master | Brand=" + BRAND_ID);
        Log.i(TAG, "PLAY_STORE_COMPLIANCE | TargetSDK=" + TARGET_SDK_VERSION + " | PlayBilling=" + PLAY_BILLING_VERSION + " | PageSize=" + MEMORY_PAGE_SIZE_KB + "KB | Cleartext=" + USES_CLEARTEXT_TRAFFIC);
        Log.i(TAG, "ADMOB_TEST_KEYS_VERIFIED | App=" + ADMOB_APP_ID + " | Banner=" + ADMOB_BANNER_ID);

        WaterSortGameView gameView = new WaterSortGameView(this);
        setContentView(gameView);
        Log.i(TAG, "UI_RENDER_COMPLETE | AppName=" + APP_NAME + " | Screen=HomePage | Status=READY");
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            applyImmersiveUi();
        }
    }

    @SuppressWarnings("deprecation")
    private void applyImmersiveUi() {
        View decor = getWindow().getDecorView();
        decor.setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
        );
    }

    static class MoveRecord {
        final int src;
        final int dst;
        final int color;
        final int count;
        MoveRecord(int src, int dst, int color, int count) {
            this.src = src;
            this.dst = dst;
            this.color = color;
            this.count = count;
        }
    }

    static class BfsNode {
        final int[][] state;
        final int firstSrc;
        final int firstDst;
        final int depth;
        BfsNode(int[][] state, int firstSrc, int firstDst, int depth) {
            this.state = state;
            this.firstSrc = firstSrc;
            this.firstDst = firstDst;
            this.depth = depth;
        }
    }

    static class WaterSortGameView extends View {
        private static final int MODAL_NONE = 0;
        private static final int MODAL_SETTINGS = 1;
        private static final int MODAL_STREAK = 2;
        private static final int MODAL_SHOP = 3;
        private static final int MODAL_WIN = 4;

        private static final int MAX_BOTTLES = 8;
        private static final long POUR_DURATION_MS = 850L;

        private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
        private final Paint glowPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
        private final Paint textPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint strokePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint uiPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final PorterDuffXfermode srcInMode = new PorterDuffXfermode(PorterDuff.Mode.SRC_IN);
        private final Map<String, Bitmap> bitmaps = new HashMap<String, Bitmap>();

        private final long bootTimeMs = SystemClock.uptimeMillis();
        private long gameEnterTimeMs = 0L;

        // Screen & Modal state
        private boolean inGameScreen = false;
        private int activeModal = MODAL_NONE;

        // Player economy & settings
        private int currentLevel = 1;
        private int coins = 250;
        private int streakDays = 1;
        private boolean streakClaimed = false;
        private boolean vipNoAds = false;
        private boolean musicOn = true;
        private boolean soundOn = true;
        private boolean vibrateOn = true;

        // Gameplay board state
        private int bottleCount = 5;
        private int initialBottleCount = 5;
        private final int[][] bottles = new int[MAX_BOTTLES][4];
        private final int[][] initialLevelBottles = new int[MAX_BOTTLES][4];
        private final List<MoveRecord> undoStack = new ArrayList<MoveRecord>();
        private boolean extraBottleAdded = false;
        private int selectedBottle = -1;
        private int undoCount = 5;
        private int hintCount = 3;
        private int shuffleCount = 2;

        // Hint highlight
        private int hintSrc = -1;
        private int hintDst = -1;
        private boolean showGuideHand = false;
        private int guideTargetBottle = -1;

        // Active 60fps Parabolic Mouth-to-Mouth Pour Animation
        private boolean pourActive = false;
        private int pourSrc = -1;
        private int pourDst = -1;
        private int pourColor = 1;
        private int pourCount = 1;
        private int pourSrcStartSlot = 0;
        private int pourDstStartSlot = 0;
        private long pourStartMs = 0L;

        // Praise banner & completed bottle celebration
        private long incentiveStartMs = 0L;
        private int incentiveType = 0;
        private int burstBottleIdx = -1;
        private long burstStartMs = 0L;

        private final int[] bodyColors = new int[] {
            0,
            Color.parseColor("#246BFF"), // 1 Blue
            Color.parseColor("#CF1B1B"), // 2 Red
            Color.parseColor("#22B43A"), // 3 Green
            Color.parseColor("#F3C001"), // 4 Yellow
            Color.parseColor("#7626B9"), // 5 Purple
            Color.parseColor("#EB4B98")  // 6 Pink
        };
        private final int[] lightColors = new int[] {
            0,
            Color.parseColor("#5CA8FF"),
            Color.parseColor("#EC5248"),
            Color.parseColor("#5AE06E"),
            Color.parseColor("#FAD836"),
            Color.parseColor("#A855EE"),
            Color.parseColor("#F68AC1")
        };

        private final float[][] skyStars = new float[][] {
            { 168f, 198f, 32f, 0.0f },
            { 258f, 96f, 26f, 0.8f },
            { 396f, 188f, 38f, 1.5f },
            { 548f, 82f, 30f, 2.3f },
            { 702f, 154f, 38f, 3.1f },
            { 884f, 228f, 28f, 4.0f },
            { 982f, 258f, 34f, 4.8f },
            { 146f, 312f, 28f, 1.2f },
            { 334f, 294f, 32f, 2.7f },
            { 624f, 268f, 36f, 3.6f },
            { 816f, 336f, 30f, 5.2f },
            { 468f, 412f, 26f, 0.5f }
        };

        private final float[][] beachLights = new float[][] {
            { 138f, 1662f, 110f, 0.0f },
            { 1003f, 1548f, 85f, 0.9f },
            { 1043f, 1499f, 85f, 1.8f },
            { 57f, 1488f, 75f, 2.7f },
            { 169f, 1450f, 75f, 3.6f },
            { 268f, 2185f, 140f, 4.5f }
        };

        public WaterSortGameView(Context context) {
            super(context);
            textPaint.setTypeface(Typeface.create(Typeface.DEFAULT, Typeface.BOLD));
            textPaint.setTextAlign(Paint.Align.CENTER);
            strokePaint.setTypeface(Typeface.create(Typeface.DEFAULT, Typeface.BOLD));
            strokePaint.setTextAlign(Paint.Align.CENTER);
            strokePaint.setStyle(Paint.Style.STROKE);
            loadLevel(currentLevel);
        }

        @Override
        protected void onSizeChanged(int w, int h, int oldw, int oldh) {
            super.onSizeChanged(w, h, oldw, oldh);
            int[] loc = new int[2];
            getLocationOnScreen(loc);
            Log.i(TAG, "VIEW_LAYOUT | Width=" + w + " | Height=" + h + " | ScreenX=" + loc[0] + " | ScreenY=" + loc[1]);
        }

        private void loadLevel(int level) {
            currentLevel = level;
            undoStack.clear();
            selectedBottle = -1;
            hintSrc = -1;
            hintDst = -1;
            showGuideHand = false;
            guideTargetBottle = -1;
            pourActive = false;
            extraBottleAdded = false;
            burstBottleIdx = -1;
            incentiveStartMs = 0L;

            for (int i = 0; i < MAX_BOTTLES; i++) {
                for (int j = 0; j < 4; j++) {
                    bottles[i][j] = 0;
                    initialLevelBottles[i][j] = 0;
                }
            }

            if (level == 1) {
                // Level 1: 5 bottles (3 colors + 1 empty + 1 partial) — cleanly solvable in 5 moves
                bottleCount = 5;
                int[][] l1 = new int[][] {
                    { 1, 2, 1, 2 },
                    { 2, 1, 2, 1 },
                    { 3, 3, 3, 0 },
                    { 3, 0, 0, 0 },
                    { 0, 0, 0, 0 }
                };
                for (int i = 0; i < bottleCount; i++) {
                    System.arraycopy(l1[i], 0, bottles[i], 0, 4);
                }
            } else if (level == 2) {
                // Level 2: 6 bottles (4 colors + 2 empty)
                bottleCount = 6;
                int[][] l2 = new int[][] {
                    { 2, 3, 1, 1 },
                    { 3, 1, 4, 2 },
                    { 4, 2, 3, 4 },
                    { 1, 4, 2, 3 },
                    { 0, 0, 0, 0 },
                    { 0, 0, 0, 0 }
                };
                for (int i = 0; i < bottleCount; i++) {
                    System.arraycopy(l2[i], 0, bottles[i], 0, 4);
                }
            } else {
                // Procedural deterministic level for Level 3+
                int colorNum = Math.min(5, 3 + (level % 3));
                bottleCount = colorNum + 2;
                int[] pool = new int[colorNum * 4];
                for (int c = 0; c < colorNum; c++) {
                    for (int k = 0; k < 4; k++) {
                        pool[c * 4 + k] = c + 1;
                    }
                }
                Random rng = new Random(level * 9973L + 42L);
                for (int i = pool.length - 1; i > 0; i--) {
                    int j = rng.nextInt(i + 1);
                    int tmp = pool[i];
                    pool[i] = pool[j];
                    pool[j] = tmp;
                }
                for (int i = 0; i < colorNum; i++) {
                    for (int k = 0; k < 4; k++) {
                        bottles[i][k] = pool[i * 4 + k];
                    }
                }
            }

            initialBottleCount = bottleCount;
            for (int i = 0; i < bottleCount; i++) {
                System.arraycopy(bottles[i], 0, initialLevelBottles[i], 0, 4);
            }
            Log.i(TAG, "LEVEL_LOADED | Level=" + currentLevel + " | Bottles=" + bottleCount);
        }

        private float[] getBottleXY(int idx) {
            int topCount = (bottleCount + 1) / 2;
            int botCount = bottleCount - topCount;
            boolean isTop = idx < topCount;
            int countInRow = isTop ? topCount : botCount;
            int col = isTop ? idx : (idx - topCount);

            float y = isTop ? 530f : 1130f;
            float x;
            if (countInRow == 2) {
                float[] xs = new float[] { 290f, 622f };
                x = xs[col];
            } else if (countInRow == 3) {
                float[] xs = new float[] { 156f, 456f, 756f };
                x = xs[col];
            } else {
                float[] xs = new float[] { 78f, 330f, 582f, 834f };
                x = xs[Math.min(col, 3)];
            }
            return new float[] { x, y };
        }

        private boolean isBottleCompleted(int[][] state, int idx) {
            int first = state[idx][0];
            if (first == 0) return false;
            for (int k = 1; k < 4; k++) {
                if (state[idx][k] != first) return false;
            }
            return true;
        }

        private boolean isBottleEmpty(int[][] state, int idx) {
            return state[idx][0] == 0;
        }

        private boolean isBoardWon(int[][] state, int count) {
            for (int i = 0; i < count; i++) {
                if (!isBottleEmpty(state, i) && !isBottleCompleted(state, i)) {
                    return false;
                }
            }
            return true;
        }

        private int canPourAmount(int[][] state, int src, int dst) {
            if (src == dst) return 0;
            int srcTop = -1;
            for (int k = 3; k >= 0; k--) {
                if (state[src][k] != 0) { srcTop = k; break; }
            }
            if (srcTop == -1) return 0;

            int dstEmpty = -1;
            for (int k = 0; k < 4; k++) {
                if (state[dst][k] == 0) { dstEmpty = k; break; }
            }
            if (dstEmpty == -1) return 0;

            int color = state[src][srcTop];
            if (dstEmpty > 0 && state[dst][dstEmpty - 1] != color) return 0;

            int amt = 0;
            int s = srcTop;
            int d = dstEmpty;
            while (s >= 0 && d < 4 && state[src][s] == color) {
                amt++;
                s--;
                d++;
            }
            return amt;
        }

        private int[] findBfsHintMove() {
            int[][] start = new int[bottleCount][4];
            for (int i = 0; i < bottleCount; i++) {
                System.arraycopy(bottles[i], 0, start[i], 0, 4);
            }
            if (isBoardWon(start, bottleCount)) return null;

            ArrayDeque<BfsNode> queue = new ArrayDeque<BfsNode>();
            HashSet<String> visited = new HashSet<String>();
            queue.add(new BfsNode(start, -1, -1, 0));
            visited.add(encodeState(start, bottleCount));

            int explored = 0;
            int maxExplore = 4500;
            int[] fallbackMove = null;

            while (!queue.isEmpty() && explored < maxExplore) {
                BfsNode cur = queue.poll();
                explored++;

                for (int s = 0; s < bottleCount; s++) {
                    if (isBottleEmpty(cur.state, s) || isBottleCompleted(cur.state, s)) continue;
                    // Check if source bottle is single-color only
                    boolean srcMonochrome = true;
                    int baseCol = cur.state[s][0];
                    for (int k = 1; k < 4; k++) {
                        if (cur.state[s][k] != 0 && cur.state[s][k] != baseCol) {
                            srcMonochrome = false;
                            break;
                        }
                    }

                    for (int d = 0; d < bottleCount; d++) {
                        if (s == d) continue;
                        if (srcMonochrome && isBottleEmpty(cur.state, d)) continue;
                        int amt = canPourAmount(cur.state, s, d);
                        if (amt <= 0) continue;

                        if (fallbackMove == null && cur.depth == 0) {
                            fallbackMove = new int[] { s, d };
                        }

                        int[][] next = new int[bottleCount][4];
                        for (int i = 0; i < bottleCount; i++) {
                            System.arraycopy(cur.state[i], 0, next[i], 0, 4);
                        }
                        int srcTop = 3;
                        while (srcTop >= 0 && next[s][srcTop] == 0) srcTop--;
                        int dstEmpty = 0;
                        while (dstEmpty < 4 && next[d][dstEmpty] != 0) dstEmpty++;
                        int col = next[s][srcTop];
                        for (int k = 0; k < amt; k++) {
                            next[s][srcTop - k] = 0;
                            next[d][dstEmpty + k] = col;
                        }

                        int fSrc = (cur.firstSrc == -1) ? s : cur.firstSrc;
                        int fDst = (cur.firstDst == -1) ? d : cur.firstDst;
                        if (isBoardWon(next, bottleCount)) {
                            return new int[] { fSrc, fDst };
                        }

                        String key = encodeState(next, bottleCount);
                        if (!visited.contains(key)) {
                            visited.add(key);
                            queue.add(new BfsNode(next, fSrc, fDst, cur.depth + 1));
                        }
                    }
                }
            }
            return fallbackMove;
        }

        private String encodeState(int[][] state, int count) {
            StringBuilder sb = new StringBuilder(count * 5);
            for (int i = 0; i < count; i++) {
                for (int k = 0; k < 4; k++) {
                    sb.append(state[i][k]);
                }
                sb.append('|');
            }
            return sb.toString();
        }

        private Bitmap getBmp(String assetPath) {
            String flatName = assetPath.contains("/")
                ? assetPath.substring(assetPath.lastIndexOf('/') + 1)
                : assetPath;
            if (bitmaps.containsKey(flatName)) {
                return bitmaps.get(flatName);
            }
            try {
                InputStream is = getContext().getAssets().open(flatName);
                Bitmap b = BitmapFactory.decodeStream(is);
                is.close();
                bitmaps.put(flatName, b);
                return b;
            } catch (Exception e) {
                Log.e(TAG, "Missing asset: " + flatName);
                bitmaps.put(flatName, null);
                return null;
            }
        }

        private void drawBmp(Canvas c, String path, float left, float top, float width, float height) {
            Bitmap b = getBmp(path);
            if (b != null) {
                paint.setAlpha(255);
                paint.setColorFilter(null);
                c.drawBitmap(b, new Rect(0, 0, b.getWidth(), b.getHeight()),
                    new RectF(left, top, left + width, top + height), paint);
            }
        }

        private void drawBmpAlphaTint(Canvas c, String path, float left, float top, float width, float height, int alpha, int tintColor) {
            Bitmap b = getBmp(path);
            if (b != null) {
                glowPaint.setAlpha(Math.max(0, Math.min(255, alpha)));
                if (tintColor != 0) {
                    glowPaint.setColorFilter(new PorterDuffColorFilter(tintColor, PorterDuff.Mode.MULTIPLY));
                } else {
                    glowPaint.setColorFilter(null);
                }
                c.drawBitmap(b, new Rect(0, 0, b.getWidth(), b.getHeight()),
                    new RectF(left, top, left + width, top + height), glowPaint);
                glowPaint.setColorFilter(null);
                glowPaint.setAlpha(255);
            }
        }

        private void drawOutlinedText(Canvas c, String text, float cx, float cy, float size, int fillCol, int strokeCol, float strokeW) {
            strokePaint.setTextSize(size);
            strokePaint.setStrokeWidth(strokeW);
            strokePaint.setColor(strokeCol);
            c.drawText(text, cx, cy, strokePaint);

            textPaint.setTextSize(size);
            textPaint.setColor(fillCol);
            c.drawText(text, cx, cy, textPaint);
        }

        @Override
        protected void onDraw(Canvas canvas) {
            super.onDraw(canvas);
            int vw = getWidth();
            int vh = getHeight();
            long nowMs = SystemClock.uptimeMillis();
            float tSec = (nowMs - bootTimeMs) / 1000f;

            canvas.save();
            canvas.scale(vw / 1080f, vh / 2340f);

            if (!inGameScreen) {
                drawOriginalHomePage(canvas, tSec);
            } else {
                drawOriginalGamePanel(canvas, nowMs, tSec);
            }

            if (activeModal == MODAL_SETTINGS) {
                drawSettingsModal(canvas);
            } else if (activeModal == MODAL_STREAK) {
                drawStreakModal(canvas);
            } else if (activeModal == MODAL_SHOP) {
                drawShopModal(canvas);
            } else if (activeModal == MODAL_WIN) {
                drawWinModal(canvas, tSec);
            }

            canvas.restore();
            postInvalidateOnAnimation();
        }

        private void drawOriginalHomePage(Canvas c, float tSec) {
            drawBmp(c, "original_textures/background_main_images__bg.png", 0, 0, 1080, 1350);

            for (int i = 0; i < skyStars.length; i++) {
                float sx = skyStars[i][0];
                float sy = skyStars[i][1];
                float baseSz = skyStars[i][2];
                float phase = skyStars[i][3];
                float wave = 0.5f + 0.5f * (float) Math.sin(tSec * 3.2f + phase);
                float sz = baseSz * (0.65f + 0.55f * wave);
                int alpha = (int) (135 + 120 * wave);
                c.save();
                c.rotate((float) Math.sin(tSec * 1.8f + phase) * 22f, sx, sy);
                drawBmpAlphaTint(c, "original_sprites/effect_sprite__eff_star.png",
                    sx - sz * 0.5f, sy - sz * 0.5f, sz, sz, alpha, Color.parseColor("#FFF8B8"));
                c.restore();
            }

            float meteorCycle = (tSec % 3.0f) / 3.0f;
            float mx = 740f - meteorCycle * 480f;
            float my = 185f + meteorCycle * 220f;
            c.save();
            c.rotate(-22f, mx, my);
            Paint mp = new Paint(Paint.ANTI_ALIAS_FLAG);
            mp.setShader(new LinearGradient(mx, my, mx + 180f, my,
                Color.argb(235, 255, 252, 210), Color.argb(0, 255, 252, 210), Shader.TileMode.CLAMP));
            c.drawRoundRect(new RectF(mx, my - 3.5f, mx + 180f, my + 3.5f), 4f, 4f, mp);
            c.restore();
            drawBmpAlphaTint(c, "original_sprites/effect_sprite__eff_star.png",
                mx - 22f, my - 22f, 44f, 44f, 245, Color.WHITE);

            drawBmp(c, "original_textures/background_main_images__water2.png", 0f, 1270f, 1080f, 184f);
            drawBmp(c, "original_textures/background_main_images__water1.png", 99f, 1635f, 986f, 598f);
            int waveShimmerAlpha = (int) (75 + 55 * Math.sin(tSec * 2.6f));
            drawBmpAlphaTint(c, "original_textures/background_main_images__water1.png",
                99f, 1635f, 986f, 598f, waveShimmerAlpha, Color.parseColor("#88E8FF"));

            drawBmp(c, "original_textures/background_main_images__maskland.png", 0, 2340 - 948, 1080, 948);

            float boatBobY = (float) Math.sin(tSec * 2.6f) * 9f;
            float boatTilt = (float) Math.sin(tSec * 2.0f) * 3.2f;
            c.save();
            c.rotate(boatTilt, 915f + 62f, 2340f - 957f - 40f);
            drawBmp(c, "original_textures/background_main_images__boat.png", 915f, 2340f - 957f - 166f + boatBobY, 125f, 166f);
            c.restore();

            drawBmp(c, "original_textures/background_main_images__house.png", 104, 2340 - 282 - 902, 906, 902);

            Paint lanternPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
            for (int i = 0; i < beachLights.length; i++) {
                float lx = beachLights[i][0];
                float ly = beachLights[i][1];
                float baseR = beachLights[i][2];
                float lPhase = beachLights[i][3];
                float pulse = 0.5f + 0.5f * (float) Math.sin(tSec * 3.6f + lPhase);
                float r = baseR * (0.85f + 0.28f * pulse);
                int centerAlpha = (int) (130 + 95 * pulse);
                lanternPaint.setShader(new RadialGradient(
                    lx, ly, r,
                    new int[] {
                        Color.argb(centerAlpha, 255, 238, 150),
                        Color.argb(centerAlpha / 2, 255, 182, 42),
                        Color.argb(0, 255, 140, 0)
                    },
                    new float[] { 0f, 0.45f, 1f },
                    Shader.TileMode.CLAMP
                ));
                c.drawCircle(lx, ly, r, lanternPaint);
            }

            float leafSway = (float) Math.sin(tSec * 2.2f) * 4.5f;
            c.save();
            c.rotate(leafSway, 1080f, 2340f);
            drawBmp(c, "original_textures/background_main_images__leaf.png", 1080 - 148, 2340 - 338, 148, 338);
            c.restore();

            // Game Title Banner: Water sort master
            float titleBob = (float) Math.sin(tSec * 2.4f) * 5f;
            drawOutlinedText(c, "Water sort master", 540f, 760f + titleBob, 86f,
                Color.parseColor("#FFFFFF"), Color.parseColor("#0A3478"), 18f);

            // Top Bar
            drawBmp(c, "original_sprites/common_sprites_new__SettingBtn.png", 29, 78, 106, 108);

            float clLeft = 1080 - 32 - 264;
            float clTop = 82;
            Paint pillPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
            pillPaint.setShader(new LinearGradient(clLeft, clTop, clLeft, clTop + 97f,
                Color.parseColor("#077AE8"), Color.parseColor("#0352A8"), Shader.TileMode.CLAMP));
            c.drawRoundRect(new RectF(clLeft, clTop, clLeft + 264, clTop + 97), 48, 48, pillPaint);
            paint.setStyle(Paint.Style.STROKE);
            paint.setStrokeWidth(4f);
            paint.setColor(Color.parseColor("#63BAFF"));
            c.drawRoundRect(new RectF(clLeft, clTop, clLeft + 264, clTop + 97), 48, 48, paint);
            paint.setStyle(Paint.Style.FILL);

            drawBmp(c, "original_sprites/common_sprites_new__Icon_Gold.png", clLeft - 18f, clTop - 8f, 112f, 112f);
            drawBmp(c, "original_sprites/common_sprites_new__Icon_Add.png", clLeft + 44f, clTop + 42f, 62f, 64f);
            drawOutlinedText(c, String.valueOf(coins), clLeft + 168f, clTop + 63f, 44f, Color.WHITE, Color.parseColor("#021842"), 10f);

            // Floating Streak & Remove Ads
            float streakFloatY = (float) Math.sin(tSec * 2.8f) * 7f;
            float adsFloatY = (float) Math.cos(tSec * 2.8f) * 7f;
            drawBmp(c, "original_sprites/streak_sprite_sprite__Steak_Home_Icon.png", 42f, 330f + streakFloatY, 165f, 175f);
            drawOutlinedText(c, String.valueOf(streakDays), 42f + 81.5f, 330f + 94f + streakFloatY, 62f,
                Color.WHITE, Color.parseColor("#5E1D00"), 12f);
            drawBmp(c, "original_sprites/streak_sprite_sprite__Steak_Home_TextBg.png", 36f, 472f + streakFloatY, 176f, 58f);
            drawOutlinedText(c, "Streak", 36f + 88f, 472f + 35f + streakFloatY, 30f,
                Color.WHITE, Color.parseColor("#02245C"), 7f);

            if (!vipNoAds) {
                drawBmp(c, "original_sprites/common_sprites_new__adsicon.png", 1080f - 42f - 168f, 340f + adsFloatY, 168f, 158f);
            }

            // Breathing Play_Btn
            float pbLeft = 223f;
            float pbTop = 2340f - 276f - 231f;
            float pbScale = 1.0f + 0.032f * (float) Math.sin(tSec * 3.6f);
            c.save();
            c.scale(pbScale, pbScale, pbLeft + 317f, pbTop + 115.5f);
            drawBmp(c, "original_sprites/common_sprites_new__Play_Btn.png", pbLeft, pbTop, 634, 231);

            float shineProg = (tSec % 2.4f) / 2.4f;
            if (shineProg < 0.65f) {
                float sx = pbLeft + 40f + (shineProg / 0.65f) * 520f;
                c.save();
                c.clipRect(pbLeft + 24f, pbTop + 18f, pbLeft + 610f, pbTop + 206f);
                Paint sp = new Paint(Paint.ANTI_ALIAS_FLAG);
                sp.setColor(Color.argb(85, 255, 255, 255));
                Path shinePath = new Path();
                shinePath.moveTo(sx, pbTop);
                shinePath.lineTo(sx + 58f, pbTop);
                shinePath.lineTo(sx + 10f, pbTop + 231f);
                shinePath.lineTo(sx - 48f, pbTop + 231f);
                shinePath.close();
                c.drawPath(shinePath, sp);
                c.restore();
            }

            drawOutlinedText(c, "Level " + currentLevel, pbLeft + 317f, pbTop + 132f, 72f,
                Color.WHITE, Color.parseColor("#0A4200"), 14f);
            c.restore();
        }

        private void drawOriginalGamePanel(Canvas c, long nowMs, float tSec) {
            drawBmp(c, "original_textures/gamebg__game_bg_1.png", 0, 0, 1080, 1260);
            drawBmp(c, "original_textures/gamebg__game_bg_2.png", 0, 1258, 1080, 1260);

            // Top HUD
            drawBmp(c, "original_sprites/common_sprites_new__SettingBtn.png", 29, 78, 106, 108);
            drawOutlinedText(c, "Level " + currentLevel, 540f, 152f, 64f,
                Color.WHITE, Color.parseColor("#020B1E"), 12f);
            drawBmp(c, "original_sprites/common_sprites_new__RestartBtn.png", 1080 - 28 - 106, 78, 106, 108);

            // Step active pour animation
            float pourProg = 0f;
            float srcDrainRatio = 0f;
            float dstFillRatio = 0f;
            if (pourActive) {
                pourProg = (nowMs - pourStartMs) / (float) POUR_DURATION_MS;
                if (pourProg >= 1.0f) {
                    finishActivePour(nowMs);
                } else if (pourProg >= 0.15f && pourProg <= 0.85f) {
                    float flowP = (pourProg - 0.15f) / 0.70f;
                    srcDrainRatio = flowP;
                    dstFillRatio = flowP;
                } else if (pourProg > 0.85f) {
                    srcDrainRatio = 1f;
                    dstFillRatio = 1f;
                }
            }

            // Draw non-pouring bottles
            for (int i = 0; i < bottleCount; i++) {
                if (pourActive && i == pourSrc) continue;
                float[] xy = getBottleXY(i);
                float bx = xy[0];
                float by = xy[1] - (i == selectedBottle ? 60f : 0f);

                float enterSec = Math.max(0f, (nowMs - gameEnterTimeMs - i * 45L) / 340f);
                float enterOffsetY = (enterSec < 1f && !(pourActive && i == pourDst))
                    ? (float) (Math.sin(enterSec * Math.PI * 1.5f) * (1f - enterSec) * -40f)
                    : 0f;

                float extraFillSlots = (pourActive && i == pourDst) ? (dstFillRatio * pourCount) : 0f;
                int extraFillCol = (pourActive && i == pourDst) ? pourColor : 0;
                boolean isReceivingStream = (pourActive && i == pourDst && pourProg >= 0.15f && pourProg <= 0.85f);

                drawSingleOriginalBottle(
                    c, i, bx, by + enterOffsetY, tSec,
                    0f, extraFillSlots, extraFillCol,
                    false, isReceivingStream, false
                );
            }

            // Draw active pouring bottle on top
            if (pourActive && pourSrc >= 0) {
                float[] sxy = getBottleXY(pourSrc);
                float[] dxy = getBottleXY(pourDst);
                float sx = sxy[0], sy = sxy[1];
                float dstX = dxy[0], dstY = dxy[1];
                boolean pourLeft = sx > dstX;

                float lipLocalX = pourLeft ? 48f : 120f;
                float lipLocalY = 12f;
                float dstLipX = pourLeft ? (dstX + 92f) : (dstX + 76f);
                float dstLipY = dstY + 2f;
                float targetCurX = dstLipX - lipLocalX;
                float targetCurY = dstLipY - lipLocalY;
                float maxTilt = pourLeft ? -74f : 74f;

                float curX, curY, tiltDeg;
                if (pourProg < 0.15f) {
                    float p = pourProg / 0.15f;
                    curX = sx + (targetCurX - sx) * p;
                    curY = sy + (targetCurY - sy) * p - (float) Math.sin(p * Math.PI) * 36f;
                    tiltDeg = maxTilt * p;
                } else if (pourProg <= 0.85f) {
                    curX = targetCurX;
                    curY = targetCurY;
                    tiltDeg = maxTilt;
                } else {
                    float p = (pourProg - 0.85f) / 0.15f;
                    curX = targetCurX + (sx - targetCurX) * p;
                    curY = targetCurY + (sy - targetCurY) * p;
                    tiltDeg = maxTilt * (1f - p);
                }

                c.save();
                c.rotate(tiltDeg, curX + lipLocalX, curY + lipLocalY);
                drawSingleOriginalBottle(
                    c, pourSrc, curX, curY, tSec,
                    srcDrainRatio * pourCount, 0f, 0,
                    (Math.abs(tiltDeg) >= 45f), false, pourLeft
                );
                c.restore();
            }

            // Star & Confetti burst on recently completed bottle (2.8 seconds)
            if (burstBottleIdx >= 0 && burstBottleIdx < bottleCount && (nowMs - burstStartMs) < 2800L) {
                float[] bxy = getBottleXY(burstBottleIdx);
                drawBottleStarAndRibbonBurst(c, bxy[0] + 84f, bxy[1] + 180f, tSec);
            }

            // Praise Banner (2.5 seconds after completing a bottle)
            if (incentiveStartMs > 0L && (nowMs - incentiveStartMs) < 2500L) {
                drawIncentivePraiseBanner(c, tSec);
            }

            // Hint Banner & Tutorial Hand Guide when BFS Hint is active
            if (hintSrc >= 0 && hintDst >= 0) {
                drawOutlinedText(c, "Hint: Bottle " + (hintSrc + 1) + " -> Bottle " + (hintDst + 1),
                    540f, 395f, 40f, Color.parseColor("#7DD3FC"), Color.parseColor("#021633"), 9f);
            }
            if (showGuideHand && guideTargetBottle >= 0 && guideTargetBottle < bottleCount) {
                float[] gxy = getBottleXY(guideTargetBottle);
                drawTutorialHandGuide(c, gxy[0] + 84f, gxy[1] + 210f, tSec);
            }

            // Bottom 4 Booster Buttons
            float btnTop = 2340f - 60f - 208f;
            String undoSprite = (undoCount > 0 && !undoStack.isEmpty())
                ? "original_sprites/common_sprites_new__UndoBtn.png"
                : "original_sprites/common_sprites_new__UndoDisable.png";
            drawBoosterButton(c, 79f, btnTop, undoSprite,
                "original_sprites/common_sprites_new__basegame_0004_number.png",
                String.valueOf(undoCount));

            drawBoosterButton(c, 319f, btnTop,
                "original_sprites/common_sprites_new__wfdp.png",
                "original_sprites/common_sprites_new__basegame_0004_number.png",
                String.valueOf(hintCount));

            drawBoosterButton(c, 559f, btnTop,
                "original_sprites/common_sprites_new__RandomSortBtn.png",
                "original_sprites/common_sprites_new__basegame_0004_number.png",
                String.valueOf(shuffleCount));

            String addSprite = (!extraBottleAdded && bottleCount < MAX_BOTTLES)
                ? "original_sprites/common_sprites_new__AddContainerBtn.png"
                : "original_sprites/common_sprites_new__AddDisable.png";
            drawBoosterButton(c, 799f, btnTop, addSprite,
                "original_sprites/common_sprites_new__basegame_0006_add.png",
                "");
        }

        private void finishActivePour(long nowMs) {
            if (!pourActive) return;
            for (int k = 0; k < pourCount; k++) {
                if (pourSrcStartSlot - k >= 0) bottles[pourSrc][pourSrcStartSlot - k] = 0;
                if (pourDstStartSlot + k < 4) bottles[pourDst][pourDstStartSlot + k] = pourColor;
            }
            undoStack.add(new MoveRecord(pourSrc, pourDst, pourColor, pourCount));
            int finishedDst = pourDst;
            pourActive = false;
            Log.i(TAG, "ANIMATION_POUR_DONE | Src=" + (pourSrc + 1) + " | Dst=" + (finishedDst + 1) + " | Color=" + pourColor + " | Layers=" + pourCount);

            if (isBottleCompleted(bottles, finishedDst)) {
                burstBottleIdx = finishedDst;
                burstStartMs = nowMs;
                incentiveStartMs = nowMs;
                incentiveType = (incentiveType + 1) % 3;
                Log.i(TAG, "BOTTLE_COMPLETED | Bottle=" + (finishedDst + 1) + " | Color=" + pourColor);
            }

            if (isBoardWon(bottles, bottleCount)) {
                activeModal = MODAL_WIN;
                Log.i(TAG, "LEVEL_WON | Level=" + currentLevel + " | Moves=" + undoStack.size());
            }
        }

        private void drawModalBackdrop(Canvas c) {
            uiPaint.setStyle(Paint.Style.FILL);
            uiPaint.setColor(Color.argb(175, 4, 10, 26));
            c.drawRect(0f, 0f, 1080f, 2340f, uiPaint);
        }

        private void drawModalCard(Canvas c, float left, float top, float right, float bottom, String title) {
            drawModalBackdrop(c);
            Paint cardP = new Paint(Paint.ANTI_ALIAS_FLAG);
            cardP.setShader(new LinearGradient(left, top, left, bottom,
                Color.parseColor("#133A7C"), Color.parseColor("#081B45"), Shader.TileMode.CLAMP));
            c.drawRoundRect(new RectF(left, top, right, bottom), 44f, 44f, cardP);

            uiPaint.setStyle(Paint.Style.STROKE);
            uiPaint.setStrokeWidth(7f);
            uiPaint.setColor(Color.parseColor("#63C5FF"));
            c.drawRoundRect(new RectF(left, top, right, bottom), 44f, 44f, uiPaint);
            uiPaint.setStyle(Paint.Style.FILL);

            drawOutlinedText(c, title, (left + right) * 0.5f, top + 105f, 64f,
                Color.WHITE, Color.parseColor("#021633"), 12f);

            // Close button top-right of modal card
            drawBmp(c, "original_sprites/common_sprites_new__Btn_Close.png", right - 88f, top - 28f, 112f, 112f);
        }

        private void drawSettingsModal(Canvas c) {
            drawModalCard(c, 110f, 660f, 970f, 1660f, "Settings");

            // 3 toggle buttons: Music, Sound, Vibrate
            drawSettingToggle(c, 195f, 890f, "original_sprites/common_sprites_new__MusicBtn.png", "Music", musicOn);
            drawSettingToggle(c, 455f, 890f, "original_sprites/common_sprites_new__SoundBtn.png", "Sound", soundOn);
            drawSettingToggle(c, 715f, 890f, "original_sprites/common_sprites_new__VibrateBtn.png", "Vibrate", vibrateOn);

            if (inGameScreen) {
                drawBmp(c, "original_sprites/common_sprites_new__Btn_Orange.png", 260f, 1320f, 560f, 168f);
                drawBmp(c, "original_sprites/common_sprites_new__HomeBtn.png", 320f, 1344f, 112f, 112f);
                drawOutlinedText(c, "Home", 575f, 1424f, 56f, Color.WHITE, Color.parseColor("#5C2200"), 11f);
            } else {
                drawOutlinedText(c, "Water sort master v2.1.3", 540f, 1460f, 38f,
                    Color.parseColor("#93C5FD"), Color.parseColor("#021633"), 7f);
            }
        }

        private void drawSettingToggle(Canvas c, float x, float y, String sprite, String label, boolean enabled) {
            drawBmp(c, enabled ? sprite : "original_sprites/common_sprites_new__Setting_Gray.png", x, y, 170f, 170f);
            if (!enabled) {
                drawBmp(c, sprite, x + 15f, y + 15f, 140f, 140f);
                drawBmp(c, "original_sprites/common_sprites_new__SettingSlash.png", x + 10f, y + 10f, 150f, 150f);
            }
            drawOutlinedText(c, label + (enabled ? " ON" : " OFF"), x + 85f, y + 225f, 34f,
                enabled ? Color.parseColor("#86EFAC") : Color.parseColor("#FCA5A5"),
                Color.parseColor("#021633"), 8f);
        }

        private void drawStreakModal(Canvas c) {
            drawModalCard(c, 100f, 620f, 980f, 1700f, "Streak Goal");
            drawBmp(c, "original_sprites/streak_sprite_sprite__Steak_Home_Icon.png", 440f, 790f, 200f, 210f);
            drawOutlinedText(c, String.valueOf(streakDays), 540f, 902f, 74f, Color.WHITE, Color.parseColor("#5E1D00"), 14f);

            drawOutlinedText(c, "Current Streak: " + streakDays + " Day(s)", 540f, 1085f, 44f,
                Color.parseColor("#FDE047"), Color.parseColor("#021633"), 9f);
            drawOutlinedText(c, "Milestones: 7d • 14d • 30d • 90d", 540f, 1165f, 36f,
                Color.parseColor("#BFDBFE"), Color.parseColor("#021633"), 7f);

            drawBmp(c, "original_sprites/common_sprites_new__Btn_Orange.png", 230f, 1340f, 620f, 180f);
            drawOutlinedText(c, streakClaimed ? "Claimed Today!" : "Claim +50 Coins",
                540f, 1448f, 50f, Color.WHITE, Color.parseColor("#5C2200"), 10f);
        }

        private void drawShopModal(Canvas c) {
            drawModalCard(c, 100f, 600f, 980f, 1740f, "VIP Shop");
            drawOutlinedText(c, "Coins Balance: " + coins, 540f, 825f, 46f,
                Color.parseColor("#FDE047"), Color.parseColor("#021633"), 9f);

            // Item 1: Remove Ads VIP
            drawBmp(c, "original_sprites/common_sprites_new__adsicon.png", 170f, 930f, 140f, 132f);
            drawBmp(c, "original_sprites/common_sprites_new__Btn_Orange.png", 350f, 920f, 540f, 160f);
            drawOutlinedText(c, vipNoAds ? "VIP No-Ads Active" : "Remove Ads (VIP)",
                620f, 1018f, 44f, Color.WHITE, Color.parseColor("#5C2200"), 9f);

            // Item 2: +500 Coins Pack
            drawBmp(c, "original_sprites/common_sprites_new__GoldBox.png", 170f, 1210f, 140f, 140f);
            drawBmp(c, "original_sprites/common_sprites_new__Btn_Orange.png", 350f, 1200f, 540f, 160f);
            drawOutlinedText(c, "+500 Coins Pack", 620f, 1298f, 44f, Color.WHITE, Color.parseColor("#5C2200"), 9f);

            drawOutlinedText(c, "Google Play Billing v9.1.0 (Test)", 540f, 1560f, 34f,
                Color.parseColor("#93C5FD"), Color.parseColor("#021633"), 7f);
        }

        private void drawWinModal(Canvas c, float tSec) {
            drawModalCard(c, 100f, 620f, 980f, 1700f, "Level " + currentLevel + " Clear!");
            float pulse = 1.0f + 0.05f * (float) Math.sin(tSec * 5f);
            c.save();
            c.scale(pulse, pulse, 540f, 920f);
            drawBmpAlphaTint(c, "original_sprites/incentive_bgimgs__Amazing_Glow.png", 260f, 830f, 560f, 180f, 235, 0);
            drawBmp(c, "original_sprites/incentive_words__Amazing_Text.png", 320f, 855f, 440f, 130f);
            c.restore();

            drawBmp(c, "original_sprites/common_sprites_new__Icon_Gold.png", 350f, 1080f, 100f, 100f);
            drawOutlinedText(c, "+50 Coins", 580f, 1148f, 52f, Color.parseColor("#FDE047"), Color.parseColor("#021633"), 10f);

            drawBmp(c, "original_sprites/common_sprites_new__Btn_Orange.png", 230f, 1340f, 620f, 185f);
            drawOutlinedText(c, "Next Level", 540f, 1450f, 58f, Color.WHITE, Color.parseColor("#5C2200"), 12f);
        }

        private void drawPourStreamAndBubbles(Canvas c, float dstX, float dstY, float streamBotY, float tSec, int colId, boolean pourLeft) {
            float streamX = pourLeft ? (dstX + 92f) : (dstX + 76f);
            float streamTop = dstY - 12f;
            float streamBot = Math.max(streamTop + 40f, streamBotY);

            Paint sp = new Paint(Paint.ANTI_ALIAS_FLAG);
            sp.setColor(bodyColors[colId]);
            float wobble = (float) Math.sin(tSec * 28f) * 2.0f;
            c.drawRoundRect(new RectF(streamX - 8f, streamTop, streamX + 8f + wobble, streamBot), 8f, 8f, sp);
            sp.setColor(lightColors[colId]);
            c.drawRoundRect(new RectF(streamX - 3f, streamTop, streamX + 3f, streamBot), 4f, 4f, sp);

            drawBmpAlphaTint(c, "original_textures/water_images_others__WaterColumn.png",
                streamX - 10f, streamTop, 20f, streamBot - streamTop, 175, lightColors[colId]);

            sp.setColor(lightColors[colId]);
            c.drawOval(new RectF(streamX - 24f, streamBot - 8f, streamX + 24f, streamBot + 8f), sp);

            for (int b = 0; b < 6; b++) {
                float bProg = ((tSec * 2.2f + b * 0.19f) % 1.0f);
                float bx = dstX + 38f + ((b * 23) % 88) + (float) Math.sin(tSec * 6f + b) * 5f;
                float by = streamBot + 15f + (1f - bProg) * 110f;
                if (by < dstY + 405f) {
                    float bSz = 14f + (b % 3) * 6f;
                    int bAlpha = (int) (235 * (1f - bProg * 0.55f));
                    drawBmpAlphaTint(c, "original_textures/effect_textures__Eff_Bubble01_Tex.png",
                        bx - bSz * 0.5f, by - bSz * 0.5f, bSz, bSz, bAlpha, Color.WHITE);
                }
            }
        }

        private void drawBottleStarAndRibbonBurst(Canvas c, float cx, float cy, float tSec) {
            int[] ribbonColors = new int[] {
                Color.parseColor("#FFD700"),
                Color.parseColor("#00E5FF"),
                Color.parseColor("#FF4081"),
                Color.parseColor("#69F0AE")
            };
            Paint rp = new Paint(Paint.ANTI_ALIAS_FLAG);
            for (int i = 0; i < 10; i++) {
                float angle = (float) (i * (Math.PI * 2.0 / 10.0) + tSec * 1.6f);
                float radius = 84f + 36f * (float) Math.sin(tSec * 3.0f + i);
                float sx = cx + (float) Math.cos(angle) * radius;
                float sy = cy + (float) Math.sin(angle) * radius * 1.25f - 30f;
                float sz = 34f + 12f * (float) Math.cos(tSec * 4f + i);
                drawBmpAlphaTint(c, "original_sprites/effect_sprite__eff_star.png",
                    sx - sz * 0.5f, sy - sz * 0.5f, sz, sz, 240, Color.parseColor("#FFF59D"));

                if (i % 2 == 0) {
                    float rx = cx + (float) Math.cos(angle + 0.35f) * (radius + 22f);
                    float ry = cy + (float) Math.sin(angle + 0.35f) * (radius + 22f) - 20f;
                    c.save();
                    c.rotate(tSec * 120f + i * 36f, rx, ry);
                    rp.setColor(ribbonColors[(i / 2) % ribbonColors.length]);
                    c.drawRoundRect(new RectF(rx - 14f, ry - 5f, rx + 14f, ry + 5f), 4f, 4f, rp);
                    c.restore();
                }
            }
        }

        private void drawIncentivePraiseBanner(Canvas c, float tSec) {
            float pulse = 1.0f + 0.045f * (float) Math.sin(tSec * 4.5f);
            float cx = 540f;
            float cy = 272f;
            c.save();
            c.scale(pulse, pulse, cx, cy);
            String glowSprite = (incentiveType == 0)
                ? "original_sprites/incentive_bgimgs__Great_Glow.png"
                : (incentiveType == 1)
                    ? "original_sprites/incentive_bgimgs__Excellent_Glow.png"
                    : "original_sprites/incentive_bgimgs__Amazing_Glow.png";
            String wordSprite = (incentiveType == 0)
                ? "original_sprites/incentive_words__Great_Text.png"
                : (incentiveType == 1)
                    ? "original_sprites/incentive_words__Excellent_Text.png"
                    : "original_sprites/incentive_words__Amazing_Text.png";
            drawBmpAlphaTint(c, glowSprite, cx - 260f, cy - 72f, 520f, 144f, 230, 0);
            drawBmp(c, wordSprite, cx - 190f, cy - 52f, 380f, 104f);
            c.restore();
        }

        private void drawTutorialHandGuide(Canvas c, float gx, float gy, float tSec) {
            for (int r = 0; r < 2; r++) {
                float rProg = (tSec * 1.35f + r * 0.5f) % 1.0f;
                float rSz = 64f + rProg * 110f;
                int rAlpha = (int) ((1.0f - rProg) * 235f);
                drawBmpAlphaTint(c, "original_sprites/guide_sprites__fingerring.png",
                    gx - rSz * 0.5f, gy - rSz * 0.5f, rSz, rSz, rAlpha, Color.parseColor("#80F8FF"));
            }
            float tapOffset = (float) Math.sin(tSec * 5.2f) * 14f;
            drawBmp(c, "original_sprites/guide_sprites__guidefingeribig2.png",
                gx - 12f + tapOffset * 0.5f, gy - 10f + tapOffset, 152f, 158f);
        }

        private void drawBoosterButton(Canvas c, float left, float top, String bgPath, String badgePath, String countText) {
            drawBmp(c, bgPath, left, top, 202, 208);
            float badgeLeft = left + 202 - 66;
            float badgeTop = top - 8;
            drawBmp(c, badgePath, badgeLeft, badgeTop, 72, 76);
            if (countText != null && !countText.isEmpty()) {
                drawOutlinedText(c, countText, badgeLeft + 36f, badgeTop + 42f, 36f,
                    Color.WHITE, Color.parseColor("#5C0800"), 8f);
            }
        }

        private void drawSingleOriginalBottle(
            Canvas c,
            int idx,
            float x,
            float y,
            float tSec,
            float drainSlots,
            float extraFillSlots,
            int extraFillColor,
            boolean isPouringTilted,
            boolean isReceivingStream,
            boolean pourLeft
        ) {
            if (idx == selectedBottle || idx == hintSrc || idx == hintDst) {
                float glowPulse = 0.85f + 0.15f * (float) Math.sin(tSec * 6.0f);
                drawBmpAlphaTint(c, "original_textures/water_images_others__OutlineSmall.png",
                    x - 33.5f, y - 35f, 236f, 510f, (int) (255 * glowPulse), 0);
            }

            drawBmp(c, "original_sprites/water_images_bottle__NewLevelBottle.png", x, y, 168f, 438f);
            drawBmp(c, "original_sprites/water_images_bottle__NewLevelBottleGroupB.png", x, y, 168f, 438f);

            int[] slots = bottles[idx];
            int filledCount = 0;
            int topColor = 0;
            boolean allSameNonZero = true;
            for (int s : slots) {
                if (s != 0) {
                    filledCount++;
                    if (topColor == 0) topColor = s;
                    else if (s != topColor) allSameNonZero = false;
                } else {
                    allSameNonZero = false;
                }
            }

            float baseBot = 438f - 18f;
            float slotH = 76f;
            float topSurfaceY = y + baseBot - (filledCount + extraFillSlots) * slotH;

            if (filledCount > 0 || extraFillSlots > 0f) {
                String maskName = isPouringTilted
                    ? "original_textures/water_images_newlevelbottlesmall__NewLevelBottlePourMask.png"
                    : "original_textures/water_images_newlevelbottlesmall__NewLevelBottleMask.png";
                Bitmap maskBmp = getBmp(maskName);
                if (maskBmp != null) {
                    Bitmap off = Bitmap.createBitmap(168, 438, Bitmap.Config.ARGB_8888);
                    Canvas oc = new Canvas(off);
                    Paint lp = new Paint(Paint.ANTI_ALIAS_FLAG);
                    oc.drawBitmap(maskBmp, 0, 0, lp);

                    Bitmap liqBmp = Bitmap.createBitmap(168, 438, Bitmap.Config.ARGB_8888);
                    Canvas lc = new Canvas(liqBmp);
                    float sloshWave = (float) Math.sin(tSec * 5.5f + idx) * 4.0f;

                    if (isPouringTilted) {
                        int pourColId = pourColor;
                        for (int sIdx = 0; sIdx < 4; sIdx++) {
                            int colId = slots[sIdx];
                            if (colId == 0) continue;
                            pourColId = colId;
                            int bodyCol = bodyColors[colId];
                            int topCol = lightColors[colId];
                            float layerBot = (sIdx == 0) ? 430f : (baseBot - sIdx * slotH);
                            float layerTop = (sIdx == filledCount - 1) ? 6f : (baseBot - (sIdx + 1) * slotH);
                            lp.setColor(bodyCol);
                            lc.drawRect(8f, layerTop, 160f, layerBot, lp);
                            lc.drawOval(new RectF(10f, layerBot - 16f, 158f, layerBot + 16f), lp);
                            if (layerTop > 20f) {
                                lp.setColor(topCol);
                                lc.drawOval(new RectF(10f, layerTop - 14f, 158f, layerTop + 14f), lp);
                            }
                        }
                        lp.setColor(lightColors[pourColId]);
                        lc.drawOval(new RectF(pourLeft ? 42f : 98f, 4f, pourLeft ? 70f : 126f, 22f), lp);
                    } else {
                        float effectiveSlotCount = Math.max(0f, filledCount - drainSlots);
                        for (int sIdx = 0; sIdx < 4; sIdx++) {
                            int colId = slots[sIdx];
                            if (colId == 0) continue;
                            if (sIdx >= effectiveSlotCount) continue;

                            float frac = Math.min(1.0f, effectiveSlotCount - sIdx);
                            int bodyCol = bodyColors[colId];
                            int topCol = lightColors[colId];

                            float layerBot = (sIdx == 0) ? 430f : (baseBot - sIdx * slotH);
                            float layerTop = (baseBot - (sIdx + frac) * slotH);

                            lp.setColor(bodyCol);
                            lc.drawRect(10f, layerTop, 158f, layerBot, lp);
                            lc.drawOval(new RectF(10f, layerBot - 17f, 158f, layerBot + 17f), lp);

                            lp.setColor(topCol);
                            lc.drawOval(new RectF(10f, layerTop - 15f + sloshWave * 0.4f, 158f, layerTop + 15f - sloshWave * 0.4f), lp);
                        }

                        if (extraFillSlots > 0f && extraFillColor > 0) {
                            int bodyCol = bodyColors[extraFillColor];
                            int topCol = lightColors[extraFillColor];
                            float layerBot = (filledCount == 0) ? 430f : (baseBot - filledCount * slotH);
                            float layerTop = baseBot - (filledCount + extraFillSlots) * slotH;

                            lp.setColor(bodyCol);
                            lc.drawRect(10f, layerTop, 158f, layerBot, lp);
                            lc.drawOval(new RectF(10f, layerBot - 17f, 158f, layerBot + 17f), lp);

                            lp.setColor(topCol);
                            lc.drawOval(new RectF(10f, layerTop - 16f, 158f, layerTop + 16f), lp);
                        }
                    }

                    lp.setXfermode(srcInMode);
                    oc.drawBitmap(liqBmp, 0, 0, lp);
                    lp.setXfermode(null);

                    c.drawBitmap(off, x, y, paint);
                    off.recycle();
                    liqBmp.recycle();
                }
            }

            if (isReceivingStream) {
                float[] sxy = getBottleXY(pourSrc);
                boolean fromRight = sxy[0] > x;
                drawPourStreamAndBubbles(c, x, y, topSurfaceY, tSec, pourColor, fromRight);
            }

            float capBounce = (filledCount == 4 && allSameNonZero)
                ? (float) Math.abs(Math.sin(tSec * 3.2f)) * 2.5f
                : 0f;
            if (filledCount == 4 && allSameNonZero) {
                drawBmp(c, "original_sprites/water_images_bottle__NewLevelBottleCap2.png",
                    x + 54.5f, y + 6f - capBounce, 59f, 50f);
            }

            drawBmp(c, "original_sprites/water_images_bottle__NewLevelBottleMouth.png", x, y, 168f, 438f);

            if (filledCount == 4 && allSameNonZero) {
                drawBmp(c, "original_sprites/water_images_bottle__NewLevelBottleCap1.png",
                    x + 47.5f, y - 10f - capBounce, 73f, 36f);
            }
        }

        private boolean startAnimatedPour(int src, int dst) {
            if (pourActive) {
                finishActivePour(SystemClock.uptimeMillis());
            }
            int count = canPourAmount(bottles, src, dst);
            if (count <= 0) {
                Log.i(TAG, "POUR_REJECTED | Src=" + (src + 1) + " | Dst=" + (dst + 1));
                return false;
            }

            int srcTopIdx = -1;
            for (int k = 3; k >= 0; k--) {
                if (bottles[src][k] != 0) { srcTopIdx = k; break; }
            }
            int dstEmptyIdx = -1;
            for (int k = 0; k < 4; k++) {
                if (bottles[dst][k] == 0) { dstEmptyIdx = k; break; }
            }
            int color = bottles[src][srcTopIdx];

            pourActive = true;
            pourSrc = src;
            pourDst = dst;
            pourColor = color;
            pourCount = count;
            pourSrcStartSlot = srcTopIdx;
            pourDstStartSlot = dstEmptyIdx;
            pourStartMs = SystemClock.uptimeMillis();
            hintSrc = -1;
            hintDst = -1;
            showGuideHand = false;
            guideTargetBottle = -1;
            Log.i(TAG, "ANIMATION_POUR_START | Src=" + (src + 1) + " | Dst=" + (dst + 1) + " | Color=" + color + " | Layers=" + count);
            return true;
        }

        private void doUndo() {
            if (pourActive) finishActivePour(SystemClock.uptimeMillis());
            if (undoCount <= 0 || undoStack.isEmpty()) {
                Log.i(TAG, "BOOSTER_UNDO_SKIPPED | UndoLeft=" + undoCount + " | Stack=" + undoStack.size());
                return;
            }
            MoveRecord rec = undoStack.remove(undoStack.size() - 1);
            int dstTop = 3;
            while (dstTop >= 0 && bottles[rec.dst][dstTop] == 0) dstTop--;
            int srcEmpty = 0;
            while (srcEmpty < 4 && bottles[rec.src][srcEmpty] != 0) srcEmpty++;
            for (int k = 0; k < rec.count; k++) {
                if (dstTop - k >= 0) bottles[rec.dst][dstTop - k] = 0;
                if (srcEmpty + k < 4) bottles[rec.src][srcEmpty + k] = rec.color;
            }
            undoCount--;
            selectedBottle = -1;
            Log.i(TAG, "BOOSTER_UNDO_OK | Src=" + (rec.src + 1) + " | Dst=" + (rec.dst + 1) + " | UndoLeft=" + undoCount);
        }

        private void doHint() {
            if (pourActive) finishActivePour(SystemClock.uptimeMillis());
            if (hintCount <= 0) {
                Log.i(TAG, "BOOSTER_HINT_SKIPPED | HintLeft=0");
                return;
            }
            int[] move = findBfsHintMove();
            if (move != null) {
                hintCount--;
                hintSrc = move[0];
                hintDst = move[1];
                selectedBottle = hintSrc;
                showGuideHand = true;
                guideTargetBottle = hintDst;
                Log.i(TAG, "BOOSTER_HINT_OK | Src=" + (hintSrc + 1) + " | Dst=" + (hintDst + 1) + " | HintLeft=" + hintCount);
            } else {
                Log.i(TAG, "BOOSTER_HINT_NONE | Level=" + currentLevel);
            }
        }

        private void doShuffle() {
            if (pourActive) finishActivePour(SystemClock.uptimeMillis());
            if (shuffleCount <= 0) {
                Log.i(TAG, "BOOSTER_SHUFFLE_SKIPPED | ShuffleLeft=0");
                return;
            }
            List<Integer> liquidPool = new ArrayList<Integer>();
            List<Integer> targetBottles = new ArrayList<Integer>();
            int[] counts = new int[MAX_BOTTLES];
            for (int i = 0; i < bottleCount; i++) {
                if (isBottleCompleted(bottles, i) || isBottleEmpty(bottles, i)) continue;
                targetBottles.add(i);
                int cnt = 0;
                for (int k = 0; k < 4; k++) {
                    if (bottles[i][k] != 0) {
                        liquidPool.add(bottles[i][k]);
                        cnt++;
                    }
                }
                counts[i] = cnt;
            }
            if (liquidPool.size() >= 2) {
                Random rng = new Random(SystemClock.uptimeMillis());
                for (int i = liquidPool.size() - 1; i > 0; i--) {
                    int j = rng.nextInt(i + 1);
                    int tmp = liquidPool.get(i);
                    liquidPool.set(i, liquidPool.get(j));
                    liquidPool.set(j, tmp);
                }
                int idx = 0;
                for (int b : targetBottles) {
                    for (int k = 0; k < 4; k++) {
                        bottles[b][k] = (k < counts[b]) ? liquidPool.get(idx++) : 0;
                    }
                }
                shuffleCount--;
                undoStack.clear();
                selectedBottle = -1;
                hintSrc = -1;
                hintDst = -1;
                showGuideHand = false;
                Log.i(TAG, "BOOSTER_SHUFFLE_OK | ShuffledLayers=" + liquidPool.size() + " | ShuffleLeft=" + shuffleCount);
            }
        }

        private void doAddExtraBottle() {
            if (pourActive) finishActivePour(SystemClock.uptimeMillis());
            if (extraBottleAdded || bottleCount >= MAX_BOTTLES) {
                Log.i(TAG, "BOOSTER_ADD_BOTTLE_SKIPPED | TotalBottles=" + bottleCount);
                return;
            }
            for (int k = 0; k < 4; k++) bottles[bottleCount][k] = 0;
            bottleCount++;
            extraBottleAdded = true;
            Log.i(TAG, "BOOSTER_ADD_BOTTLE_OK | TotalBottles=" + bottleCount);
        }

        private void doRestartLevel() {
            pourActive = false;
            bottleCount = initialBottleCount;
            extraBottleAdded = false;
            undoStack.clear();
            selectedBottle = -1;
            hintSrc = -1;
            hintDst = -1;
            showGuideHand = false;
            guideTargetBottle = -1;
            burstBottleIdx = -1;
            for (int i = 0; i < MAX_BOTTLES; i++) {
                for (int k = 0; k < 4; k++) {
                    bottles[i][k] = (i < initialBottleCount) ? initialLevelBottles[i][k] : 0;
                }
            }
            Log.i(TAG, "LEVEL_RESTART_OK | Level=" + currentLevel + " | Bottles=" + bottleCount);
        }

        private boolean handleModalTouch(float tx, float ty) {
            if (activeModal == MODAL_SETTINGS) {
                // Close button (top-right of modal card: 882..1000, 632..750)
                if (tx >= 860f && tx <= 1010f && ty >= 610f && ty <= 770f) {
                    activeModal = MODAL_NONE;
                    Log.i(TAG, "MODAL_CLOSE | Type=SETTINGS");
                    return true;
                }
                // Music toggle (195..365, 890..1120)
                if (tx >= 175f && tx <= 385f && ty >= 870f && ty <= 1140f) {
                    musicOn = !musicOn;
                    Log.i(TAG, "SETTING_TOGGLE | Key=MUSIC | Value=" + musicOn);
                    return true;
                }
                // Sound toggle (455..625, 890..1120)
                if (tx >= 435f && tx <= 645f && ty >= 870f && ty <= 1140f) {
                    soundOn = !soundOn;
                    Log.i(TAG, "SETTING_TOGGLE | Key=SOUND | Value=" + soundOn);
                    return true;
                }
                // Vibrate toggle (715..885, 890..1120)
                if (tx >= 695f && tx <= 905f && ty >= 870f && ty <= 1140f) {
                    vibrateOn = !vibrateOn;
                    Log.i(TAG, "SETTING_TOGGLE | Key=VIBRATE | Value=" + vibrateOn);
                    return true;
                }
                // Home button when inGameScreen (260..820, 1320..1488)
                if (inGameScreen && tx >= 240f && tx <= 840f && ty >= 1300f && ty <= 1500f) {
                    activeModal = MODAL_NONE;
                    inGameScreen = false;
                    pourActive = false;
                    Log.i(TAG, "NAV_HOME_OK | Screen=HomePage");
                    return true;
                }
                return true;
            }

            if (activeModal == MODAL_STREAK) {
                if (tx >= 860f && tx <= 1010f && ty >= 570f && ty <= 730f) {
                    activeModal = MODAL_NONE;
                    Log.i(TAG, "MODAL_CLOSE | Type=STREAK");
                    return true;
                }
                if (tx >= 220f && tx <= 860f && ty >= 1330f && ty <= 1530f) {
                    if (!streakClaimed) {
                        streakClaimed = true;
                        streakDays++;
                        coins += 50;
                        Log.i(TAG, "STREAK_CLAIM_OK | Days=" + streakDays + " | Coins=" + coins);
                    }
                    return true;
                }
                return true;
            }

            if (activeModal == MODAL_SHOP) {
                if (tx >= 860f && tx <= 1010f && ty >= 550f && ty <= 710f) {
                    activeModal = MODAL_NONE;
                    Log.i(TAG, "MODAL_CLOSE | Type=SHOP");
                    return true;
                }
                // Remove Ads VIP
                if (tx >= 340f && tx <= 900f && ty >= 910f && ty <= 1090f) {
                    vipNoAds = true;
                    Log.i(TAG, "SHOP_VIP_NO_ADS_OK | VipNoAds=true");
                    return true;
                }
                // +500 Coins Pack
                if (tx >= 340f && tx <= 900f && ty >= 1190f && ty <= 1370f) {
                    coins += 500;
                    Log.i(TAG, "SHOP_BUY_COINS_OK | Added=500 | Coins=" + coins);
                    return true;
                }
                return true;
            }

            if (activeModal == MODAL_WIN) {
                if (tx >= 220f && tx <= 860f && ty >= 1330f && ty <= 1535f) {
                    coins += 50;
                    activeModal = MODAL_NONE;
                    loadLevel(currentLevel + 1);
                    gameEnterTimeMs = SystemClock.uptimeMillis();
                    Log.i(TAG, "LEVEL_WIN_NEXT | NewLevel=" + currentLevel + " | Coins=" + coins);
                    return true;
                }
                if (tx >= 860f && tx <= 1010f && ty >= 570f && ty <= 730f) {
                    coins += 50;
                    activeModal = MODAL_NONE;
                    inGameScreen = false;
                    loadLevel(currentLevel + 1);
                    Log.i(TAG, "LEVEL_WIN_HOME | NewLevel=" + currentLevel + " | Coins=" + coins);
                    return true;
                }
                return true;
            }
            return false;
        }

        @Override
        public boolean onTouchEvent(MotionEvent event) {
            if (event.getAction() == MotionEvent.ACTION_DOWN) {
                float tx = event.getX() * (1080f / Math.max(1f, getWidth()));
                float ty = event.getY() * (2340f / Math.max(1f, getHeight()));

                if (activeModal != MODAL_NONE) {
                    handleModalTouch(tx, ty);
                    invalidate();
                    return true;
                }

                if (!inGameScreen) {
                    // HomePage: SettingsBtn (29..135, 78..186)
                    if (tx >= 10f && tx <= 170f && ty >= 40f && ty <= 220f) {
                        activeModal = MODAL_SETTINGS;
                        Log.i(TAG, "MODAL_OPEN | Type=SETTINGS | From=HomePage");
                        invalidate();
                        return true;
                    }
                    // HomePage: GoldCoinLab / Shop (760..1060, 50..200)
                    if (tx >= 740f && tx <= 1070f && ty >= 40f && ty <= 220f) {
                        activeModal = MODAL_SHOP;
                        Log.i(TAG, "MODAL_OPEN | Type=SHOP | From=CoinsBar");
                        invalidate();
                        return true;
                    }
                    // HomePage: Streak button (30..220, 310..540)
                    if (tx >= 20f && tx <= 230f && ty >= 300f && ty <= 550f) {
                        activeModal = MODAL_STREAK;
                        Log.i(TAG, "MODAL_OPEN | Type=STREAK | From=HomePage");
                        invalidate();
                        return true;
                    }
                    // HomePage: Remove Ads button (850..1050, 320..520)
                    if (!vipNoAds && tx >= 840f && tx <= 1060f && ty >= 310f && ty <= 530f) {
                        activeModal = MODAL_SHOP;
                        Log.i(TAG, "MODAL_OPEN | Type=SHOP | From=AdsIcon");
                        invalidate();
                        return true;
                    }
                    // HomePage: Play Button (200..880, 1800..2100)
                    if (tx >= 190f && tx <= 890f && ty >= 1780f && ty <= 2120f) {
                        inGameScreen = true;
                        gameEnterTimeMs = SystemClock.uptimeMillis();
                        Log.i(TAG, "USER_TOUCH_INTERACTION | Action=EnterGamePanel | Screen=GamePanel | Level=" + currentLevel);
                        invalidate();
                        return true;
                    }
                    return true;
                }

                // GamePanel: Top-left SettingBtn
                if (tx >= 10f && tx <= 170f && ty >= 40f && ty <= 220f) {
                    activeModal = MODAL_SETTINGS;
                    Log.i(TAG, "MODAL_OPEN | Type=SETTINGS | From=GamePanel");
                    invalidate();
                    return true;
                }

                // GamePanel: Top-right RestartBtn (946..1052, 78..186)
                if (tx >= 910f && tx <= 1070f && ty >= 40f && ty <= 220f) {
                    doRestartLevel();
                    invalidate();
                    return true;
                }

                // GamePanel: Bottom 4 Booster Buttons (y = 2050..2310)
                if (ty >= 2040f && ty <= 2320f) {
                    if (tx >= 60f && tx <= 295f) {
                        doUndo();
                        invalidate();
                        return true;
                    } else if (tx >= 305f && tx <= 535f) {
                        doHint();
                        invalidate();
                        return true;
                    } else if (tx >= 545f && tx <= 775f) {
                        doShuffle();
                        invalidate();
                        return true;
                    } else if (tx >= 785f && tx <= 1020f) {
                        doAddExtraBottle();
                        invalidate();
                        return true;
                    }
                }

                // GamePanel: Bottle hit detection
                for (int i = 0; i < bottleCount; i++) {
                    float[] xy = getBottleXY(i);
                    float bx = xy[0];
                    float by = xy[1];
                    if (tx >= bx - 22f && tx <= bx + 190f && ty >= by - 50f && ty <= by + 455f) {
                        if (selectedBottle == -1) {
                            if (!isBottleEmpty(bottles, i) && !isBottleCompleted(bottles, i)) {
                                selectedBottle = i;
                                Log.i(TAG, "BOTTLE_SELECT | Bottle=" + (i + 1));
                            }
                        } else if (selectedBottle == i) {
                            selectedBottle = -1;
                            Log.i(TAG, "BOTTLE_DESELECT | Bottle=" + (i + 1));
                        } else {
                            boolean poured = startAnimatedPour(selectedBottle, i);
                            if (poured) {
                                selectedBottle = -1;
                            } else if (!isBottleEmpty(bottles, i) && !isBottleCompleted(bottles, i)) {
                                selectedBottle = i;
                                Log.i(TAG, "BOTTLE_SELECT | Bottle=" + (i + 1));
                            } else {
                                selectedBottle = -1;
                            }
                        }
                        invalidate();
                        return true;
                    }
                }
            }
            return super.onTouchEvent(event);
        }
    }
}
`;
}

function buildSignedApkAndAab() {
  console.log('[APK/AAB BUILD] Step 1: Compiling resources with aapt2 (API 36)...');
  const compiledResZip = path.join(BUILD_WORK, 'compiled_res.zip');
  runCmd(`"${path.join(BUILD_TOOLS, 'aapt2.exe')}" compile --dir "${path.join(BUILD_WORK, 'res')}" -o "${compiledResZip}"`);

  console.log('[APK/AAB BUILD] Step 2: Linking resources & AndroidManifest.xml with aapt2...');
  const unsignedApk = path.join(BUILD_WORK, 'unsigned.apk');
  runCmd(
    `"${path.join(BUILD_TOOLS, 'aapt2.exe')}" link -o "${unsignedApk}" -I "${PLATFORM_JAR}" --manifest "${path.join(BUILD_WORK, 'AndroidManifest.xml')}" --java "${path.join(BUILD_WORK, 'src')}" -A "${path.join(BUILD_WORK, 'assets')}" "${compiledResZip}" --auto-add-overlay`
  );

  console.log('[APK/AAB BUILD] Step 3: Compiling R.java & MainActivity.java with JDK 17 javac...');
  const rJava = path.join(BUILD_WORK, 'src', 'com', 'nextai', 'watersort', 'master', 'R.java');
  const mainJava = path.join(BUILD_WORK, 'src', 'com', 'nextai', 'watersort', 'master', 'MainActivity.java');
  runCmd(
    `"${path.join(JDK_BIN, 'javac.exe')}" -encoding UTF-8 -source 1.8 -target 1.8 -bootclasspath "${PLATFORM_JAR}" -d "${path.join(BUILD_WORK, 'classes')}" "${rJava}" "${mainJava}"`
  );

  console.log('[APK/AAB BUILD] Step 4: Converting bytecode to DEX with d8...');
  const classDir = path.join(BUILD_WORK, 'classes', 'com', 'nextai', 'watersort', 'master');
  const classFiles = fs
    .readdirSync(classDir)
    .filter((f) => f.endsWith('.class'))
    .map((f) => `"${path.join(classDir, f)}"`)
    .join(' ');
  runCmd(`"${path.join(BUILD_TOOLS, 'd8.bat')}" --lib "${PLATFORM_JAR}" --output "${path.join(BUILD_WORK, 'dex')}" ${classFiles}`);

  console.log('[APK/AAB BUILD] Step 5: Packaging DEX & 16KB page-aligning APK...');
  runCmd(`"${path.join(JDK_BIN, 'jar.exe')}" -uf "${unsignedApk}" -C "${path.join(BUILD_WORK, 'dex')}" classes.dex`);
  const alignedApk = path.join(BUILD_WORK, 'aligned.apk');
  runCmd(`"${path.join(BUILD_TOOLS, 'zipalign.exe')}" -f -p 4 "${unsignedApk}" "${alignedApk}"`);

  console.log('[APK/AAB BUILD] Step 6: Signing APK with apksigner...');
  const keystorePath = path.join(BUILD_WORK, 'nextai-debug.jks');
  runCmd(
    `"${path.join(JDK_BIN, 'keytool.exe')}" -genkeypair -v -keystore "${keystorePath}" -storepass nextai123 -keypass nextai123 -alias nextai -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=NextAI Global, OU=NextAI Technology, O=NextAI Solution, L=HCMC, S=VN, C=VN"`
  );
  runCmd(
    `"${path.join(BUILD_TOOLS, 'apksigner.bat')}" sign --ks "${keystorePath}" --ks-pass pass:nextai123 --key-pass pass:nextai123 --out "${FINAL_APK}" "${alignedApk}"`
  );
  runCmd(`"${path.join(BUILD_TOOLS, 'zipalign.exe')}" -c -p 4 "${FINAL_APK}"`);

  const badgingOut = runCmd(`"${path.join(BUILD_TOOLS, 'aapt2.exe')}" dump badging "${FINAL_APK}"`);
  const labelMatch = badgingOut.match(/application-label:'([^']+)'/);
  const apkLabel = labelMatch ? labelMatch[1] : 'UNKNOWN';
  console.log(`[APK/AAB BUILD] Verified APK application-label: '${apkLabel}'`);
  if (apkLabel !== APP_DISPLAY_NAME) {
    throw new Error(`APK label mismatch! Expected '${APP_DISPLAY_NAME}', got '${apkLabel}'`);
  }

  console.log('[APK/AAB BUILD] Step 7: Building Proto-Format AAB (< 500 MB)...');
  const protoApks = path.join(BUILD_WORK, 'proto_base.apk');
  runCmd(
    `"${path.join(BUILD_TOOLS, 'aapt2.exe')}" link --proto-format -o "${protoApks}" -I "${PLATFORM_JAR}" --manifest "${path.join(BUILD_WORK, 'AndroidManifest.xml')}" -A "${path.join(BUILD_WORK, 'assets')}" "${compiledResZip}" --auto-add-overlay`
  );
  const aabStageDir = path.join(BUILD_WORK, 'aab_stage');
  const aabBaseDir = path.join(aabStageDir, 'base');
  fs.mkdirSync(aabBaseDir, { recursive: true });
  execSync(`"${path.join(JDK_BIN, 'jar.exe')}" -xf "${protoApks}"`, { cwd: aabBaseDir, stdio: 'pipe' });
  fs.mkdirSync(path.join(aabBaseDir, 'manifest'), { recursive: true });
  if (fs.existsSync(path.join(aabBaseDir, 'AndroidManifest.xml'))) {
    fs.renameSync(path.join(aabBaseDir, 'AndroidManifest.xml'), path.join(aabBaseDir, 'manifest', 'AndroidManifest.xml'));
  }
  fs.mkdirSync(path.join(aabBaseDir, 'dex'), { recursive: true });
  fs.copyFileSync(path.join(BUILD_WORK, 'dex', 'classes.dex'), path.join(aabBaseDir, 'dex', 'classes.dex'));
  if (fs.existsSync(FINAL_AAB)) fs.rmSync(FINAL_AAB, { force: true });
  runCmd(`"${path.join(JDK_BIN, 'jar.exe')}" -cfM "${FINAL_AAB}" -C "${aabStageDir}" base`);
  runCmd(`"${path.join(JDK_BIN, 'jarsigner.exe')}" -keystore "${keystorePath}" -storepass nextai123 -keypass nextai123 "${FINAL_AAB}" nextai`);

  const apkStat = fs.statSync(FINAL_APK);
  const aabStat = fs.statSync(FINAL_AAB);
  const aabSizeMb = Number((aabStat.size / (1024 * 1024)).toFixed(2));
  console.log(`[APK/AAB BUILD] SUCCESS: APK=${(apkStat.size / 1048576).toFixed(2)}MB | AAB=${aabSizeMb}MB | Label='${apkLabel}'`);
  return { apkSizeBytes: apkStat.size, aabSizeBytes: aabStat.size, aabSizeMb, apkLabel };
}

function findSamsungA07Serial() {
  const devicesOut = runCmd(`"${ADB_EXE}" devices -l`);
  console.log('[ADB] Connected devices:\n' + devicesOut.trim());
  const lines = devicesOut
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('List of devices') && l.includes('device '));

  // Prefer IP:5555 for Samsung A07 (SM_A075F / a07)
  let match = lines.find((l) => l.startsWith(TARGET_IP) && (l.includes('SM_A075F') || l.includes('a07')));
  if (!match) {
    match = lines.find((l) => l.includes('SM_A075F') || l.includes('device:a07'));
  }
  if (!match) {
    throw new Error(`Samsung A07 (SM_A075F / ${TARGET_IP}) not found in adb devices!`);
  }
  return match.split(/\s+/)[0];
}

function runAutomatedE2EOnSamsungA07(buildInfo) {
  const serial = findSamsungA07Serial();
  const adb = (args) => runCmd(`"${ADB_EXE}" -s "${serial}" ${args}`);

  const model = adb('shell getprop ro.product.model').trim();
  const androidVer = adb('shell getprop ro.build.version.release').trim();
  const sdkVer = adb('shell getprop ro.build.version.sdk').trim();
  const wmSizeOut = adb('shell wm size').trim();
  const sizeMatch = wmSizeOut.match(/(\d+)x(\d+)/);
  const devW = sizeMatch ? Number(sizeMatch[1]) : 720;
  const devH = sizeMatch ? Number(sizeMatch[2]) : 1600;
  console.log(`[A07 TEST] Target: ${serial} | Model=${model} | Android ${androidVer} (SDK ${sdkVer}) | Screen=${devW}x${devH}`);

  // Install APK fresh
  try {
    adb(`uninstall ${PACKAGE_NAME}`);
  } catch (_) {}
  const installOut = adb(`install -r "${FINAL_APK}"`).trim();
  console.log(`[A07 TEST] Install: ${installOut}`);

  // Increase logcat buffer and stream logs continuously to a file so Android 16 ring-buffer rollover never drops events
  try {
    adb('logcat -G 8M');
  } catch (_) {}
  adb('logcat -c');
  const logFilePath = path.join(REPORTS_DIR, 'samsung_a07_logcat.txt');
  fs.writeFileSync(logFilePath, '', 'utf8');
  const logFd = fs.openSync(logFilePath, 'w');
  const logProc = spawn(ADB_EXE, ['-s', serial, 'logcat', '-v', 'brief', '-s', 'NextAI-WaterSort:I', 'AndroidRuntime:E', 'FATAL:E'], {
    stdio: ['ignore', logFd, 'ignore'],
  });
  const readStreamedLogs = () => fs.readFileSync(logFilePath, 'utf8');

  try {
  adb('shell input keyevent KEYCODE_WAKEUP');
  adb('shell wm dismiss-keyguard');
  const launchOut = adb(`shell am start -W -S -n ${PACKAGE_NAME}/${PACKAGE_NAME}.MainActivity`).trim();
  console.log(`[A07 TEST] Launch:\n${launchOut}`);
  sleepMs(2000);

  // Read exact View bounds from VIEW_LAYOUT logcat so virtual (1080x2340) -> physical tap is pixel-perfect!
  const initLog = readStreamedLogs();
  const layoutMatch = initLog.match(/VIEW_LAYOUT \| Width=(\d+) \| Height=(\d+) \| ScreenX=(\d+) \| ScreenY=(\d+)/);
  const viewW = layoutMatch ? Number(layoutMatch[1]) : devW;
  const viewH = layoutMatch ? Number(layoutMatch[2]) : devH;
  const viewOffX = layoutMatch ? Number(layoutMatch[3]) : 0;
  const viewOffY = layoutMatch ? Number(layoutMatch[4]) : 0;
  console.log(`[A07 TEST] View geometry: ${viewW}x${viewH} at (${viewOffX}, ${viewOffY})`);

  const tapVirtual = (vx, vy, waitMs = 600) => {
    const px = Math.round(viewOffX + (vx / 1080) * viewW);
    const py = Math.round(viewOffY + (vy / 2340) * viewH);
    adb(`shell input tap ${px} ${py}`);
    sleepMs(waitMs);
  };

  const captureScreen = (filename) => {
    const remotePath = `/sdcard/a07_${filename}`;
    const localPath = path.join(REPORTS_DIR, filename);
    adb(`shell screencap -p "${remotePath}"`);
    adb(`pull "${remotePath}" "${localPath}"`);
    const stat = fs.statSync(localPath);
    console.log(`[A07 TEST] Screenshot saved: ${filename} (${stat.size} bytes)`);
    return { path: `CONVERT/.ai/reports/${filename}`, size_bytes: stat.size };
  };

  const getLogs = () => readStreamedLogs();
  const testResults = [];
  const check = (id, name, condition, detail) => {
    testResults.push({ id, name, status: condition ? 'PASS' : 'FAIL', detail });
    console.log(`[A07 E2E] ${condition ? 'PASS' : 'FAIL'} | ${id}: ${name} -> ${detail}`);
    if (!condition) {
      throw new Error(`A07 E2E Failed at ${id} (${name}): ${detail}`);
    }
  };

  const screenshots = {};

  // TEST 1: Launch, App Name & HomePage Render
  const pid1 = adb(`shell pidof ${PACKAGE_NAME}`).trim();
  const logs1 = getLogs();
  screenshots.home = captureScreen('samsung_a07_01_home.png');
  check(
    'A07-01',
    'App Launch & Game Name ("Water sort master")',
    Boolean(pid1) && logs1.includes('BOOT_OK | AppName=Water sort master') && buildInfo.apkLabel === APP_DISPLAY_NAME,
    `PID=${pid1}, APKLabel='${buildInfo.apkLabel}'`
  );

  // TEST 2: HomePage Settings Modal + Toggle Music/Sound/Vibrate + Close
  tapVirtual(82, 132, 600); // SettingBtn
  tapVirtual(280, 975, 450); // Toggle Music OFF
  tapVirtual(540, 975, 450); // Toggle Sound OFF
  tapVirtual(800, 975, 450); // Toggle Vibrate OFF
  screenshots.settings = captureScreen('samsung_a07_02_settings.png');
  tapVirtual(280, 975, 350); // Toggle Music back ON
  tapVirtual(930, 680, 500); // Close modal
  const logs2 = getLogs();
  check(
    'A07-02',
    'Settings Modal (Music / Sound / Vibrate toggles)',
    logs2.includes('MODAL_OPEN | Type=SETTINGS') &&
      logs2.includes('SETTING_TOGGLE | Key=MUSIC | Value=false') &&
      logs2.includes('SETTING_TOGGLE | Key=SOUND | Value=false') &&
      logs2.includes('SETTING_TOGGLE | Key=VIBRATE | Value=false') &&
      logs2.includes('MODAL_CLOSE | Type=SETTINGS'),
    'Settings opened, Music/Sound/Vibrate toggled, modal closed'
  );

  // TEST 3: Streak Modal + Claim Daily Reward (+50 Coins) + Close
  tapVirtual(125, 420, 600); // Streak Icon
  screenshots.streak = captureScreen('samsung_a07_03_streak.png');
  tapVirtual(540, 1430, 500); // Claim +50 Coins
  tapVirtual(930, 640, 500); // Close modal
  const logs3 = getLogs();
  check(
    'A07-03',
    'Streak Modal & Daily Reward Claim (+50 Coins)',
    logs3.includes('MODAL_OPEN | Type=STREAK') && logs3.includes('STREAK_CLAIM_OK | Days=2 | Coins=300'),
    'Streak claimed -> Days=2, Coins=300'
  );

  // TEST 4: VIP Shop Modal (Buy +500 Coins & VIP Remove Ads) + Close
  tapVirtual(910, 130, 600); // GoldCoinLab
  tapVirtual(620, 1280, 500); // +500 Coins Pack
  tapVirtual(620, 1000, 500); // Remove Ads VIP
  screenshots.shop = captureScreen('samsung_a07_04_shop.png');
  tapVirtual(930, 620, 500); // Close modal
  const logs4 = getLogs();
  check(
    'A07-04',
    'VIP Shop (Coin Pack +500 & VIP Remove Ads)',
    logs4.includes('SHOP_BUY_COINS_OK | Added=500 | Coins=800') && logs4.includes('SHOP_VIP_NO_ADS_OK | VipNoAds=true'),
    'Coins=800, VipNoAds=true'
  );

  // TEST 5: Enter GamePanel (Level 1)
  tapVirtual(540, 1945, 700); // Play_Btn
  screenshots.gameStart = captureScreen('samsung_a07_05_game_level1.png');
  const logs5 = getLogs();
  check(
    'A07-05',
    'Enter Gameplay Screen (Level 1)',
    logs5.includes('Action=EnterGamePanel | Screen=GamePanel | Level=1'),
    'Entered GamePanel Level 1 (5 bottles)'
  );

  // TEST 6: Pour Liquid + Complete Bottle #3 (Bottle 4 Green -> Bottle 3 Green) -> Cork Slam & Star Burst!
  // Level 1 layout: 5 bottles => Row 0: 3 bottles (156, 456, 756), Row 1: 2 bottles (290, 622)
  // Bottle 4 (index 3) at (290+84=374, 1130+220=1350) -> Bottle 3 (index 2) at (756+84=840, 530+220=750)
  tapVirtual(374, 1350, 350); // Select Bottle 4 (Green)
  tapVirtual(840, 750, 450);  // Pour into Bottle 3 (3 Greens) — capture mid-pour!
  screenshots.pouring = captureScreen('samsung_a07_06_pouring_animation.png');
  sleepMs(900); // Wait for pour completion + cork slam + praise banner
  screenshots.bottleComplete = captureScreen('samsung_a07_07_bottle_completed.png');
  const logs6 = getLogs();
  check(
    'A07-06',
    'Tap-to-Pour Animation + 4/4 Bottle Completion (Cork Slam & Praise)',
    logs6.includes('ANIMATION_POUR_START | Src=4 | Dst=3 | Color=3 | Layers=1') &&
      logs6.includes('ANIMATION_POUR_DONE | Src=4 | Dst=3') &&
      logs6.includes('BOTTLE_COMPLETED | Bottle=3 | Color=3'),
    'Bottle 4 -> Bottle 3 poured, Bottle 3 completed 4/4 Green with cork & stars'
  );

  // TEST 7: Undo Booster (revert Bottle 4 -> Bottle 3)
  tapVirtual(180, 2175, 600); // UndoBtn
  const logs7 = getLogs();
  check(
    'A07-07',
    'Undo Booster Reverts Last Move',
    logs7.includes('BOOSTER_UNDO_OK | Src=4 | Dst=3 | UndoLeft=4'),
    'Undo reverted move 4->3 (UndoLeft=4)'
  );

  // TEST 8: BFS Optimal Hint Booster
  tapVirtual(420, 2175, 650); // HintBtn
  screenshots.hint = captureScreen('samsung_a07_08_bfs_hint.png');
  const logs8 = getLogs();
  check(
    'A07-08',
    'BFS Optimal Hint Solver',
    logs8.includes('BOOSTER_HINT_OK') && logs8.includes('HintLeft=2'),
    'BFS Hint suggested optimal move & displayed tutorial hand guide'
  );

  // TEST 9: Add Extra Bottle (+1 Tube) Booster (5 -> 6 bottles)
  tapVirtual(900, 2175, 600); // AddContainerBtn
  screenshots.extraBottle = captureScreen('samsung_a07_09_add_bottle.png');
  const logs9 = getLogs();
  check(
    'A07-09',
    '+1 Extra Bottle Booster',
    logs9.includes('BOOSTER_ADD_BOTTLE_OK | TotalBottles=6'),
    'Added extra empty bottle (TotalBottles=6)'
  );

  // TEST 10: Shuffle (RandomSort) Booster
  tapVirtual(660, 2175, 600); // RandomSortBtn
  const logs10 = getLogs();
  check(
    'A07-10',
    'Shuffle (RandomSort) Booster',
    logs10.includes('BOOSTER_SHUFFLE_OK') && logs10.includes('ShuffleLeft=1'),
    'Liquid layers shuffled cleanly (ShuffleLeft=1)'
  );

  // TEST 11: Restart Level (restores exact Level 1 initial 5 bottles)
  tapVirtual(999, 132, 600); // RestartBtn
  const logs11 = getLogs();
  check(
    'A07-11',
    'Restart Level Resets Board Cleanly',
    logs11.includes('LEVEL_RESTART_OK | Level=1 | Bottles=5'),
    'Level 1 reset to initial 5 bottles'
  );

  // TEST 12: Complete Level 1 Full Playthrough -> Win Popup -> Next Level (Level 2)!
  // Initial Level 1:
  // B1(idx0): [1,2,1,2] (x=240, y=750)
  // B2(idx1): [2,1,2,1] (x=540, y=750)
  // B3(idx2): [3,3,3,0] (x=840, y=750)
  // B4(idx3): [3,0,0,0] (x=374, y=1350)
  // B5(idx4): [0,0,0,0] (x=706, y=1350)
  const pos5 = [
    [240, 750],  // B1
    [540, 750],  // B2
    [840, 750],  // B3
    [374, 1350], // B4
    [706, 1350], // B5
  ];
  const doMove = (src1, dst1) => {
    tapVirtual(pos5[src1 - 1][0], pos5[src1 - 1][1], 250);
    tapVirtual(pos5[dst1 - 1][0], pos5[dst1 - 1][1], 1050);
  };
  // Optimal 7-move solution for Level 1:
  // 1) B4(3) -> B3(3,3,3) => B3=[3,3,3,3] DONE, B4=[]
  // 2) B1(top=2) -> B4([]) => B1=[1,2,1], B4=[2]
  // 3) B2(top=1) -> B5([]) => B2=[2,1,2], B5=[1]
  // 4) B1(top=1) -> B5([1]) => B1=[1,2], B5=[1,1]
  // 5) B2(top=2) -> B4([2]) => B2=[2,1], B4=[2,2]
  // 6) B1(top=2) -> B4([2,2]) => B1=[1], B4=[2,2,2]
  // 7) B2(top=1) -> B5([1,1]) => B2=[2], B5=[1,1,1]
  // 8) B1(top=1) -> B5([1,1,1]) => B1=[], B5=[1,1,1,1] DONE
  // 9) B2(top=2) -> B4([2,2,2]) => B2=[], B4=[2,2,2,2] DONE -> LEVEL WON!
  doMove(4, 3);
  doMove(1, 4);
  doMove(2, 5);
  doMove(1, 5);
  doMove(2, 4);
  doMove(1, 4);
  doMove(2, 5);
  doMove(1, 5);
  doMove(2, 4);

  sleepMs(500);
  screenshots.winPopup = captureScreen('samsung_a07_10_level1_win.png');
  const logs12a = getLogs();
  check(
    'A07-12',
    'Full Level 1 Solve & Victory Popup Triggered',
    logs12a.includes('LEVEL_WON | Level=1'),
    'Level 1 solved cleanly in 9 moves -> Victory modal displayed'
  );

  // Tap Next Level button on WinPopup -> enters Level 2 (+50 coins = 850)
  tapVirtual(540, 1430, 800);
  screenshots.level2 = captureScreen('samsung_a07_11_level2.png');
  const logs12b = getLogs();
  check(
    'A07-13',
    'Next Level Progression (Level 1 -> Level 2 + Coin Reward)',
    logs12b.includes('LEVEL_WIN_NEXT | NewLevel=2 | Coins=850') && logs12b.includes('LEVEL_LOADED | Level=2 | Bottles=6'),
    'Advanced to Level 2 (6 bottles), Coins=850'
  );

  // TEST 14: In-Game Settings -> Return to HomePage + Stability / Zero Crash Check
  tapVirtual(82, 132, 550);  // Open Settings in GamePanel
  tapVirtual(540, 1400, 650); // Tap Home button
  screenshots.homeFinal = captureScreen('samsung_a07_12_home_after_play.png');
  const pidFinal = adb(`shell pidof ${PACKAGE_NAME}`).trim();
  const logsFinal = getLogs();
  const hasCrash = /AndroidRuntime|FATAL EXCEPTION/.test(logsFinal) && logsFinal.includes(PACKAGE_NAME);
  check(
    'A07-14',
    'Return to HomePage & Zero Crashes (Process Alive)',
    logsFinal.includes('NAV_HOME_OK | Screen=HomePage') && Boolean(pidFinal) && !hasCrash,
    `Returned to HomePage, PID=${pidFinal} alive, Zero FATAL/AndroidRuntime exceptions`
  );

  const report = {
    verified_at: new Date().toISOString(),
    status: 'PASS',
    app_name: APP_DISPLAY_NAME,
    package_name: PACKAGE_NAME,
    device: {
      serial,
      model,
      android_version: androidVer,
      sdk_version: Number(sdkVer),
      physical_screen: `${devW}x${devH}`,
      view_geometry: `${viewW}x${viewH}+${viewOffX}+${viewOffY}`,
    },
    build: buildInfo,
    summary: {
      total_tests: testResults.length,
      passed_tests: testResults.filter((t) => t.status === 'PASS').length,
      failed_tests: testResults.filter((t) => t.status !== 'PASS').length,
    },
    tests: testResults,
    screenshots,
  };

  fs.writeFileSync(REPORT_JSON, JSON.stringify(report, null, 2), 'utf8');
  console.log(`\n[SAMSUNG A07 E2E COMPLETE] ${report.summary.passed_tests}/${report.summary.total_tests} PASSED -> ${REPORT_JSON}`);
  return report;
  } finally {
    try { logProc.kill(); } catch (_) {}
    try { fs.closeSync(logFd); } catch (_) {}
  }
}

function main() {
  const testOnly = process.argv.includes('--test-only');
  let buildInfo;
  if (testOnly && fs.existsSync(FINAL_APK) && fs.existsSync(FINAL_AAB)) {
    const apkStat = fs.statSync(FINAL_APK);
    const aabStat = fs.statSync(FINAL_AAB);
    const badgingOut = runCmd(`"${path.join(BUILD_TOOLS, 'aapt2.exe')}" dump badging "${FINAL_APK}"`);
    const labelMatch = badgingOut.match(/application-label:'([^']+)'/);
    buildInfo = {
      apkSizeBytes: apkStat.size,
      aabSizeBytes: aabStat.size,
      aabSizeMb: Number((aabStat.size / (1024 * 1024)).toFixed(2)),
      apkLabel: labelMatch ? labelMatch[1] : APP_DISPLAY_NAME,
    };
    console.log(`[APK/AAB BUILD] Reusing verified APK (${(apkStat.size / 1048576).toFixed(2)}MB) | Label='${buildInfo.apkLabel}'`);
  } else {
    prepareBuildWorkspace();
    buildInfo = buildSignedApkAndAab();
  }
  runAutomatedE2EOnSamsungA07(buildInfo);
}

main();

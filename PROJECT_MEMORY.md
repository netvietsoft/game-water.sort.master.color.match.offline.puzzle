# PROJECT_MEMORY.md — BỐI CẢNH & BỘ NHỚ VẬN HÀNH TOÀN DỰ ÁN (CANONICAL PROJECT MEMORY)

- **Tên dự án đích:** NextAI Water Sort Master (`com.nextai.watersort.master`)
- **Phiên bản hiện hành:** `2.1.2-nextai` (`versionCode = 212`, `compileSdk = 36`, `targetSdk = 36`, `minSdk = 24`)
- **Hệ thương hiệu:** `next`, `nextai`, `next.ai`, `nextai.solution`, `nextai.technology`, `nextai.global`, `nextaiglobal`, `nextaitechnology`, `nextaisolution`
- **Cập nhật lần cuối:** `2026-11-04T11:04:00+07:00`

---

## 1. Kiến trúc Tổng thể Đã Triển khai (`CONVERT/`)

1. **Android Native & APK/AAB Pipeline ([`CONVERT/apps/android/`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/android) & [`build_and_test_samsung_a50.cjs`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/scripts/build_and_test_samsung_a50.cjs))**:
   - Biên dịch chuẩn **API Level 36 (`android-36/android.jar`)**, AGP `8.7.3`, Kotlin `2.0.21`.
   - Tích hợp **Google Play Billing Library `9.1.0`** ([`PlayBillingManager.kt`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/android/app/src/main/java/com/nextai/watersort/master/billing/PlayBillingManager.kt)).
   - Hỗ trợ **16 KB Memory Page Sizes** (`useLegacyPackaging = false`, `android:extractNativeLibs="false"`, `-Wl,-z,max-page-size=16384`, `zipalign -f -p 4`).
   - Bảo mật chuẩn **Google Play Device and Network Abuse**: `android:usesCleartextTraffic="false"`, `android:allowBackup="false"`, [`network_security_config.xml`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/android/app/src/main/res/xml/network_security_config.xml) (`cleartextTrafficPermitted="false"`), [`data_extraction_rules.xml`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/android/app/src/main/res/xml/data_extraction_rules.xml), gỡ bỏ mọi cờ `FLAG_DISMISS_KEYGUARD` / `FLAG_SHOW_WHEN_LOCKED`, chỉ dùng `HttpsURLConnection` (TLS).
   - Sản phẩm đóng gói thực tế:
     - APK: [`NextAIWaterSortMaster-debug.apk`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/android/app/build/outputs/apk/debug/NextAIWaterSortMaster-debug.apk) (`5,860,101 bytes` = `5.59 MB`).
     - AAB: [`NextAIWaterSortMaster-release.aab`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/android/app/build/outputs/bundle/release/NextAIWaterSortMaster-release.aab) (`5,695,548 bytes` = **`5.43 MB < 500 MB`**).

2. **Giao diện Game Gốc 1:1 (`1080x2340`) & 14 Hiệu ứng Animation 60FPS ([`CONVERT/apps/web/index.html`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/web/index.html))**:
   - Trích xuất trực tiếp `245` Texture2D ASTC 4x4 và `323` SpriteAtlas PNG từ các gói `.ab` gốc vào `CONVERT/apps/web/assets/original_textures/` và `original_sprites/`.
   - Ghép chính xác tọa độ `RectTransform` của `MainBackground`, `HomePage`, `GamePanel`, `NewContainerSmall`, `WinPop`, `SettingPop`.
   - **Phân lớp bình thủy tinh (`NewContainerSmall` `168x438`)**:
     1. Viền chọn phát sáng [`OutlineSmall.png`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/web/assets/original_textures/water_images_others__OutlineSmall.png) (`236x510`, offset `(-33.5, -35)`).
     2. Lớp thủy tinh nền [`NewLevelBottle.png`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/web/assets/original_sprites/water_images_bottle__NewLevelBottle.png) + lớp viền sáng xanh băng [`NewLevelBottleGroupB.png`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/web/assets/original_sprites/water_images_bottle__NewLevelBottleGroupB.png) (`168x438`) đặt **phía sau chất lỏng** để lọ rỗng nổi bật rõ trên nền tối `#040E27`.
     3. Lớp chất lỏng 4 tầng cắt theo mặt nạ [`NewLevelBottleMask.png`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/web/assets/original_textures/water_images_newlevelbottlesmall__NewLevelBottleMask.png) (khi đứng thẳng) và [`NewLevelBottlePourMask.png`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/web/assets/original_textures/water_images_newlevelbottlesmall__NewLevelBottlePourMask.png) (khi nghiêng rót `74°`).
     4. Nút bần phần lõi [`NewLevelBottleCap2.png`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/web/assets/original_sprites/water_images_bottle__NewLevelBottleCap2.png) (`59x50` tại `(54.5, 6)`) nằm **phía sau** vành miệng bình.
     5. Vành miệng bình & phản quang 3D [`NewLevelBottleMouth.png`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/web/assets/original_sprites/water_images_bottle__NewLevelBottleMouth.png) (`168x438` đã căn lề chuẩn `(0, 0)`).
     6. Nút bần phần mũ [`NewLevelBottleCap1.png`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/web/assets/original_sprites/water_images_bottle__NewLevelBottleCap1.png) (`73x36` tại `(47.5, -10)`) nằm **phía trước** vành miệng bình.
   - **Cơ chế rót nước 2 miệng lọ kề nhau (`Mouth-to-Mouth`)**:
     - Bình nguồn xoay `74°` quanh đúng tâm mép miệng rót `(120, 12)` (hoặc `(48, 12)` khi rót sang trái) và đặt điểm mép miệng đó chạm sát vành miệng bình đích tại `(dstX + 76, dstY + 2)`.

3. **Backend Nội bộ & CSDL ([`CONVERT/Backend/`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/Backend))**:
   - TypeScript + Node.js chạy trên cổng trống trong dải `1000..10000` (mặc định `4580`/`4581`), cung cấp 13 API endpoints nội bộ, CMS Admin (`/cms`), cổng Web Game (`/play`), và CSDL `SQLite 3.53.1` ([`nextai_water_sort.db`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/Backend/data/nextai_water_sort.db)).

4. **Kiểm thử Tự động & Thiết bị Vật lý Samsung Galaxy A50 (`SM-A507FN`)**:
   - Bộ kiểm thử [`run_all_tests.cjs`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/scripts/run_all_tests.cjs): **`20/20 TESTS PASSED`** (bao gồm `GP-01: Google Play Console 5-Point Compliance`).
   - Kiểm toán bảo mật [`verify_brand_and_security.cjs`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/scripts/verify_brand_and_security.cjs): **`0` vi phạm** trên `39` tệp nguồn.
   - Thiết bị thật **Samsung Galaxy A50 (`SM-A507FN`, Android 11, SDK 30, `PID 3709`)**: Đã cài đặt, chạy mượt 60FPS và chụp ảnh màn hình thực tế [`samsung_a50_home_screen.png`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/.ai/reports/samsung_a50_home_screen.png) & [`samsung_a50_screen.png`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/.ai/reports/samsung_a50_screen.png).

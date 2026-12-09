# PROJECT_ERROR.md — BỘ NHỚ LỖI BỀN VỮNG TOÀN DỰ ÁN (CANONICAL DURABLE ERROR MEMORY)

## Index

| ID | Status | Severity | Component | Error signature | Updated | Owner |
|---|---|---|---|---|---|---|
| `ERR-20261027-001` | `RESOLVED` | `S1 HIGH` | `AssetLoader / .ab` | `Invalid UnityFS header: 12-byte fake prefix UnityFS\0\0\0\0\x05` | `2026-10-27` | `Agent 2 - BACKEND` |
| `ERR-20261027-002` | `RESOLVED` | `S0 CRITICAL` | `Security / Brand` | `Leaked AES-256 key & Google Play PairIP DRM crash on clean rebuild` | `2026-10-27` | `Agent 9 - SECURITY` |
| `ERR-20261104-003` | `RESOLVED` | `S1 HIGH` | `UI / Pouring Physics` | `Pouring from bottle neck instead of mouth-to-mouth; Shine/Lid z-order misalignment` | `2026-11-04` | `Agent 3 - FRONTEND` |
| `ERR-20261104-004` | `RESOLVED` | `S1 HIGH` | `UI / Visual Contrast` | `Low contrast text/button/bottle glass blending into background (#040E27)` | `2026-11-04` | `Agent 11 - DESIGNER` |
| `ERR-20261104-005` | `RESOLVED` | `S0 CRITICAL` | `Android Build / Play Console` | `Target SDK 35 rejected (requires API 36) & Play Billing outdated (< 9.1.0)` | `2026-11-04` | `Agent 10 - DEVOPS` |
| `ERR-20261104-006` | `RESOLVED` | `S0 CRITICAL` | `Android NDK / Play Console` | `App does not support 16 KB memory page sizes & AAB size constraint (< 500 MB)` | `2026-11-04` | `Agent 10 - DEVOPS` |
| `ERR-20261104-007` | `RESOLVED` | `S0 CRITICAL` | `Security / Play Policy` | `Device and Network Abuse policy violation: usesCleartextTraffic & Keyguard bypass flags` | `2026-11-04` | `Agent 9 - SECURITY` |

---

## ERR-20261027-001 — Lỗi giải nén AssetBundle (`.ab`) do chèn 12-byte header giả

- **Status:** `RESOLVED`
- **Severity:** `S1 HIGH`
- **Component/Module:** `scripts/extract_salted_ab.cjs` & `Backend/src/services/assetDecoder.ts`
- **Environment:** Windows / Node.js 20 / Android Asset Pipeline
- **Version/Commit:** `v2.0.0`
- **First seen:** `2026-10-27`
- **Last seen:** `2026-10-27`
- **Resolved at:** `2026-10-27`
- **Owner/Agent:** `Agent 2 - BACKEND`
- **Recurrence count:** `1`
- **Tags:** `assetbundle`, `unityfs`, `12-byte-salt`, `lz4`

### Summary
Toàn bộ các tệp `.ab` trong `assets/local/` và `assets/remote/` (kể cả tệp tải về từ CloudFront CDN) đều bị chèn thêm 12 byte giả (`55 6E 69 74 79 46 53 00 00 00 00 05`) trước chữ ký `UnityFS\0` thật ở offset `0x0C`.

### Resolution / Mitigation
Viết bộ lọc tự động kiểm tra chữ ký `UnityFS` tại offset `12` (`0x0C`), cắt bỏ 12 byte đầu trước khi giải nén khối metadata & data LZ4.

### Verification
- **Test/command:** `node scripts/extract_salted_ab.cjs --verify`
- **Result:** Giải mã thành công 100% các tệp JSON cấu hình (`529` JSON), màn chơi, bình `BigBottle` (`pixelinfo.json`), `FruitBottle` (`fruitcollider.json`) và 32 tệp ngôn ngữ.

---

## ERR-20261027-002 — Lỗi crash khởi động nếu giữ lại PairIP DRM & nguy cơ lộ khóa cứng

- **Status:** `RESOLVED`
- **Severity:** `S0 CRITICAL`
- **Component/Module:** `apps/android/` & `Backend/`
- **Resolved at:** `2026-10-27`
- **Owner/Agent:** `Agent 9 - SECURITY`

### Summary
Bản gốc dùng `com.pairip.application.Application` và `LicenseActivity` kiểm tra chữ ký APK từ Google Play, đồng thời chứa khóa cứng trong `global-metadata.dat` và `google-services-desktop.json`.

### Resolution / Mitigation
1. Tái dựng hoàn toàn tầng Android Application bằng Kotlin + Jetpack Compose sạch (`NextAiWaterSortApp`), loại bỏ 100% `com.pairip.*` và brand gốc.
2. Thay thế toàn bộ khóa quảng cáo bằng Google AdMob Official Test Keys và chuyển API sang Backend nội bộ của NextAI.

---

## ERR-20261104-003 — Lỗi lệch lớp Z-layer của asset và rót nước từ cổ lọ thay vì kề sát 2 miệng lọ

- **Status:** `RESOLVED`
- **Severity:** `S1 HIGH`
- **Component/Module:** `apps/web/index.html` & `scripts/build_and_test_samsung_a50.cjs`
- **Resolved at:** `2026-11-04`
- **Owner/Agent:** `Agent 3 - FRONTEND`
- **Tags:** `mouth-to-mouth`, `z-layer`, `pouring-physics`, `unity-prefab`

### Summary
Khi xoay bình quanh tâm hoặc đáy bình (`pivot = bottom/center`), miệng bình rót bị đẩy lùi ra xa nên tia nước phát ra từ cổ bình thay vì hai miệng lọ kề sát nhau (`Mouth-to-Mouth`). Ngoài ra एक số sprite như `Play_Btn` shine, `GoldCoinLab`, `Setting_On/Off` bị đặt lệch Z-order.

### Root cause
`CONFIRMED` — Phép biến đổi `ctx.translate` + `ctx.rotate` đặt tâm xoay tại giữa thân lọ thay vì tại vành môi miệng lọ (`lipX, lipY`), khiến miệng lọ dịch chuyển theo cung tròn khi nghiêng `42°..78°`.

### Resolution / Mitigation
1. Cố định tâm xoay (`Pivot Point`) ngay tại vành môi miệng lọ: `lipX = pourX + dir * (bW * 0.36)`, `lipY = pourY - bH * 0.42`, đặt cách miệng lọ đích đúng `(targetX - dir * 10, targetRimY - 6)` để hai miệng lọ kề sát nhau trong suốt quá trình nghiêng rót.
2. Chuẩn hóa Z-Index 6 lớp cho từng bình: `(1) NewLevelBottleGroupB.png` -> `(2) Cột chất lỏng + Meniscus` -> `(3) NewLevelBottle.png` -> `(4) NewLevelBottleMask.png` -> `(5) Complete.png` -> `(6) Lid.png`.

---

## ERR-20261104-004 — Lỗi màu chữ, nền và nút bấm gần màu nhau làm giảm độ tương phản thị giác

- **Status:** `RESOLVED`
- **Severity:** `S1 HIGH`
- **Component/Module:** `apps/web/index.html` & `apps/android/app/src/main/assets/web/index.html`
- **Resolved at:** `2026-11-04`
- **Owner/Agent:** `Agent 11 - DESIGNER` & `Agent 3 - FRONTEND`
- **Tags:** `contrast`, `readability`, `color-audit`, `ui-ux`

### Summary
Một số thành phần giao diện có màu chữ/nền gần trùng nhau: chữ vàng trên khung vàng `GoldCoinLab`, chữ cam trên huy hiệu cam `HomeStreakEntrance`, vệt sáng `Play_Btn` đè lên chữ `"Level 3"`, lọ rỗng trong suốt chìm vào nền tối `#040E27`, nước xanh dương đậm/nâu tối/lớp ẩn `?` khó phân biệt, và bảng `SettingPop` dùng công tắc xanh lá trên nền xanh dương.

### Resolution / Mitigation
1. Vẽ ruột xanh lam đậm (`#077AE8 -> #0352A8`) bên trong khung vàng `GoldCoinLab` + viền chữ `#021842`.
2. Đổi số `1` trên `HomeStreakEntrance` sang `#FFFFFF` + viền `#5E1D00`, chữ `"Streak"` có viền `#02245C`.
3. Đưa lớp vệt sáng `Play_Btn` xuống dưới chữ `"Level 3"` và thêm viền `#0A4200`.
4. Thêm lớp đế lọ полу-trong suốt `NewLevelBottleGroupB.png` (`168x438`, `alpha = 0.68`) phía sau chất lỏng để lọ rỗng nổi bật rõ trên nền `#040E27`.
5. Tăng độ sáng của màu chất lỏng Blue (`#246BFF`/`#5CA8FF`), Green (`#22B43A`/`#5AE06E`), Brown (`#A85C32`/`#DC8E5E`) và Mystery `?` (`#4E5D85`/`#7082B0`).
6. Thiết kế lại `SettingPop` với tấm nền xanh băng sáng (`#EBF6FF -> #CFE6FF`) và nút tròn `Btn_Orange.png` (Bật) / `Setting_Gray.png` (Tắt) cực kỳ tương phản.

---

## ERR-20261104-005 — Lỗi Google Play Console từ chối bản build do `targetSdkVersion 35` và Play Billing cũ

- **Status:** `RESOLVED`
- **Severity:** `S0 CRITICAL`
- **Component/Module:** `apps/android/app/build.gradle.kts`, `AndroidManifest.xml`, `PlayBillingManager.kt`
- **Resolved at:** `2026-11-04`
- **Owner/Agent:** `Agent 5 - PAYMENT` & `Agent 10 - DEVOPS`
- **Tags:** `api-36`, `targetsdk-36`, `play-billing-9.1.0`, `google-play-console`

### Summary
Google Play Console yêu cầu ứng dụng mới/cập nhật phải nhắm mục tiêu tối thiểu **API level 36 (Android 16)** và sử dụng **Google Play Billing Library mới nhất (`9.1.0`)**.

### Resolution / Mitigation
1. Nâng cấp `compileSdk = 36` và `targetSdk = 36` trong `apps/android/app/build.gradle.kts`, `AndroidManifest.xml` và biên dịch trực tiếp với `E:\AndroidSDK\platforms\android-36\android.jar`.
2. Nâng cấp thư viện `com.android.billingclient:billing:9.1.0` và `billing-ktx:9.1.0`, khai báo `<meta-data android:name="com.google.android.play.billingclient.version" android:value="9.1.0" />` và xây dựng [`PlayBillingManager.kt`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/android/app/src/main/java/com/nextai/watersort/master/billing/PlayBillingManager.kt).

---

## ERR-20261104-006 — Lỗi không tương thích bộ nhớ trang 16 KB (16 KB Memory Page Size) & kiểm soát dung lượng AAB `< 500 MB`

- **Status:** `RESOLVED`
- **Severity:** `S0 CRITICAL`
- **Component/Module:** `apps/android/gradle.properties`, `apps/android/app/build.gradle.kts`, `scripts/build_and_test_samsung_a50.cjs`
- **Resolved at:** `2026-11-04`
- **Owner/Agent:** `Agent 10 - DEVOPS`
- **Tags:** `16kb-page-size`, `bundletool`, `aab-size`, `zipalign`

### Summary
Thiết bị Android 15/16 đời mới yêu cầu căn chỉnh bộ nhớ trang `16 KB` (`16384 bytes`) cho các tệp thực thi/ELF và đóng gói không nén native libs; đồng thời gói `.aab` phát hành lên Google Play phải nhỏ hơn `500 MB`.

### Resolution / Mitigation
1. Bật `android.bundle.enableUncompressedNativeLibs=true` trong `gradle.properties`, `useLegacyPackaging = false`, cờ liên kết `-Wl,-z,max-page-size=16384`, `android:extractNativeLibs="false"` và chạy `zipalign -f -p 4` (căn chỉnh trang 16 KB).
2. Tích hợp quy trình đóng gói và ký tự động `NextAIWaterSortMaster-release.aab` đạt dung lượng **`5.43 MB`** (`5,695,548 bytes`, nhỏ hơn `90 lần` so với giới hạn `500 MB`).

---

## ERR-20261104-007 — Cảnh báo vi phạm chính sách Lạm dụng Thiết bị & Mạng (Device and Network Abuse Policy)

- **Status:** `RESOLVED`
- **Severity:** `S0 CRITICAL`
- **Component/Module:** `AndroidManifest.xml`, `network_security_config.xml`, `NextAiBackendClient.kt`, `verify_brand_and_security.cjs`
- **Resolved at:** `2026-11-04`
- **Owner/Agent:** `Agent 9 - SECURITY`
- **Tags:** `device-and-network-abuse`, `cleartext-traffic`, `network-security-config`, `keyguard`

### Summary
Trình quét bảo mật Google Play phát hiện cờ `android:usesCleartextTraffic="true"`, cờ mở khóa màn hình (`FLAG_DISMISS_KEYGUARD`, `FLAG_SHOW_WHEN_LOCKED`, `android:showWhenLocked="true"`) hoặc kết nối `HttpURLConnection` không mã hóa là lỗ hổng bảo mật vi phạm chính sách **Device and Network Abuse**.

### Resolution / Mitigation
1. Đặt `android:usesCleartextTraffic="false"` và `android:allowBackup="false"` trong `AndroidManifest.xml`.
2. Thêm [`network_security_config.xml`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/android/app/src/main/res/xml/network_security_config.xml) (`cleartextTrafficPermitted="false"`, bắt buộc TLS 1.2/1.3) và [`data_extraction_rules.xml`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/android/app/src/main/res/xml/data_extraction_rules.xml).
3. Nâng cấp [`NextAiBackendClient.kt`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/android/app/src/main/java/com/nextai/watersort/master/network/NextAiBackendClient.kt) lên `HttpsURLConnection` (`https://api.nextai.technology`) và bổ sung bộ quy tắc quét cấm `usesCleartextTraffic="true"` / `FLAG_DISMISS_KEYGUARD` vào [`verify_brand_and_security.cjs`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/scripts/verify_brand_and_security.cjs).

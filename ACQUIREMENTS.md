# ACQUIREMENTS.md — TRI THỨC DỰ ÁN ĐÃ CHƯNG CẤT (CANONICAL DISTILLED PROJECT KNOWLEDGE)

## Index

| ID | Status | Category | Component | Summary | Updated | Owner |
|---|---|---|---|---|---|---|
| `ACQ-20261027-001` | `STANDARD` | `GAME` | `Asset Decoder & Pixel-Scan BigBottle` | Giải mã 12-Byte Salted UnityFS `.ab` & Dựng hình bình nghệ thuật bằng `pixelinfo.json` (`widthList`) | `2026-10-27` | `Agent 2 / Agent 3` |
| `ACQ-20261027-002` | `STANDARD` | `ARCHITECTURE` | `Brand Sanitization & Internal Backend` | Quy trình làm sạch 100% thương hiệu gốc sang NextAI & tự động cấp phát cổng Backend `1000..10000` | `2026-10-27` | `Agent 1 / Agent 9` |
| `ACQ-20261104-003` | `STANDARD` | `GAME` | `Mouth-to-Mouth Lip-Pivot Physics & 6-Layer Bottle Z-Order` | Thuật toán xoay bình quanh tâm vành môi (`lipX, lipY`) để 2 miệng lọ luôn kề sát nhau khi rót nước & Z-Order 6 lớp chuẩn Unity | `2026-11-04` | `Agent 3 / Agent 11` |
| `ACQ-20261104-004` | `STANDARD` | `DESIGN` | `High-Contrast Original Unity UI & Glass Backdrop` | Chuẩn hóa độ tương phản chữ/nút/bình thủy tinh với lớp đế `NewLevelBottleGroupB.png` và bảng `SettingPop` sáng | `2026-11-04` | `Agent 11 - DESIGNER` |
| `ACQ-20261104-005` | `STANDARD` | `DEVOPS` | `Google Play Console 5-Point Compliance Pipeline` | Chuẩn hóa API 36, Play Billing `9.1.0`, AAB `< 500 MB`, 16 KB Memory Page Alignment & Zero Device/Network Abuse | `2026-11-04` | `Agent 9 / Agent 10` |

---

## ACQ-20261027-001 — Giải mã 12-Byte Salted UnityFS `.ab` & Dựng hình bình `pixelinfo.json`

- **Status:** `STANDARD`
- **Category:** `GAME`
- **Component/Module:** `scripts/extract_salted_ab.cjs`, `apps/android/`, `apps/web/`
- **Updated at:** `2026-10-27`
- **Owner/Agent:** `Agent 2 - BACKEND` & `Agent 3 - FRONTEND`

### Distilled knowledge
1. Mọi gói `.ab` trong `assets/local/` và `assets/remote/` đều có đúng 12 byte giả ở đầu (`55 6E 69 74 79 46 53 00 00 00 00 05`). Sau khi cắt 12 byte này, cấu trúc bên trong là UnityFS chuẩn nén bằng LZ4.
2. Hình dáng bình nghệ thuật dùng tệp `bottleinfo.json` (`FillerBottom`, `FillerTop`, `FormalCapacity`) kết hợp `pixelinfo.json` chứa mảng `widthList` (bề rộng tính bằng pixel trên từng dòng scanline ngang).

---

## ACQ-20261027-002 — Quy trình làm sạch thương hiệu sang NextAI & Cấp phát cổng Backend tự động

- **Status:** `STANDARD`
- **Category:** `ARCHITECTURE`
- **Component/Module:** Toàn bộ `CONVERT/`
- **Updated at:** `2026-10-27`
- **Owner/Agent:** `Agent 1 - ARCHITECT` & `Agent 9 - SECURITY`

### Current optimal solution
1. Dùng bộ từ điển ánh xạ tự động toàn bộ namespace/package sang `com.nextai.watersort.master` và domain nội bộ `api.nextai.technology` / `cdn.nextai.global`.
2. Trên Backend Node.js/TypeScript, sử dụng `net.createServer()` dò cổng trống trong khoảng `1000..10000` (ưu tiên `4580`), ghi cổng thực tế vào `.ai/state.json`.

---

## ACQ-20261104-003 — Thuật toán xoay bình quanh tâm vành môi (`Mouth-to-Mouth Lip-Pivot`) & Z-Order 6 lớp chuẩn Unity

- **Status:** `STANDARD`
- **Category:** `GAME`
- **Component/Module:** `apps/web/index.html` & `scripts/build_and_test_samsung_a50.cjs`
- **Created at:** `2026-11-04`
- **Updated at:** `2026-11-04`
- **Owner/Agent:** `Agent 3 - FRONTEND` & `Agent 11 - DESIGNER`
- **Related ERR-ID:** `ERR-20261104-003`
- **Task:** `TASK-009`, `TASK-010`

### Distilled knowledge
1. **Lip-Pivot Rotation (`Mouth-to-Mouth`):** Để hai miệng lọ luôn kề sát nhau trong suốt quá trình nghiêng rót (`0° -> 78°`), không bao giờ xoay bình quanh tâm thân bình. Thay vào đó:
   - Xác định tọa độ vành môi của bình rót trong hệ tọa độ cục bộ: `(localLipX, localLipY) = (dir * bW * 0.36, -bH * 0.42)`.
   - Di chuyển điểm vành môi này tới sát ngay phía trên vành miệng bình nhận: `(targetX - dir * 10, targetRimY - 6)`.
   - Thực hiện `ctx.translate(lipX, lipY)`, `ctx.rotate(tiltAngle)`, rồi `ctx.translate(-localLipX, -localLipY)` để xoay toàn bộ thân bình và mặt chất lỏng quanh chính điểm tiếp xúc miệng lọ.
2. **Chuẩn Z-Order 6 lớp cho mỗi bình thủy tinh:**
   - Lớp 1: `NewLevelBottleGroupB.png` (`alpha = 0.68`) — lớp kính nền giúp bình rỗng hiển thị rõ trên nền tối.
   - Lớp 2: Các tầng chất lỏng (`liquid layers`) + mặt thoáng gợn sóng (`meniscus wave`) được cắt theo khuôn trong lòng bình.
   - Lớp 3: `NewLevelBottle.png` — viền thân bình và phản quang thủy tinh phía trước.
   - Lớp 4: `NewLevelBottleMask.png` (`screen blend`) — vệt bóng sáng dọc thân bình.
   - Lớp 5: `Complete.png` — ngôi sao và vương miện khi hoàn thành bình.
   - Lớp 6: `Lid.png` — nút bần đóng kín miệng bình từ trên xuống.

---

## ACQ-20261104-004 — Chuẩn hóa độ tương phản thị giác trên Giao diện Gốc Unity (`TASK-011`)

- **Status:** `STANDARD`
- **Category:** `DESIGN`
- **Component/Module:** `apps/web/index.html`, `DESIGN_SYSTEM.md`
- **Created at:** `2026-11-04`
- **Updated at:** `2026-11-04`
- **Owner/Agent:** `Agent 11 - DESIGNER`
- **Related ERR-ID:** `ERR-20261104-004`
- **Task:** `TASK-008`, `TASK-011`

### Distilled knowledge
1. Mọi chữ hiển thị trên nút hoặc huy hiệu có màu sáng (vàng, cam, xanh lá tươi) bắt buộc phải có lớp nền pill tối bên dưới (như `#077AE8 -> #0352A8` cho `GoldCoinLab`) hoặc viền chữ đậm (`strokeText` `3.5px..5px` với màu `#021842`, `#5E1D00`, `#0A4200`) và lớp hiệu ứng `shine` phải vẽ **trước** khi vẽ chữ.
2. Trên nền vũ trụ tối (`#040E27`), màu chất lỏng Blue, Green, Brown và lớp ẩn `?` phải sử dụng dải màu có độ sáng cao (`#246BFF`, `#22B43A`, `#A85C32`, `#4E5D85`) kèm viền mặt thoáng sáng để không bị chìm vào nền.

---

## ACQ-20261104-005 — Quy trình 5 Điểm Đạt Chuẩn Google Play Console (`API 36`, `Billing 9.1.0`, `AAB < 500MB`, `16KB Page Size`, `Zero Abuse`)

- **Status:** `STANDARD`
- **Category:** `DEVOPS`
- **Component/Module:** `apps/android/`, `scripts/build_and_test_samsung_a50.cjs`, `scripts/verify_brand_and_security.cjs`
- **Created at:** `2026-11-04`
- **Updated at:** `2026-11-04`
- **Owner/Agent:** `Agent 9 - SECURITY` & `Agent 10 - DEVOPS`
- **Related ERR-ID:** `ERR-20261104-005`, `ERR-20261104-006`, `ERR-20261104-007`
- **Task:** `TASK-012`

### Application checklist
- [x] **API Level 36**: `compileSdk = 36`, `targetSdk = 36` và biên dịch với `platforms/android-36/android.jar`.
- [x] **Play Billing `9.1.0`**: Khai báo `com.android.billingclient:billing:9.1.0`, quyền `com.android.vending.BILLING` và meta-data `com.google.android.play.billingclient.version = 9.1.0`.
- [x] **AAB `< 500 MB`**: Xuất bản tự động cả `.apk` và `.aab` (`NextAIWaterSortMaster-release.aab` = **`5.43 MB`**).
- [x] **16 KB Memory Page Sizes**: `android:extractNativeLibs="false"`, `useLegacyPackaging = false`, `-Wl,-z,max-page-size=16384`, và `zipalign -f -p 4`.
- [x] **Device & Network Abuse Policy**: `android:usesCleartextTraffic="false"`, `android:allowBackup="false"`, `network_security_config.xml` chỉ cho phép HTTPS, và tuyệt đối không dùng `FLAG_DISMISS_KEYGUARD` / `FLAG_SHOW_WHEN_LOCKED`.

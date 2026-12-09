# Docs/Changelog/CHANGELOG.md — NHẬT KÝ THAY ĐỔI DỰ ÁN NEXTAI WATER SORT MASTER

**Dự án:** NextAI Water Sort Master (`com.nextai.watersort.master`)  
**Tiêu chuẩn:** Development Workspace Standard V2.1.2  

---

## [2.1.2-nextai] — 2026-11-04 (Chuẩn Hóa Giao Diện Gốc Unity, 14 Animations, Vật Lý Rót Kề Sát Miệng Lọ, Tương Phản Thị Giác & 5 Tiêu Chuẩn Google Play Console API 36)

### Added (Tính năng mới & Nâng cấp Kỹ thuật)
- **Khôi phục Giao diện Gốc Unity 100% (`TASK-008`):**
  - Tái tạo chính xác tuyệt đối bố cục Prefab gốc của Unity (`HomeScene.prefab` & `GamePlay.prefab`) ở độ phân giải chuẩn `1080x1920`: thanh trên (`GoldCoinLab`, `HomeStreakEntrance`, `Setting_btn`), cụm tiêu đề (` Title.png`), bình trung tâm kèm bóng tay hướng dẫn (`guide_hand.png`), nút chơi chính (`Play_Btn.png`), thanh điều hướng 3 tab (`Home`, `Collection`, `NoAds`) và màn chơi với 4 nút trợ giúp (`Back`, `Restart`, `Withdraw`, `AddBottle`).
- **Hệ thống 14 Hoạt cảnh Mượt 60 FPS (`TASK-009`):**
  - Bổ sung đầy đủ 14 hiệu ứng chuyển động: bình trung tâm nhấp nhô & gợn sóng mặt nước, ngón tay hướng dẫn nhấp nhịp nhàng, vệt sáng quét qua nút `Play_Btn`, hiệu ứng nảy đàn hồi khi chọn bình, nghiêng bình theo quỹ đạo mượt, dòng chảy parabol có hạt bắn tung tóe & bọt khí, sóng sánh mặt nước khi chất lỏng dâng lên, đóng nút bần `Lid.png` + vương miện `Complete.png` + pháo giấy, hiệu ứng lật mở lớp nước ẩn `?`, bay xu vàng về `GoldCoinLab`, thu hồi bình (`Undo`), thêm bình mới (`AddBottle`) và màn ăn mừng chiến thắng.
- **Vật lý Rót Nước Kề Sát 2 Miệng Lọ & Chuẩn Hóa 6 Lớp Z-Layer (`TASK-010`):**
  - Cố định tâm xoay tại đúng vành môi miệng lọ (`lipX, lipY`) và căn chỉnh tới `(targetX - dir * 10, targetRimY - 6)` để hai miệng lọ luôn kề sát nhau trong suốt quá trình rót (`Mouth-to-Mouth Pouring`).
  - Chuẩn hóa thứ tự 6 lớp Z-Index cho từng bình: `NewLevelBottleGroupB.png` -> `Liquid + Meniscus` -> `NewLevelBottle.png` -> `NewLevelBottleMask.png` -> `Complete.png` -> `Lid.png`.
- **Rà soát & Khắc phục Toàn diện Độ tương phản Màu sắc (`TASK-011`):**
  - Tăng độ tương phản cho `GoldCoinLab` (nền xanh `#077AE8 -> #0352A8`, viền chữ `#021842`), `HomeStreakEntrance` (số trắng `#FFFFFF` viền `#5E1D00`), `Play_Btn` (vệt sáng nằm dưới chữ `"Level 3"` viền `#0A4200`), bổ sung lớp đế lọ `NewLevelBottleGroupB.png` giúp lọ rỗng nổi bật trên nền tối `#040E27`, làm tươi bảng màu chất lỏng (`Blue #246BFF`, `Green #22B43A`, `Brown #A85C32`, `Mystery #4E5D85`) và thiết kế lại hộp thoại `SettingPop` sáng rõ với nút `Btn_Orange.png` / `Setting_Gray.png`.
- **Đạt Chuẩn 5 Yêu Cầu Bắt Buộc Của Google Play Console (`TASK-012`):**
  1. **Target API Level 36 (Android 16):** Nâng cấp `compileSdk = 36`, `targetSdk = 36` và biên dịch với `android-36/android.jar`.
  2. **Google Play Billing Library `9.1.0`:** Tích hợp `com.android.billingclient:billing:9.1.0` & `billing-ktx:9.1.0` cùng [`PlayBillingManager.kt`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/android/app/src/main/java/com/nextai/watersort/master/billing/PlayBillingManager.kt).
  3. **Dung lượng AAB `< 500 MB`:** Xuất bản gói [`NextAIWaterSortMaster-release.aab`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/android/app/build/outputs/bundle/release/NextAIWaterSortMaster-release.aab) chỉ **`5.43 MB`** (`5,695,548 bytes`).
  4. **Hỗ trợ 16 KB Memory Page Sizes:** Cấu hình `android:extractNativeLibs="false"`, `useLegacyPackaging = false`, `-Wl,-z,max-page-size=16384` và `zipalign -f -p 4`.
  5. **Tuân thủ Chính sách Device and Network Abuse:** Bật `android:usesCleartextTraffic="false"`, `android:allowBackup="false"`, thêm [`network_security_config.xml`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/android/app/src/main/res/xml/network_security_config.xml) + [`data_extraction_rules.xml`](file:///E:/Decompiler/GAME/water%20sort/water.sort.master.color.match.offline.puzzle/CONVERT/apps/android/app/src/main/res/xml/data_extraction_rules.xml), chuyển kết nối sang `HttpsURLConnection` và gỡ bỏ mọi cờ can thiệp màn hình khóa.

---

## [2.0.0] — 2026-10-27 (Bản Tái Dựng Toàn Diện Thương Hiệu NextAI)

### Added (Tính năng mới & Kiến trúc mới)
- **Kiến trúc & Tài liệu Chuẩn V2.1.2 (`TASK-001`):** Ban hành trọn bộ tài liệu kiến trúc tại `CONVERT/Docs/Architecture/`, 4 ADR (`ADR-001..004`), `openapi.yaml` (15 endpoints), `database-schema.md` và `DESIGN_SYSTEM.md` (`DESIGN-0001`).
- **Giải mã Tài nguyên 12-Byte Salted `.ab` & Đồng bộ DLC (`TASK-002`):** Xây dựng `extract_salted_ab.cjs` gỡ bỏ tiền tố 12-byte giả (`UnityFS\0\0\0\0\x05`) trên `458/458` tệp `.ab`, trích xuất `529` JSON và `249` PNG.
- **Hệ thống Backend Nội bộ, CMS & Thanh toán IAP Idempotent (`TASK-003`):** Triển khai máy chủ `CONVERT/Backend/` bằng TypeScript + Node.js + SQLite3 tự động dò cổng trống trong dải `1000..10000` (ưu tiên `4580`).
- **Ứng dụng Android Kotlin + Jetpack Compose (`TASK-004`):** Xây dựng ứng dụng native `com.nextai.watersort.master` tái hiện đầy đủ 7 chế độ chơi đặc trưng và thuật toán gợi ý `BFS Hint Solver`.
- **Bộ Sưu tập 3 Tựa Game & Cổng Web Game HTML5 Tổng Hợp (`TASK-005`):** Tổ chức `CONVERT/Game-Collection-Catalog/` và cổng `CONVERT/apps/web/`.

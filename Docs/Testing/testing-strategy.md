# Docs/Testing/testing-strategy.md — CHIẾN LƯỢC KIỂM THỬ TOÀN DIỆN & XÁC MINH THIẾT BỊ THẬT SAMSUNG A50

**Phiên bản:** 2.1.2  
**Chủ trì kiểm thử:** Agent 6 — TESTER, Agent 7 — FIXER & Agent 10 — DEVOPS  

---

## 1. Bốn Tầng Kiểm Thử Tự Động (`CONVERT/scripts/run_all_tests.cjs`)

Hệ thống kiểm thử của **NextAI Water Sort Master** được thiết kế theo mô hình kim tự tháp 4 tầng, thực thi tự động và xuất bằng chứng kiểm toán rõ ràng:

1. **Tầng 1 — Kiểm thử Giải mã Tài nguyên & Làm sạch Thương hiệu (`Asset & Brand Verification`):**
   - Xác minh công cụ `extract_salted_ab.cjs` cắt bỏ chính xác 12-byte tiền tố giả (`UnityFS\0\0\0\0\x05`) và trích xuất thành công các cấu hình JSON (`productconfig`, `bottleinfo`, `pixelinfo`, `fruitcollider`, `streakdayreward`, `streakgoalreward`).
   - Chạy `verify_brand_and_security.cjs` đảm bảo **0%** xuất hiện thương hiệu cũ và **100%** sử dụng khóa quảng cáo kiểm thử Google AdMob (`ca-app-pub-3940256099942544~3347511713`).
2. **Tầng 2 — Kiểm thử Thuật toán Gameplay & Vật lý 2D (`Domain & Engine Unit Tests`):**
   - Kiểm thử bộ giải **BFS Optimal Step Solver (`GetMinSteps`)** trên các bàn chơi mẫu, đảm bảo chuỗi nước đi gợi ý luôn hợp lệ và dẫn tới chiến thắng tối ưu.
   - Kiểm thử phép nội suy dòng quét `widthList` từ `pixelinfo.json` cho bình lớn `BigBottle` (`FormalCapacity = 36`, `FillerBottom = 152`, `FillerTop = 521`).
3. **Tầng 3 — Kiểm thử Tích hợp 15 API Nội bộ & Idempotent IAP (`Backend Integration Tests`):**
   - Gửi yêu cầu thực tế tới toàn bộ 15 endpoints trên máy chủ `CONVERT/Backend` (cổng tự động trong dải `1000..10000`).
   - Kiểm thử gửi lặp 2 lần cùng một `transactionId` / `idempotencyKey` vào `POST /api/v1/iap/verify` để chứng minh lần gọi thứ hai trả về `idempotentReplay: true` và tuyệt đối không cộng trùng xu.
4. **Tầng 4 — Biên dịch APK & Kiểm thử Thiết bị Thật Samsung Galaxy A50 (`Hardware ADB Verification`):**
   - Biên dịch gói cài đặt `app-debug.apk` bằng Gradle với JDK 17 (`E:\AndroidSDK\jdk17\jdk-17.0.20.1+1`).
   - Thực hiện ghép nối và kết nối ADB không dây tới thiết bị mục tiêu **Samsung Galaxy A50**:
     - Địa chỉ kết nối: `192.168.1.2:35977`
     - Cổng ghép nối (`Pair Port`): `28721` — Mã ghép nối (`Pair Code`): `741742`
   - **Nguyên tắc Trung thực Tuyệt đối (Zero Fabrication Rule):** Ghi lại toàn bộ đầu ra lệnh `adb pair`, `adb connect`, `adb devices` và `Ping/Test-NetConnection`. Nếu thiết bị phản hồi trên mạng LAN, tiến hành cài đặt APK, khởi chạy `com.nextai.watersort.master/.MainActivity` và chụp ảnh màn hình thực tế. Nếu thiết bị đang ngoại tuyến hoặc khác dải mạng làm gói tin TCP timeout, báo cáo trung thực 100% mã lỗi mạng thực tế kèm kịch bản tự động cài đặt ngay khi thiết bị trực tuyến.

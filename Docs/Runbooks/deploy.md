# Docs/Runbooks/deploy.md — CẨM NANG TRIỂN KHAI & VẬN HÀNH HỆ THỐNG NEXTAI WATER SORT MASTER

**Phiên bản:** 2.1.2  
**Chủ trì vận hành:** Agent 10 — DEVOPS & Agent 2 — BACKEND  

---

## 1. Yêu Cầu Môi Trường Hệ Thống (Prerequisites)

- **Node.js:** Phiên bản `v20.x LTS` trở lên.
- **Java Development Kit (JDK):** `JDK 17` tại đường dẫn `E:\AndroidSDK\jdk17\jdk-17.0.20.1+1`.
- **Android SDK & ADB:** Tại đường dẫn `E:\AndroidSDK` (`E:\AndroidSDK\platform-tools\adb.exe`).

---

## 2. Quy Trình Khởi Chạy Nhanh Toàn Hệ Thống (Step-by-Step Runbook)

### Bước 1: Giải Mã Tài Nguyên `.ab` & Đồng Bộ Kho Dữ Liệu Nội Bộ
Từ thư mục gốc `CONVERT/`:
```powershell
node scripts/extract_salted_ab.cjs
node scripts/sync_cloudfront_dlc.cjs
```

### Bước 2: Cài Đặt, Biên Dịch & Khởi Chạy Máy Chủ Nội Bộ NextAI (`Port 1000..10000`)
```powershell
cd Backend
npm install
npm run build
npm start
```
- Máy chủ sẽ tự động kiểm tra cổng ưu tiên `4580` (hoặc chọn cổng trống đầu tiên trong dải `1000 -> 10000`) và ghi cổng hoạt động vào `Backend/data/active_port.json`.
- **Cổng Web Game HTML5 Tổng Hợp:** `http://localhost:4580/play`
- **Bảng Điều Khiển Quản Trị NextAI Admin CMS:** `http://localhost:4580/cms`
- **Kiểm tra Sức khỏe Hệ thống:** `http://localhost:4580/api/v1/health`

### Bước 3: Biên Dịch Ứng Dụng Android Native (`Kotlin + Jetpack Compose`)
```powershell
$env:JAVA_HOME = "E:\AndroidSDK\jdk17\jdk-17.0.20.1+1"
$env:ANDROID_HOME = "E:\AndroidSDK"
cd apps/android
.\gradlew.bat assembleDebug
```
- Tệp APK đầu ra nằm tại: `apps/android/app/build/outputs/apk/debug/app-debug.apk`.

### Bước 4: Kết Nối ADB Không Dây & Cài Đặt Lên Samsung Galaxy A50
```powershell
& "E:\AndroidSDK\platform-tools\adb.exe" pair 192.168.1.2:28721 741742
& "E:\AndroidSDK\platform-tools\adb.exe" connect 192.168.1.2:35977
& "E:\AndroidSDK\platform-tools\adb.exe" -s 192.168.1.2:35977 install -r "apps\android\app\build\outputs\apk\debug\app-debug.apk"
& "E:\AndroidSDK\platform-tools\adb.exe" -s 192.168.1.2:35977 shell am start -n com.nextai.watersort.master/.MainActivity
```

### Bước 5: Chạy Kiểm Thử Tự Động & Kiểm Toán Bảo Mật
```powershell
node scripts/run_all_tests.cjs
node scripts/verify_brand_and_security.cjs
```

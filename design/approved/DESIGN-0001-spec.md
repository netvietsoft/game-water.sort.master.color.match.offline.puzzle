# DESIGN-0001-spec.md — ĐẶC TẢ GIAO DIỆN ĐÃ PHÊ DUYỆT CHO ANDROID COMPOSE & WEB PORTAL

- **Mã Hồ Sơ Thiết Kế:** `DESIGN-0001`
- **Trạng Thái Cổng Thiết Kế:** `APPROVED`
- **Người Lập & Phê Duyệt:** `Agent 11 — DESIGNER` & `Agent 1 — ARCHITECT`
- **Tài Liệu Tham Chiếu Gốc:** [`CONVERT/Docs/Design/DESIGN_SYSTEM.md`](../../Docs/Design/DESIGN_SYSTEM.md)

---

## 1. Bố Cục Chi Tiết Các Màn Hình Chính (Approved Screen Layouts)

### 1.1. Màn Hình Trung Tâm & Chọn Chế Độ (`Main Hub & 7-Mode Selector`)
- **Thanh Tiêu Đề (`Top Glass AppBar`):**
  - Logo & Nhãn thương hiệu **NextAI Water Sort Master** (`#A855F7` → `#EC4899` gradient).
  - Huy hiệu Số dư Xu Vàng (`GoldCoins` — `#FBBF24`), Huy hiệu Chuỗi ngày chơi (`Streak Days 🔥`), và Trạng thái Kết nối Máy chủ Nội bộ (`Online Port 4580 / Offline Ready`).
- **Bộ Chọn 7 Chế Độ Chơi Đặc Trưng (`Mode Carousel / Tabs`):**
  1. **Chiến Dịch & Điêu Khắc Bình Lớn (`BigBottle Pixel-Scan`)**
  2. **Rót Cát Nghệ Thuật (`BigSandFiller`)**
  3. **Ly Trái Cây Đá Viên Sủi Bọt (`FruitBottle Fizz`)**
  4. **Bình Rắn & Cá Bơi (`Snake & Fish`)**
  5. **Bình Ghép Đa Tầng (`SpecialCombineContainer`)**
  6. **Chướng Ngại Vật Dây Leo / Băng / Túi Kéo (`Vine / Ice / LiftBag`)**
  7. **Chuỗi Ngày Chơi & Hộp Vàng (`Streak Goal 7..90 Days`)**

### 1.2. Màn Hình Bàn Chơi Chính (`Core Gameplay & 2D Scanline Vessel View`)
- **Khu Vực Hiển Thị Mục Tiêu Phía Trên (`Sculpted BigBottle / Target Header`):**
  - Hiển thị trực tiếp bình nghệ thuật `BigBottle` có dung tích `0 / 36` (`FormalCapacity = 36`).
  - Mỗi khi người chơi hoàn thành một ống 4 tầng cùng màu, hiệu ứng tia chất lỏng/cát bay lên lấp đầy từng lát cắt ngang của bình lớn dựa theo mảng `widthList` trong `pixelinfo.json`.
  - Hiển thị chỉ số **BFS Optimal Steps (`GetMinSteps`)** giúp người chơi biết chính xác số bước tối thiểu để giải bàn chơi hiện tại.
- **Khu Vực Lưới Ống Nghiệm Trung Tâm (`Interactive Tube Grid Canvas`):**
  - Vẽ các ống nghiệm thủy tinh có viền `rgba(255, 255, 255, 0.55)` và dải phản quang dọc thân ống `rgba(255, 255, 255, 0.22)`.
  - Mỗi tầng chất lỏng sử dụng đúng mã màu trong 13 màu chuẩn (`#da2f3d` .. `#ab6048`) kèm elip mặt thoáng `color_light` và ký hiệu trợ năng mù màu (`★`, `◆`, `▲`, `●`, `■`, `✦`, `♥`, `☀`, `♣`, `☾`, `⬟`, `✖`, `⬡`) khi bật chế độ `Colorblind Mode`.
  - Hỗ trợ hiển thị lớp khóa băng (`Ice Block`), dây leo (`Vine`), tầng ẩn (`?` màu `#1E293B`), lát trái cây đa giác (`FruitCollider`) và cá/rắn hoạt họa.
- **Thanh Công Cụ Trợ Giúp Phía Dưới (`Bottom Action Dock`):**
  - `Undo` (`200 Xu` hoặc dùng lượt miễn phí).
  - `BFS Hint` (`300 Xu` — tự động tô sáng ống nguồn và ống đích tối ưu).
  - `+1 Tube` (`600 Xu` hoặc xem Quảng cáo Kiểm thử `ca-app-pub-3940256099942544/5224354917`).
  - `Colorblind Symbols` (Bật/tắt tức thời lớp phủ ký hiệu hình học).
  - `Restart Level` (Chơi lại màn hiện tại không mất phí).

### 1.3. Cửa Hàng 6 Gói IAP & Chuỗi Ngày Chơi (`VIP Shop & 90-Day Streak Modal`)
- Hiển thị đầy đủ 6 gói sản phẩm chuẩn hóa thương hiệu **NextAI** (`nextai_water_remove_ads` giá `US$3.99`, cùng 5 gói xu từ `500` đến `10,000` xu) kết nối trực tiếp tới API xác thực hóa đơn `POST /api/v1/iap/verify`.
- Hiển thị lộ trình phần thưởng chuỗi ngày chơi (`1, 3, 5, 7` ngày và các mốc lớn `7, 14, 30, 40, 50, 60, 70, 90` ngày nhận tới `1,050 GoldCoins`).

---

## 2. Quy Định Bàn Giao Cho Agent 3 (FRONTEND)

1. Tuyệt đối không thay đổi mã Hex của 13 màu chất lỏng và 13 màu viền sáng `color_light`.
2. Đảm bảo tốc độ khung hình ổn định `60 FPS` trên cả `Compose Canvas` (Android) và `HTML5 Canvas` (Web).
3. Giữ 0% sự xuất hiện của thương hiệu cũ trên toàn bộ giao diện.

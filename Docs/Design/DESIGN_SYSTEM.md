# Docs/Design/DESIGN_SYSTEM.md — HỆ THỐNG THIẾT KẾ NEXTAI WATER SORT MASTER (GLASSMORPHISM & COLORBLIND ACCESSIBILITY)

**Phiên bản:** 2.1.2  
**Mã phê duyệt:** `DESIGN-0001`  
**Chủ trì thiết kế:** Agent 11 — DESIGNER  
**Áp dụng cho:** Ứng dụng Android (`CONVERT/apps/android/`) & Cổng Web Game HTML5 (`CONVERT/apps/web/`)  

---

## 1. Triết Lý Thiết Kế Chủ Đạo: "Sculpted Glass & Accessible Liquid Physics"

Hệ thống giao diện của **NextAI Water Sort Master** kế thừa trọn vẹn thông số màu sắc và vật lý chất lỏng từ tài nguyên gốc (`colorconfig.json`, `bottleinfo.json`, `pixelinfo.json`) đồng thời nâng cấp mạnh mẽ theo phong cách **Dark Cosmic Glassmorphism** và bổ sung **Lớp Phủ Ký Hiệu Trợ Năng Mù Màu (`Colorblind Symbol Overlay`)**:

1. **Độ Tương Phản Tối Đa Trên Nền Đêm Sâu (`#090D16` → `#161F33`):** Giúp 13 màu chất lỏng và đường viền thủy tinh bán trong suốt (`rgba(255, 255, 255, 0.55)`) phát sáng sắc nét, không gây mỏi mắt khi chơi lâu.
2. **Hiệu Ứng Viền Sáng Mặt Nước (`Meniscus Highlight — color_light`):** Mỗi tầng chất lỏng luôn có một dải elip sáng màu `color_light` dày `4dp`/`4px` ở mặt thoáng trên cùng, tạo chiều sâu 3D trên nền Canvas 2D.
3. **Trợ Năng Mù Màu 100% (`Colorblind Symbol Overlay`):** Mỗi màu trong 13 màu được gắn cố định một ký hiệu hình học độc nhất (`★`, `◆`, `▲`, `●`, `■`, `✦`, `♥`, `☀`, `♣`, `☾`, `⬟`, `✖`, `⬡`), cho phép người chơi phân biệt chính xác từng tầng màu ngay cả khi nhìn dưới ánh nắng gắt hoặc bị hội chứng mù màu Đỏ-Lục / Lam-Vàng.

---

## 2. Bảng 13 Màu Chất Lỏng Chuẩn Hóa (`colorconfig.json` + Meniscus + Colorblind Symbols)

| ID | Tên Token Thiết Kế | Mã Chính (`hex`) | Viền Mặt Nước (`color_light`) | Màu Hạt/Nút (`nutHex`) | Ký Hiệu Mù Màu (`symbol`) | Tên Hiển Thị Tiếng Việt |
| :-: | :--- | :---: | :---: | :---: | :---: | :--- |
| **1** | `liquid_1_crimson_ruby` | `#da2f3d` | `#dd4451` | `#ce2232` | `★` (Sao) | Đỏ Ruby |
| **2** | `liquid_2_amber_gold` | `#feac1b` | `#ffc050` | `#f1c100` | `◆` (Thoi) | Vàng Hổ Phách |
| **3** | `liquid_3_azure_sky` | `#129ad5` | `#32bbf5` | `#009ff1` | `▲` (Tam giác) | Xanh Lam Ngọc |
| **4** | `liquid_4_lime_emerald` | `#7aa100` | `#99c218` | `#148025` | `●` (Tròn) | Xanh Lục Bảo |
| **5** | `liquid_5_amethyst_violet` | `#a120ee` | `#be4cff` | `#d138d7` | `■` (Vuông) | Tím Thạch Anh |
| **6** | `liquid_6_cobalt_royal` | `#2a59e1` | `#4370f5` | `#3e3ede` | `✦` (Bốn cánh) | Xanh Hoàng Gia |
| **7** | `liquid_7_sakura_pink` | `#ff78de` | `#ffa0e8` | `#fc6593` | `♥` (Tim) | Hồng Anh Đào |
| **8** | `liquid_8_tangerine_flame` | `#ec6914` | `#fe8435` | `#ec6226` | `☀` (Mặt trời) | Cam Rực Lửa |
| **9** | `liquid_9_deep_forest` | `#00683b` | `#007b57` | `#00caab` | `♣` (Cỏ ba lá) | Xanh Rừng Sâu |
| **10** | `liquid_10_peach_nectar` | `#fabc9b` | `#ffcfb4` | `#bcb6d4` | `☾` (Trăng khuyết) | Cam Đào Nhạt |
| **11** | `liquid_11_lavender_mist` | `#c48dee` | `#d8a6ff` | `#82cc2b` | `⬟` (Ngũ giác) | Tím Oải Hương |
| **12** | `liquid_12_plum_magenta` | `#7d1b72` | `#a31e99` | `#9d5836` | `✖` (Chữ thập) | Tím Mận Chín |
| **13** | `liquid_13_cocoa_bronze` | `#ab6048` | `#c97a60` | `#312f3e` | `⬡` (Lục giác) | Nâu Đồng Cổ |

---

## 3. Hệ Thống Token Bề Mặt, Kính Mờ & Điểm Nhấn (Glassmorphism Surface Tokens)

```json
{
  "surfaces": {
    "bgPrimary": "#090D16",
    "bgSecondary": "#161F33",
    "glassPanel": "rgba(30, 41, 59, 0.78)",
    "glassBorder": "rgba(148, 163, 184, 0.24)",
    "tubeGlassStroke": "rgba(255, 255, 255, 0.55)",
    "tubeGlassHighlight": "rgba(255, 255, 255, 0.22)",
    "mysteryLayerFill": "#1E293B"
  },
  "accents": {
    "brandPrimary": "#A855F7",
    "brandSecondary": "#EC4899",
    "goldCoin": "#FBBF24",
    "emeraldSuccess": "#10B981",
    "skyHint": "#38BDF8",
    "dangerAlert": "#EF4444"
  }
}
```

---

## 4. Thông Số Hình Học Ống Nghiệm, Bình Điêu Khắc `BigBottle` & Hoạt Ảnh Vật Lý

| Thông Số Kỹ Thuật | Giá Trị Chuẩn | Ý Nghĩa Trong Bộ Kết Xuất 2D |
| :--- | :---: | :--- |
| `standardTubeCapacity` | `4` tầng | Số đơn vị màu chuẩn trong mỗi ống nghiệm thường. |
| `bigBottleFormalCapacity` | `36` đơn vị | Tổng sức chứa chuẩn của bình nghệ thuật (`bottleinfo.json`). |
| `fillerBottom` / `fillerTop` | `152` .. `521` px | Giới hạn trục Y vùng chứa nước/cát trong hệ tọa độ `640x644` của `BigBottle`. |
| `pourSingleAngleDeg` | `10°` | Góc nghiêng tăng thêm cho mỗi đơn vị màu khi rót. |
| `prepareRotateAngleDeg` | `63°` | Góc nghiêng chuẩn bị trước khi tia nước bắt đầu chảy khỏi miệng bình. |
| `selectedTubeLiftOffsetY` | `-36dp` / `-36px` | Độ nhấc cao của ống nghiệm khi người chơi chạm chọn. |
| `pourAnimationDurationMs` | `420ms` | Thời gian chuyển động rót mượt một lượt chất lỏng hoặc cát. |

---

## 5. Kiểu Chữ & Bố Cục Đáp Ứng Đa Thiết Bị (Typography & Responsive Grid)

- **Phông chữ Hiển thị Chính (`Display & UI`):** `'Plus Jakarta Sans', 'Segoe UI', Roboto, system-ui, sans-serif`
- **Phông chữ Số liệu & Telemetry (`Monospace`):** `'JetBrains Mono', 'Consolas', monospace`
- **Thang kích thước chữ (`Type Scale`):**
  - `H1 (Tiêu đề Màn hình / Chiến thắng)`: `24sp` / `24px`, Bold (`700`)
  - `H2 (Tiêu đề Thẻ / Chế độ chơi)`: `18sp` / `18px`, SemiBold (`600`)
  - `Body (Nội dung / Nút bấm)`: `14sp` / `14px`, Medium (`500`)
  - `Caption (Chỉ số HUD / BFS Optimal Steps)`: `12sp` / `12px`, SemiBold (`600`)
- **Bố cục Thích ứng (Responsive Breakpoints):**
  - **Mobile Portrait (`360dp..600dp`, bao gồm Samsung Galaxy A50 `1080x2340`):** Bố cục dọc 1 cột gồm Thanh HUD trên cùng → Khu vực Bình điêu khắc `BigBottle` / Nhiệm vụ → Lưới Ống nghiệm tự động căn giữa (tối đa 5-6 ống/hàng) → Thanh công cụ trợ giúp (`Undo 200c`, `BFS Hint`, `+1 Tube 600c`, `Colorblind Toggle`) → Thanh Banner Test Ad dưới cùng.
  - **Tablet & Desktop Web (`> 960px`):** Bố cục 3 cột hiển thị đồng thời Bộ chọn 3 Game & 7 Chế độ chơi (Cột trái), Bàn chơi Canvas 2D trung tâm (Cột giữa), và Bảng điêu khắc `BigBottle` + Cửa hàng IAP + Telemetry trực tiếp (Cột phải).

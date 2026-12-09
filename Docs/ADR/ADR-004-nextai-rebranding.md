# ADR-004: Chính Sách Tái Định Danh Thương Hiệu NextAI 100% & Chuẩn Hóa Khóa Quảng Cáo Test

- **Mã quyết định:** `ADR-004`
- **Trạng thái:** `APPROVED`
- **Ngày ban hành:** `2026-10-27`
- **Người đề xuất:** `Agent 1 — ARCHITECT`, `Agent 8 — REVIEWER`, `Agent 9 — SECURITY`
- **Áp dụng tại:** Toàn bộ thư mục `CONVERT/`

---

## 1. Bối Cảnh (Context)

Yêu cầu số 2, 3 và 4 từ Chủ tịch Tony trong `VAN-HANH/Task.txt` quy định rõ:
- Loại bỏ, làm sạch 100% tên thương hiệu của game, web, app, phần mềm gốc.
- Thay thế toàn diện bằng hệ nhận diện thương hiệu **NextAI** (`next`, `nextai`, `next.ai`, `nextai.solution`, `nextai.technology`, `nextai.global`).
- Thay thế toàn bộ các khóa quảng cáo bằng khóa quảng cáo kiểm thử chính thức (`Test Ad Keys`).

---

## 2. Quyết Định Kiến Trúc (Decision)

1. **Quy chuẩn Định danh Gói & Không gian tên (`Namespace & Package Standard`):**
   - Android Application ID & Package: `com.nextai.watersort.master`
   - Tên hiển thị ứng dụng: **NextAI Water Sort Master**
   - Tên miền & Tổ chức: `nextai.technology`, `nextai.global`, `nextai.solution`, `next.ai`
   - Mã sản phẩm IAP: `nextai_water_remove_ads`, `nextai_water_500_coin`, `nextai_water_1200_coin`, `nextai_water_4000_coin`, `nextai_water_6300_coin`, `nextai_water_10000_coin`.
2. **Quy chuẩn Khóa Quảng Cáo Kiểm Thử Chính Thức (`Google AdMob Official Test IDs`):**
   - App ID: `ca-app-pub-3940256099942544~3347511713`
   - Banner: `ca-app-pub-3940256099942544/6300978111`
   - Interstitial: `ca-app-pub-3940256099942544/1033173712`
   - Rewarded Video: `ca-app-pub-3940256099942544/5224354917`
   - App Open: `ca-app-pub-3940256099942544/9257395921`
3. **Cơ chế Kiểm toán Tự động (`Zero-Tolerance Gate`):**
   - Thiết lập kịch bản `CONVERT/scripts/verify_brand_and_security.cjs` quét toàn bộ tệp nguồn trong `CONVERT/`. Bất kỳ sự xuất hiện nào của tên thương hiệu cũ hoặc khóa quảng cáo thật sẽ làm trượt cổng kiểm toán ngay lập tức.

---

## 3. Hệ Quả & Lợi Ích (Consequences)

- Đảm bảo tính độc lập pháp lý và nhận diện thương hiệu đồng nhất cho sản phẩm của **NextAI**.
- Ngăn chặn hoàn toàn nguy cơ phát sinh lưu lượng quảng cáo giả trên tài khoản thật trong quá trình phát triển và kiểm thử tự động trên thiết bị **Samsung A50**.

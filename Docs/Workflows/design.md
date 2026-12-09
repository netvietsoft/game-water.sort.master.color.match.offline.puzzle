# Docs/Workflows/design.md — QUY TRÌNH CỔNG THIẾT KẾ (DESIGN-GATED WORKFLOW V2.1.2)

**Phiên bản:** 2.1.2  
**Chủ trì quy trình:** Agent 11 — DESIGNER & Agent 0 — CEO - ORCHESTRATOR  

---

## 1. Nguyên Tắc Bắt Buộc Qua Cổng Thiết Kế (`Design Gate Before UI Code`)

Theo tiêu chuẩn **Development Workspace Standard V2.1.2**, không một dòng mã giao diện người dùng nào trong `CONVERT/apps/android/` hay `CONVERT/apps/web/` được phép triển khai trước khi vượt qua Cổng Thiết Kế (`Design Gate`):

```mermaid
flowchart LR
    Extract["1. Trích xuất Token Gốc\n(colorconfig.json, bottleinfo.json, pixelinfo.json)"] --> System["2. Ban hành DESIGN_SYSTEM.md\n(13 Màu + Meniscus + Colorblind + Glassmorphism)"]
    System --> Spec["3. Lập Đặc tả DESIGN-0001-spec.md\n(Bố cục 7 Chế độ chơi & 3 Tựa Game)"]
    Spec --> Approve["4. Cấp Token Phê Duyệt\n(.ai/design/approved/DESIGN-0001.json)"]
    Approve --> Frontend["5. Agent 3 Triển khai UI\n(Android Compose & Web HTML5)"]
    Frontend --> VisualQA["6. Kiểm tra Thị giác & Parity\n(Agent 6, Agent 11, Agent 13)"]
```

---

## 2. Phân Cấp Mức Độ Tác Động Thiết Kế (`Design Impact Levels`)

| Mức Độ | Điều Kiện Áp Dụng | Yêu Cầu Phê Duyệt |
| :---: | :--- | :--- |
| `NONE` | Thay đổi chỉ liên quan đến Backend API, script giải mã `.ab`, hoặc cấu hình cơ sở dữ liệu. | Không yêu cầu Design Gate. |
| `LOW` | Tinh chỉnh khoảng cách nhỏ (`padding`/`margin`), sửa lỗi chính tả bản địa hóa. | Kiểm tra nhanh đối chiếu với `DESIGN_SYSTEM.md`. |
| `MEDIUM` | Thêm màn hình phụ, hộp thoại cửa hàng IAP, bảng chuỗi ngày chơi `Streak`. | Bắt buộc có đặc tả trong `design/approved/`. |
| `HIGH` | Tái dựng toàn bộ hệ thống giao diện Android Jetpack Compose & Web Game Portal (7 chế độ chơi). | Bắt buộc ban hành `DESIGN_SYSTEM.md` + `DESIGN-0001.json` trạng thái `APPROVED`. |

---

## 3. Danh Sách Kiểm Tra Nghiệm Thu Giao Diện (Visual QA Checklist)

1. **Độ chuẩn xác 13 màu chất lỏng:** Mọi mã màu từ `#da2f3d` (ID 1) đến `#ab6048` (ID 13) và màu viền mặt nước `color_light` phải khớp 100% với bảng màu trong `DESIGN_SYSTEM.md`.
2. **Chế độ Trợ năng Mù màu (`Colorblind Mode`):** Khi bật công tắc mù màu, cả 13 ký hiệu hình học phải hiển thị rõ ràng ở tâm mỗi tầng chất lỏng.
3. **Điêu khắc Bình lớn `BigBottle`:** Hình dáng chất lỏng/cát dâng lên trong bình lớn phải tuân theo mảng quét `widthList` từ `pixelinfo.json`.
4. **Không sót thương hiệu cũ:** 100% nhãn giao diện, tiêu đề, thông báo và chân trang đều mang thương hiệu **NextAI**.

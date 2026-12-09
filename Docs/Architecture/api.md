# Docs/Architecture/api.md — THIẾT KẾ HỆ THỐNG API NỘI BỘ NEXTAI

**Phiên bản:** 2.1.2  
**Hợp đồng chuẩn:** [`CONVERT/Docs/Contracts/openapi.yaml`](../Contracts/openapi.yaml)  
**Chủ trì thiết kế:** Agent 1 — ARCHITECT & Agent 4 — INTEGRATION/API  

---

## 1. Bảng Ánh Xạ 1:1 Giữa Dịch Vụ Cũ Và Hệ Thống API Nội Bộ NextAI

Toàn bộ các kết nối ra bên ngoài trong bản gốc đều được chuyển hướng về máy chủ nội bộ **NextAI Backend (`http://<host>:<port>/api/v1/...`)** hoạt động trên cổng trống trong dải `1000 -> 10000` (mặc định `4580`):

| # | Nhóm Chức Năng | Phương Thức | Đường Dẫn Nội Bộ NextAI (`CONVERT/Backend`) | Mô Tả Nghiệp Vụ & Dữ Liệu Trả Về |
| :-: | :--- | :---: | :--- | :--- |
| 1 | Giám sát Hệ thống | `GET` | `/api/v1/health` | Kiểm tra trạng thái máy chủ, cổng đang chạy, kết nối SQLite3 và số lượng gói tài nguyên đã nạp. |
| 2 | A/B Testing v4 (Prod) | `POST` | `/api/v1/ab/expconfigv4` | Trả về cấu hình thực nghiệm A/B v4 (tham số độ khó màn chơi, tần suất thưởng, mở khóa sớm chế độ `FruitBottle`/`SandFiller`). |
| 3 | A/B Testing v4 (Staging) | `POST` | `/api/v1/ab/expconfigv4test` | Trả về cấu hình thực nghiệm A/B môi trường kiểm thử nội bộ. |
| 4 | Phân Nhóm Cohort (Prod) | `POST` | `/api/v1/ab/groupv4` | Gán người chơi vào nhóm thực nghiệm (`ab_v4_default`, `ab_v4_fruit_early`, `ab_v4_sand_mix`, `ab_v4_snake_vine`). |
| 5 | Phân Nhóm Cohort (Test) | `POST` | `/api/v1/ab/groupv4test` | Gán nhóm thực nghiệm cho thiết bị kiểm thử QA. |
| 6 | Đăng ký & Định danh | `POST` | `/api/v1/lwg/signup` | Khởi tạo hoặc đồng bộ hồ sơ người chơi (`playerId`, `sessionToken`, số dư xu, vật phẩm trợ giúp, chuỗi ngày chơi). |
| 7 | Cấu hình Ứng dụng & Ad | `POST` | `/api/v1/lwg/appconfig` | Cung cấp cấu hình động của ứng dụng, danh sách khóa quảng cáo **Google AdMob Official Test Keys** và luật hiển thị quảng cáo. |
| 8 | Telemetry Tiến độ Chơi | `POST` | `/api/v1/lwg/dots` | Ghi nhận sự kiện bắt đầu màn chơi, hoàn thành màn chơi, số bước giải, sử dụng gợi ý `BFS` hoặc vật phẩm. |
| 9 | Telemetry Quảng cáo | `POST` | `/api/v1/lwg/ade` | Ghi nhận sự kiện hiển thị quảng cáo kiểm thử (Banner, Interstitial, Rewarded Video) phục vụ báo cáo OLAP. |
| 10 | Báo cáo Lỗi & Phản hồi | `POST` | `/api/v1/lwg/crash` | Thu thập nhật ký lỗi runtime và phản hồi người dùng từ ứng dụng khách. |
| 11 | Chống Gian lận & Thiết bị | `POST` | `/api/v1/ddf/buckskin` | Xác minh chữ ký thiết bị nội bộ và phân tích nguồn cài đặt an toàn (không thu thập dữ liệu nhạy cảm trái phép). |
| 12 | Kiểm tra Phiên bản | `GET`/`POST` | `/api/v1/upg/config` | Kiểm tra phiên bản ứng dụng (`2.0.0`), trạng thái bảo trì và đường dẫn tải tài nguyên mới. |
| 13 | Xác thực Thanh toán IAP | `POST` | `/api/v1/iap/verify` | Xác thực hóa đơn mua hàng trong ứng dụng cho 6 gói sản phẩm **NextAI** với cơ chế chống cộng trùng (`Idempotency Key`). |
| 14 | Phân phối Tài nguyên DLC | `GET` | `/api/v1/cdn/bundles/:key` | Phục vụ trực tiếp các gói `.ab` đã làm sạch 12-byte salt và các tệp JSON trích xuất (`bottleinfo`, `pixelinfo`, `levels`). |
| 15 | Tổng quan Quản trị CMS | `GET` | `/api/v1/cms/overview` | Cung cấp dữ liệu tổng hợp Relational + OLAP cho bảng điều khiển **NextAI Admin CMS**. |

---

## 2. Chuẩn Định Dạng Gói Tin Phản Hồi (Standard Response Envelope)

Mọi API nội bộ của **NextAI** đều tuân thủ cấu trúc JSON thống nhất, giúp cả ứng dụng Android (Kotlin Serialization / Gson) và Web Game Portal xử lý đồng nhất:

```json
{
  "code": 0,
  "status": "success",
  "brand": "NextAI",
  "namespace": "com.nextai.watersort.master",
  "timestamp": "2026-10-27T04:00:00.000Z",
  "data": {}
}
```

Khi xảy ra lỗi đầu vào hoặc vi phạm quy tắc nghiệp vụ, API trả về mã HTTP phù hợp (`400`, `404`, `409`, `422`, `500`) kèm thông điệp chi tiết:

```json
{
  "code": 4001,
  "status": "error",
  "brand": "NextAI",
  "error": {
    "type": "VALIDATION_ERROR",
    "message": "Missing required field: transactionId"
  }
}
```

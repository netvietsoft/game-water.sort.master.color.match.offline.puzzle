# Docs/Architecture/payment.md — KIẾN TRÚC THANH TOÁN NỘI BỘ & XÁC THỰC HÓA ĐƠN IAP IDEMPOTENT

**Phiên bản:** 2.1.2  
**Chủ trì thiết kế:** Agent 1 — ARCHITECT & Agent 5 — PAYMENT  

---

## 1. Danh Mục 6 Gói Sản Phẩm IAP Chuẩn Hóa Thương Hiệu NextAI

Dữ liệu trích xuất từ `local/shop/config.ab -> productconfig.json` được giữ nguyên 100% thông số kinh tế (`Price`, `PriceCent`, `GoodsItemList` với `Key: 10001` là Xu Vàng) và đổi toàn bộ mã định danh sang chuẩn thương hiệu **NextAI**:

| ID | Mã SKU Chuẩn NextAI (`ProductId`) | Loại Gói (`Type`) | Giá USD | Giá Cent | Phần Thưởng Cấp Phát (`GoodsItemList`) |
| :-: | :--- | :---: | :---: | :---: | :--- |
| 1 | `nextai_water_remove_ads` | `NON_CONSUMABLE (2)` | `US$3.99` | `399` | Xóa vĩnh viễn quảng cáo bắt buộc (`is_vip_noads = 1`) |
| 2 | `nextai_water_500_coin` | `CONSUMABLE (1)` | `US$0.99` | `99` | `+500` Xu Vàng (`Key: 10001, Value: 500`) |
| 3 | `nextai_water_1200_coin` | `CONSUMABLE (1)` | `US$1.99` | `199` | `+1,200` Xu Vàng (`Key: 10001, Value: 1200`) |
| 4 | `nextai_water_4000_coin` | `CONSUMABLE (1)` | `US$4.99` | `499` | `+4,000` Xu Vàng (`Key: 10001, Value: 4000`) |
| 5 | `nextai_water_6300_coin` | `CONSUMABLE (1)` | `US$6.99` | `699` | `+6,300` Xu Vàng (`Key: 10001, Value: 6300`) |
| 6 | `nextai_water_10000_coin` | `CONSUMABLE (1)` | `US$9.99` | `999` | `+10,000` Xu Vàng (`Key: 10001, Value: 10000`) |

---

## 2. Kiến Trúc Xác Thực Hóa Đơn Phía Máy Chủ Có Chống Trùng Lặp (`Idempotent Receipt Verification`)

Endpoint nội bộ `POST /api/v1/iap/verify` thay thế hoàn toàn dịch vụ xác thực bên ngoài và bảo vệ chặt chẽ tính toàn vẹn số dư của người chơi:

```mermaid
sequenceDiagram
    participant User as Người Chơi
    participant App as NextAI Client (Android / Web)
    participant API as POST /api/v1/iap/verify
    participant DB as SQLite3 (iap_transactions & player_profiles)

    User->>App: Chọn mua gói (ví dụ: nextai_water_4000_coin)
    App->>API: Gửi { playerId, productId, transactionId, idempotencyKey, receiptPayload }
    API->>DB: Kiểm tra productId có tồn tại trong iap_catalog?
    alt Mã sản phẩm không hợp lệ
        API-->>App: 404 Not Found (INVALID_SKU)
    else Mã sản phẩm hợp lệ
        API->>DB: Kiểm tra transaction_id hoặc idempotency_key đã tồn tại?
        alt Giao dịch đã được xử lý trước đó (Duplicate Request)
            DB-->>API: Trả về bản ghi giao dịch cũ + số dư hiện tại
            API-->>App: 200 OK (idempotentReplay = true, không cộng trùng xu)
        else Giao dịch mới hợp lệ
            API->>DB: BEGIN TRANSACTION
            API->>DB: INSERT INTO iap_transactions (...)
            API->>DB: UPDATE player_profiles SET coins_balance = coins_balance + 4000, total_iap_usd = total_iap_usd + 4.99
            API->>DB: COMMIT
            API-->>App: 200 OK (idempotentReplay = false, updatedProfile)
        end
    end
```

---

## 3. Tích Hợp Kinh Tế Trong Trò Chơi (In-Game Coin Sinks & Sources)

- **Nguồn thu Xu Vàng (Sources):**
  - Hoàn thành màn chơi chiến dịch (`+25` đến `+50` xu) và hoàn thành bình điêu khắc `BigBottle` (`+150` xu).
  - Chuỗi ngày chơi liên tiếp (`streakgoalreward.json`: 1 ngày `10 xu`, 3 ngày `30 xu`, 5 ngày `50 xu`; `streakdayreward.json`: mốc 7 ngày `35 xu` .. mốc 90 ngày `1,050 xu`).
  - Mua các gói xu trong cửa hàng IAP (`500` .. `10,000` xu).
- **Nơi tiêu Xu Vàng (Sinks):**
  - Mua thêm lượt hoàn tác `Undo` (`200` xu).
  - Mua thêm ống nghiệm phụ `+1 Tube` (`600` xu).
  - Mua lượt gợi ý thuật toán tối ưu `BFS Hint` (`300` xu).
  - Mở khóa bộ sưu tập hình dáng ống nghiệm, bình nghệ thuật và chủ đề hình nền.

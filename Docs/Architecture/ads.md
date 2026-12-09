# Docs/Architecture/ads.md — KIẾN TRÚC QUẢNG CÁO KIỂM THỬ & ĐIỀU PHỐI MEDIATION (TEST AD KEYS)

**Phiên bản:** 2.1.2  
**Chủ trì thiết kế:** Agent 1 — ARCHITECT, Agent 4 — INTEGRATION/API & Agent 9 — SECURITY  

---

## 1. Chính Sách Bắt Buộc Sử Dụng Khóa Quảng Cáo Test (100% Test Ad Keys Policy)

Thực hiện nghiêm ngặt yêu cầu số 4 của Chủ tịch Tony và quy tắc bảo mật toàn dự án, toàn bộ khóa quảng cáo sản xuất của bản cũ đã bị gỡ bỏ 100% và thay thế bằng **Khóa Quảng Cáo Kiểm Thử Chính Thức của Google AdMob & Sandbox SDK**:

| Nền Tảng / Định Dạng | Tên Hằng Số Cấu Hình (`NextAIAdConfig`) | Giá Trị Khóa Kiểm Thử Chính Thức | Vị Trí Áp Dụng |
| :--- | :--- | :--- | :--- |
| **AdMob Application ID** | `ADMOB_APP_ID` | `ca-app-pub-3940256099942544~3347511713` | `AndroidManifest.xml` & `/api/v1/lwg/appconfig` |
| **AdMob Banner Ad Unit** | `ADMOB_BANNER_TEST_ID` | `ca-app-pub-3940256099942544/6300978111` | Thanh Banner dưới màn hình Gameplay |
| **AdMob Interstitial Ad Unit** | `ADMOB_INTERSTITIAL_TEST_ID` | `ca-app-pub-3940256099942544/1033173712` | Chuyển màn chơi (tôn trọng bộ đếm Cooldown & VIP No-Ads) |
| **AdMob Rewarded Video Unit** | `ADMOB_REWARDED_TEST_ID` | `ca-app-pub-3940256099942544/5224354917` | Nhận thêm ống nghiệm (`+1 Tube`), nhận `Undo`, hoặc mở rương vàng |
| **AdMob App Open Ad Unit** | `ADMOB_APP_OPEN_TEST_ID` | `ca-app-pub-3940256099942544/9257395921` | Khởi động ứng dụng từ nền |
| **AppLovin MAX SDK Key** | `APPLOVIN_SDK_TEST_KEY` | `NEXTAI_TEST_APPLOVIN_MAX_SANDBOX_KEY` | Cấu hình Mediation dự phòng |
| **Analytics / Attribution** | `ANALYTICS_TEST_KEY` | `NEXTAI_TEST_ATTRIBUTION_SANDBOX_KEY` | Gửi sự kiện về `/api/v1/lwg/ade` nội bộ |

---

## 2. Luồng Điều Phối Quảng Cáo Thân Thiện Với Người Chơi (Fair-Play Ad Flow)

```mermaid
sequenceDiagram
    participant Player as Người Chơi
    participant Client as NextAI Client (Android / Web)
    participant AdManager as NextAI Test Ad Mediator
    participant Backend as NextAI Backend (/api/v1/lwg/ade)

    Player->>Client: Hoàn thành màn chơi hoặc bấm "+1 Tube (Watch Test Ad)"
    Client->>AdManager: Kiểm tra trạng thái isVipNoAds
    alt Người chơi đã mua gói nextai_water_remove_ads (VIP)
        AdManager-->>Client: Bỏ qua Interstitial ngay lập tức / Trao thưởng miễn phí
    else Người chơi thường (Non-VIP)
        AdManager->>Client: Hiển thị Hộp thoại Mô phỏng Quảng cáo Test (AdMob Test Unit)
        Client->>Backend: POST /api/v1/lwg/ade (adUnitId, adFormat, placement, testMode=true)
        Backend-->>Client: 200 OK (Ghi nhận vào bảng telemetry_events & OLAP View)
        AdManager-->>Player: Cấp phần thưởng (+1 Ống / +50 Xu / Hoàn tác)
    end
```

---

## 3. Quy Tắc Chống Làm Phiền (Ad Cooldown & UX Protection)

1. **Bảo vệ Giai đoạn Tân thủ:** Không hiển thị quảng cáo xen kẽ (Interstitial) từ màn `1` đến màn `5`.
2. **Giới hạn Tần suất (Cooldown):** Khoảng cách tối thiểu giữa hai lần hiển thị Interstitial được quản lý động qua API `/api/v1/lwg/appconfig` (mặc định `120 giây`), không bao giờ ngắt quãng khi người chơi đang thực hiện thao tác rót nước.
3. **Tôn trọng Tuyệt đối Gói Xóa Quảng Cáo (`nextai_water_remove_ads`):** Ngay khi người chơi kích hoạt gói `nextai_water_remove_ads` (`US$3.99`), cờ `is_vip_noads = 1` được lưu vĩnh viễn trên cả thiết bị và cơ sở dữ liệu Backend, vô hiệu hóa 100% Banner và Interstitial.

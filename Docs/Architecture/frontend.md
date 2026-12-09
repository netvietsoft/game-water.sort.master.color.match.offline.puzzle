# Docs/Architecture/frontend.md — KIẾN TRÚC FRONTEND (ANDROID KOTLIN COMPOSE & WEB HTML5 PORTAL)

**Phiên bản:** 2.1.2  
**Chủ trì thiết kế:** Agent 1 — ARCHITECT & Agent 11 — DESIGNER  
**Đơn vị triển khai:** Agent 3 — FRONTEND  

---

## 1. Kiến Trúc Ứng Dụng Android (`CONVERT/apps/android/`)

### 1.1. Phân Tầng Clean Architecture + MVI

Ứng dụng Android `com.nextai.watersort.master` được tổ chức theo mô hình **Single-Activity Jetpack Compose** kết hợp **Unidirectional Data Flow (MVI)**:

```mermaid
flowchart LR
    subgraph UI["Tầng Giao Diện (ui/)"]
        Screens["Compose Screens\n(Hub, Gameplay, BigBottle, Shop, Streak)"]
        CanvasRenderer["Custom 2D Canvas Renderers\n(TubeCanvas, BigBottleScanlineCanvas, FruitFizzCanvas)"]
    end

    subgraph Domain["Tầng Nghiệp Vụ & Động Cơ (engine/)"]
        StateHolder["GameViewModel & Immutable GameState"]
        PourRules["Water/Sand Pour Validator & Obstacle Rules"]
        BFSSolver["BFS Optimal Hint Solver (GetMinSteps)"]
    end

    subgraph Data["Tầng Dữ Liệu (data/)"]
        AssetRepo["Local Asset Repository\n(JSON Configs, PixelInfo, Levels, Audio)"]
        ApiClient["NextAI Internal API Client\n(Dynamic Host + Port 4580)"]
        PrefsStore["Player Save State & Offline Telemetry Queue"]
    end

    Screens --> StateHolder
    CanvasRenderer --> StateHolder
    StateHolder --> PourRules
    StateHolder --> BFSSolver
    StateHolder --> AssetRepo
    StateHolder --> ApiClient
    StateHolder --> PrefsStore
```

### 1.2. Động Cơ Kết Xuất Bình Thủy Tinh 2D Quét Điểm Ảnh (`BigBottleScanlineCanvas`)

Để tái hiện trung thực tuyệt đối các bình nghệ thuật phức tạp (`bigbottle_122`..`bigbottle_322`) mà không cần Unity Runtime:
- Hệ thống nạp `bottleinfo.json` (`Size`, `FillerBottom`, `FillerTop`, `FormalCapacity = 36`, `PourSingleAngle = 10`, `PrepareRotateAngle = 63`) và `pixelinfo.json` (`widthList`).
- Với mỗi đơn vị chất lỏng hoặc hạt cát được rót vào bình lớn, bộ dựng tính toán chiều cao mục tiêu từ `FillerBottom` tới `FillerTop`, sau đó dựng đa giác cắt ngang theo từng dòng quét `y` với độ rộng đúng bằng `widthList[y]`.
- Trên bề mặt trên cùng của mỗi tầng chất lỏng, vẽ một đường elip mảnh màu `color_light` (Meniscus Highlight) và hiệu ứng sóng gợn hình sin khi đang trong trạng thái `POURING`.

### 1.3. Bộ Giải Gợi Ý Tối Ưu (`BFS Hint Solver — GetMinSteps`)

- Trạng thái bàn chơi được mã hóa thành chuỗi khóa bất biến (Canonical State Hash) để tránh lặp trạng thái đối xứng giữa các ống rỗng.
- Thuật toán tìm kiếm theo chiều rộng (Breadth-First Search) giới hạn độ sâu an toàn (`maxVisited = 8000` trạng thái) để tìm ra nước đi hợp lệ đầu tiên dẫn tới trạng thái chiến thắng với số bước ít nhất, hiển thị trực tiếp lên thanh HUD (`Optimal Steps: N`) và làm nổi bật cặp ống `Source -> Target` khi người chơi bấm nút **Hint**.

---

## 2. Kiến Trúc Cổng Web Game HTML5 Tổng Hợp (`CONVERT/apps/web/` & `CONVERT/Game-Collection-Catalog/`)

### 2.1. Tổ Chức Bộ Sưu Tập 3 Tựa Game Water Sort (`Game-Collection-Catalog/`)

Theo yêu cầu mục 9 & 10 của Chủ tịch Tony, dự án cung cấp cả thư mục tổng hợp độc lập lẫn cổng Web tích hợp cho 3 phiên bản trò chơi:
1. **`01-NextAI-Color-Magic-Sort`**: Tái hiện chế độ phân loại nước cổ điển tốc độ cao với hiệu ứng hạt phép thuật.
2. **`02-NextAI-Color-Puzzle-Offline`**: Tái hiện cơ chế bảng nhiệm vụ giao hàng (`Deliver Order`), mở khóa tủ sưu tập bình và hình nền.
3. **`03-NextAI-Water-Sort-Master-Pro`**: Phiên bản đỉnh cao hội tụ đầy đủ 7 chế độ chơi (`BigBottle Pixel-Scan`, `SandFiller`, `FruitBottle Fizz`, `Snake & Fish`, `SpecialCombine`, `Vine/Ice/Mystery ?`, và `Streak Goal 90 Days`).

### 2.2. Khả Năng Tương Thích Đa Nền Tảng (Responsive & Touch/Mouse Parity)

- Giao diện sử dụng hệ lưới linh hoạt CSS Grid/Flexbox kết hợp `ResizeObserver` trên thẻ `<canvas>`, đảm bảo tỷ lệ khung hình chuẩn `9:16` trên thiết bị di động và mở rộng sang bố cục `3 cột` (Danh mục Chế độ / Bàn chơi chính + Bình điêu khắc `BigBottle` / Bảng Telemetry & Cửa hàng IAP) trên màn hình máy tính.
- Hỗ trợ đầy đủ thao tác chạm (Touch Events trên Android WebView/Mobile Browser), chuột và phím tắt bàn phím (`1..9` chọn ống, `U` hoàn tác, `H` gợi ý BFS, `C` bật/tắt ký hiệu mù màu).

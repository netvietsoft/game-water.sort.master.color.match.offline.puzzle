# Docs/CAU_TRUC_THU_MUC.md — SƠ ĐỒ CẤU TRÚC THƯ MỤC CHUẨN V2.1.2 (`CONVERT/`)

**Dự án:** NextAI Water Sort Master (`com.nextai.watersort.master`)  
**Tiêu chuẩn áp dụng:** Development Workspace Standard V2.1.2 (Design-Gated + Full-Stack Reconstruction)  
**Cập nhật bởi:** Agent 1 — ARCHITECT & Agent 11 — DESIGNER  

---

## 1. Cấu Trúc Tổng Thể Tại `CONVERT/`

```text
CONVERT/
├── README.md                                 # Tổng quan dự án, kiến trúc & hướng dẫn khởi chạy nhanh
├── AGENTS.md                                 # Quy ước điều phối 14 Agent (Agent 0 -> Agent 13)
├── PROJECT_ERROR.md                          # Sổ cái ghi nhận và phòng ngừa tái phạm lỗi kỹ thuật
├── ACQUIREMENTS.md                           # Sổ cái tri thức kỹ thuật đã kiểm chứng (Verified Patterns)
├── UPDATETODOS.md                            # Danh sách nhiệm vụ cập nhật theo thời gian thực
├── Tasksrequiring.md                         # Danh mục cấu hình cần thay thế khi đưa lên Production
│
├── .ai/                                      # Trạng thái điều phối máy đọc (Machine Control Plane)
│   ├── project.yaml                          # Cấu hình dự án, stack, cổng Backend (1000..10000) & cổng kiểm toán
│   ├── agents.yaml                           # Phân quyền đọc/ghi và phạm vi trách nhiệm của 14 Agent
│   ├── state.json                            # Trạng thái thực thi hiện tại của pipeline
│   ├── locks.json                            # Khóa tài nguyên chống xung đột ghi đồng thời
│   ├── design/
│   │   └── approved/
│   │       └── DESIGN-0001.json              # Hồ sơ phê duyệt cổng thiết kế (Design Gate Token)
│   └── reconstruction/
│       └── ledger.json                       # Sổ cái đối chiếu tỷ lệ tương đương (Parity Ledger)
│
├── .agents/                                  # Cấu hình Quy tắc & Kỹ năng Agent cục bộ
│   ├── rules/
│   │   ├── workspace-standard.md             # Quy tắc tuân thủ chuẩn V2.1.2
│   │   └── design-gate.md                    # Quy tắc bắt buộc qua cổng Design trước khi code UI
│   ├── skills/
│   │   └── design-mode/SKILL.md              # Kỹ năng thiết kế Glassmorphism & Colorblind Accessibility
│   └── agents/
│       └── ui-designer/agent.md              # Định nghĩa vai trò Agent 11 (UI/UX Designer)
│
├── Docs/                                     # Trung tâm Tài liệu Kiến trúc, Hợp đồng & Vận hành
│   ├── rules.md                              # Quy tắc kỹ thuật, đặt tên, làm sạch thương hiệu & khóa quảng cáo test
│   ├── CAU_TRUC_THU_MUC.md                   # Sơ đồ cấu trúc thư mục toàn dự án (Tệp hiện tại)
│   ├── Architecture/
│   │   ├── overview.md                       # Kiến trúc tổng thể Full-Stack (Android + Web + Backend + DB)
│   │   ├── frontend.md                       # Kiến trúc Android Kotlin Jetpack Compose & Web HTML5 Portal
│   │   ├── backend.md                        # Kiến trúc Backend TypeScript/Node.js & Auto-Port Discovery
│   │   ├── api.md                            # Thiết kế 13+2 API nội bộ thay thế hoàn toàn máy chủ bên ngoài
│   │   ├── database.md                       # Kiến trúc cơ sở dữ liệu SQLite3 Relational & OLAP Views
│   │   ├── ads.md                            # Kiến trúc tích hợp Google AdMob & AppLovin Test Keys
│   │   ├── payment.md                        # Kiến trúc thanh toán 6 gói IAP & xác thực hóa đơn Idempotent
│   │   └── security.md                       # Kiến trúc bảo mật, loại bỏ DRM/Obfuscator cũ & bảo vệ khóa
│   ├── ADR/
│   │   ├── ADR-001-kotlin-compose.md         # Quyết định chọn Kotlin + Jetpack Compose + Canvas 2D
│   │   ├── ADR-002-backend-ts-sqlite.md      # Quyết định chọn Node.js + TypeScript + SQLite3 Relational/OLAP
│   │   ├── ADR-003-pixelscan-bigbottle.md    # Quyết định thuật toán quét dòng điểm ảnh 2D (pixelinfo.json)
│   │   └── ADR-004-nextai-rebranding.md      # Quyết định chuẩn hóa thương hiệu NextAI & khóa quảng cáo test
│   ├── Contracts/
│   │   ├── openapi.yaml                      # Hợp đồng OpenAPI 3.0.3 đầy đủ cho các endpoints nội bộ
│   │   └── database-schema.md                # Đặc tả chi tiết các bảng Relational, Indexes & OLAP Views
│   ├── Design/
│   │   └── DESIGN_SYSTEM.md                  # Hệ thống thiết kế: 13 màu chất lỏng, Meniscus, Colorblind, Glassmorphism
│   ├── Workflows/
│   │   └── design.md                         # Quy trình phê duyệt thiết kế Design-Gated Workflow
│   ├── Agents/
│   │   └── designer.md                       # Hướng dẫn vận hành chuyên biệt cho Agent 11 (DESIGNER)
│   ├── Reconstruction/
│   │   └── overview.md                       # Hồ sơ giải mã tài nguyên 12-byte .ab & tái dựng 7 chế độ chơi
│   ├── Testing/
│   │   └── testing-strategy.md               # Chiến lược kiểm thử Unit, API, Parity & Thiết bị thật Samsung A50
│   ├── Runbooks/
│   │   └── deploy.md                         # Cẩm nang triển khai, khởi chạy Backend, build APK & ADB Wireless
│   └── Changelog/
│       └── CHANGELOG.md                      # Nhật ký thay đổi các phiên bản tái dựng
│
├── design/                                   # Hiện vật thiết kế đã được phê duyệt
│   └── approved/
│       └── DESIGN-0001-spec.md               # Đặc tả giao diện chi tiết được duyệt cho Android & Web
│
├── Backend/                                  # Hệ thống Máy chủ Nội bộ NextAI (TypeScript + Node.js + SQLite3)
│   ├── package.json                          # Khai báo dependencies & scripts vận hành
│   ├── tsconfig.json                         # Cấu hình biên dịch TypeScript 5.x
│   ├── src/
│   │   ├── server.ts                         # Điểm vào máy chủ Express + Auto-Port Discovery (1000..10000)
│   │   ├── db.ts                             # Khởi tạo SQLite3 Relational & OLAP Views + Seed Data
│   │   └── routes/                           # Các bộ định tuyến cho 13+2 API nội bộ, CMS & CDN
│   ├── public/
│   │   └── cms/                              # Giao diện quản trị NextAI Admin CMS Dashboard
│   └── data/
│       ├── extracted_assets/                 # Dữ liệu JSON giải nén từ các gói .ab (bottleinfo, pixelinfo, shop...)
│       ├── clean_bundles/                    # Các gói .ab đã cắt bỏ 12-byte header giả
│       └── dlc_bundles/                      # Các gói tài nguyên đồng bộ từ CDN phục vụ cục bộ
│
├── apps/                                     # Các ứng dụng Khách (Clients)
│   ├── android/                              # Ứng dụng Android Native (Kotlin + Jetpack Compose)
│   │   ├── settings.gradle.kts
│   │   ├── build.gradle.kts
│   │   └── app/
│   │       ├── build.gradle.kts
│   │       └── src/main/
│   │           ├── AndroidManifest.xml       # Cấu hình com.nextai.watersort.master & AdMob Test App ID
│   │           ├── assets/                   # Tài nguyên JSON, âm thanh, hình ảnh đã làm sạch thương hiệu
│   │           ├── res/                      # Tài nguyên giao diện Android, icon, strings, colors
│   │           └── java/com/nextai/watersort/master/
│   │               ├── MainActivity.kt       # Điểm vào ứng dụng Jetpack Compose
│   │               ├── engine/               # Bộ máy vật lý bình 2D Pixel-Scan, BFS Solver & 7 chế độ chơi
│   │               ├── data/                 # Kết nối Backend API nội bộ, lưu trữ cục bộ & nạp tài nguyên
│   │               └── ui/                   # Hệ thống màn hình Compose (Hub, Gameplay, Shop, Streak, Settings)
│   └── web/                                  # Cổng Web Game HTML5 Tổng hợp (NextAI Web Game Portal)
│       └── index.html                        # Ứng dụng Web tương tác hỗ trợ 3 tựa game & 7 chế độ chơi
│
├── Game-Collection-Catalog/                  # Thư mục tổng hợp 3 tựa game Water Sort độc lập
│   ├── index.html                            # Trang chủ chọn game trong bộ sưu tập
│   ├── 01-NextAI-Color-Magic-Sort/           # Phiên bản 1: NextAI Color Magic Sort
│   ├── 02-NextAI-Color-Puzzle-Offline/       # Phiên bản 2: NextAI Color Puzzle Offline
│   └── 03-NextAI-Water-Sort-Master-Pro/      # Phiên bản 3: NextAI Water Sort Master Pro (7 Modes + BigBottle)
│
└── scripts/                                  # Bộ công cụ Tự động hóa, Giải mã, Kiểm thử & Kiểm toán
    ├── extract_salted_ab.cjs                 # Giải mã 12-byte header .ab & trích xuất toàn bộ JSON cấu hình
    ├── sync_cloudfront_dlc.cjs               # Đồng bộ tài nguyên DLC về kho lưu trữ nội bộ
    ├── run_all_tests.cjs                     # Chạy toàn bộ bài kiểm thử Unit, API, BFS Solver & Parity
    └── verify_brand_and_security.cjs         # Quét xác minh 0% brand cũ & 100% dùng khóa quảng cáo test
```

---

## 2. Nguyên Tắc Phân Vùng & Kiểm Soát Truy Cập

1. **Tách biệt Nguồn (`SOURCE/`) và Đích (`CONVERT/`):** Mọi tệp phân tích dịch ngược nằm tại `SOURCE/` chỉ được phép đọc (`Read-Only`). Toàn bộ mã nguồn mới, sạch thương hiệu gốc 100% được xây dựng tại `CONVERT/`.
2. **Bảo vệ Cổng Thiết kế (`Design Gate`):** Các tệp giao diện trong `CONVERT/apps/android/` và `CONVERT/apps/web/` phải tuân thủ nghiêm ngặt token màu sắc, hình học bình chứa và bố cục đã được khóa trong `CONVERT/Docs/Design/DESIGN_SYSTEM.md` và `CONVERT/.ai/design/approved/DESIGN-0001.json`.
3. **Đồng bộ Hợp đồng (`Contract-First`):** Mọi giao tiếp giữa Android/Web Client và `CONVERT/Backend/` phải khớp 100% với đặc tả trong `CONVERT/Docs/Contracts/openapi.yaml` và `CONVERT/Docs/Contracts/database-schema.md`.

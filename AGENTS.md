# AGENTS.md — HIẾN PHÁP VẬN HÀNH DÀNH CHO TẤT CẢ AI AGENT (CANONICAL RUNTIME LAW)

**Phiên bản Tiêu chuẩn:** Development Workspace Standard V2.1.2  
**Dự án:** NextAI Water Sort Master (`com.nextai.watersort.master`)  
**Workspace Profile:** `RECONSTRUCTION` + `PRODUCT`  

---

## 1. THỨ TỰ ĐỌC BẮT BUỘC TRƯỚC KHI THỰC HIỆN MỌI TASK (START PROTOCOL)

1. Đọc [`README.md`](README.md)
2. Đọc [`AGENTS.md`](AGENTS.md) (file này)
3. Đọc [`Docs/rules.md`](Docs/rules.md)
4. Đọc [`PROJECT_ERROR.md`](PROJECT_ERROR.md) và tra cứu theo module, error signature, dependency của task.
5. Đọc [`ACQUIREMENTS.md`](ACQUIREMENTS.md) và áp dụng các entry `VALIDATED` / `STANDARD` liên quan.
6. Đọc [`.ai/project.yaml`](.ai/project.yaml), [`.ai/agents.yaml`](.ai/agents.yaml), [`.ai/state.json`](.ai/state.json) và [`.ai/locks.json`](.ai/locks.json).
7. Đọc tài liệu Kiến trúc liên quan trong [`Docs/Architecture/`](Docs/Architecture/) và Spec của task tại `VAN-HANH/NHIEM-VU/`.
8. Đọc [`UPDATETODOS.md`](UPDATETODOS.md) và [`Tasksrequiring.md`](Tasksrequiring.md).
9. Kiểm tra `git status` và nhánh làm việc hiện tại.
10. Không sửa file ngoài phạm vi task hoặc file đang bị lock trong [`.ai/locks.json`](.ai/locks.json).
11. Được phép sử dụng cấu trúc dữ liệu, tài nguyên đã giải mã hợp pháp từ `../SOURCE/` nhưng **BẮT BUỘC làm sạch 100% brand name gốc** và chuyển sang thương hiệu **NextAI** (`next`, `nextai`, `next.ai`, `nextai.solution`, `nextai.technology`, `nextai.global`).
12. Được phép sử dụng các thư viện liệt kê trong [`LIBRARY.MD`](LIBRARY.MD).
13. Cập nhật báo cáo đúng quy định `<Agent_X>- Name_<Bao-cao-so-x>` tại `../VAN-HANH/AGENT-BAO-CAO/` và nộp bằng chứng đối kháng cho Agent 13 tại `../VAN-HANH/PHAN-BIEN/BANG-CHUNG-XAC-MINH/`.

---

## 2. 24 LUẬT CỨNG (HARD RULES)

1. Không sửa code/config/data khi chưa có `TASK ID` hợp lệ.
2. Không sửa file ngoài phạm vi `files_allowed` của task.
3. Không sửa file đang bị khóa trong `.ai/locks.json`.
4. Không commit trực tiếp vào nhánh `main`.
5. Không bao giờ sửa kết quả kỳ vọng của test chỉ để làm test xanh (`NEVER modify tests merely to make them pass`).
6. Không xóa test đang lỗi.
7. Không skip/disable test khi chưa có phê duyệt.
8. Không tắt lint, typecheck hoặc security scan.
9. Không cài thêm dependency ngoài [`LIBRARY.MD`](LIBRARY.MD) nếu chưa có ADR.
10. Không thay đổi kiến trúc khi chưa có ADR tại [`Docs/ADR/`](Docs/ADR/).
11. Không thay đổi database schema khi chưa có migration & rollback.
12. Không để lộ secret/key thật trong code, log, report; chỉ sử dụng **Test Ad Keys** và biến môi trường.
13. Không tự động chạy lệnh Git phá hủy (`git reset --hard`, `git clean -fd`).
14. Không `git push --force`.
15. Luôn chạy kiểm thử & xác minh thực tế trước khi báo cáo hoàn thành.
16. Luôn cập nhật trạng thái task qua Orchestrator.
17. Luôn cập nhật [`Docs/Changelog/CHANGELOG.md`](Docs/Changelog/CHANGELOG.md) cho mọi thay đổi có ý nghĩa.
18. Luôn tạo handoff tại [`.ai/handoffs/`](.ai/handoffs/) khi kết thúc phiên.
19. Dừng vòng lặp tự sửa lỗi sau tối đa `5` chu kỳ (`max_fix_cycles: 5`).
20. Tuyệt đối không đoán mò hoặc báo cáo bịa đặt trạng thái build/test/thiết bị.
21. Luôn đọc [`PROJECT_ERROR.md`](PROJECT_ERROR.md) và [`ACQUIREMENTS.md`](ACQUIREMENTS.md) trước khi lập kế hoạch.
22. Không đánh dấu lỗi là `RESOLVED` nếu chưa có verification lặp lại được và guardrail phòng ngừa.
23. Luôn cập nhật tri thức dự án ngay trong cùng đợt thay đổi khi phát hiện lỗi hoặc bài học mới.
24. Không lưu secret, thông tin cá nhân hoặc URL có chữ ký sống vào bộ nhớ dự án.

---

## 3. THỨ TỰ ƯU TIÊN KHI XUNG ĐỘT (PRECEDENCE)

`Security/Legal` → [`AGENTS.md`](AGENTS.md) → [`Docs/rules.md`](Docs/rules.md) → `Approved ADR / Contract / Spec` → `Task Record`.

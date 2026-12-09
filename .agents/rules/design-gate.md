# .agents/rules/design-gate.md — Antigravity Design Gate Adapter
Khi task có `design_impact` (`LOW`, `MEDIUM`, `HIGH`):
1. Bắt buộc đọc [`Docs/Workflows/design.md`](../../Docs/Workflows/design.md) và [`Docs/Design/DESIGN_SYSTEM.md`](../../Docs/Design/DESIGN_SYSTEM.md).
2. Chỉ triển khai production UI khi artifact thiết kế đã được freeze tại `design/approved/` và ghi nhận trong `.ai/design/approved/`.

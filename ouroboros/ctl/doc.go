// Package ctl là ouro-ctl (Phase 7): orchestrator khai báo, chỗ con rắn cắn đuôi.
//
//	ouroctl apply -f x.yaml
//	      │
//	 APIServer ── validate ──▶ StateStore (ouro-store + Raft — thay etcd)
//	      ▲                          │ Watch
//	      │                          ▼
//	 NodeAgent ◀── gán node ── Scheduler        Controller (vòng reconcile)
//	   │ gọi ouro-run                      mong muốn ⟷ thực tế → hành động
//	   └── báo trạng thái thực tế ──────────────────▲
//
// CÂU HỎI CẤP MODULE (dễ → khó):
//
//  1. [luồng] "Khai báo" khác "mệnh lệnh" ở đâu? Lệnh `ouroctl scale --replicas=3`
//     viết theo kiểu khai báo thì trông thế nào?
//     Đáp:
//  2. [luồng] Giết một container bằng tay → controller tạo lại. Kể từng bước, ai
//     phát hiện, ai quyết định, ai làm.
//     Đáp:
//  3. [bug] Hai controller cùng chạy (ví dụ lúc rolling update chính ouro-ctl) cùng
//     thấy thiếu 1 replica → tạo 2. Chống bằng gì? (leader election, optimistic
//     concurrency bằng resourceVersion)
//     Đáp:
//  4. [phương pháp] SPEC: trạng thái ouro-ctl nằm trong cluster ouro-store do chính
//     nó quản. Reboot cả cụm: thứ tự khởi động phải ra sao để không kẹt "con gà
//     quả trứng"?
//     Đáp:
package ctl

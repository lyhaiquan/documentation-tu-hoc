// Package netgo là ouro-net bản Go (Phase 4): giao thức nhị phân tự thiết kế và
// server phục vụ ouro-store qua mạng.
//
// SPEC gốc: Phase 3 viết bản C (epoll + event loop + thread pool), Phase 4 viết lại
// bằng Go và GIỮ cả hai để so (docs/c-vs-go.md). Package này là bản Go.
//
//	client ──frame──▶ [net.Listener] ──▶ goroutine/kết nối ──▶ handler ──▶ store.KV
//	       ◀──frame──                        (đọc frame, gọi handler, ghi frame trả)
//
// Frame (SPEC):
//
//	┌────────┬────────┬─────────┬──────────┬─────────┬──────────┐
//	│ magic  │ ver    │ opcode  │ req_id   │ len     │ payload  │
//	│ 4 byte │ 1 byte │ 1 byte  │ 8 byte   │ 4 byte  │ len byte │
//	└────────┴────────┴─────────┴──────────┴─────────┴──────────┘
//
// CÂU HỎI CẤP MODULE (dễ → khó):
//
//  1. [luồng] Go không có epoll trong code của bạn, vậy ai gọi epoll? (gợi ý:
//     netpoller trong runtime — Mastering Go phần runtime/goroutine)
//     Đáp:
//  2. [luồng] Một goroutine mỗi kết nối với 10.000 kết nối tốn bao nhiêu RAM? Đo
//     bằng runtime.MemStats và so với bản C epoll.
//     Đáp:
//  3. [bug] Client gửi chậm từng byte (slowloris). Server Go của bạn có bị giữ
//     goroutine mãi không? SetReadDeadline giải quyết thế nào?
//     Đáp:
//  4. [phương pháp] Vì sao lớp này KHÔNG dùng HTTP/JSON? Tính chi phí parse JSON
//     cho value 100 byte và so với frame nhị phân, bằng benchmark thật.
//     Đáp:
package netgo

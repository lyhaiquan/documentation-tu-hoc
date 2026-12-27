// Package pgwire là client giao thức Frontend/Backend của PostgreSQL (bản 3.0),
// Quân tự viết từ socket TCP, không dùng thư viện ngoài.
//
// Vì sao tự viết: đây là phần "infrastructure" nhất của dự án. Hiểu giao thức thì
// hiểu được vì sao hủy truy vấn phải mở kết nối mới, vì sao chia trang bằng portal
// không chạy lại truy vấn, và sau này viết được dbc-pool (C) đọc cùng giao thức.
// Nếu thiếu thời gian: thêm adapter pgx vào driver/ và bỏ qua gói này.
//
// Khung tin nhắn (mọi tin trừ StartupMessage, SSLRequest, CancelRequest):
//
//	┌────────┬──────────────┬──────────────────────┐
//	│ loại 1B│ độ dài 4B BE │ thân (độ dài − 4 B)  │   độ dài TÍNH CẢ 4 byte của nó
//	└────────┴──────────────┴──────────────────────┘
//
// Luồng một phiên:
//
//	Connect ─▶ dial TCP ─▶ StartupMessage ─▶ (SASL: SCRAM-SHA-256, 3 lượt)
//	        ◀─ AuthenticationOk, ParameterStatus*, BackendKeyData, ReadyForQuery
//	SimpleQuery ─▶ 'Q' ◀─ (RowDescription DataRow* CommandComplete)* ReadyForQuery
//	Query (extended) ─▶ Parse Bind Describe Execute(n) Sync
//	        ◀─ ParseComplete BindComplete RowDescription DataRow*n PortalSuspended ReadyForQuery
//	Portal.Next ─▶ Execute(n) Sync … tới CommandComplete
//	Cancel ─▶ kết nối MỚI: CancelRequest(pid, secret), server đóng kết nối, không trả lời
//
// Đọc:
//   - PostgreSQL docs, Ch54 “Frontend/Backend Protocol”, §54.2 Message Flow →
//     thứ tự tin nhắn của từng pha.
//   - PostgreSQL 14 Internals (Rogov), Ch1 “Introduction”, §1.3 Clients and the
//     Client-Server Protocol → mỗi kết nối là một tiến trình backend riêng.
//
// CÂU HỎI CẤP MODULE (dễ → khó):
//  1. [luồng] Vì sao StartupMessage không có byte "loại" ở đầu như các tin khác?
//     Server phân biệt StartupMessage, SSLRequest và CancelRequest bằng gì?
//     Đáp:
//  2. [bug] Đọc thân tin nhắn bằng một lần conn.Read(buf[:n]) có đúng không? TCP
//     là dòng byte, không giữ ranh giới tin nhắn.
//     Đáp:
//  3. [phương pháp] Mỗi kết nối Postgres là một tiến trình trên server (Rogov §1.3).
//     Vậy 200 tab console mở 200 kết nối thì server tốn gì? Đây là lý do có dbc-pool.
//     Đáp:
package pgwire

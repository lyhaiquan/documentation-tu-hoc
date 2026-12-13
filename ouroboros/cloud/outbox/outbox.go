// Package outbox: Transactional Outbox và consumer idempotent, dùng chung cho mọi
// service phát/nhận sự kiện (Compute, Object, IAM, Billing).
//
//	Service ghi BẢNG NGHIỆP VỤ + BẢNG OUTBOX trong CÙNG một transaction
//	        │
//	        ▼
//	Relay (goroutine) đọc outbox chưa gửi ─▶ bus.Publish ─▶ đánh dấu đã gửi
//	        │
//	        ▼
//	Consumer: đã thấy event.ID chưa? (bảng processed_events) ─▶ xử lý ─▶ ghi ID
//	          trong CÙNG transaction với thay đổi nghiệp vụ
//
// Đảm bảo: at-least-once từ phía phát + khử trùng phía nhận = "effectively once".
package outbox

import (
	"context"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Store là phần bảng outbox trong DB của service.
type Store interface {
	// Pending trả tối đa limit sự kiện chưa gửi, theo thứ tự ghi.
	Pending(ctx context.Context, limit int) ([]contracts.Event, error)
	// MarkSent đánh dấu đã gửi (hoặc xóa).
	MarkSent(ctx context.Context, ids []string) error
}

// Relay đẩy sự kiện từ outbox sang bus.
type Relay struct {
	Store    Store
	Bus      contracts.EventBus
	Interval time.Duration // chu kỳ quét, ví dụ 200ms
	Batch    int
}

// Run chạy vòng relay tới khi ctx hủy.
//
// TODO(Quân): Relay.Run
//
// Làm gì: mỗi Interval: Pending(Batch) → Publish từng cái theo thứ tự → MarkSent
// những cái đã Publish thành công. Publish lỗi giữa chừng thì dừng lô này (giữ thứ
// tự), thử lại lần quét sau.
//
// Luồng: Compute.CreateInstance ghi outbox ─▶ Relay ─▶ bus ─▶ Saga/Billing.
//
// Lỗi phải bắt: Publish thành công rồi MarkSent lỗi → lần sau gửi LẠI (chấp nhận
// được — vì sao?); chạy 2 bản service → 2 relay gửi trùng và lệch thứ tự (khóa
// hàng bằng SELECT … FOR UPDATE SKIP LOCKED, hoặc chỉ leader chạy relay);
// outbox phình mãi nếu chỉ đánh dấu mà không dọn.
//
// Hiệu năng: độ trễ từ lúc commit tới lúc consumer nhận ≈ Interval/2 + thời gian
// publish. Đo p50/p99. Thay polling bằng LISTEN/NOTIFY của Postgres hoặc đọc WAL
// (CDC, Debezium) giảm được bao nhiêu?
//
// Đọc:
//   - Microservices Patterns (Richardson), Ch3, §3.3.7 Transactional messaging
//     → transactional outbox, polling publisher, transaction log tailing.
//   - Enterprise Integration Patterns, chương Messaging Channels, mẫu
//     Guaranteed Delivery → lưu tin xuống đĩa trước khi báo đã gửi.
//   - DDIA (Kleppmann), Ch11 “Stream Processing”, mục Databases and Streams ›
//     Change Data Capture → đọc thay đổi từ log của CSDL để phát sự kiện.
//   - Kafka TDG 2e, Ch7 “Reliable Data Delivery” (toàn chương) → acks,
//     min.insync.replicas, ít nhất một lần.
//   - Kafka TDG 2e, Ch8 “Exactly-Once Semantics”, mục Idempotent Producer →
//     producer ID và số thứ tự để broker bỏ bản lặp.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao không Publish thẳng trong handler HTTP sau khi COMMIT? Vẽ hai
//     kịch bản hỏng (crash giữa commit và publish; publish rồi rollback).
//     Đáp:
//  2. [bug] Hai sự kiện cùng instance: InstanceRequested rồi InstanceStopped. Relay
//     gửi cái thứ hai thành công, cái đầu lỗi, lần sau mới gửi → consumer nhận ngược
//     thứ tự. Sửa thế nào? (gợi ý: dừng lô ở lỗi đầu tiên; khóa phân vùng theo
//     AggregateID trên Kafka)
//     Đáp:
//  3. [phương pháp] Viết test chứng minh "crash bất kỳ chỗ nào cũng không mất sự
//     kiện": tiêm lỗi vào Publish và MarkSent ở mọi vị trí, đếm sự kiện phía nhận.
//     Đáp:
func (r *Relay) Run(ctx context.Context) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Dedup là bảng processed_events phía consumer.
type Dedup interface {
	// Seen trả true nếu eventID đã xử lý (trong group này).
	Seen(ctx context.Context, group, eventID string) (bool, error)
	// Mark ghi eventID là đã xử lý. PHẢI chung transaction với thay đổi nghiệp vụ.
	Mark(ctx context.Context, group, eventID string) error
}

// Idempotent bọc handler để sự kiện trùng chỉ có tác dụng một lần.
//
// TODO(Quân): Idempotent
//
// Làm gì: trả handler mới: Seen? → bỏ qua (trả nil); chưa → gọi h → thành công thì
// Mark.
//
// Lỗi phải bắt: Seen rồi h rồi Mark KHÔNG nằm trong một transaction → crash giữa h
// và Mark → lần giao lại làm h lần hai (tính tiền hai lần). Giao diện Dedup ở đây
// chưa diễn tả được transaction — Quân quyết: truyền tx vào h, hay để h tự Mark?
//
// Đọc:
//   - Microservices Patterns (Richardson), Ch3, §3.3.6 Handling duplicate
//     messages → consumer idempotent hoặc ghi lại ID tin đã xử lý.
//   - Enterprise Integration Patterns, chương Messaging Endpoints, mẫu
//     Idempotent Receiver → nhận lặp mà kết quả không đổi.
//   - Enterprise Integration Patterns, chương Messaging Endpoints, mẫu
//     Transactional Client → gói nhận tin và ghi CSDL trong cùng giao dịch.
//   - Kafka TDG 2e, Ch8, mục Transactions và Transactional IDs and Fencing →
//     ghi nhiều partition và commit offset nguyên tử.
//   - DDIA (Kleppmann), Ch11, mục Processing Streams › Fault Tolerance → xử lý
//     đúng một lần dựa trên idempotence.
//
// Câu hỏi:
//  1. [luồng] Bảng processed_events lớn dần. Khi nào xóa được một dòng?
//     Đáp:
//  2. [bug] Hai consumer cùng group nhận cùng một sự kiện ĐỒNG THỜI (rebalance) →
//     cả hai Seen=false. Chặn bằng ràng buộc gì?
//     Đáp:
func Idempotent(d Dedup, group string, h func(context.Context, contracts.Event) error) func(context.Context, contracts.Event) error {
	return func(ctx context.Context, e contracts.Event) error {
		return todo.ErrNotImplemented // TODO(Quân)
	}
}

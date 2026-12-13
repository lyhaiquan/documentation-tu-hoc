// Package billing tính tiền theo sự kiện dùng tài nguyên.
//
// Nghe: InstanceStarted/InstanceStopped (CPU-giờ, RAM-giờ), ObjectStored/
// ObjectDeleted (GB-giờ). Phát: InvoiceIssued. DB riêng: usage_records, invoices,
// processed_events. Tiền là VND kiểu int64 — KHÔNG dùng float.
package billing

import (
	"context"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Rates là bảng giá (VND). Số ví dụ.
type Rates struct {
	PerCPUHour   int64
	PerGBRAMHour int64
	PerGBDisk    int64 // mỗi GB-giờ lưu trữ
}

// UsageRecord là một khoảng dùng tài nguyên đã đóng hoặc đang mở (End rỗng).
type UsageRecord struct {
	ProjectID, ResourceID, Kind string // Kind: "instance" | "object"
	CPU                         float64
	MemoryMB, SizeBytes         int64
	Start                       time.Time
	End                         *time.Time
}

type Invoice struct {
	ID, ProjectID, Period string // Period "2026-12"
	Lines                 []Line
	TotalVND              int64
}

type Line struct {
	Desc     string
	Quantity string // ví dụ "12.5 CPU-giờ" — chỉ để hiển thị
	VND      int64
}

type Repo interface {
	OpenRecord(ctx context.Context, r UsageRecord) error
	CloseRecord(ctx context.Context, resourceID string, end time.Time) error
	Records(ctx context.Context, projectID string, from, to time.Time) ([]UsageRecord, error)
	SaveInvoice(ctx context.Context, inv Invoice, events ...contracts.Event) error
}

type Service struct {
	Repo  Repo
	Rates Rates
	Now   func() time.Time
}

// OnEvent nhận sự kiện dùng tài nguyên (đã bọc outbox.Idempotent).
//
// TODO(Quân): OnEvent
//
// Làm gì: theo e.Type: InstanceStarted → OpenRecord (Start = payload.At, KHÔNG
// phải lúc nhận); InstanceStopped → CloseRecord(payload.At); tương tự Object.
//
// Lỗi phải bắt: Stopped tới trước Started (lệch thứ tự) — lưu và ghép sau, hay từ
// chối để bus giao lại?; dùng thời điểm nhận sự kiện thay vì thời điểm xảy ra → tính
// sai khi consumer bị chậm 1 giờ.
//
// Đọc: Microservices Patterns Ch3 (idempotent consumer), Ch7 (CQRS — billing là một
// view dựng từ sự kiện); DDIA Ch11 (event time vs processing time); Kafka: The
// Definitive Guide Ch4 (consumer, commit offset).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vẽ đường đi của một InstanceStarted từ Compute tới bảng usage_records.
//     Có bao nhiêu chỗ nó có thể bị nhân đôi?
//     Đáp:
//  2. [bug] Dựng lại toàn bộ hóa đơn từ đầu bằng cách phát lại mọi sự kiện: cần điều
//     kiện gì để kết quả giống hệt lần đầu?
//     Đáp:
func (s *Service) OnEvent(ctx context.Context, e contracts.Event) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Price tính tiền một bản ghi trong khoảng [from, to).
//
// TODO(Quân): Price
//
// Làm gì: cắt khoảng bản ghi vào [from, to) (bản ghi chưa đóng thì End = to); tính
// theo giây rồi quy ra VND bằng số nguyên, làm tròn MỘT lần ở cuối.
//
// Lỗi phải bắt: float64 cộng dồn (0.1+0.2); tràn int64 (không xảy ra với VND thực tế
// — tính thử giới hạn); làm tròn từng dòng rồi cộng ≠ cộng rồi làm tròn; múi giờ khi
// cắt kỳ "2026-12" (UTC hay Asia/Ho_Chi_Minh?).
//
// Đọc: CSAPP Ch2 (Representing and manipulating information: số nguyên, tràn, số
// thực IEEE 754); kiểm thử phân hoạch tương đương + giá trị biên (INT1416).
//
// Câu hỏi:
//  1. [phương pháp] Liệt kê các lớp tương đương của (Start, End) so với (from, to):
//     nằm trong, cắt đầu, cắt cuối, bao trùm, ngoài hẳn, chưa đóng. Viết test bảng.
//     Đáp:
//  2. [bug] Instance chạy đúng 1 giây với 1 CPU, giá 3.600 VND/CPU-giờ → bao nhiêu
//     tiền? Nếu làm tròn từng giây thì một tháng lệch bao nhiêu?
//     Đáp:
func (s *Service) Price(r UsageRecord, from, to time.Time) (int64, error) {
	return 0, todo.ErrNotImplemented // TODO(Quân)
}

// IssueInvoice gom bản ghi một kỳ, tính tiền, lưu hóa đơn + InvoiceIssued.
//
// TODO(Quân): IssueInvoice — chạy hai lần cho cùng kỳ phải ra cùng một hóa đơn
// (ID hóa đơn = projectID + kỳ).
func (s *Service) IssueInvoice(ctx context.Context, projectID, period string) (Invoice, error) {
	return Invoice{}, todo.ErrNotImplemented // TODO(Quân)
}

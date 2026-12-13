// Package metrics xuất số liệu theo định dạng văn bản của Prometheus
// (text exposition format) để Prometheus/Grafana đọc trong bản BTL, và để sau này
// ouro-scope tự gom.
package metrics

import (
	"io"
	"sync"
	"sync/atomic"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Counter chỉ tăng. Viết sẵn — đủ đơn giản.
type Counter struct {
	Name, Help string
	v          atomic.Uint64
}

func (c *Counter) Inc()          { c.v.Add(1) }
func (c *Counter) Add(n uint64)  { c.v.Add(n) }
func (c *Counter) Value() uint64 { return c.v.Load() }

// Registry giữ các metric của một service.
type Registry struct {
	mu       sync.Mutex
	counters []*Counter
}

func (r *Registry) Counter(name, help string) *Counter {
	r.mu.Lock()
	defer r.mu.Unlock()
	c := &Counter{Name: name, Help: help}
	r.counters = append(r.counters, c)
	return c
}

// WriteText ghi mọi metric theo định dạng:
//
//	# HELP ouro_requests_total Tổng số request.
//	# TYPE ouro_requests_total counter
//	ouro_requests_total{service="compute"} 1027
//
// TODO(Quân): WriteText (thêm Gauge, Histogram với label khi cần)
//
// Đọc:
//   - Tài liệu ngoài kho, Prometheus “Exposition formats” → định dạng văn bản
//     của counter, gauge, histogram.
//   - Network Programming with Go (Woodbeck), Ch13 “Logging and Metrics”, mục
//     Gauges và Histograms and Summaries → kiểu metric và cách đo độ trễ.
//   - Observability Engineering 2e, Ch5 “Structured Events Are the Building
//     Blocks of Observability”, mục The Limitations of Metrics → metric gộp sẵn
//     mất chi tiết từng yêu cầu.
//
// Câu hỏi:
//  1. [bug] Gắn label user_id vào metric → "cardinality explosion". Vì sao nó giết
//     Prometheus? Thông tin đó nên đi đâu (trace/log)?
//     Đáp:
//  2. [phương pháp] RED (Rate, Errors, Duration) cho service, USE (Utilization,
//     Saturation, Errors) cho tài nguyên. Liệt kê metric RED cho Compute API.
//     Đáp:
func (r *Registry) WriteText(w io.Writer) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

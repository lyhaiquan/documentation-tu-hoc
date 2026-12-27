// Package linz kiểm một lịch sử thao tác có linearizable (khả tuyến tính) hay không,
// theo thuật toán Wing–Gong cải tiến bởi Lowe (WGL), cùng cách làm với công cụ
// Porcupine mà bộ test MIT 6.5840 dùng.
//
// Linearizable nghĩa là: có thể xếp mọi thao tác thành MỘT hàng tuần tự sao cho
// (1) mỗi thao tác "xảy ra" ở một thời điểm nằm giữa lúc gọi và lúc trả về của nó,
// (2) kết quả của từng thao tác đúng như khi chạy hàng đó trên một máy duy nhất.
//
//	client 1: |──put(x,1)──|
//	client 2:      |────get(x)→1────|      hợp lệ: put xếp trước get
//	client 3:                          |──get(x)→0──|   KHÔNG hợp lệ: put đã xong
//	                                                      từ trước, phải thấy 1
//
// Thao tác không biết kết quả (client hết giờ chờ, không rõ lệnh đã được áp chưa)
// đánh dấu Pending: coi như trả về ở vô cực, kết quả nào cũng chấp nhận. Nó có thể
// đã xảy ra ở bất kỳ lúc nào sau khi gọi, hoặc không bao giờ.
//
// Gói này là thước đo cho test hỗn loạn của Raft, viết đầy đủ; không phải phần
// Quân tự viết. Đọc để hiểu cách kiểm:
//   - DDIA (Kleppmann), Ch9 “Consistency and Consensus”, mục Linearizability (What
//     Makes a System Linearizable?) → định nghĩa bằng hình các thao tác chồng
//     nhau theo thời gian.
//   - Database Internals (Petrov), Ch11 “Replication and Consistency”, mục
//     Linearizability → điểm tuyến tính hóa nằm giữa lúc gọi và lúc trả về.
//   - Tài liệu ngoài kho, Lowe, “Testing for Linearizability” (2017) và mã nguồn
//     Porcupine (github.com/anishathalye/porcupine) → thuật toán WGL, bộ nhớ đệm
//     (tập đã xếp, trạng thái), chia lịch sử theo khóa.
package linz

import (
	"fmt"
	"math"
	"math/big"
	"sort"
	"strings"
	"time"
)

// Op là một thao tác trong lịch sử.
type Op struct {
	Client  int
	Call    int64 // thời điểm gọi (ví dụ time.Since(start).Nanoseconds())
	Return  int64 // thời điểm trả về; bỏ qua nếu Pending
	Input   any
	Output  any
	Pending bool // không biết kết quả: trả về ở vô cực, Output bỏ qua
}

// Model mô tả đối tượng được kiểm.
type Model struct {
	// Partition chia lịch sử thành các phần độc lập (ví dụ theo khóa). nil = một phần.
	Partition func(ops []Op) [][]Op
	Init      func() any
	// Step thử áp input lên state. pending=true thì output không biết: chỉ cần đổi
	// trạng thái. Trả ok=false nếu output không thể xảy ra từ state.
	Step func(state, input, output any, pending bool) (ok bool, next any)
	// Key biến state thành chuỗi để làm khóa bộ nhớ đệm.
	Key func(state any) string
	// Describe in một thao tác cho thông báo lỗi.
	Describe func(op Op) string
}

// Result của một lần kiểm.
type Result int

const (
	Ok      Result = iota // linearizable
	Illegal               // chắc chắn không linearizable
	Unknown               // hết thời gian tìm, không kết luận được
)

func (r Result) String() string {
	return [...]string{"Ok", "Illegal", "Unknown"}[r]
}

// Check kiểm toàn bộ lịch sử. timeout <= 0 nghĩa là không giới hạn. info mô tả phần
// lịch sử sai (nếu Illegal).
func Check(m Model, ops []Op, timeout time.Duration) (Result, string) {
	parts := [][]Op{ops}
	if m.Partition != nil {
		parts = m.Partition(ops)
	}
	var deadline time.Time
	if timeout > 0 {
		deadline = time.Now().Add(timeout)
	}
	res := Ok
	for _, p := range parts {
		switch checkPart(m, p, deadline) {
		case Illegal:
			return Illegal, describe(m, p)
		case Unknown:
			res = Unknown
		}
	}
	return res, ""
}

type entry struct {
	isCall     bool
	id         int
	time       int64
	op         *Op
	match      *entry // call → return tương ứng
	prev, next *entry
}

func checkPart(m Model, ops []Op, deadline time.Time) Result {
	n := len(ops)
	if n == 0 {
		return Ok
	}
	ents := make([]*entry, 0, 2*n)
	for i := range ops {
		ret := ops[i].Return
		if ops[i].Pending {
			ret = math.MaxInt64
		}
		c := &entry{isCall: true, id: i, time: ops[i].Call, op: &ops[i]}
		r := &entry{id: i, time: ret, op: &ops[i]}
		c.match = r
		ents = append(ents, c, r)
	}
	// Cùng thời điểm: lời gọi đứng trước lời trả về, tức là coi hai thao tác chạm
	// nhau là chồng nhau (dễ dãi hơn, tránh báo sai).
	sort.SliceStable(ents, func(i, j int) bool {
		if ents[i].time != ents[j].time {
			return ents[i].time < ents[j].time
		}
		return ents[i].isCall && !ents[j].isCall
	})
	head := &entry{}
	prev := head
	for _, e := range ents {
		prev.next = e
		e.prev = prev
		prev = e
	}

	lift := func(e *entry) {
		e.prev.next = e.next
		if e.next != nil {
			e.next.prev = e.prev
		}
		r := e.match
		r.prev.next = r.next
		if r.next != nil {
			r.next.prev = r.prev
		}
	}
	unlift := func(e *entry) {
		r := e.match
		r.prev.next = r
		if r.next != nil {
			r.next.prev = r
		}
		e.prev.next = e
		if e.next != nil {
			e.next.prev = e
		}
	}

	type frame struct {
		e     *entry
		state any
	}
	var stack []frame
	lin := new(big.Int)
	cache := map[string]bool{}
	state := m.Init()
	e := head.next
	steps := 0
	for head.next != nil {
		steps++
		if steps&0xfff == 0 && !deadline.IsZero() && time.Now().After(deadline) {
			return Unknown
		}
		if e.isCall {
			ok, next := m.Step(state, e.op.Input, e.op.Output, e.op.Pending)
			if ok {
				lin.SetBit(lin, e.id, 1)
				k := lin.Text(16) + "|" + m.Key(next)
				if !cache[k] {
					cache[k] = true
					stack = append(stack, frame{e, state})
					state = next
					lift(e)
					e = head.next
					continue
				}
				lin.SetBit(lin, e.id, 0)
			}
			e = e.next
			continue
		}
		// Gặp lời trả về của một thao tác chưa xếp: không thể đi tiếp, quay lui.
		if len(stack) == 0 {
			return Illegal
		}
		top := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		lin.SetBit(lin, top.e.id, 0)
		state = top.state
		unlift(top.e)
		e = top.e.next
	}
	return Ok
}

func describe(m Model, ops []Op) string {
	var b strings.Builder
	sorted := append([]Op(nil), ops...)
	sort.Slice(sorted, func(i, j int) bool { return sorted[i].Call < sorted[j].Call })
	fmt.Fprintf(&b, "%d thao tác không xếp được thành hàng tuần tự hợp lệ:\n", len(ops))
	for i, op := range sorted {
		if i == 40 {
			fmt.Fprintf(&b, "  … còn %d thao tác\n", len(sorted)-40)
			break
		}
		ret := "?"
		if !op.Pending {
			ret = fmt.Sprintf("%.3fms", float64(op.Return)/1e6)
		}
		d := fmt.Sprintf("%v → %v", op.Input, op.Output)
		if m.Describe != nil {
			d = m.Describe(op)
		}
		fmt.Fprintf(&b, "  client %d [%.3fms, %s] %s\n", op.Client, float64(op.Call)/1e6, ret, d)
	}
	return b.String()
}

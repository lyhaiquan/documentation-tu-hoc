// Package gossip giữ danh sách thành viên và phát hiện máy chết theo SWIM
// (Das, Gupta, Motivala 2002: "SWIM: Scalable Weakly-consistent Infection-style
// Process Group Membership Protocol").
//
//	mỗi chu kỳ T:
//	  chọn ngẫu nhiên node X → ping X
//	  X không trả lời kịp → nhờ k node khác ping-req X giúp
//	  vẫn không ai nghe → đánh dấu X "suspect" → hết hạn mà X không cãi → "dead"
//	  thông tin thay đổi được "đính kèm" (piggyback) vào chính các ping
package gossip

import (
	"context"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// State của một thành viên.
type State int

const (
	Alive State = iota
	Suspect
	Dead
)

// Member là một dòng trong bảng thành viên. Incarnation do CHÍNH node đó tăng khi
// muốn cãi lại tin đồn "suspect" về mình.
type Member struct {
	ID          string
	Addr        string
	State       State
	Incarnation uint64
	Since       time.Time
}

// Config các tham số SWIM.
type Config struct {
	ProbeInterval  time.Duration // T, ví dụ 1 s
	ProbeTimeout   time.Duration // chờ ack trực tiếp, ví dụ 200 ms
	IndirectK      int           // số node nhờ ping-req, ví dụ 3
	SuspectTimeout time.Duration
}

// Memberlist là trạng thái gossip của một node.
type Memberlist struct {
	cfg     Config
	self    Member
	members map[string]*Member
}

// Run chạy vòng probe tới khi ctx hủy.
//
// TODO(Quân): Run / probe
//
// Làm gì: mỗi ProbeInterval chọn một thành viên theo vòng xáo trộn (duyệt hết
// danh sách đã shuffle rồi mới xáo lại — không chọn thuần ngẫu nhiên, vì sao?);
// gửi ping kèm các cập nhật cần lan truyền; hết ProbeTimeout → gửi ping-req tới
// IndirectK node; vẫn không ack → markSuspect.
//
// Đọc: SWIM paper §3–4; DB Internals Ch9 (Failure detection: heartbeat, phi-accrual,
// gossip-style, SWIM), Ch12 (Anti-entropy and dissemination: gossip);
// Tanenbaum & van Steen Ch8 (Fault tolerance).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao cần ping-req gián tiếp? Kịch bản nào ping trực tiếp thất bại
//     mà X vẫn sống?
//     Đáp:
//  2. [bug] Node A bị GC dừng 2 s (hoặc VM bị treo) → bị cả cụm coi là dead dù
//     vẫn sống. Incarnation giúp nó "sống lại" thế nào?
//     Đáp:
//  3. [phương pháp] Tin "X chết" lan tới toàn bộ N node sau khoảng bao nhiêu chu
//     kỳ? (gợi ý: O(log N)) Mô phỏng với N = 3, 10, 100 node trong test.
//     Đáp:
func (m *Memberlist) Run(ctx context.Context) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// merge áp một cập nhật nhận được vào bảng thành viên.
//
// TODO(Quân): merge
//
// Làm gì: quy tắc ưu tiên của SWIM: incarnation cao hơn thắng; cùng incarnation
// thì Dead > Suspect > Alive. Tin "suspect về chính mình" → tăng incarnation và
// phát lại Alive.
//
// Câu hỏi:
//  1. [bug] Cho Alive cùng incarnation thắng Suspect → node chết thật sẽ không bao
//     giờ bị đánh dấu chết. Vì sao?
//     Đáp:
func (m *Memberlist) merge(u Member) {
	// TODO(Quân)
}

// Members trả bản sao danh sách hiện tại.
func (m *Memberlist) Members() []Member {
	out := make([]Member, 0, len(m.members))
	for _, v := range m.members {
		out = append(out, *v)
	}
	return out
}

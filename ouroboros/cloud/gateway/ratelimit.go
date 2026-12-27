package gateway

import (
	"net/http"
	"sync"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
)

// Limiter giới hạn tốc độ theo từng project bằng token bucket (SPEC).
type Limiter struct {
	mu      sync.Mutex
	Rate    float64 // token nạp mỗi giây
	Burst   float64 // dung lượng thùng
	Now     func() time.Time
	buckets map[string]*bucket
}

type bucket struct {
	tokens float64
	last   time.Time
}

// NewLimiter viết sẵn.
func NewLimiter(rate, burst float64) *Limiter {
	return &Limiter{Rate: rate, Burst: burst, Now: time.Now, buckets: map[string]*bucket{}}
}

// Allow trả true nếu project còn token (và trừ 1 token).
//
// TODO(Quân): Allow
//
// Làm gì: lấy bucket của key (chưa có thì tạo đầy); nạp thêm
// tokens = min(Burst, tokens + (now-last)*Rate); last=now; nếu tokens >= 1 thì trừ
// 1 và true, không thì false. Tính lười (lazy refill) — không cần goroutine nạp.
//
// Lỗi phải bắt: đồng hồ lùi (NTP chỉnh giờ) → now-last âm → token âm; map buckets
// phình mãi theo số project (dọn bucket lâu không dùng); khóa toàn cục mu thành nút
// cổ chai khi 10k req/s (chia shard theo hash key?).
//
// Hiệu năng: Allow < 200 ns, 0 cấp phát khi bucket đã có. Đo
// BenchmarkAllowParallel với 1, 100, 10.000 project.
//
// Đọc:
//   - Cloud Native Go (Titmus), Ch4, mục Stability Patterns › Throttle → giới
//     hạn tốc độ bằng token bucket.
//   - System Design Interview Vol1 (Alex Xu), Ch4 “Design a Rate Limiter” (mục
//     Token bucket algorithm) → token bucket: dung lượng thùng và tốc độ nạp.
//   - Cloud Native Go (Titmus), Ch9 “Resilience”, mục Preventing Overload →
//     throttling và load shedding.
//   - Microservices Patterns (Richardson), Ch8 “External API patterns”, §8.2
//     The API gateway pattern → định tuyến, xác thực, giới hạn tốc độ ở cổng.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Rate=10, Burst=20. Client im lặng 1 phút rồi bắn 50 request trong
//     một giây: bao nhiêu cái qua?
//     Đáp:
//  2. [bug] Chạy 3 bản Gateway sau load balancer, mỗi bản giới hạn 10 req/s →
//     giới hạn thật là bao nhiêu? Muốn đúng 10 req/s toàn cụm thì cần gì (Redis,
//     hay chia hạn mức cho từng bản)?
//     Đáp:
//  3. [phương pháp] Kiểm thử giá trị biên (INT1416): liệt kê các ca biên của Allow
//     (đúng 1 token, 0,999 token, Burst đầy, Δt = 0) và viết test bằng đồng hồ giả.
//     Đáp:
func (l *Limiter) Allow(key string) bool {
	// Hiện luôn cho qua tới khi viết xong.
	return true // TODO(Quân)
}

// Middleware áp Allow theo ProjectID của Principal; hết token → 429 + Retry-After.
func (l *Limiter) Middleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		key := r.RemoteAddr
		if p, ok := contracts.PrincipalFrom(r.Context()); ok {
			key = p.ProjectID
		}
		if !l.Allow(key) {
			w.Header().Set("Retry-After", "1")
			http.Error(w, `{"error":"quá nhiều request"}`, http.StatusTooManyRequests)
			return
		}
		next.ServeHTTP(w, r)
	})
}

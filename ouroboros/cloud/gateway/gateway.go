// Package gateway là cửa vào duy nhất của ouro-cloud: gắn request ID, xác thực,
// giới hạn tốc độ, định tuyến tới service phía sau.
//
//	request ─▶ RequestID ─▶ Auth ─▶ RateLimit ─▶ Router ─▶ service đích
//	           (viết sẵn)   (trống)  (trống)      (trống)
//
// Chuỗi middleware là mẫu Chain of Responsibility (INT1427).
package gateway

import (
	"crypto/rand"
	"encoding/hex"
	"net/http"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/httpx"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Middleware bọc một handler bằng handler khác.
type Middleware func(http.Handler) http.Handler

// Chain áp các middleware theo thứ tự viết: Chain(h, a, b) = a(b(h)).
func Chain(h http.Handler, mws ...Middleware) http.Handler {
	for i := len(mws) - 1; i >= 0; i-- {
		h = mws[i](h)
	}
	return h
}

// RequestID gắn X-Request-ID (lấy của client nếu có, không thì sinh mới). Viết sẵn
// làm mẫu cho các middleware còn lại.
func RequestID(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		id := r.Header.Get("X-Request-ID")
		if id == "" || len(id) > 64 {
			var b [8]byte
			_, _ = rand.Read(b[:])
			id = hex.EncodeToString(b[:])
		}
		w.Header().Set("X-Request-ID", id)
		r.Header.Set("X-Request-ID", id)
		next.ServeHTTP(w, r.WithContext(contracts.WithRequestID(r.Context(), id)))
	})
}

// Auth đọc "Authorization: Bearer <token hoặc khóa API>", hỏi IAM, gắn Principal.
//
// TODO(Quân): Auth
//
// Làm gì: bỏ qua các đường công khai (POST /v1/signup, /v1/login, /healthz); lấy
// bearer; auth.Authenticate(ctx, bearer) → Principal; gắn vào context VÀ chuyển
// xuống service phía sau bằng header nội bộ (X-Ouro-Project, X-Ouro-User,
// X-Ouro-Role) — nhớ XÓA các header đó nếu client tự gửi lên.
//
// Lỗi phải bắt: thiếu header → 401; IAM chết → 503 (không phải 401 — vì sao?);
// client giả mạo header X-Ouro-Project; cache kết quả xác thực bao lâu (khóa bị thu
// hồi vẫn dùng được trong thời gian cache).
//
// Hiệu năng: mỗi request thêm một lần gọi IAM. Đo độ trễ thêm vào; nếu token là
// JWT tự kiểm được bằng chữ ký thì Gateway khỏi gọi IAM — đổi lại mất gì?
//
// Đọc:
//   - Microservices Patterns (Richardson), Ch11 “Developing production-ready
//     services”, §11.1 Developing secure services → access token, JWT, gateway
//     xác thực còn dịch vụ phân quyền.
//   - HTTP: The Definitive Guide, Ch12 “Basic Authentication” → header
//     Authorization, mã 401 và WWW-Authenticate.
//   - Network Security 3e (Kaufman), Ch5, §5.4.10 Computing a MAC with a Hash
//     và §5.4.11 HMAC → vì sao không dùng hash(key || msg), HMAC đúng cách.
//   - Tài liệu ngoài kho, RFC 7519 (JWT) và RFC 7515 (JWS) → cấu trúc
//     header.payload.chữ ký, các claim exp, iat.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Service phía sau tin header X-Ouro-Project từ đâu? Nếu một service bị
//     gọi thẳng (bỏ qua Gateway) thì sao — chặn bằng mạng hay bằng chữ ký?
//     Đáp:
//  2. [bug] Không xóa X-Ouro-Project từ client → người dùng A đặt header là project
//     của B và tạo container trên tiền của B. Viết test tái hiện.
//     Đáp:
//  3. [phương pháp] Token ngắn hạn (15 phút) + refresh token, hay token dài hạn +
//     danh sách thu hồi? So sánh cho bối cảnh BTL.
//     Đáp:
func Auth(auth contracts.AuthClient) Middleware {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			httpx.WriteError(w, todo.ErrNotImplemented) // TODO(Quân)
		})
	}
}

// Route ánh xạ tiền tố đường dẫn tới các bản (replica) của một service.
type Route struct {
	Prefix   string     // ví dụ "/v1/instances"
	Backends []*Backend // danh sách cố định, ví dụ compute-1:8080, compute-2:8080
	Balancer Balancer   // chọn bản nào cho mỗi request (balancer.go)
	// Live, nếu khác nil, là danh sách đổi được lúc chạy do Watcher (discovery.go)
	// cập nhật từ sổ đăng ký; khi đó Backends bị bỏ qua.
	Live *BackendSet
}

// Current trả danh sách backend đang dùng của route: Live nếu có, không thì
// Backends. Router và HealthChecker gọi hàm này mỗi lần cần, KHÔNG giữ slice lại lâu.
// Viết sẵn.
func (r *Route) Current() []*Backend {
	if r.Live != nil {
		return r.Live.Load()
	}
	return r.Backends
}

// Router chuyển tiếp request tới backend theo tiền tố dài nhất khớp, chọn bản bằng
// Route.Balancer.
//
// TODO(Quân): Router
//
// Làm gì: chọn Route khớp tiền tố dài nhất; Balancer.Pick(route.Current()) ra
// một Backend (đọc Current mỗi request vì Watcher có thể vừa đổi danh sách), gọi
// Done khi xong; dùng httputil.ReverseProxy với
// Transport có timeout (dial, header, idle); ErrorHandler trả 502/504 dạng JSON;
// mỗi backend một resilience.Breaker (Backend.Breaker nil thì gọi thẳng, không qua
// breaker; test của Router dùng cách này để không phụ thuộc Breaker.Do).
//
// Hợp đồng mà test kiểm (gateway_test.go): không route nào khớp → 404; khớp theo
// đoạn đường dẫn ("/v1/instance" khớp "/v1/instance/x", không khớp
// "/v1/instances-admin"); giữ nguyên path và query khi chuyển tiếp; Pick trả
// ErrNoBackend → 503; backend không nghe → 502 JSON {"error": …}; luôn gọi Done
// nên InFlight về 0 khi request xong, kể cả khi lỗi.
//
// Lỗi phải bắt: tiền tố "/v1/instance" khớp nhầm "/v1/instances-admin"; header
// hop-by-hop (Connection, Upgrade) — ReverseProxy đã lo, đọc mã nguồn để biết;
// backend trả chậm → Gateway giữ kết nối mở → cạn goroutine.
//
// Đọc:
//   - HTTP: The Definitive Guide, Ch6 “Proxies” (toàn chương) → proxy ngược,
//     header Via và X-Forwarded-For, hop-by-hop.
//   - HTTP: The Definitive Guide, Ch4 “Connection Management”, mục Persistent
//     Connections → dùng lại kết nối tới backend.
//   - Microservices Patterns (Richardson), Ch8 “External API patterns”, §8.2
//     The API gateway pattern → định tuyến, xác thực, giới hạn tốc độ ở cổng.
//   - Microservices Patterns (Richardson), Ch8, §8.3 Implementing an API
//     gateway → tự viết gateway và các vấn đề hiệu năng, độ tin cậy.
//   - Network Programming with Go (Woodbeck), Ch9 “Building HTTP Services”, mục
//     Timing Out Slow Clients → ReadTimeout, WriteTimeout, http.TimeoutHandler.
//
// Câu hỏi:
//  1. [luồng] Vì sao Gateway nên giữ pool kết nối keep-alive tới backend? Đo độ trễ
//     khi tắt keep-alive.
//     Đáp:
//  2. [phương pháp] Đặt timeout ở Gateway 10 s mà Compute timeout gọi Quota 30 s →
//     chuyện gì xảy ra? Quy tắc đặt timeout giữa các tầng?
//     Đáp:
func Router(routes []Route) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		httpx.WriteError(w, todo.ErrNotImplemented) // TODO(Quân)
	})
}

// New dựng toàn bộ Gateway. Viết sẵn: chỉ nối các mảnh.
func New(auth contracts.AuthClient, limiter *Limiter, routes []Route) http.Handler {
	return Chain(Router(routes), RequestID, Auth(auth), limiter.Middleware)
}

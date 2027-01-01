package limit

import (
	"context"
	"net"
	"net/http"
	"net/netip"
	"strconv"
	"strings"
	"time"
)

// Eval chạy bucket.lua bằng client Redis của bạn.
type Eval func(ctx context.Context, key string) (allowed bool, retryMs int64, err error)

// ClientIP chỉ tin X-Forwarded-For khi request tới từ proxy của mình.
func ClientIP(r *http.Request, trusted []netip.Prefix) string {
	ours := func(s string) bool {
		a, err := netip.ParseAddr(s)
		if err != nil {
			return false
		}
		for _, p := range trusted {
			if p.Contains(a.Unmap()) {
				return true
			}
		}
		return false
	}
	ip, _, _ := net.SplitHostPort(r.RemoteAddr)
	hops := strings.Split(strings.Join(r.Header.Values("X-Forwarded-For"), ","), ",")
	for i := len(hops) - 1; i >= 0 && ours(ip); i-- { // từ phải sang trái
		h := strings.TrimSpace(hops[i])
		if _, err := netip.ParseAddr(h); err != nil {
			break
		}
		ip = h
	}
	return ip
}

func Limit(next http.Handler, eval Eval, key func(*http.Request) string, failOpen bool) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), 20*time.Millisecond)
		defer cancel()
		ok, retryMs, err := eval(ctx, key(r))
		if err != nil { // Redis hỏng hoặc chậm: nhớ đếm metric ở đây
			ok, retryMs = failOpen, 1000
		}
		if !ok {
			w.Header().Set("Retry-After", strconv.FormatInt((retryMs+999)/1000, 10))
			http.Error(w, "too many requests", http.StatusTooManyRequests)
			return
		}
		next.ServeHTTP(w, r)
	})
}

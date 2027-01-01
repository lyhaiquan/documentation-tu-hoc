package main
import ("context";"crypto/tls";"net";"time")
type Limiter struct{}
func (Limiter) Allow() bool { return true }
type R struct{}
func (R) Limit(int) int { return 0 }
func (R) NewLimiter(int, int) Limiter { return Limiter{} }
var rate R
type Session struct{}
func (*Session) run() {}
func loadSession(context.Context, *tls.Conn) (*Session, error) { return &Session{}, nil }
var tlsConf = &tls.Config{}
func serve(ln net.Listener) error {
lim := rate.NewLimiter(rate.Limit(800), 200) // kết nối mới mỗi giây, và độ dồn cho phép
slots := make(chan struct{}, 1000)           // đang dựng kết nối; nhớ chừa CPU cho việc từ chối

for {
    c, err := ln.Accept() // ln là listener TCP thường, CHƯA phải TLS
    if err != nil {
        return err
    }
    select {
    case slots <- struct{}{}:
    default: // đầy chỗ: đóng ngay, không tốn token, không làm TLS
        c.Close()
        continue
    }
    if !lim.Allow() {
        <-slots
        c.Close()
        continue
    }
    go func() {
        s, err := setup(c) // TLS, xác thực, nạp trạng thái: trọn phần 4 ms
        <-slots            // trả chỗ đúng một lần, cả khi hỏng
        if err != nil {
            c.Close()
            return
        }
        s.run() // vòng sống dài, không giữ chỗ
    }()
}

}
func setup(c net.Conn) (*Session, error) {
    // hạn ngắn hơn timeout của client: đừng làm cho người sắp bỏ đi
    ctx, cancel := context.WithTimeout(context.Background(), 4*time.Second)
    defer cancel()
    tc := tls.Server(c, tlsConf)
    deadline, _ := ctx.Deadline()
    tc.SetDeadline(deadline)
    if err := tc.HandshakeContext(ctx); err != nil {
        return nil, err
    }
    s, err := loadSession(ctx, tc) // đọc yêu cầu nâng cấp, kiểm token, nạp phòng
    if err == nil {
        tc.SetDeadline(time.Time{})
    }
    return s, err
}
func main() {}

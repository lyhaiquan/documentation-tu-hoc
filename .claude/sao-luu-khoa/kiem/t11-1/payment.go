package main

import (
"bytes"
"context"
"errors"
"fmt"
"io"
"net"
"net/http"
"time"
)

var ErrNotSent = errors.New("chưa gửi được: an toàn để thử lại")
var ErrUnknown = errors.New("không rõ kết quả: phải đối soát theo key")

var payHTTP = &http.Client{Transport: &http.Transport{
    DialContext:           (&net.Dialer{Timeout: 300 * time.Millisecond}).DialContext,
    TLSHandshakeTimeout:   500 * time.Millisecond,
    // không đặt ResponseHeaderTimeout: tổng 1 s ở dưới đã cắt. Chỉ cần khi thân dài và trần tổng rộng
    MaxIdleConnsPerHost:   100,                    // mặc định 2: phải bắt tay lại liên tục
}}

func charge(parent context.Context, url, key string, body []byte) ([]byte, error) {
    ctx, cancel := context.WithTimeout(parent, time.Second)        // tổng; không vượt deadline của parent
    defer cancel()                                                 // luôn dọn timer
    req, err := http.NewRequestWithContext(ctx, "POST", url, bytes.NewReader(body))
    if err != nil {
        return nil, fmt.Errorf("%w: %w", ErrNotSent, err)
    }
    req.Header.Set("Idempotency-Key", key)

    resp, err := payHTTP.Do(req)
    if err != nil {
        var op *net.OpError
        if errors.As(err, &op) && op.Op == "dial" {
            return nil, fmt.Errorf("%w: %w", ErrNotSent, err)
        }
        return nil, fmt.Errorf("%w: %w", ErrUnknown, err)
    }
    defer resp.Body.Close()

    idle := time.AfterFunc(500*time.Millisecond, cancel)           // thân đứng im 500 ms thì hủy
    defer idle.Stop()
    out, err := io.ReadAll(&idleReader{resp.Body, idle, 500 * time.Millisecond})
    if err != nil || resp.StatusCode >= 500 {
        return nil, fmt.Errorf("%w: status %d, %v", ErrUnknown, resp.StatusCode, err)
    }
    if resp.StatusCode >= 300 {
        return nil, fmt.Errorf("payment từ chối: status %d", resp.StatusCode)
    }
    return out, nil
}

type idleReader struct {
    r io.Reader
    t *time.Timer
    d time.Duration
}

func (i *idleReader) Read(p []byte) (int, error) {
    n, err := i.r.Read(p)
    if n > 0 {
        i.t.Reset(i.d)
    }
    return n, err
}
func main() {
	for _, u := range []string{"http://127.0.0.1:8081/hang", "http://127.0.0.1:8081/drip", "http://127.0.0.1:8099/x"} {
		t := time.Now()
		_, err := charge(context.Background(), u, "k", nil)
		fmt.Println(u, time.Since(t).Round(10*time.Millisecond), errors.Is(err, ErrUnknown), errors.Is(err, ErrNotSent), err)
	}
}

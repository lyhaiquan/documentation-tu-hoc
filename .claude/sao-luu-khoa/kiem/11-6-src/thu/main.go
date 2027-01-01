// go run shutdown.go
// Ngân sách (trong terminationGracePeriodSeconds: 30): chờ 5 s, xử nốt 20 s, hủy 1 s, đóng 2 × 1 s, còn dư 2 s.
package main

import (
	"context"
	"errors"
	"io"
	"log"
	"net"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"sync/atomic"
	"syscall"
	"time"
)

type gia struct{ ten string } // đứng thay cho consumer, database thật

func (g gia) Close() error { log.Println("đóng", g.ten); return nil }

func main() {
	var dangTat atomic.Bool
	var db, mq io.Closer = gia{"database"}, gia{"consumer"}
	viecCtx, huyViec := context.WithCancel(context.Background())   // cha của mọi request
	nhanCtx, ngungNhan := context.WithCancel(context.Background()) // chỉ cho việc KÉO tin mới
	nenDung := make(chan struct{})                                 // đóng khi consumer đã xử lý xong
	go consume(nhanCtx, viecCtx, nenDung)

	mux := http.NewServeMux()
	mux.HandleFunc("/readyz", func(w http.ResponseWriter, r *http.Request) {
		if dangTat.Load() {
			w.WriteHeader(http.StatusServiceUnavailable)
		}
	})
	mux.HandleFunc("/cham", func(w http.ResponseWriter, r *http.Request) {
		ms, _ := strconv.Atoi(r.URL.Query().Get("ms"))
		select {
		case <-time.After(time.Duration(ms) * time.Millisecond):
			io.WriteString(w, "xong\n")
		case <-r.Context().Done(): // bị hủy: code thật truyền ctx này xuống database
			http.Error(w, "đang tắt, hãy thử lại", http.StatusServiceUnavailable)
		}
	})

	srv := &http.Server{
		Addr:        ":8080",
		BaseContext: func(net.Listener) context.Context { return viecCtx },
		Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if dangTat.Load() {
				w.Header().Set("Connection", "close") // HTTP/1.1: đóng sau câu trả lời; HTTP/2: Go gửi GOAWAY
			}
			mux.ServeHTTP(w, r)
		}),
	}
	sig := make(chan os.Signal, 2)
	signal.Notify(sig, syscall.SIGTERM, os.Interrupt)
	go func() { time.Sleep(time.Second); sig <- os.Interrupt }()
	go func() {
		if err := srv.ListenAndServe(); !errors.Is(err, http.ErrServerClosed) {
			log.Fatal(err)
		}
	}() // ListenAndServe trả về NGAY khi Shutdown được gọi: main không được thoát theo nó

	<-sig
	tong, boQua := context.WithTimeout(context.Background(), 28*time.Second)
	defer boQua()
	go func() { <-sig; log.Println("tín hiệu lần hai: thôi chờ"); boQua() }()

	log.Println("1. báo not ready, ngừng kéo tin mới")
	dangTat.Store(true)
	ngungNhan()

	log.Println("2. chờ load balancer gỡ pod, cổng vẫn mở")
	select {
	case <-time.After(5 * time.Second):
	case <-tong.Done():
	}

	log.Println("3. đóng cổng, chờ việc đang chạy")
	han, cancel := context.WithTimeout(tong, 20*time.Second)
	defer cancel()
	err := srv.Shutdown(han)
	select {
	case <-nenDung:
	case <-han.Done():
		err = han.Err()
	}

	if err != nil {
		log.Println("4. quá hạn: hủy phần còn lại")
		huyViec()
		c, cancel := context.WithTimeout(context.Background(), time.Second)
		defer cancel()
		if srv.Shutdown(c) != nil {
			srv.Close()
		}
		select {
		case <-nenDung:
		case <-c.Done():
		}
	}

	log.Println("5. đóng tài nguyên, database sau cùng")
	for _, r := range []io.Closer{mq, db} {
		dong(r, time.Second)
	}
}

// consume: kéo từng tin, xử lý xong mới commit. Ngừng kéo khi nhan bị hủy.
func consume(nhan, viec context.Context, xong chan<- struct{}) {
	defer close(xong)
	for nhan.Err() == nil {
		select {
		case <-time.After(300 * time.Millisecond): // xử lý một tin
			// commit offset / ack ở đây, sau khi xử lý xong
		case <-viec.Done():
			return // chưa commit: broker sẽ giao lại (consumer phải idempotent)
		}
	}
}

// dong: một tài nguyên treo không được giữ chân cả tiến trình.
func dong(r io.Closer, toiDa time.Duration) {
	c := make(chan error, 1)
	go func() { c <- r.Close() }()
	select {
	case err := <-c:
		if err != nil {
			log.Println("đóng lỗi:", err)
		}
	case <-time.After(toiDa):
		log.Println("đóng quá hạn, bỏ qua")
	}
}

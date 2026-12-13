// ouro-store: máy chủ khóa-giá trị = store/ (lưu trữ) + netgo/ (giao thức mạng).
//
//	ouro-store -dir ./data -addr :7070
//
// Phần nối dây viết sẵn; chạy được ngay nhưng mọi request trả lỗi tới khi Quân viết
// netgo.Serve và các hàm lõi của store.
package main

import (
	"context"
	"flag"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/netgo"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/store"
)

func main() {
	dir := flag.String("dir", "./data", "thư mục dữ liệu")
	addr := flag.String("addr", ":7070", "địa chỉ lắng nghe")
	flag.Parse()

	st, err := store.Open(*dir, store.DefaultOptions())
	if err != nil {
		log.Fatalf("mở store: %v", err)
	}
	defer st.Close()

	srv := netgo.NewServer(netgo.Config{
		Addr: *addr, MaxConns: 1024, IdleTimeout: 60 * time.Second,
		WriteTimeout: 5 * time.Second, MaxInFlight: 64,
	}, handler(st))

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	go func() {
		<-ctx.Done()
		sctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		_ = srv.Shutdown(sctx)
	}()
	log.Printf("ouro-store lắng nghe %s, dữ liệu ở %s", *addr, *dir)
	if err := srv.Serve(); err != nil {
		log.Fatal(err)
	}
}

// handler ánh xạ opcode sang lời gọi store. Payload của Get/Delete là khóa; của Put
// là [2 byte độ dài khóa][khóa][giá trị] — định dạng tạm, Quân đổi tùy ý (ghi vào
// netgo/doc.go nếu đổi).
//
// TODO(Quân): OpPut và OpScan — tách payload, gọi st.Put / st.Scan.
func handler(st *store.Store) netgo.Handler {
	return netgo.HandlerFunc(func(ctx context.Context, req netgo.Frame) netgo.Frame {
		resp := netgo.Frame{Op: netgo.OpResponse, ReqID: req.ReqID}
		var err error
		switch req.Op {
		case netgo.OpPing:
		case netgo.OpGet:
			resp.Payload, err = st.Get(req.Payload)
		case netgo.OpDelete:
			err = st.Delete(req.Payload)
		default:
			err = errUnsupported
		}
		if err != nil {
			return netgo.Frame{Op: netgo.OpError, ReqID: req.ReqID, Payload: []byte(err.Error())}
		}
		return resp
	})
}

type unsupported struct{}

func (unsupported) Error() string { return "opcode chưa hỗ trợ" }

var errUnsupported error = unsupported{}

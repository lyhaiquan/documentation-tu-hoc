// Lệnh dbc-engine chạy lõi của database client: nghe HTTP trên 127.0.0.1, app Rust
// nối vào theo hợp đồng ở api/HOP-DONG.md.
//
//	dbc-engine -addr 127.0.0.1:47800 -data ~/.local/share/dbclient
//
// Khi khởi động, engine in ĐÚNG MỘT dòng JSON ra stdout:
//
//	{"addr":"127.0.0.1:47800","token":"<64 hex>","api":"1"}
//
// App Rust chạy engine như tiến trình con, đọc dòng này để biết địa chỉ và token.
// Mọi log khác đi ra stderr. (Viết sẵn phần nối dây; phần lõi nằm ở các gói.)
package main

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"flag"
	"log"
	"net"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"syscall"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/api"
	_ "github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/pgwire" // đăng ký driver "postgres"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/session"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/store"
)

func main() {
	home, _ := os.UserHomeDir()
	addr := flag.String("addr", "127.0.0.1:47800", "địa chỉ nghe; chỉ nên là 127.0.0.1")
	data := flag.String("data", filepath.Join(home, ".local", "share", "dbclient"), "thư mục dữ liệu")
	idle := flag.Duration("idle", 30*time.Minute, "đóng phiên không dùng sau khoảng này")
	flag.Parse()
	log.SetOutput(os.Stderr)

	st, err := store.OpenFileStore(*data)
	if err != nil {
		log.Fatalf("mở thư mục dữ liệu: %v", err)
	}
	defer st.Close()
	key, err := store.LoadOrCreateKey(filepath.Join(*data, "key"))
	if err != nil {
		log.Fatalf("khóa mã hóa: %v", err)
	}

	tok := make([]byte, 32)
	if _, err := rand.Read(tok); err != nil {
		log.Fatal(err)
	}
	token := hex.EncodeToString(tok)

	sm := session.NewManager(st, *data, *idle)
	srv := &http.Server{Handler: api.New(token, sm, st, key), ReadHeaderTimeout: 5 * time.Second}

	ln, err := net.Listen("tcp", *addr)
	if err != nil {
		log.Fatal(err)
	}
	json.NewEncoder(os.Stdout).Encode(map[string]string{"addr": ln.Addr().String(), "token": token, "api": api.Version})

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	go func() {
		t := time.NewTicker(time.Minute)
		defer t.Stop()
		for {
			select {
			case <-ctx.Done():
				return
			case now := <-t.C:
				sm.ReapIdle(now)
			}
		}
	}()
	go func() {
		<-ctx.Done()
		sc, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		srv.Shutdown(sc)
	}()
	if err := srv.Serve(ln); err != nil && err != http.ErrServerClosed {
		log.Fatal(err)
	}
}

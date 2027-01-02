// ouro-cloud: chạy các service của lớp dịch vụ.
//
//	ouro-cloud -dev -addr :8080     # gộp IAM + Compute vào một tiến trình, dùng fakes
//
// Bản -dev chưa có Gateway.Auth/Router (đang trống), nên gắn thẳng handler của IAM và
// Compute sau middleware RequestID. Gọi thử: curl -XPOST localhost:8080/v1/signup
// -d '{"Email":"a@b.c","Password":"x"}' → 501 cho tới khi Quân viết Signup.
//
// Bản thật: mỗi service một tiến trình (-service iam|compute|…), Repo là Postgres
// (adapters/postgres), bus là Kafka hoặc NATS — các mục này chờ Quân quyết (README).
package main

import (
	"context"
	"flag"
	"log"
	"net/http"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/compute"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/fakes"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/gateway"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/iam"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

func main() {
	addr := flag.String("addr", ":8080", "địa chỉ lắng nghe")
	dev := flag.Bool("dev", true, "gộp mọi thứ, dùng fakes")
	flag.Parse()
	if !*dev {
		log.Fatal("chế độ tách service chưa nối — xem README, mục Quyết định")
	}

	bus := fakes.NewBus()
	idm := iam.NewService(nil, bus, []byte("dev-secret-đổi-khi-chạy-thật"), 0)
	cmp := &compute.Service{Repo: notYet{}, Runtime: fakes.NewRuntime()}

	mux := http.NewServeMux()
	mux.Handle("/v1/signup", idm.Handler())
	mux.Handle("/v1/login", idm.Handler())
	mux.Handle("/v1/projects", idm.Handler())
	mux.Handle("/v1/keys", idm.Handler())
	mux.Handle("/v1/instances", cmp.Handler())
	mux.Handle("/v1/instances/", cmp.Handler())
	mux.HandleFunc("/healthz", func(w http.ResponseWriter, _ *http.Request) { _, _ = w.Write([]byte("ok")) })

	log.Printf("ouro-cloud (dev) lắng nghe %s", *addr)
	log.Fatal(http.ListenAndServe(*addr, gateway.Chain(mux, gateway.RequestID)))
}

// notYet đứng chỗ compute.Repo tới khi có repo trong bộ nhớ hoặc Postgres.
type notYet struct{}

func (notYet) InTx(context.Context, func(compute.Tx) error) error { return todo.ErrNotImplemented }

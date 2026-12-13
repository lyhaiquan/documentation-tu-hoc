package ouro

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"sync/atomic"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todotest"
)

// fakeGateway giả Gateway + Database API: database chuyển PENDING → PROVISIONING →
// READY sau vài lần hỏi; lặp lại POST với cùng khóa trả cùng database.
func fakeGateway(t *testing.T) (*httptest.Server, *int32) {
	var creates int32
	polls := 0
	byKey := map[string]Database{}
	mux := http.NewServeMux()
	mux.HandleFunc("POST /v1/login", func(w http.ResponseWriter, r *http.Request) {
		json.NewEncoder(w).Encode(map[string]string{"token": "t"})
	})
	mux.HandleFunc("POST /v1/databases", func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Authorization") != "Bearer t" {
			w.WriteHeader(401)
			return
		}
		k := r.Header.Get("Idempotency-Key")
		if db, ok := byKey[k]; ok {
			json.NewEncoder(w).Encode(db)
			return
		}
		atomic.AddInt32(&creates, 1)
		db := Database{ID: "db1", Project: "p", Name: "shop", State: DBPending}
		byKey[k] = db
		w.WriteHeader(201)
		json.NewEncoder(w).Encode(db)
	})
	mux.HandleFunc("GET /v1/databases/{id}", func(w http.ResponseWriter, r *http.Request) {
		polls++
		st := DBPending
		switch {
		case polls >= 3:
			st = DBReady
		case polls >= 2:
			st = DBProvisioning
		}
		json.NewEncoder(w).Encode(Database{ID: "db1", State: st, Endpoint: "127.0.0.1:6432", DBName: "p__shop"})
	})
	return httptest.NewServer(mux), &creates
}

func TestCreateIdempotentAndWait(t *testing.T) {
	todotest.Requires(t, "ouro:Client.Login", "ouro:Client.CreateDatabase", "ouro:Client.WaitReady")
	srv, creates := fakeGateway(t)
	defer srv.Close()
	c := &Client{Base: srv.URL, HTTP: srv.Client()}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	if err := c.Login(ctx, "a@b", "x"); err != nil {
		t.Fatal(err)
	}
	c.CreateDatabase(ctx, CreateRequest{Name: "shop"}, "k1")
	c.CreateDatabase(ctx, CreateRequest{Name: "shop"}, "k1")
	if *creates != 1 {
		t.Errorf("cùng khóa idempotency mà tạo %d lần", *creates)
	}
	var seen []DBState
	db, err := c.WaitReady(ctx, "db1", func(s DBState) { seen = append(seen, s) })
	if err != nil || db.State != DBReady {
		t.Fatalf("WaitReady: %+v %v", db, err)
	}
	if len(seen) < 2 || seen[len(seen)-1] != DBReady {
		t.Errorf("progress phải báo các trạng thái đã đổi: %v", seen)
	}
}

func TestToConfig(t *testing.T) {
	todotest.Requires(t, "ouro:ToConfig")
	cfg, err := ToConfig(Database{Endpoint: "pool.ouro.local:6432", DBName: "p__shop", Name: "shop"}, Credentials{User: "u", Password: "pw"})
	if err != nil {
		t.Fatal(err)
	}
	if cfg.Host != "pool.ouro.local" || cfg.Port != 6432 || cfg.Database != "p__shop" || cfg.User != "u" {
		t.Errorf("Config sai: %+v", cfg)
	}
}

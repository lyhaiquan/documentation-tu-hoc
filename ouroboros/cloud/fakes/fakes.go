// Package fakes là bản giả trong bộ nhớ của các interface trong contracts, để test
// service không cần Docker, PostgreSQL hay Kafka (SPEC "Xong khi": mỗi interface có
// ít nhất một bản giả). Viết sẵn, có chỗ chèn lỗi để tập Saga và retry.
package fakes

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"io"
	"sync"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
)

// ───────── Runtime giả ─────────

// Runtime giả. FailCreate != nil → Create trả lỗi đó (mô phỏng Docker chết giữa
// bước 3 của Saga — SPEC "Xong khi").
type Runtime struct {
	mu         sync.Mutex
	Containers map[string]contracts.ContainerInfo
	FailCreate error
	nextIP     int
}

func NewRuntime() *Runtime { return &Runtime{Containers: map[string]contracts.ContainerInfo{}} }

func (r *Runtime) Create(ctx context.Context, s contracts.ContainerSpec) (contracts.ContainerInfo, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	if r.FailCreate != nil {
		return contracts.ContainerInfo{}, r.FailCreate
	}
	if c, ok := r.Containers[s.InstanceID]; ok { // idempotent
		return c, nil
	}
	r.nextIP++
	c := contracts.ContainerInfo{InstanceID: s.InstanceID, Running: true, IP: fmt.Sprintf("10.88.0.%d", r.nextIP+1)}
	r.Containers[s.InstanceID] = c
	return c, nil
}

func (r *Runtime) Delete(ctx context.Context, id string) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	delete(r.Containers, id)
	return nil
}

func (r *Runtime) Inspect(ctx context.Context, id string) (contracts.ContainerInfo, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	c, ok := r.Containers[id]
	if !ok {
		return c, contracts.ErrNotFound
	}
	return c, nil
}

// ───────── BlobBackend giả ─────────

type Blobs struct {
	mu sync.Mutex
	m  map[string][]byte
}

func NewBlobs() *Blobs { return &Blobs{m: map[string][]byte{}} }

func (b *Blobs) Put(ctx context.Context, key string, r io.Reader) (int64, string, error) {
	data, err := io.ReadAll(r)
	if err != nil {
		return 0, "", err
	}
	sum := sha256.Sum256(data)
	b.mu.Lock()
	b.m[key] = data
	b.mu.Unlock()
	return int64(len(data)), hex.EncodeToString(sum[:]), nil
}

func (b *Blobs) Get(ctx context.Context, key string) (io.ReadCloser, error) {
	b.mu.Lock()
	defer b.mu.Unlock()
	d, ok := b.m[key]
	if !ok {
		return nil, contracts.ErrNotFound
	}
	return io.NopCloser(bytes.NewReader(d)), nil
}

func (b *Blobs) Delete(ctx context.Context, key string) error {
	b.mu.Lock()
	defer b.mu.Unlock()
	delete(b.m, key)
	return nil
}

// ───────── EventBus giả ─────────

// Bus giao sự kiện đồng bộ, ngay trong Publish. Duplicate=true → giao MỖI sự kiện
// HAI lần, để kiểm consumer có idempotent thật không.
type Bus struct {
	mu        sync.Mutex
	subs      map[string][]func(context.Context, contracts.Event) error
	Published []contracts.Event
	Duplicate bool
}

func NewBus() *Bus { return &Bus{subs: map[string][]func(context.Context, contracts.Event) error{}} }

func (b *Bus) Publish(ctx context.Context, e contracts.Event) error {
	b.mu.Lock()
	b.Published = append(b.Published, e)
	hs := append([]func(context.Context, contracts.Event) error(nil), b.subs[e.Topic]...)
	b.mu.Unlock()
	times := 1
	if b.Duplicate {
		times = 2
	}
	for _, h := range hs {
		for i := 0; i < times; i++ {
			if err := h(ctx, e); err != nil {
				return err
			}
		}
	}
	return nil
}

func (b *Bus) Subscribe(topic, group string, h func(context.Context, contracts.Event) error) (func(), error) {
	b.mu.Lock()
	defer b.mu.Unlock()
	b.subs[topic] = append(b.subs[topic], h)
	return func() {}, nil
}

var (
	_ contracts.Runtime     = (*Runtime)(nil)
	_ contracts.BlobBackend = (*Blobs)(nil)
	_ contracts.EventBus    = (*Bus)(nil)
)

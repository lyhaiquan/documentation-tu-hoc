package main

import (
	"context"
	"encoding/json"
	"log"
	"math"
	"math/rand/v2"
	"time"
)

// bản giả cho go-redis v9 và singleflight, chỉ để trình biên dịch kiểm kiểu
type cmd struct{}
func (cmd) Bytes() ([]byte, error) { return nil, nil }
func (cmd) Err() error             { return nil }
type redisStub struct{ Client struct{} }
type Client struct{}
func (*Client) Get(context.Context, string) cmd                     { return cmd{} }
func (*Client) Set(context.Context, string, any, time.Duration) cmd { return cmd{} }
type Group struct{}
func (*Group) Do(string, func() (any, error)) (any, error, bool) { return nil, nil, false }
func (*Group) DoChan(string, func() (any, error)) <-chan int     { return nil }

type entry struct {
    Value []byte        `json:"v"`
    Delta time.Duration `json:"d"` // thời gian tính lại lần gần nhất
    Soft  time.Time     `json:"s"` // hạn mềm, đã có jitter
}

type Cache struct {
    rdb        *Client // go-redis v9
    sf         Group
    Load       func(ctx context.Context, key string) ([]byte, error)
    TTL, Grace time.Duration // Grace: còn giữ bản cũ bao lâu sau hạn mềm
    Beta       float64
}

func (c *Cache) Get(ctx context.Context, key string) ([]byte, error) {
    fill := func() (any, error) { return c.fill(context.WithoutCancel(ctx), key) }
    var e entry
    raw, err := c.rdb.Get(ctx, key).Bytes()
    if err != nil || json.Unmarshal(raw, &e) != nil {
        v, err, _ := c.sf.Do(key, fill) // chưa có gì để trả: phải chờ
        if err != nil {
            return nil, err
        }
        return v.([]byte), nil
    }
    // 1 - Float64() nằm trong (0, 1]
    early := time.Duration(-float64(e.Delta) * c.Beta * math.Log(1-rand.Float64()))
    if !time.Now().Add(early).Before(e.Soft) {
        c.sf.DoChan(key, fill) // chạy nền, mỗi tiến trình một lần cho mỗi key
    }
    return e.Value, nil
}

func (c *Cache) fill(ctx context.Context, key string) ([]byte, error) {
    ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
    defer cancel()
    start := time.Now()
    v, err := c.Load(ctx, key)
    if err != nil {
        return nil, err // bản cũ còn đó tới hết Grace
    }
    delta := time.Since(start)
    ttl := c.TTL - time.Duration(rand.Float64()*0.25*float64(c.TTL))
    b, err := json.Marshal(entry{v, delta, time.Now().Add(ttl)})
    if err != nil {
        return nil, err
    }
    if err := c.rdb.Set(ctx, key, b, ttl+c.Grace).Err(); err != nil {
        log.Printf("ghi cache %s: %v", key, err)
    }
    return v, nil
}

func main() {}

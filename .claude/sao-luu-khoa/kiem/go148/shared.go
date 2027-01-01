package shared

import (
	"context"
	"crypto/sha256"
	"encoding/binary"
	"fmt"
	"time"

	"golang.org/x/sync/singleflight"
)

var group singleflight.Group

func Latest(ctx context.Context, channel, before int64, limit int,
	load func(context.Context) ([]Message, error)) ([]Message, error) {
	key := fmt.Sprintf("%d:%d:%d", channel, before, limit)
	ch := group.DoChan(key, func() (any, error) {
		// không dùng ctx của người đầu tiên: họ bỏ đi thì người chờ chung vẫn cần kết quả
		c, cancel := context.WithTimeout(context.WithoutCancel(ctx), 2*time.Second)
		defer cancel()
		return load(c)
	})
	select {
	case r := <-ch:
		if r.Err != nil {
			return nil, r.Err
		}
		return r.Val.([]Message), nil // dùng chung, đừng sửa
	case <-ctx.Done():
		return nil, ctx.Err()
	}
}

// rendezvous hashing: thêm hay bớt một node chỉ xáo phần kênh của node đó
func Pick(channel int64, nodes []string) (best string) {
	var top uint64
	for _, n := range nodes {
		sum := sha256.Sum256(fmt.Appendf(nil, "%s|%d", n, channel))
		if v := binary.BigEndian.Uint64(sum[:8]); best == "" || v > top {
			best, top = n, v
		}
	}
	return best
}

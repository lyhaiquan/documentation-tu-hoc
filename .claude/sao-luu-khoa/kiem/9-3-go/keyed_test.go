package keyed

import (
	"context"
	"errors"
	"math/rand"
	"sync"
	"testing"
	"time"
)

func TestOrderAndCommit(t *testing.T) {
	var mu sync.Mutex
	last := map[string]int64{}
	done := map[int64]bool{}
	running := map[string]bool{}
	active, peak, mark := 0, 0, int64(0)
	var wg sync.WaitGroup
	c := New(4, 16, func(_ context.Context, m Msg) error {
		mu.Lock()
		if running[m.Key] {
			t.Error("same key concurrently")
		}
		running[m.Key] = true
		active++
		peak = max(peak, active)
		mu.Unlock()
		time.Sleep(time.Duration(rand.Intn(3)) * time.Millisecond)
		mu.Lock()
		defer mu.Unlock()
		running[m.Key] = false
		active--
		if m.Offset == 7 && !done[-1] {
			done[-1] = true
			return errors.New("once")
		}
		if p, ok := last[m.Key]; ok && p > m.Offset {
			t.Error("out of order")
		}
		last[m.Key] = m.Offset
		done[m.Offset] = true
		wg.Done()
		return nil
	}, func(next int64) {
		mu.Lock()
		defer mu.Unlock()
		for o := mark; o < next; o++ {
			if !done[o] {
				t.Error("commit past unfinished", o)
			}
		}
		if next < mark {
			t.Error("commit went back")
		}
		mark = next
	})
	wg.Add(300)
	for i := range int64(300) {
		if err := c.Submit(context.Background(), Msg{Offset: i, Key: string(rune('a' + rand.Intn(8)))}); err != nil {
			t.Fatal(err)
		}
	}
	wg.Wait()
	time.Sleep(20 * time.Millisecond)
	mu.Lock()
	defer mu.Unlock()
	if mark != 300 || peak > 4 {
		t.Fatal("mark", mark, "peak", peak)
	}
}

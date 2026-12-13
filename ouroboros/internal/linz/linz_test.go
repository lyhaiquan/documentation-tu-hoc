package linz

import (
	"math/rand"
	"testing"
	"time"
)

func put(c int, call, ret int64, k, v string) Op {
	return Op{Client: c, Call: call, Return: ret, Input: KVInput{"put", k, v}}
}
func get(c int, call, ret int64, k, out string) Op {
	return Op{Client: c, Call: call, Return: ret, Input: KVInput{"get", k, ""}, Output: out}
}

func TestSequentialOK(t *testing.T) {
	h := []Op{put(0, 0, 10, "x", "1"), get(0, 20, 30, "x", "1"), put(0, 40, 50, "x", "2"), get(0, 60, 70, "x", "2")}
	if r, info := Check(KV, h, time.Second); r != Ok {
		t.Fatalf("lịch sử tuần tự đúng mà bị báo %v\n%s", r, info)
	}
}

func TestStaleReadIllegal(t *testing.T) {
	// put(x,1) xong lúc 10, get bắt đầu lúc 20 mà vẫn đọc "" → đọc cũ.
	h := []Op{put(0, 0, 10, "x", "1"), get(1, 20, 30, "x", "")}
	if r, _ := Check(KV, h, time.Second); r != Illegal {
		t.Fatalf("đọc cũ phải là Illegal, được %v", r)
	}
}

func TestConcurrentEitherOK(t *testing.T) {
	// get chồng lên put: đọc "" hay "1" đều hợp lệ.
	for _, out := range []string{"", "1"} {
		h := []Op{put(0, 0, 100, "x", "1"), get(1, 50, 60, "x", out)}
		if r, _ := Check(KV, h, time.Second); r != Ok {
			t.Fatalf("get chồng put đọc %q phải hợp lệ, được %v", out, r)
		}
	}
}

func TestReadGoesBackwardIllegal(t *testing.T) {
	// Hai get nối tiếp: get sau thấy giá trị cũ hơn get trước → không linearizable
	// dù cả hai đều chồng lên put.
	h := []Op{put(0, 0, 100, "x", "1"), get(1, 10, 20, "x", "1"), get(2, 30, 40, "x", "")}
	if r, _ := Check(KV, h, time.Second); r != Illegal {
		t.Fatalf("đọc lùi phải Illegal, được %v", r)
	}
}

func TestPendingMayApplyLater(t *testing.T) {
	// put không rõ kết quả (client hết giờ) có thể được áp về sau: get thấy "1" là
	// hợp lệ, get thấy "" cũng hợp lệ.
	p := put(0, 0, 0, "x", "1")
	p.Pending = true
	for _, out := range []string{"", "1"} {
		h := []Op{p, get(1, 1000, 1010, "x", out)}
		if r, _ := Check(KV, h, time.Second); r != Ok {
			t.Fatalf("put pending, get %q phải hợp lệ, được %v", out, r)
		}
	}
	// Nhưng không được đọc ra giá trị chưa từng được ghi.
	h := []Op{p, get(1, 1000, 1010, "x", "2")}
	if r, _ := Check(KV, h, time.Second); r != Illegal {
		t.Fatalf("đọc giá trị không ai ghi phải Illegal, được %v", r)
	}
}

func TestAppendOrder(t *testing.T) {
	a := func(c int, call, ret int64, v string) Op {
		return Op{Client: c, Call: call, Return: ret, Input: KVInput{"append", "k", v}}
	}
	ok := []Op{a(0, 0, 10, "a"), a(1, 5, 15, "b"), get(2, 20, 30, "k", "ba")}
	if r, _ := Check(KV, ok, time.Second); r != Ok {
		t.Fatalf("hai append chồng nhau, thứ tự ba hợp lệ, được %v", r)
	}
	bad := []Op{a(0, 0, 10, "a"), a(1, 20, 30, "b"), get(2, 40, 50, "k", "ba")}
	if r, _ := Check(KV, bad, time.Second); r != Illegal {
		t.Fatalf("a xong trước b bắt đầu, đọc ba phải Illegal, được %v", r)
	}
}

// Lịch sử sinh từ một kho tuần tự thật (có chèn chồng thời gian ngẫu nhiên) luôn
// phải Ok: kiểm chính bộ kiểm.
func TestRandomLinearizableHistories(t *testing.T) {
	rng := rand.New(rand.NewSource(1))
	for iter := 0; iter < 200; iter++ {
		state := map[string]string{}
		var h []Op
		now := int64(0)
		for i := 0; i < 40; i++ {
			k := []string{"a", "b"}[rng.Intn(2)]
			lin := now + 10
			call := lin - int64(rng.Intn(10)) - 1
			ret := lin + int64(rng.Intn(10)) + 1
			now = lin
			switch rng.Intn(3) {
			case 0:
				v := string(rune('0' + rng.Intn(5)))
				state[k] = v
				h = append(h, Op{Client: i % 4, Call: call, Return: ret, Input: KVInput{"put", k, v}})
			case 1:
				v := string(rune('a' + rng.Intn(3)))
				state[k] += v
				h = append(h, Op{Client: i % 4, Call: call, Return: ret, Input: KVInput{"append", k, v}})
			default:
				h = append(h, Op{Client: i % 4, Call: call, Return: ret, Input: KVInput{"get", k, ""}, Output: state[k]})
			}
		}
		if r, info := Check(KV, h, 5*time.Second); r != Ok {
			t.Fatalf("lần %d: lịch sử sinh từ kho tuần tự bị báo %v\n%s", iter, r, info)
		}
	}
}

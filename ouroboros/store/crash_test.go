package store

// Test sập máy (SPEC "Xong khi": kill -9 ngẫu nhiên giữa lúc ghi → không mất dữ
// liệu đã ack, không hỏng file).
//
// Cách làm: test tự chạy lại chính file test này làm tiến trình CON (biến môi
// trường OURO_CRASH_CHILD trỏ tới thư mục dữ liệu). Con lặp Put/Delete và sau mỗi
// lần gọi trả nil thì in "số thứ tự" ra stdout: đó là lời hứa "đã ack". Cha đọc,
// tới một lúc ngẫu nhiên thì SIGKILL con (không cho con kịp dọn gì), mở lại store
// và đối chiếu: mọi thao tác đã ack phải còn; thao tác đang dở (đúng một cái, số
// thứ tự ack cuối + 1) có thể còn hoặc mất, nhưng không được nửa vời.
//
//	make crash-store                    # OURO_CRASH_ITERS=100
//	OURO_CRASH_ITERS=1000 go test -run Crash -v ./store/   # đúng con số của SPEC
//
// Giới hạn (comment của Recover, câu hỏi 3): kill -9 chỉ giết tiến trình, page
// cache của kernel vẫn còn nên không mô phỏng mất điện. Muốn thử mất điện thật thì
// cần dm-flakey hoặc LazyFS.
//
// Đọc:
//   - OSTEP, Ch42 “Crash Consistency: FSCK and Journaling”, §42.3 Journaling
//     (or Write-Ahead Logging) → ghi log trước, checkpoint sau, replay khi khởi
//     động.
//   - Database Internals (Petrov), Ch5 “Transaction Processing and Recovery”,
//     mục Recovery › Log Semantics → log chỉ ghi nối đuôi, mỗi bản ghi có LSN;
//     đuôi ghi dở sau crash là bình thường.
//   - TLPI (Kerrisk), Ch20 “Signals: Fundamental Concepts”, §20.2 Signal Types and
//     Default Actions → SIGKILL không bắt được, không chặn được.

import (
	"bufio"
	"fmt"
	"math/rand"
	"os"
	"os/exec"
	"strconv"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

// crashOp mô tả thao tác thứ j (cha và con tính giống hệt nhau).
func crashOp(j int) (del bool, key, val string) {
	if j%7 == 6 { // thỉnh thoảng xóa một key vừa ghi
		return true, fmt.Sprintf("c%06d", j-3), ""
	}
	return false, fmt.Sprintf("c%06d", j), fmt.Sprintf("val-%06d-%0*d", j, j%90, 0)
}

// crashModel là trạng thái sau khi áp thao tác 0..last.
func crashModel(last int) map[string]string {
	m := map[string]string{}
	for j := 0; j <= last; j++ {
		del, k, v := crashOp(j)
		if del {
			delete(m, k)
		} else {
			m[k] = v
		}
	}
	return m
}

func crashChild(dir string) {
	opts := DefaultOptions()
	s, err := Open(dir, opts)
	if err != nil {
		fmt.Fprintln(os.Stderr, "con: Open:", err)
		os.Exit(3)
	}
	// Tiếp nối từ chỗ lần trước dừng: số thứ tự đầu tiên do cha truyền vào.
	start, _ := strconv.Atoi(os.Getenv("OURO_CRASH_START"))
	for j := start; ; j++ {
		del, k, v := crashOp(j)
		if del {
			err = s.Delete([]byte(k))
			if err == ErrNotFound {
				err = nil
			}
		} else {
			err = s.Put([]byte(k), []byte(v))
		}
		if err != nil {
			fmt.Fprintln(os.Stderr, "con: thao tác", j, err)
			os.Exit(4)
		}
		os.Stdout.WriteString(strconv.Itoa(j) + "\n") // không đệm: in ra là đã ack
	}
}

func TestStoreCrash(t *testing.T) {
	if dir := os.Getenv("OURO_CRASH_CHILD"); dir != "" {
		crashChild(dir) // không bao giờ trả về
		return
	}
	todotest.Requires(t, btreeStoreFuncs...)
	iters := 3
	if v, err := strconv.Atoi(os.Getenv("OURO_CRASH_ITERS")); err == nil && v > 0 {
		iters = v
	}
	seed := time.Now().UnixNano()
	t.Logf("%d lần giết, seed %d", iters, seed)
	rng := rand.New(rand.NewSource(seed))
	dir := t.TempDir()
	lastAck := -1 // cộng dồn qua các lần: con lần sau ghi tiếp từ lastAck+1
	for it := 0; it < iters; it++ {
		start := lastAck + 1
		cmd := exec.Command(os.Args[0], "-test.run=^TestStoreCrash$")
		cmd.Env = append(os.Environ(), "OURO_CRASH_CHILD="+dir, "OURO_CRASH_START="+strconv.Itoa(start))
		cmd.Stderr = os.Stderr
		out, err := cmd.StdoutPipe()
		if err != nil {
			t.Fatal(err)
		}
		if err := cmd.Start(); err != nil {
			t.Fatal(err)
		}
		killAt := 1 + rng.Intn(300) // giết sau khi thấy chừng này ack…
		killAfter := time.Duration(rng.Intn(200)) * time.Millisecond
		deadline := time.After(killAfter + 20*time.Second)
		sc := bufio.NewScanner(out)
		seen := 0
		lines := make(chan int)
		go func() {
			defer close(lines)
			for sc.Scan() {
				if j, err := strconv.Atoi(sc.Text()); err == nil {
					lines <- j
				}
			}
		}()
		timer := time.After(killAfter) // …hoặc sau chừng này thời gian, cái nào tới trước
	read:
		for {
			select {
			case j, ok := <-lines:
				if !ok {
					break read // con chết trước (lỗi đã in ra stderr)
				}
				lastAck = j
				seen++
				if seen >= killAt {
					break read
				}
			case <-timer:
				break read
			case <-deadline:
				cmd.Process.Kill()
				t.Fatalf("lần %d: con không ack được thao tác nào trong 20 s", it)
			}
		}
		_ = cmd.Process.Kill() // SIGKILL
		for j := range lines { // ack đã in trước khi chết vẫn là ack
			lastAck = j
		}
		state, _ := cmd.Process.Wait()
		if state != nil && state.Exited() && state.ExitCode() != 0 && seen == 0 {
			t.Fatalf("lần %d: tiến trình con thoát mã %d trước khi bị giết", it, state.ExitCode())
		}

		// Mở lại và đối chiếu.
		s, err := Open(dir, DefaultOptions())
		if err != nil {
			t.Fatalf("lần %d (sau ack %d): mở lại sau kill -9 lỗi: %v", it, lastAck, err)
		}
		acked, inflight := crashModel(lastAck), crashModel(lastAck+1)
		okA, okB := true, true
		var diff string
		for j := 0; j <= lastAck+1; j++ {
			_, k, _ := crashOp(j)
			v, err := s.Get([]byte(k))
			got, has := string(v), err == nil
			if err != nil && err != ErrNotFound {
				s.Close()
				t.Fatalf("lần %d: Get(%s): %v", it, k, err)
			}
			if wa, ina := acked[k]; ina != has || (has && got != wa) {
				okA = false
				diff = fmt.Sprintf("key %s: có=%v giá trị=%q, theo ack %d muốn có=%v %q", k, has, got, lastAck, ina, wa)
			}
			if wb, inb := inflight[k]; inb != has || (has && got != wb) {
				okB = false
			}
		}
		s.Close()
		if !okA && !okB {
			t.Fatalf("lần %d: mất dữ liệu đã ack hoặc dữ liệu nửa vời. %s", it, diff)
		}
		if okB && !okA {
			lastAck++ // thao tác đang dở đã kịp xuống đĩa: coi như đã có
		}
	}
	t.Logf("xong %d lần giết, tổng %d thao tác đã ack", iters, lastAck+1)
}

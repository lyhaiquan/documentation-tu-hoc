// ouro-scope: đo và quan sát.
//
//	ouro-scope bench -addr localhost:7070 -rate 10000 -duration 30s
//	ouro-scope top -pid 1234
//
// Nối dây viết sẵn; số liệu chỉ ra khi Quân viết bench.RunOpenLoop, Histogram và
// procstat.ReadProc.
package main

import (
	"context"
	"flag"
	"fmt"
	"log"
	"os"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/netgo"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/scope/bench"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/scope/procstat"
)

func main() {
	if len(os.Args) < 2 {
		fmt.Fprintln(os.Stderr, "dùng: ouro-scope bench|top …")
		os.Exit(2)
	}
	switch os.Args[1] {
	case "bench":
		fs := flag.NewFlagSet("bench", flag.ExitOnError)
		addr := fs.String("addr", "localhost:7070", "ouro-store")
		rate := fs.Float64("rate", 1000, "request/giây")
		dur := fs.Duration("duration", 10*time.Second, "thời gian đo")
		_ = fs.Parse(os.Args[2:])
		ctx := context.Background()
		cl, err := netgo.Dial(ctx, *addr)
		if err != nil {
			log.Fatalf("kết nối: %v", err)
		}
		op := func(ctx context.Context) error {
			_, err := cl.Do(ctx, netgo.Frame{Op: netgo.OpPing})
			return err
		}
		res, err := bench.RunOpenLoop(ctx, bench.Config{Rate: *rate, Duration: *dur, Warmup: time.Second, MaxInFlight: 1024}, op)
		if err != nil {
			log.Fatalf("đo: %v", err)
		}
		fmt.Printf("gửi %d, ok %d, lỗi %d trong %v\n", res.Sent, res.OK, res.Errors, res.Elapsed)
		for _, q := range []float64{0.5, 0.95, 0.99, 0.999} {
			v, err := res.Latency.Quantile(q)
			fmt.Printf("p%v = %v %v\n", q*100, v, err)
		}
	case "top":
		fs := flag.NewFlagSet("top", flag.ExitOnError)
		pid := fs.Int("pid", os.Getpid(), "tiến trình cần xem")
		_ = fs.Parse(os.Args[2:])
		st, err := procstat.ReadProc(*pid)
		if err != nil {
			log.Fatalf("đọc /proc: %v", err)
		}
		fmt.Printf("%+v\n", st)
	default:
		fmt.Fprintln(os.Stderr, "lệnh lạ:", os.Args[1])
		os.Exit(2)
	}
}

// ouroctl: dòng lệnh cho ouro-ctl (bộ điều phối).
//
//	ouroctl apply -name web -image alpine -replicas 3
//
// TODO(Quân): ouroctl cần một ctl.Store thật (đặt trên ouro-store hoặc dist/raft)
// và một API server để gọi tới. Khi có, nối như cmd/ouro-store: dựng
// ctl.NewAPIServer(store) và gọi Apply. Hiện chỉ in ra yêu cầu sẽ gửi.
package main

import (
	"flag"
	"fmt"
	"os"
)

func main() {
	if len(os.Args) < 2 || os.Args[1] != "apply" {
		fmt.Fprintln(os.Stderr, "dùng: ouroctl apply -name TÊN -image IMAGE -replicas N")
		os.Exit(2)
	}
	fs := flag.NewFlagSet("apply", flag.ExitOnError)
	name := fs.String("name", "", "tên service")
	image := fs.String("image", "", "image")
	replicas := fs.Int("replicas", 1, "số bản sao mong muốn")
	_ = fs.Parse(os.Args[2:])
	fmt.Printf("sẽ gửi: service=%s image=%s replicas=%d (chưa nối API server — TODO(Quân))\n", *name, *image, *replicas)
}

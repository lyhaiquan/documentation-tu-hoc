// ouro-run: chạy một container bằng run/.
//
//	sudo ouro-run run -image ./rootfs/alpine -mem 64M -- /bin/sh
//
// Tiến trình con được tạo bằng cách CHẠY LẠI chính tệp này với đối số đầu "init"
// (/proc/self/exe init …) trong namespace mới — run.SpawnInit làm việc đó, nhánh
// "init" dưới đây gọi run.ContainerInit. Xem run/doc.go để biết thứ tự syscall.
package main

import (
	"context"
	"flag"
	"fmt"
	"log"
	"net/netip"
	"os"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/run"
)

func main() {
	if len(os.Args) < 2 {
		fmt.Fprintln(os.Stderr, "dùng: ouro-run run -image DIR [-mem BYTES] -- LỆNH…")
		os.Exit(2)
	}
	switch os.Args[1] {
	case "init":
		// Đang ở trong namespace mới, là PID 1 của container.
		if err := run.ContainerInit(os.Args[2:]); err != nil {
			fmt.Fprintln(os.Stderr, "init:", err)
			os.Exit(1)
		}
	case "run":
		fs := flag.NewFlagSet("run", flag.ExitOnError)
		image := fs.String("image", "", "thư mục rootfs (lớp dưới của overlayfs)")
		mem := fs.Int64("mem", 64<<20, "memory.max (byte)")
		root := fs.String("root", "/var/lib/ouro-run", "thư mục làm việc")
		cg := fs.String("cgroup", "/sys/fs/cgroup/ouro", "cgroup cha")
		_ = fs.Parse(os.Args[2:])
		spec := run.Spec{ID: fmt.Sprintf("c%d", os.Getpid()), Image: *image, Cmd: fs.Args(), Hostname: "ouro"}
		spec.Resources.MemoryMax = *mem
		rt := run.New(*root, *cg, run.NewIPAM(netip.MustParsePrefix("10.88.0.0/16"), netip.MustParseAddr("10.88.0.1")))
		c, err := rt.Run(context.Background(), spec)
		if err != nil {
			log.Fatalf("chạy container: %v", err)
		}
		log.Printf("container %s đã chạy: %+v", spec.ID, c)
	default:
		fmt.Fprintln(os.Stderr, "lệnh lạ:", os.Args[1])
		os.Exit(2)
	}
}

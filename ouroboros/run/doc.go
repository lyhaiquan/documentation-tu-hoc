// Package run là ouro-run (Phase 6): container runtime tự viết, không dùng
// runc/containerd. Đây cũng là tầng "Compute làm sâu" của kỳ HK2.
//
// SPEC: Go + C. Phần lớn viết bằng Go; đoạn cần chạy TRƯỚC khi Go runtime khởi
// động nhiều thread (setns vào mount namespace) thường cần một đoạn C nhỏ gọi qua
// cgo (runc làm vậy: nsexec.c). Khung này để chỗ cho đoạn đó trong ns.go.
//
// Thứ tự syscall khi `ouro-run run alpine /bin/sh` (SPEC: "kể được từng syscall
// theo đúng thứ tự và vì sao") — đây là bản phác, Quân tự sửa cho đúng:
//
//	cha (ouro-run)                          con (init của container)
//	──────────────                          ────────────────────────
//	mkdir cgroup, ghi memory.max/cpu.max
//	clone(CLONE_NEWPID|NEWNS|NEWUTS|
//	      NEWIPC|NEWNET[|NEWUSER])  ───────▶ (chờ cha báo qua pipe)
//	ghi pid con vào cgroup.procs
//	tạo veth, đẩy một đầu vào netns con
//	[user ns] ghi uid_map/gid_map
//	báo "xong" qua pipe          ─────────▶ sethostname
//	                                        mount overlayfs làm rootfs
//	                                        pivot_root, umount old root
//	                                        mount /proc, /dev, /sys
//	                                        drop capabilities, no_new_privs
//	                                        nạp seccomp filter
//	                                        execve("/bin/sh")
//
// Môi trường: cần root và Linux thật (SPEC: WSL2 không đủ cho Phase 6).
//
// CÂU HỎI CẤP MODULE (dễ → khó):
//
//  1. [luồng] Vì sao con phải CHỜ cha (pipe) trước khi làm gì? Nếu con execve
//     trước khi cha kịp đưa nó vào cgroup thì giới hạn RAM có hiệu lực không?
//     Đáp:
//  2. [luồng] Container và VM khác nhau ở đâu về cô lập? Một lỗi kernel ảnh hưởng
//     container thế nào? (Container Security Ch4, Firecracker NSDI'20)
//     Đáp:
//  3. [bug] Tiến trình PID 1 trong container không xử lý SIGTERM mặc định và
//     không dọn tiến trình zombie. Hậu quả? (tini/dumb-init làm gì?)
//     Đáp:
//  4. [phương pháp] Đo thời gian khởi động container của bạn (từ lệnh tới execve)
//     và so với `docker run`. Chỗ nào tốn thời gian nhất? Dùng strace -f -tt.
//     Đáp:
package run

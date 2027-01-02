package run

import "github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"

// Child là tiến trình init của container đang CHỜ cha báo hiệu.
type Child struct {
	PID     int
	release func() error // ghi một byte vào pipe để con chạy tiếp
	kill    func() error
}

func (c *Child) Release() error {
	if c.release == nil {
		return todo.ErrNotImplemented
	}
	return c.release()
}

func (c *Child) Kill() error {
	if c.kill == nil {
		return nil
	}
	return c.kill()
}

// SpawnInit tạo tiến trình con trong các namespace mới, con dừng chờ ở pipe.
//
// TODO(Quân): SpawnInit
//
// Làm gì: cách Go-idiomatic: exec.Command("/proc/self/exe", "init", ...) với
// SysProcAttr.Cloneflags = CLONE_NEWPID|CLONE_NEWNS|CLONE_NEWUTS|CLONE_NEWIPC|
// CLONE_NEWNET (thêm CLONE_NEWUSER + UidMappings khi Rootless). Truyền pipe qua
// ExtraFiles (con thấy nó là fd 3). cmd.Start(), trả Child với PID và release ghi
// vào pipe. Ở main(), nếu os.Args[1]=="init" thì chạy ContainerInit (re-exec).
//
// Luồng: Runtime.Run → SpawnInit → [con: chặn đọc fd 3] → cha làm cgroup, mạng →
// Child.Release → [con: ContainerInit → execve lệnh người dùng].
//
// Lỗi phải bắt: EPERM khi không phải root và không có user ns; con chết trước khi
// Release (đọc pipe trả EOF — cha phải phát hiện bằng cmd.Wait trong goroutine);
// rò fd: mọi fd của cha không có O_CLOEXEC sẽ lọt vào container (lỗ bảo mật).
//
// Hiệu năng: clone + execve của /proc/self/exe tốn vài ms vì nạp lại binary Go.
// Đo và ghi lại; so với runc.
//
// Đọc:
//   - Container Security 2e (Rice), Ch4 “Container Isolation”, mục Linux
//     Namespaces và Isolating Process IDs → PID namespace, tiến trình đầu tiên
//     là PID 1.
//   - Container Security 2e (Rice), Ch4, mục User Namespace → root trong
//     container ánh xạ ra người dùng thường ở máy chủ.
//   - TLPI (Kerrisk), Ch28 “Process Creation and Program Execution in More
//     Detail”, §28.2 The clone() System Call và §28.2.1 The clone() flags
//     Argument → cờ CLONE_NEW* tạo namespace mới.
//   - Tài liệu ngoài kho, man 7 namespaces, man 7 pid_namespaces, man 7
//     user_namespaces → quy tắc PID 1, uid_map.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao Go không cho gọi fork() trực tiếp như C? (gợi ý: Go runtime
//     nhiều thread; fork chỉ sao chép thread gọi nó)
//     Đáp:
//  2. [luồng] Trong container, `ps` thấy init là PID 1. Ở host, PID của nó là gì?
//     Đọc /proc/<pid>/status dòng NSpid để kiểm.
//     Đáp:
//  3. [bug] Quên CLONE_NEWNS (mount namespace) mà vẫn pivot_root → hỏng gì trên HOST?
//     Đáp:
//  4. [phương pháp] Rootless: ghi uid_map "0 1000 1" nghĩa là gì? Root trong
//     container có làm được gì với file của root thật không?
//     Đáp:
func SpawnInit(spec Spec, rootfs string) (*Child, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// ContainerInit chạy BÊN TRONG con (sau khi re-exec với đối số "init"): chờ pipe,
// sethostname, SetupRootfs (pivot_root), ApplySecurity, rồi syscall.Exec lệnh
// người dùng. Hàm này không trả về nếu thành công.
//
// TODO(Quân): ContainerInit
//
// Lỗi phải bắt: lỗi ở bất kỳ bước nào phải được báo về cha (ghi vào một pipe lỗi
// thứ hai) chứ không chỉ in ra stderr của container.
//
// Đọc:
//   - Container Security 2e (Rice), Ch4, mục Changing the Root Directory và
//     Combine Namespacing and Changing the Root → chroot dễ thoát, pivot_root
//     trong mount namespace.
//   - TLPI (Kerrisk), Ch27 “Program Execution”, §27.1 Executing a New Program:
//     execve() → execve không trở về nếu thành công.
//   - TLPI (Kerrisk), Ch26 “Monitoring Child Processes”, §26.2 Orphans and
//     Zombies → PID 1 phải thu dọn tiến trình con mồ côi.
//   - OSTEP, Ch5 “Interlude: Process API”, §5.3 Finally, The exec() System Call
//     → exec thay chương trình trong tiến trình hiện có.
//
// Câu hỏi:
//  1. [luồng] Vì sao phải mount /proc MỚI sau khi vào PID namespace? Dùng /proc cũ
//     thì `ps` trong container thấy gì?
//     Đáp:
//  2. [phương pháp] Thứ tự: drop capability TRƯỚC hay SAU khi nạp seccomp? Sau
//     execve còn đổi được gì không? (no_new_privs)
//     Đáp:
func ContainerInit(args []string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

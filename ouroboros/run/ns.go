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
// Đọc: man 7 namespaces, man 2 clone, man 7 pid_namespaces, man 7
// user_namespaces; Container Security Ch4 (Container isolation: namespaces);
// TLPI Ch24 và Ch28 (fork, clone), Ch27 (execve); Linux Kernel Development Ch3
// (task_struct: thread và process đều là task).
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

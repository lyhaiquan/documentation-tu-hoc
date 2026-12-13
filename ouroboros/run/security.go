package run

import "github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"

// ApplySecurity (chạy ở CON, ngay trước execve): bỏ capability thừa, đặt
// no_new_privs, nạp seccomp BPF filter.
//
// TODO(Quân): ApplySecurity
//
// Làm gì: giữ một danh sách capability tối thiểu giống Docker mặc định (CHOWN,
// NET_BIND_SERVICE, SETUID, SETGID, KILL...), bỏ hết còn lại khỏi các tập bounding/
// effective/permitted/inheritable/ambient; prctl(PR_SET_NO_NEW_PRIVS, 1);
// seccomp(SECCOMP_SET_MODE_FILTER) với chương trình BPF chặn syscall nguy hiểm
// (mount, kexec_load, open_by_handle_at, bpf, ptrace...) trả EPERM.
//
// Lỗi phải bắt: filter sai kiến trúc (phải kiểm trường arch trong seccomp_data
// trước, nếu không x32 ABI lách được); chặn nhầm syscall mà Go runtime cần
// (futex, mmap, rt_sigreturn...) → tiến trình chết bí ẩn.
//
// Đọc: Container Security Ch2 (syscall, capability, quyền), Ch8 (Strengthening
// isolation: seccomp, AppArmor, SELinux); TLPI Ch39 (Capabilities), Ch38 (Writing
// secure privileged programs); man 2 seccomp; man 7 capabilities.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Root trong container có CAP_SYS_ADMIN thì nguy hiểm thế nào? Kể 2 cách
//     thoát container nếu giữ capability này.
//     Đáp:
//  2. [bug] Đặt no_new_privs SAU execve — có tác dụng không? Vì sao phải trước?
//     Đáp:
//  3. [phương pháp] Muốn biết một chương trình thật sự cần syscall nào để viết
//     danh sách cho phép (allowlist): dùng strace -c, hay seccomp ở chế độ LOG?
//     Đáp:
func ApplySecurity(spec Spec) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

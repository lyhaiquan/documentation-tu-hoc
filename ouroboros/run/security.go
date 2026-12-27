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
// Đọc:
//   - Container Security 2e (Rice), Ch2 “Linux System Calls, Permissions, and
//     Capabilities”, mục Linux Capabilities → bỏ hết capability không cần.
//   - Container Security 2e (Rice), Ch10 “Strengthening Container Isolation”,
//     mục Seccomp và AppArmor → lọc syscall, hồ sơ mặc định của Docker.
//   - Container Security 2e (Rice), Ch11 “Breaking Container Isolation”, mục No
//     New Privileges, Rootless Containers và The --privileged Flag and
//     Capabilities → những cấu hình làm container thoát được.
//   - TLPI (Kerrisk), Ch39 “Capabilities”, §39.2 The Linux Capabilities và
//     §39.3 Process and File Capabilities → chia quyền root thành từng
//     capability.
//   - TLPI (Kerrisk), Ch38 “Writing Secure Privileged Programs”, §38.2 Operate
//     with Least Privilege → bỏ quyền càng sớm càng tốt.
//   - Tài liệu ngoài kho, man 2 seccomp, man 2 prctl (PR_SET_NO_NEW_PRIVS) →
//     phải bật no_new_privs trước khi nạp bộ lọc.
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

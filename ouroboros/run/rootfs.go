package run

import "github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"

// PrepareRootfs (chạy ở CHA) giải nén các layer của image và chuẩn bị thư mục
// lower/upper/work cho overlayfs. Trả thư mục sẽ thành "/" của container.
//
// TODO(Quân): PrepareRootfs
//
// Làm gì: đọc manifest OCI của image (layer theo thứ tự), giải nén từng layer tar
// vào lower/<n> (xử lý file whiteout ".wh.*" của OCI), tạo upper/, work/, merged/.
//
// Đọc:
//   - Container Security 2e (Rice), Ch6 “Container Images”, mục Image Layers và
//     Root Filesystem and Image Configuration → image là chồng lớp, rootfs ghép
//     bằng overlay.
//   - Container Security 2e (Rice), Ch6, mục OCI Standards → image spec và
//     runtime spec.
//   - Docker Deep Dive 2020 (Poulton), Ch6 “Images”, mục Images and layers và
//     Sharing image layers → lớp chỉ đọc dùng chung giữa image.
//   - Tài liệu ngoài kho, Linux Documentation/filesystems/overlayfs.rst →
//     lowerdir, upperdir, workdir, whiteout.
//
// Câu hỏi:
//  1. [luồng] Hai container cùng image alpine dùng chung lower nhưng upper riêng.
//     Container A sửa /etc/hosts thì B có thấy không? Bản sửa nằm ở đâu?
//     Đáp:
//  2. [bug] Tar của layer chứa đường dẫn "../../etc/passwd" (path traversal) → ghi
//     đè file của host. Chặn thế nào?
//     Đáp:
func PrepareRootfs(stateRoot string, spec Spec) (string, error) {
	return "", todo.ErrNotImplemented // TODO(Quân)
}

// SetupRootfs (chạy ở CON, trong mount ns mới) mount overlayfs và pivot_root vào.
//
// TODO(Quân): SetupRootfs
//
// Làm gì: mount("", "/", "", MS_REC|MS_PRIVATE) để mount không lan ra host; mount
// overlay vào merged; bind mount merged lên chính nó (pivot_root đòi new_root là
// mount point); mkdir merged/.oldroot; pivot_root(merged, merged/.oldroot);
// chdir("/"); umount2("/.oldroot", MNT_DETACH); rmdir; mount proc, tmpfs /dev,
// sysfs (chỉ đọc).
//
// Lỗi phải bắt: EINVAL từ pivot_root (new_root không phải mount point, hoặc "/" đang
// shared propagation); quên MNT_DETACH → còn đường thoát ra rootfs của host.
//
// Đọc:
//   - Container Security 2e (Rice), Ch4, mục Changing the Root Directory và
//     Combine Namespacing and Changing the Root → chroot dễ thoát, pivot_root
//     trong mount namespace.
//   - Container Security 2e (Rice), Ch4, mục Mount Namespace → mount trong
//     container không lộ ra máy chủ.
//   - TLPI (Kerrisk), Ch14 “File Systems”, §14.8 Mounting and Unmounting File
//     Systems → mount, umount2 và cờ MNT_DETACH.
//   - TLPI (Kerrisk), Ch14, §14.9 Advanced Mount Features → bind mount, cờ lan
//     truyền mount.
//   - Tài liệu ngoài kho, man 2 pivot_root, phần NOTES → new_root phải là điểm
//     mount, old_root nằm dưới new_root.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao không dùng chroot cho gọn? Một tiến trình root thoát khỏi
//     chroot bằng cách nào?
//     Đáp:
//  2. [bug] Không đặt "/" thành MS_PRIVATE trước khi mount → mount trong container
//     hiện ra ở host (systemd đặt "/" là shared). Kiểm bằng findmnt -o PROPAGATION.
//     Đáp:
//  3. [phương pháp] Viết test kiểm "không thấy file của host": trong container chạy
//     `ls /.oldroot` và `cat /proc/1/mountinfo`, kỳ vọng gì?
//     Đáp:
func SetupRootfs(rootfs string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// CleanupRootfs umount overlay và xóa upper/work.
//
// TODO(Quân): CleanupRootfs
//
// Đọc:
//   - TLPI (Kerrisk), Ch14 “File Systems”, §14.8 Mounting and Unmounting File
//     Systems → mount, umount2 và cờ MNT_DETACH.
//   - Tài liệu ngoài kho, Linux Documentation/filesystems/overlayfs.rst →
//     lowerdir, upperdir, workdir, whiteout.
func CleanupRootfs(rootfs string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

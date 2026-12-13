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
// Đọc: Container Security Ch6 (Container images: layer, manifest); OCI image spec
// (image-layout, layer: whiteouts); Docker Deep Dive (chương Images).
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
// Đọc: man 2 pivot_root (đọc kỹ phần NOTES), man 7 mount_namespaces (shared
// subtrees), TLPI Ch14 (mount, filesystem), Ch18 (thư mục, chroot), Container
// Security Ch4 phần mount namespace và Ch5 (container image root filesystem).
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
func CleanupRootfs(rootfs string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

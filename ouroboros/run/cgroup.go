package run

import "github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"

// CreateCgroup tạo thư mục cgroup v2 cho container và ghi giới hạn.
//
// TODO(Quân): CreateCgroup
//
// Làm gì: kiểm root cgroup là v2 (có file cgroup.controllers); bật controller cho
// cây con bằng cách ghi "+cpu +memory +pids +io" vào cgroup.subtree_control của
// cgroupRoot; mkdir cgroupRoot/<id>; ghi memory.max, memory.swap.max=0, cpu.max
// ("<quota> <period>", ví dụ 0.5 lõi = "50000 100000"), pids.max.
//
// Nhận: cgroupRoot, id, res. Trả: đường dẫn thư mục cgroup.
//
// Lỗi phải bắt: EBUSY khi ghi subtree_control vào cgroup đang có tiến trình
// ("no internal processes" rule của cgroup v2); systemd đang quản cây cgroup
// (phải xin systemd một nhánh con, hoặc chạy dưới user slice); MemoryMax=0
// nghĩa là "không giới hạn" (ghi "max").
//
// Hiệu năng: ghi file trong /sys/fs/cgroup chỉ vài µs. Không đáng tối ưu.
//
// Đọc:
//   - Container Security 2e (Rice), Ch3, mục Creating and Configuring Cgroups
//     và Preventing a Fork Bomb → tạo thư mục cgroup, ghi giới hạn, pids.max.
//   - Container Security 2e (Rice), Ch3 “Control Groups”, mục Control Group
//     Controllers → memory, cpu, pids và các file điều khiển.
//   - Tài liệu ngoài kho, Linux Documentation/admin-guide/cgroup-v2.rst, mục
//     Memory và CPU → memory.max, cpu.max, pids.max, cgroup.events.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] SPEC "Xong khi": giới hạn 256 MB, cấp phát 512 MB → bị kill. Ai giết
//     (OOM killer của cgroup), bạn thấy bằng chứng ở file nào (memory.events)?
//     Đáp:
//  2. [bug] Quên memory.swap.max=0 → tiến trình vượt 256 MB nhưng không bị kill,
//     chỉ chậm đi. Vì sao?
//     Đáp:
//  3. [phương pháp] cpu.max (trần cứng) vs cpu.weight (chia tỉ lệ khi tranh chấp).
//     Cho thuê theo "0,5 lõi" thì dùng cái nào, hay cả hai?
//     Đáp:
func CreateCgroup(cgroupRoot, id string, res Resources) (string, error) {
	return "", todo.ErrNotImplemented // TODO(Quân)
}

// AddToCgroup ghi pid vào cgroup.procs.
//
// TODO(Quân): AddToCgroup
//
// Đọc:
//   - Container Security 2e (Rice), Ch3, mục Assigning a Process to a Cgroup →
//     ghi PID vào cgroup.procs.
//   - Tài liệu ngoài kho, Linux Documentation/admin-guide/cgroup-v2.rst, mục
//     Memory và CPU → memory.max, cpu.max, pids.max, cgroup.events.
func AddToCgroup(dir string, pid int) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// RemoveCgroup xóa thư mục cgroup (chỉ xóa được khi không còn tiến trình).
//
// TODO(Quân): RemoveCgroup
//
// Đọc:
//   - Container Security 2e (Rice), Ch3, mục Cgroups for Containers → runtime
//     tạo cgroup cho từng container.
//   - Tài liệu ngoài kho, Linux Documentation/admin-guide/cgroup-v2.rst, mục
//     Memory và CPU → memory.max, cpu.max, pids.max, cgroup.events.
//
// Câu hỏi:
//  1. [bug] rmdir trả EBUSY vì còn tiến trình con mồ côi. Ghi "1" vào cgroup.kill
//     (kernel ≥ 5.14) giải quyết thế nào?
//     Đáp:
func RemoveCgroup(dir string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

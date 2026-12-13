// Package procstat là agent quan sát từng tiến trình và từng thread bằng cách đọc
// thẳng /proc và cgroup — không dùng top, ps hay thư viện gopsutil.
//
//	/proc/<pid>/stat              utime, stime, num_threads, rss, state
//	/proc/<pid>/task/<tid>/stat   cùng định dạng, cho TỪNG thread
//	/proc/<pid>/status            VmRSS, voluntary_ctxt_switches, NSpid
//	/proc/<pid>/io                read_bytes, write_bytes
//	<cgroup>/cpu.stat             usage_usec, nr_throttled, throttled_usec
//	<cgroup>/memory.current, memory.events (oom_kill)
//	<cgroup>/cpu.pressure, memory.pressure (PSI)
//
// Billing của ouro-cloud đọc số liệu cgroup từ đây để tính tiền theo mức dùng.
package procstat

import (
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// ProcStat là một lần chụp một tiến trình hoặc một thread.
type ProcStat struct {
	PID, TID       int
	Comm           string
	State          byte   // R, S, D, Z, T
	UTimeTicks     uint64 // đơn vị clock tick (thường 100/s — sysconf(_SC_CLK_TCK))
	STimeTicks     uint64
	NumThreads     int
	RSSBytes       int64
	VolCtxSwitch   uint64
	InvolCtxSwitch uint64
	At             time.Time
}

// CgroupStat là một lần chụp cgroup của một container.
type CgroupStat struct {
	CPUUsageUsec     uint64
	NrThrottled      uint64
	ThrottledUsec    uint64
	MemoryCurrent    int64
	OOMKills         uint64
	CPUPressureAvg10 float64 // PSI: % thời gian có tác vụ phải chờ CPU trong 10 s
	At               time.Time
}

// ReadProc đọc /proc/<pid>/stat (và status) thành ProcStat.
//
// TODO(Quân): ReadProc
//
// Làm gì: đọc cả file một lần (os.ReadFile); trường 2 (comm) nằm trong ngoặc và
// CÓ THỂ chứa dấu cách và dấu ")" → tìm dấu ")" CUỐI CÙNG rồi mới tách phần còn
// lại theo khoảng trắng. utime là trường 14, stime 15, num_threads 20, rss 24
// (đơn vị trang — nhân với os.Getpagesize()).
//
// Lỗi phải bắt: tiến trình chết giữa lúc đọc (ENOENT/ESRCH — không phải lỗi thật,
// chỉ bỏ qua); comm có ")" như "a) b"; PID bị tái sử dụng cho tiến trình khác giữa
// hai lần đọc (so trường starttime 22).
//
// Hiệu năng: đọc /proc tốn syscall (open/read/close) mỗi file. Đo: quét 1000 tiến
// trình × 3 file mất bao lâu? Mục tiêu một vòng quét toàn máy < 50 ms để chạy mỗi giây.
//
// Đọc:
//   - TLPI (Kerrisk), Ch12 “System and Process Information”, §12.1 The /proc
//     File System → cấu trúc /proc/PID và /proc/PID/task.
//   - TLPI (Kerrisk), Ch36 “Process Resources”, §36.1 Process Resource Usage →
//     getrusage và các trường thời gian, bộ nhớ.
//   - Tài liệu ngoài kho, man 5 proc, mục /proc/pid/stat → bảng số thứ tự các
//     trường.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Một tiến trình Go có 1 goroutine nhưng /proc thấy 6–10 thread. Các
//     thread đó là gì? (GC worker, sysmon, netpoller...)
//     Đáp:
//  2. [bug] Tách dòng stat bằng strings.Fields ngay từ đầu → với comm "my app" mọi
//     trường sau lệch một vị trí. Viết test với comm có dấu cách và dấu ")".
//     Đáp:
//  3. [bug] utime/stime là tích lũy từ lúc tiến trình sinh ra. Muốn ra "% CPU" phải
//     làm gì? (hai lần chụp, lấy hiệu chia khoảng thời gian thực — xem CPUPercent)
//     Đáp:
//  4. [phương pháp] Trạng thái D (uninterruptible sleep) nhiều nghĩa là gì? Liên
//     hệ với fsync ở ouro-store.
//     Đáp:
func ReadProc(pid int) (ProcStat, error) {
	return ProcStat{}, todo.ErrNotImplemented // TODO(Quân)
}

// ReadThreads liệt kê /proc/<pid>/task/ và đọc stat của từng thread.
//
// TODO(Quân): ReadThreads
//
// Đọc:
//   - TLPI (Kerrisk), Ch12 “System and Process Information”, §12.1 The /proc
//     File System → cấu trúc /proc/PID và /proc/PID/task.
//   - Linux Kernel Development 3e (Love), Ch3 “Process Management”, mục The
//     Linux Implementation of Threads → luồng là task chia sẻ tài nguyên.
//
// Câu hỏi:
//  1. [luồng] Thread trong Linux có PID riêng (TID). Thread chính có TID == PID.
//     Nhìn vào đâu để biết thread nào là của GC Go, thread nào chạy code của bạn?
//     (gợi ý: không thấy tên — dùng pprof label hoặc runtime.LockOSThread + gettid)
//     Đáp:
//  2. [bug] Thread kết thúc giữa lúc ReadDir và lúc đọc stat → ENOENT. Xử lý?
//     Đáp:
func ReadThreads(pid int) ([]ProcStat, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// ReadCgroup đọc cpu.stat, memory.current, memory.events, cpu.pressure.
//
// TODO(Quân): ReadCgroup
//
// Đọc:
//   - Container Security 2e (Rice), Ch3 “Control Groups”, mục Control Group
//     Controllers → memory, cpu, pids và các file điều khiển.
//   - Tài liệu ngoài kho, Linux Documentation/admin-guide/cgroup-v2.rst, mục
//     Memory và CPU → memory.max, cpu.max, pids.max, cgroup.events.
//   - Tài liệu ngoài kho, Linux Documentation/accounting/psi.rst → áp lực tài
//     nguyên (PSI) đo thời gian bị chặn.
//
// Câu hỏi:
//  1. [luồng] nr_throttled tăng đều nghĩa là gì với container cho thuê 0,5 lõi?
//     Người thuê thấy gì (độ trễ tăng từng nhịp 100 ms — chu kỳ cpu.max)?
//     Đáp:
//  2. [phương pháp] Billing tính tiền CPU theo usage_usec hay theo quota đã thuê?
//     AWS EC2 tính theo cái nào, Lambda theo cái nào?
//     Đáp:
func ReadCgroup(dir string) (CgroupStat, error) {
	return CgroupStat{}, todo.ErrNotImplemented // TODO(Quân)
}

// CPUPercent tính % CPU giữa hai lần chụp: (Δutime+Δstime)/CLK_TCK / Δthời_gian × 100.
//
// TODO(Quân): CPUPercent
//
// Đọc:
//   - TLPI (Kerrisk), Ch10 “Time”, §10.7 Process Time → thời gian CPU user và
//     system, đơn vị clock tick.
//   - TLPI (Kerrisk), Ch36 “Process Resources”, §36.1 Process Resource Usage →
//     getrusage và các trường thời gian, bộ nhớ.
//
// Câu hỏi:
//  1. [bug] Tiến trình 4 thread chạy đủ 4 lõi → 400%. Có sai không? `top` hiển thị
//     thế nào, chế độ Irix vs Solaris?
//     Đáp:
func CPUPercent(a, b ProcStat, clkTck int) float64 {
	return 0 // TODO(Quân)
}

// Package scope là ouro-scope: đo và quan sát, làm dần từ Phase 1. Đây cũng là
// tầng "Observe làm sâu" của kỳ HK2: nhìn CPU, RAM của TỪNG tiến trình và TỪNG
// thread, không cần công cụ có sẵn.
//
//	bench/     bộ đo tái lập được: tốc độ đến cố định, histogram độ trễ, p50/p99/p999
//	procstat/  agent đọc /proc/<pid>/stat, /proc/<pid>/task/<tid>/stat và file cgroup
//	metrics/   xuất số liệu dạng văn bản kiểu Prometheus cho các service
//
// Luật (SPEC): không tối ưu thứ gì chưa đo. Mỗi lần tối ưu có số trước và số sau,
// ghi vào docs/bench/.
//
// CÂU HỎI CẤP MODULE (dễ → khó):
//
//  1. [luồng] "Trung bình độ trễ" giấu cái gì mà p99 cho thấy? Ví dụ bằng số.
//     Đáp:
//  2. [bug] "Coordinated omission": công cụ đo gửi request kế tiếp chỉ SAU khi nhận
//     trả lời (vòng đóng). Server đứng 1 s thì số đo p99 sai thế nào? (bài nói
//     "How NOT to Measure Latency" của Gil Tene)
//     Đáp:
//  3. [phương pháp] perf stat, pprof, và đọc /proc: mỗi cái trả lời câu hỏi gì?
//     Khi nào dùng cái nào?
//     Đáp:
package scope

# -*- coding: utf-8 -*-
# Phần 5: Hiệu năng — Systems Performance 2nd Ed (SP, Brendan Gregg 2020). Trang = trang PDF.
GREGG = ('brendangregg.com: USE method, flame graph, công cụ', 'https://www.brendangregg.com/')
USE = ('The USE Method — danh sách kiểm tra cho Linux', 'https://www.brendangregg.com/USEmethod/use-linux.html')
FLAME = ('FlameGraph (mã nguồn)', 'https://github.com/brendangregg/FlameGraph')
BCC = ('BCC — bộ công cụ BPF', 'https://github.com/iovisor/bcc')
BPFTRACE = ('bpftrace — hướng dẫn và one-liner', 'https://github.com/bpftrace/bpftrace')
PERFTOOLS = ('perf-tools (Ftrace front-ends)', 'https://github.com/brendangregg/perf-tools')

PART = dict(
    so=5, ten='Hiệu năng và quan sát hệ thống', sach=['SP'],
    gioi_thieu='Phần cuối trả lời câu hỏi của người vận hành: hệ thống chậm ở đâu và vì sao. Thứ tự theo Systems Performance: phương pháp trước công cụ (USE, RED, phân tích độ trễ, mô tả tải) → hệ điều hành và nguồn quan sát → từng tài nguyên: ứng dụng, CPU, bộ nhớ, hệ thống file, đĩa, mạng → ảo hoá và đám mây → đo kiểm (benchmark) đúng cách → ba công cụ chuyên sâu: perf, Ftrace, BPF. Mỗi bài áp dụng lên chính những gì bạn đã xây: srv1 và notes (Phần 2), kvd (Phần 3), kvstore (Phần 4). Kiến thức kernel ở Phần 4 giúp bạn đọc được mọi chỉ số ở đây.',
    dau_vao='Xong Phần 2–4 (hoặc ít nhất Phần 2 và 3). Máy ảo srv1, cli, kdev còn dùng được. Cài trên kdev và srv1: `sysstat linux-tools-$(uname -r) bpfcc-tools bpftrace trace-cmd fio iperf3 stress-ng`; clone FlameGraph. Lưu ý: số liệu trong máy ảo có nhiễu (CPU ảo bị host lập lịch, không có PMC đầy đủ) — mỗi bài ghi rõ giới hạn đó khi diễn giải.',
    du_an=dict(
        ten='Báo cáo hiệu năng: kvd (người dùng) vs kvstore (kernel)',
        mo_ta='Một repo `hieunang` gồm: `use.sh` (danh sách kiểm tra USE cho mọi tài nguyên, mở rộng từ baocao-may.sh của Phần 1), các script đo lặp lại được, flame graph, và `BAOCAO.md` viết theo cấu trúc của SP ch.16: phát biểu vấn đề → phương pháp → phân tích → kết quả → khuyến nghị. Câu hỏi trung tâm: với cùng tải `kvctl bench`, bản kvd (socket + epoll + fdatasync) và bản kvstore (thiết bị ký tự + RCU) khác nhau ở đâu về thông lượng, độ trễ, CPU (user vs sys), chuyển ngữ cảnh, syscall — và vì sao.',
        dat=['use.sh in đủ bảng USE (CPU, bộ nhớ, đĩa, mạng, mỗi cái U/S/E) trên srv1 và kdev trong dưới 30 giây.',
             'BAOCAO.md có: benchmark tuân danh sách kiểm tra của SP ch.12 (khởi động, lặp, độ lệch), flame graph on-CPU và off-CPU cho hai bản, ít nhất một phát hiện được kiểm chứng bằng thay đổi và đo lại.',
             'Mọi con số trong báo cáo tái tạo được bằng một lệnh trong repo.']),
)

LESSONS = [
 dict(id='5.1', gio='4', t='Hiệu năng hệ thống và phương pháp luận: độ trễ, USE, RED, phản phương pháp',
  noi='Phần 2–4 cho bạn biết hệ thống làm gì. Phần 5 hỏi nó làm nhanh hay chậm, và quan trọng hơn: tìm nguyên nhân thế nào cho có hệ thống thay vì đoán. Bài đầu tiên là phương pháp — thứ SP đặt trước mọi công cụ.',
  mt=['Giải thích vai trò, hoạt động, góc nhìn (tài nguyên vs tải) của phân tích hiệu năng.', 'Định nghĩa độ trễ, thang thời gian, utilization, saturation, error, profiling, caching.', 'Áp dụng USE, RED, phát biểu vấn đề, phương pháp khoa học; nhận ra các phản phương pháp.'],
  doc=[('SP', 'Ch.1: Introduction', 40, 59), ('SP', 'Ch.2.1–2.5: Terminology, Models, Concepts, Perspectives, Methodology', 60, 100)],
  kt=[('Bức tranh chung', [
        ('Hiệu năng hệ thống bao trùm cả ngăn xếp phần mềm và phần cứng; vai trò, hoạt động, góc nhìn; vì sao khó (chủ quan, phức tạp, nhiều nguyên nhân).', 'SP 40; SP 41; SP 42; SP 43; SP 44'),
        ('Độ trễ là thước đo trực tiếp nhất; quan sát (bộ đếm, profiling, tracing) và thử nghiệm.', 'SP 45; SP 46; SP 52')]),
      ('Khái niệm', [
        ('Thuật ngữ, mô hình hệ thống cần kiểm và hàng đợi.', 'SP 61; SP 62'),
        ('Độ trễ, thang thời gian (từ chu kỳ CPU tới khởi động lại máy), đánh đổi, mức phù hợp, khi nào dừng.', 'SP 63; SP 64; SP 65; SP 67; SP 68'),
        ('Tải vs kiến trúc, khả năng mở rộng, chỉ số, utilization (theo thời gian và theo dung lượng), saturation, profiling, caching, known-unknowns.', 'SP 69; SP 70; SP 71; SP 72; SP 73; SP 74; SP 76')]),
      ('Phương pháp', [
        ('Phản phương pháp: streetlight, thay đổi ngẫu nhiên, đổ lỗi cho người khác.', 'SP 81; SP 82'),
        ('Danh sách kiểm tra, phát biểu vấn đề, phương pháp khoa học, chu trình chẩn đoán, phương pháp công cụ.', 'SP 82; SP 83; SP 85'),
        ('USE: với mỗi tài nguyên kiểm Utilization, Saturation, Errors.', 'SP 86'),
        ('RED cho dịch vụ: Rate, Errors, Duration; mô tả tải, phân tích đào sâu, phân tích độ trễ, Method R, tracing sự kiện, baseline, tinh chỉnh tĩnh, micro-benchmark, câu thần chú hiệu năng.', 'SP 92; SP 93; SP 94; SP 95; SP 96; SP 98; SP 99; SP 100')])],
  hd=['Lập bảng thang thời gian của SP tr.64 cho máy bạn: đo bằng `ping` (mạng), `fio` (đĩa), lmbench nếu có.', 'Viết “phát biểu vấn đề” (SP tr.83) cho một lần hệ thống của bạn chậm.', 'Liệt kê các tài nguyên của kdev theo sơ đồ chức năng (CPU, bộ nhớ, bus, đĩa, NIC).'],
  lab=dict(ten='Khởi động repo hieunang và use.sh bản đầu',
           buoc=['Tạo repo `hieunang` với `BAOCAO.md` (khung theo SP ch.16), `use.sh`, `do/` (script đo).', 'use.sh bản đầu: với CPU, bộ nhớ, đĩa, mạng in một dòng U/S/E dùng công cụ bạn đã biết (Phần 1–2): mpstat/vmstat, free/vmstat si so, iostat, ip -s link; ghi rõ ô nào chưa biết đo (sẽ lấp dần).', 'Viết phát biểu vấn đề cho dự án: kvd và kvstore, cùng tải, khác nhau ở đâu.', 'Viết RED cho kvd: lấy Rate, Errors, Duration từ `kvctl stats` hoặc kvtop của Phần 3.']),
  dat=['use.sh chạy và in bảng (dù có ô “chưa đo”).', 'Phát biểu vấn đề trả lời đủ các câu hỏi ở SP tr.83.'],
  hoi=[('Utilization 100% có luôn là vấn đề không?', 'Không nhất thiết: tài nguyên bận hết nhưng nếu không có hàng đợi (saturation) và độ trễ đạt yêu cầu thì có thể chấp nhận; saturation mới cho biết công việc phải chờ.'),
       ('USE và RED khác nhau ở góc nhìn nào?', 'USE nhìn từ tài nguyên (máy), RED nhìn từ dịch vụ (yêu cầu); dùng cả hai.')],
  tk=[USE, GREGG],
  sau='Phương pháp đã có; bài sau trang bị cách biến số liệu thành kết luận: mô hình hoá, dự báo dung lượng, thống kê, giám sát và trực quan hoá.'),

 dict(id='5.2', gio='3', t='Mô hình hoá, dự báo dung lượng, thống kê, giám sát và trực quan hoá',
  noi='Bài 5.1 cho phương pháp; bài này cho công cụ suy luận: số trung bình nói dối thế nào, vì sao cần phân vị và histogram, và cách vẽ dữ liệu để thấy được vấn đề.',
  mt=['Dùng mô hình hoá và lý thuyết hàng đợi ở mức trực giác; ước lượng khả năng mở rộng.', 'Lập kế hoạch dung lượng; chọn thống kê đúng (trung bình, phân vị, độ lệch, phân bố nhiều đỉnh, ngoại lai).', 'Chọn cách trực quan: đường thời gian, scatter, heat map, flame graph.'],
  doc=[('SP', 'Ch.2.6–2.12: Modeling, Capacity Planning, Statistics, Monitoring, Visualizations', 101, 127)],
  kt=[('Mô hình và dung lượng', [
        ('Mô hình hoá: doanh nghiệp vs đám mây, nhận diện trực quan đường mở rộng, định luật Amdahl, Universal Scalability Law, lý thuyết hàng đợi.', 'SP 101'),
        ('Kế hoạch dung lượng: giới hạn tài nguyên, phân tích hệ số, mở rộng giải pháp.', 'SP 108')]),
      ('Thống kê', [
        ('Định lượng cải thiện; trung bình, độ lệch chuẩn, phân vị, trung vị; hệ số biến thiên; phân bố nhiều đỉnh; ngoại lai.', 'SP 112')]),
      ('Giám sát và trực quan', [
        ('Giám sát theo thời gian: mẫu theo giờ, ngày, mùa.', 'SP 116'),
        ('Biểu đồ đường, scatter, heat map, timeline, surface plot; công cụ trực quan.', 'SP 118')])],
  hd=['Chạy `kvctl bench` 10 lần, tính trung bình, trung vị, p99, độ lệch chuẩn.', 'Vẽ histogram độ trễ của một lần chạy (gnuplot hoặc Python).', 'Tính theo Amdahl: nếu 10% thời gian của kvd là ghi log tuần tự thì tăng tối đa bao nhiêu lần khi thêm thread.'],
  lab=dict(ten='Công cụ thống kê cho dự án',
           buoc=['Sửa kvctl bench để xuất độ trễ thô (mỗi thao tác) ra file, thay vì chỉ p50/p99.', 'Viết `do/thongke.py` tính trung bình, trung vị, p90/p99/p99.9, max, độ lệch chuẩn, và vẽ histogram + heat map độ trễ theo thời gian.', 'Chạy cho kvd và kvstore; tìm xem phân bố có nhiều đỉnh không và giải thích (vd đỉnh do fdatasync).', 'Đo thông lượng theo số thread 1..16, khớp với USL và ghi hệ số.']),
  dat=['Hình heat map cho thấy được dao động theo thời gian.', 'Có ít nhất một phân bố nhiều đỉnh được giải thích.'],
  hoi=[('Vì sao báo trung bình độ trễ có thể gây hiểu lầm?', 'Phân bố lệch hoặc nhiều đỉnh; vài yêu cầu rất chậm bị che; phân vị và histogram mới cho thấy trải nghiệm thật.'),
       ('Định luật Amdahl nói gì về kvd khi thêm thread?', 'Tăng tốc bị giới hạn bởi phần tuần tự (ghi log qua một mutex); thêm thread mãi không vượt được 1/(phần tuần tự).')],
  sau='Đã có cách suy luận. Bài sau ôn hệ điều hành dưới góc nhìn hiệu năng — gần như mọi khái niệm bạn đã gặp ở Phần 2–4 — và các nguồn quan sát mà kernel cung cấp.'),

 dict(id='5.3', gio='4', t='Hệ điều hành dưới góc nhìn hiệu năng; công cụ và nguồn quan sát',
  noi='Phần 4 bạn đã đọc mã kernel. SP ch.3 tóm lại các khái niệm đó dưới góc hiệu năng (bạn sẽ đọc rất nhanh), còn ch.4 trả lời: mỗi con số trong vmstat, top, iostat đến từ đâu trong kernel.',
  mt=['Liên hệ khái niệm kernel (syscall, ngắt, lập lịch, bộ nhớ ảo, VFS, I/O) với hiệu năng.', 'Phân loại công cụ: bộ đếm, profiling, tracing, giám sát; tĩnh và động.', 'Biết các nguồn quan sát: /proc, /sys, delay accounting, netlink, tracepoint, kprobe, uprobe, USDT, PMC; sar.'],
  doc=[('SP', 'Ch.3: Operating Systems (đọc nhanh, ôn Phần 4)', 128, 167), ('SP', 'Ch.4: Observability Tools', 168, 209)],
  kt=[('Hệ điều hành', [
        ('Thuật ngữ và nền tảng: kernel, chế độ, syscall, ngắt, đồng hồ, bộ nhớ, lập lịch, hệ thống file, cache, mạng, driver, đa xử lý, ảo hoá.', 'SP 129; SP 130'),
        ('Kernel Linux: lịch sử, systemd, KPTI, BPF; các chủ đề khác (PGO, unikernel, microkernel).', 'SP 150; SP 153; SP 161')]),
      ('Công cụ', [
        ('Độ phủ công cụ theo tầng ngăn xếp; danh sách công cụ tĩnh và khi khủng hoảng.', 'SP 169'),
        ('Loại công cụ: bộ đếm cố định, profiling, tracing, giám sát.', 'SP 172')]),
      ('Nguồn quan sát', [
        ('/proc, /sys, delay accounting, netlink.', 'SP 179; SP 182; SP 184'),
        ('Tracepoint (tĩnh), kprobe (động trong kernel), uprobe (động trong người dùng), USDT, bộ đếm phần cứng PMC.', 'SP 185; SP 190; SP 192; SP 194; SP 195'),
        ('sar ghi lịch sử; công cụ tracing; quan sát chính công cụ quan sát (chi phí).', 'SP 199; SP 205; SP 206')])],
  hd=['Chạy “60 giây đầu tiên” (uptime; dmesg | tail; vmstat 1; mpstat -P ALL 1; pidstat 1; iostat -xz 1; free -m; sar -n DEV 1; sar -n TCP,ETCP 1; top) trên srv1.', '`strace -e openat vmstat 1 1` để thấy vmstat đọc file nào trong /proc.', '`sudo perf list | head -50`; `sudo bpftrace -l "tracepoint:sched:*"`.', 'Bật sysstat ghi định kỳ (`/etc/default/sysstat`), hôm sau đọc `sar -u -f`.'],
  lab=dict(ten='use.sh lấp đầy và nguồn của từng chỉ số',
           buoc=['Lấp mọi ô “chưa đo” của use.sh với công cụ của SP tr.169–177.', 'Với mỗi chỉ số trong use.sh, ghi vào bảng của BAOCAO.md file /proc hoặc /sys nguồn (tìm bằng strace như trên).', 'Thêm kiểm tra lỗi: `dmesg -l err,warn` mới, lỗi NIC (`ip -s link` errors/drops), lỗi đĩa (`smartctl` nếu có, hoặc /sys/block/*/stat).', 'Chạy use.sh trên srv1 khi rảnh và khi `kvctl bench` đang chạy; lưu cả hai làm baseline.']),
  dat=['use.sh không còn ô trống; chạy dưới 30 giây.', 'Bảng nguồn chỉ số đúng (đối chiếu strace).'],
  hoi=[('Tracepoint và kprobe khác nhau thế nào về độ ổn định?', 'Tracepoint là điểm tĩnh được duy trì như API tương đối ổn định; kprobe gắn vào bất kỳ hàm nào nên có thể vỡ khi kernel đổi tên/inline hàm.'),
       ('Vì sao công cụ tracing có thể làm hệ thống chậm đi?', 'Mỗi sự kiện tốn chi phí xử lý; sự kiện tần suất cao (vd mọi lần lập lịch) nhân lên thành chi phí đáng kể.')],
  tk=[GREGG],
  sau='Từ đây đi từng tài nguyên. Bắt đầu ở trên cùng: ứng dụng — nơi tối ưu thường đem lại nhiều nhất — với kvd làm đối tượng.'),

 dict(id='5.4', gio='4', t='Ứng dụng: mục tiêu, kỹ thuật, ngôn ngữ, profiling on-CPU và off-CPU, phân tích syscall và khoá',
  noi='Phần 3 xây kvd với nhiều quyết định thiết kế (bộ đệm, epoll, thread pool, fdatasync). Bài này đánh giá chúng bằng các kỹ thuật phân tích ứng dụng của SP.',
  mt=['Đặt mục tiêu hiệu năng; nhận ra các kỹ thuật hiệu năng (bộ đệm, cache, đồng thời, I/O không chặn, gắn CPU).', 'Profiling on-CPU và phân tích off-CPU; phân tích syscall, trạng thái thread, khoá.', 'Dùng perf, profile, offcputime, strace, execsnoop, syscount, bpftrace cho ứng dụng.'],
  doc=[('SP', 'Ch.5: Applications', 210, 257)],
  kt=[('Cơ bản và kỹ thuật', [
        ('Mục tiêu, tối ưu trường hợp phổ biến, khả năng quan sát, ký hiệu O lớn.', 'SP 211'),
        ('Kỹ thuật: chọn kích thước I/O, cache, bộ đệm, polling, đồng thời và song song, I/O không chặn, gắn CPU, câu thần chú.', 'SP 215'),
        ('Ngôn ngữ biên dịch, thông dịch, máy ảo, GC — ảnh hưởng tới profiling.', 'SP 221')]),
      ('Phương pháp', [
        ('Profiling CPU, phân tích off-CPU (thời gian chờ).', 'SP 226; SP 228'),
        ('Phân tích syscall, USE cho tài nguyên phần mềm, phân tích trạng thái thread (đang chạy, chờ CPU, chờ I/O, ngủ, khoá...).', 'SP 231; SP 232'),
        ('Phân tích khoá, tinh chỉnh tĩnh, tracing phân tán.', 'SP 237; SP 238')]),
      ('Công cụ', [
        ('perf, profile, offcputime, strace, execsnoop, syscount, bpftrace.', 'SP 239; SP 242; SP 243; SP 244; SP 246; SP 247; SP 248'),
        ('Bẫy: thiếu ký hiệu, thiếu stack (cần frame pointer).', 'SP 252')])],
  hd=['Build kvd với `-fno-omit-frame-pointer -g`.', '`sudo perf record -F 99 -g -p $(pidof kvd) -- sleep 10` khi bench; `perf report --stdio | head -60`.', '`sudo offcputime-bpfcc -p $(pidof kvd) 10 > off.txt`.', '`sudo syscount-bpfcc -p $(pidof kvd) -d 10`.', '`sudo strace -c -f -p $(pidof kvd)` 10 giây (để ý chi phí của strace).'],
  lab=dict(ten='Flame graph on-CPU và off-CPU cho kvd',
           buoc=['Tạo flame graph on-CPU của kvd khi bench 90% get (FlameGraph: stackcollapse-perf.pl, flamegraph.pl).', 'Tạo flame graph off-CPU (offcputime -f | flamegraph.pl --color=io).', 'Bảng syscount: syscall nào chiếm nhiều nhất; ở chế độ bền always fdatasync chiếm bao nhiêu thời gian off-CPU.', 'Phân tích trạng thái thread của kvd (SP tr.232): bao nhiêu % chạy, chờ CPU, chờ I/O, chờ khoá.', 'Ghi kết luận đầu tiên vào BAOCAO.md.']),
  dat=['Hai flame graph đọc được tên hàm của kvd (có ký hiệu và stack đầy đủ).', 'Một nhận định định lượng (vd “x% thời gian off-CPU nằm ở fdatasync”).'],
  hoi=[('Vì sao chỉ profiling on-CPU là chưa đủ cho một dịch vụ như kvd?', 'Phần lớn độ trễ có thể là thời gian chờ (I/O, khoá, mạng) không xuất hiện trên CPU; cần off-CPU để thấy.'),
       ('Vì sao stack trong perf có thể bị cụt?', 'Thiếu frame pointer hoặc thông tin unwind; build với -fno-omit-frame-pointer hoặc dùng --call-graph dwarf.')],
  tk=[FLAME],
  sau='Flame graph đã chỉ ra nơi CPU bận. Bài sau đi sâu CPU: kiến trúc, cache, đo utilization và saturation đúng, và đặc biệt — vì sao số liệu CPU trong máy ảo có thể lừa bạn.'),

 dict(id='5.5', gio='4', t='CPU (1): mô hình, khái niệm, kiến trúc, phương pháp',
  noi='Bài 5.4 nhìn từ ứng dụng; bài này nhìn từ tài nguyên CPU. Kiến thức bộ lập lịch ở Phần 4 (bài 4.18–4.21) là nền: runqueue, preemption, cgroup cpu.',
  mt=['Giải thích kiến trúc CPU: pipeline, IPC/CPI, cache nhiều cấp, MMU/TLB, SMT, NUMA.', 'Phân biệt utilization user/sys, saturation (runqueue), priority inversion, đa luồng.', 'Áp dụng phương pháp cho CPU: USE, mô tả tải, profiling, phân tích chu kỳ, tinh chỉnh tĩnh, ưu tiên, kiểm soát tài nguyên, gắn CPU.'],
  doc=[('SP', 'Ch.6.1–6.5: CPUs — Terminology, Models, Concepts, Architecture, Methodology', 258, 292)],
  kt=[('Khái niệm', [
        ('Mô hình CPU và hàng đợi chạy; tần số, lệnh, pipeline, độ rộng lệnh, IPC/CPI.', 'SP 260; SP 262'),
        ('Utilization, thời gian user/kernel, saturation, preemption, priority inversion, đa tiến trình/đa luồng, kích thước từ, tối ưu của trình biên dịch.', 'SP 262')]),
      ('Kiến trúc', [
        ('Phần cứng: cache L1/L2/L3, độ trễ cache, MMU, TLB, bộ điều khiển bộ nhớ, PMC, GPU.', 'SP 268'),
        ('Phần mềm: bộ lập lịch, lớp lập lịch, idle thread, NUMA.', 'SP 268')]),
      ('Phương pháp', [
        ('Phương pháp công cụ, USE cho CPU, mô tả tải, profiling.', 'SP 284; SP 285; SP 286'),
        ('Phân tích chu kỳ (IPC), giám sát, tinh chỉnh tĩnh, tinh chỉnh ưu tiên, kiểm soát tài nguyên, gắn CPU, micro-benchmark.', 'SP 290; SP 291; SP 292')])],
  hd=['`lscpu; lscpu -e; cat /sys/devices/system/cpu/cpu0/cache/index*/size`.', '`sudo perf stat -a -- sleep 5` (trong máy ảo nhiều PMC sẽ “not supported”).', '`perf stat -e cycles,instructions -- kvctl bench ...` để có IPC (nếu hỗ trợ).', '`vmstat 1` cột r so với số CPU.'],
  lab=dict(ten='Mô tả tải CPU của kvd và kvstore',
           buoc=['Theo danh sách của SP tr.285, mô tả tải CPU khi bench: tải trung bình, user vs sys, số thread, số chuyển ngữ cảnh, phân bố trên CPU.', 'So sánh kvd và kvstore: kvstore gần như toàn sys (chạy trong kernel), kvd có user + sys (syscall socket) — đo tỉ lệ thật.', 'Đo saturation bằng vmstat r và runqlat (bài sau dùng công cụ chi tiết); ghi vào use.sh.', 'Ghi giới hạn của máy ảo (steal time, PMC thiếu) vào BAOCAO.md.']),
  dat=['Bảng mô tả tải CPU cho hai bản có số liệu.', 'Giải thích tỉ lệ user/sys của mỗi bản bằng kiến trúc đã xây.'],
  hoi=[('%CPU 100% nhưng IPC 0.3 nghĩa là gì?', 'CPU “bận” nhưng phần lớn chu kỳ chờ bộ nhớ (stall); vấn đề có thể là cache miss chứ không phải tính toán.'),
       ('Steal time trong máy ảo là gì?', 'Thời gian CPU ảo muốn chạy nhưng hypervisor đang dùng CPU thật cho máy khác; làm méo số đo hiệu năng.')],
  sau='Đã có mô hình và phương pháp; bài sau là bộ công cụ CPU đầy đủ (perf, profile, runqlat, cpudist, softirqs...) cùng trực quan hoá và tinh chỉnh.'),

 dict(id='5.6', gio='4', t='CPU (2): công cụ quan sát, trực quan hoá, thử nghiệm, tinh chỉnh',
  noi='Tiếp 5.5: từ phương pháp sang công cụ. Nhiều công cụ ở đây (runqlat, softirqs, hardirqs) đo đúng những cơ chế bạn đã lập trình ở Phần 4.',
  mt=['Dùng uptime, vmstat, mpstat, sar, pidstat, perf, profile, cpudist, runqlat, runqlen, softirqs, hardirqs, bpftrace cho CPU.', 'Trực quan hoá bằng heat map utilization, flame graph, FlameScope.', 'Tinh chỉnh: trình biên dịch, ưu tiên, lớp lập lịch, governor, gắn CPU, cgroup.'],
  doc=[('SP', 'Ch.6.6–6.11: CPU Observability Tools, Visualizations, Experimentation, Tuning', 293, 341)],
  kt=[('Công cụ', [
        ('uptime và load average, vmstat, mpstat, sar, ps, top, pidstat, time.', 'SP 294; SP 297; SP 298; SP 299; SP 300; SP 301; SP 302'),
        ('turbostat, showboost, pmcarch, tlbstat (phụ thuộc phần cứng).', 'SP 303; SP 304; SP 305'),
        ('perf (profiling, PMC, tracing lập lịch), profile, cpudist, runqlat, runqlen, softirqs, hardirqs, bpftrace.', 'SP 306; SP 316; SP 317; SP 318; SP 319; SP 320; SP 321')]),
      ('Trực quan, thử nghiệm, tinh chỉnh', [
        ('Heat map utilization, heat map độ trễ, flame graph, FlameScope.', 'SP 327'),
        ('Thử nghiệm với tải tự tạo.', 'SP 332'),
        ('Tinh chỉnh: tuỳ chọn biên dịch, ưu tiên, lớp lập lịch, governor, trạng thái nguồn, gắn CPU, cpuset, cgroup.', 'SP 333')])],
  hd=['`sudo runqlat-bpfcc 10 1` khi bench và khi có `stress-ng --cpu 8` song song.', '`sudo cpudist-bpfcc -p $(pidof kvd) 10 1`.', '`sudo softirqs-bpfcc 10 1; sudo hardirqs-bpfcc 10 1` khi iperf3.', '`sudo profile-bpfcc -F 99 -adf 10 > p.txt` rồi flamegraph.pl.'],
  lab=dict(ten='Flame graph toàn hệ thống và thí nghiệm tinh chỉnh',
           buoc=['Flame graph toàn hệ thống (`profile -a`) khi `kvctl -k bench` chạy: tìm các hàm của kvstore (kv_get, rcu) và của đường syscall write/read.', 'Đo runqlat của bench với và không có tải nền; khớp với kết quả perf sched ở bài 4.18.', 'Thí nghiệm tinh chỉnh: (a) `-O2` vs `-O3 -march=native` cho kvd; (b) ghim CPU (đã có `--pin`); (c) nice. Mỗi thay đổi đo lại theo cùng quy trình bài 5.2.', 'Ghi kết quả có ý nghĩa thống kê (hoặc không) vào BAOCAO.md.']),
  dat=['Flame graph toàn hệ thống thấy rõ đường từ entry_SYSCALL_64 tới hàm của kvstore.', 'Mỗi thí nghiệm có số đo trước/sau với độ lệch.'],
  hoi=[('runqlat cao nhưng CPU trung bình thấp có thể vì sao?', 'Tải bùng phát ngắn, cgroup throttling, hoặc nhiều thread thức dậy cùng lúc trên ít CPU.'),
       ('Vì sao profile ở tần số 99 Hz chứ không 100 Hz?', 'Tránh trùng nhịp với công việc định kỳ 100 Hz (tick, timer) làm lấy mẫu lệch.')],
  sau='CPU xong. Tài nguyên tiếp theo là bộ nhớ — nơi kvd (heap, mmap log) và kvstore (slab, shrinker) có hành vi rất khác.'),

 dict(id='5.7', gio='4', t='Bộ nhớ: khái niệm, kiến trúc, phương pháp, công cụ, tinh chỉnh',
  noi='Phần 3 bài 3.4 và 3.21, Phần 4 bài 4.12–4.17 xây toàn bộ hiểu biết về bộ nhớ. Bài này đặt câu hỏi hiệu năng: bộ nhớ có phải nút cổ chai không, và đo thế nào.',
  mt=['Giải thích bộ nhớ ảo, paging, demand paging, overcommit, swapping, working set, kích thước từ.', 'Áp dụng USE cho bộ nhớ, mô tả sử dụng, phát hiện rò rỉ.', 'Dùng vmstat, PSI, sar, slabtop, numastat, pmap, perf, drsnoop, wss, bpftrace; tinh chỉnh (huge page, swappiness, cgroup).'],
  doc=[('SP', 'Ch.7: Memory', 342, 397)],
  kt=[('Khái niệm và kiến trúc', [
        ('Thuật ngữ; bộ nhớ ảo, paging, demand paging, overcommit, process swapping, file system cache, utilization và saturation, allocator, shared memory, working set size.', 'SP 343; SP 344'),
        ('Phần cứng (DRAM, bus, MMU, TLB), phần mềm (freeing memory, page scanning), không gian địa chỉ tiến trình, allocator.', 'SP 350')]),
      ('Phương pháp', [
        ('Phương pháp công cụ, USE cho bộ nhớ, mô tả sử dụng, phân tích chu kỳ, giám sát.', 'SP 362; SP 363; SP 364; SP 365'),
        ('Phát hiện rò rỉ, tinh chỉnh tĩnh, kiểm soát tài nguyên, micro-benchmark, thu nhỏ bộ nhớ.', 'SP 365; SP 366; SP 367')]),
      ('Công cụ và tinh chỉnh', [
        ('vmstat, PSI (áp lực bộ nhớ), swapon, sar, slabtop, numastat, ps, top, pmap.', 'SP 368; SP 369; SP 370; SP 372; SP 373; SP 374; SP 375; SP 376'),
        ('perf (lỗi trang), drsnoop (direct reclaim), wss, bpftrace.', 'SP 377; SP 381; SP 382'),
        ('Tinh chỉnh: tham số kernel, nhiều kích thước trang, allocator, NUMA, kiểm soát tài nguyên.', 'SP 389')])],
  hd=['`cat /proc/pressure/memory`; `vmstat 1` cột si/so.', '`sudo slabtop -o | head`; `pmap -x $(pidof kvd) | tail`.', '`sudo perf record -e page-faults -g -p $(pidof kvd) -- sleep 10`.', '`sudo drsnoop-bpfcc` khi `stress-ng --vm 2 --vm-bytes 90%`.'],
  lab=dict(ten='Bộ nhớ của kvd và kvstore dưới áp lực',
           buoc=['Nạp 1 triệu khoá vào mỗi bản; ghi RSS/PSS (kvd: smaps_rollup), slab (kvstore: slabtop kv_entry), page cache của kv.log.', 'Gây áp lực bằng stress-ng --vm; ghi PSI memory some/full, si/so, và số khoá kvstore bị shrinker xoá (bài 4.17).', 'Đo lỗi trang của kvd khi khởi động bằng mmap (bài 3.21) và bằng read; so sánh.', 'Kiểm rò rỉ: chạy bench 30 phút, vẽ RSS theo thời gian cho kvd và tổng slab cho kvstore.', 'Thêm hàng bộ nhớ (PSI) vào use.sh; ghi kết quả vào BAOCAO.md.']),
  dat=['Đồ thị RSS/slab theo thời gian phẳng (không rò) hoặc có giải thích.', 'Có số liệu PSI và hành vi shrinker dưới áp lực.'],
  hoi=[('PSI “some” và “full” khác nhau thế nào?', 'some: ít nhất một tác vụ bị chặn vì thiếu bộ nhớ; full: mọi tác vụ không rảnh đều bị chặn — thời gian mất hẳn.'),
       ('free hiển thị available thấp nhưng swap không dùng: có vấn đề không?', 'Có thể không: available ước lượng bộ nhớ dùng được kể cả cache thu hồi được; cần nhìn saturation (PSI, si/so, direct reclaim) mới kết luận.')],
  sau='Bộ nhớ và đĩa gặp nhau ở page cache. Bài sau là hệ thống file — tầng mà kvd dùng nhiều nhất (ghi log, fsync).'),

 dict(id='5.8', gio='4', t='Hệ thống file: cache, đọc trước, ghi sau, ghi đồng bộ; công cụ và tinh chỉnh',
  noi='kvd ghi mọi thứ qua hệ thống file với ba chế độ bền (Phần 3 bài 3.7). Bài này đo chính xác chi phí của chúng và tìm thao tác hệ thống file chậm.',
  mt=['Giải thích độ trễ hệ thống file, cache, đọc trước, ghi sau, ghi đồng bộ, raw/direct I/O, mmap, siêu dữ liệu.', 'Áp dụng phân tích độ trễ và mô tả tải hệ thống file.', 'Dùng opensnoop, filetop, cachestat, ext4dist, ext4slower, bpftrace; tinh chỉnh (mount option, cache).'],
  doc=[('SP', 'Ch.8: File Systems', 398, 461)],
  kt=[('Khái niệm và kiến trúc', [
        ('Mô hình và khái niệm: độ trễ, cache, I/O ngẫu nhiên/tuần tự, prefetch, read-ahead, write-back, synchronous write, raw/direct I/O, I/O không chặn, mmap, siêu dữ liệu, I/O logic vs vật lý, khuếch đại ghi.', 'SP 400; SP 401'),
        ('Kiến trúc: ngăn xếp I/O, VFS, cache của hệ thống file, các hệ thống file (ext4, xfs, btrfs, zfs).', 'SP 411')]),
      ('Phương pháp', [
        ('Phân tích đĩa, phân tích độ trễ ở tầng hệ thống file, mô tả tải, giám sát, tinh chỉnh tĩnh, cache, tách tải, micro-benchmark.', 'SP 423; SP 425; SP 427; SP 428; SP 429')]),
      ('Công cụ và tinh chỉnh', [
        ('mount, free, top, vmstat, sar, slabtop, strace, fatrace, LatencyTOP.', 'SP 431; SP 432; SP 433; SP 434; SP 435'),
        ('opensnoop, filetop, cachestat, ext4dist, ext4slower, bpftrace; trực quan hoá.', 'SP 436; SP 437; SP 438; SP 440; SP 441; SP 449'),
        ('Thử nghiệm với fio, tinh chỉnh mount option và tham số hệ thống file.', 'SP 450; SP 453')])],
  hd=['`sudo cachestat-bpfcc 1 10` khi bench.', '`sudo ext4slower-bpfcc 1` khi kvd ở chế độ always.', '`sudo ext4dist-bpfcc 10 1`.', '`fio --name=t --rw=write --bs=4k --size=200m --fsync=1` vs không fsync.'],
  lab=dict(ten='Chi phí của độ bền',
           buoc=['Với ba chế độ bền của kvd, đo phân bố độ trễ ext4 (ext4dist) và phần trăm thời gian off-CPU ở fdatasync.', 'Chạy cùng thí nghiệm với log trên tmpfs và trên đĩa ảo (virtio); so sánh.', 'Thử mount option `noatime` và `data=writeback` (trên đĩa thử) — đo lại và ghi rủi ro.', 'Dùng opensnoop xác nhận kvd không mở file nào bất ngờ khi chạy.', 'Kết luận cho BAOCAO.md: thông lượng và độ trễ đổi lấy độ bền bao nhiêu.']),
  dat=['Bảng ba chế độ × hai loại lưu trữ có p50/p99.', 'Khuyến nghị cấu hình có lập luận.'],
  hoi=[('Vì sao đo hiệu năng hệ thống file bằng iostat có thể sai?', 'iostat đo tầng đĩa; nhiều thao tác được phục vụ từ page cache hoặc bị gộp/hoãn, nên độ trễ ứng dụng thấy khác hẳn.'),
       ('Đọc trước (read-ahead) có lợi cho kvd không?', 'Có cho lúc khởi động đọc tuần tự kv.log; không đáng kể cho truy cập ngẫu nhiên (đã có chỉ mục trong bộ nhớ).')],
  tk=[BCC],
  sau='Dưới hệ thống file là đĩa. Bài sau đi xuống tầng block — nơi kiến thức LKD ch.14 (block I/O) gặp công cụ đo.'),

 dict(id='5.9', gio='4', t='Đĩa: mô hình, khái niệm, kiến trúc, phương pháp, công cụ, tinh chỉnh',
  noi='Bài 5.8 thấy fdatasync đắt; bài này đi xuống để thấy tại sao: hàng đợi I/O, bộ lập lịch I/O, đặc tính SSD và đĩa ảo.',
  mt=['Giải thích thời gian I/O, độ trễ, ngẫu nhiên vs tuần tự, tỉ lệ đọc/ghi, kích thước I/O, IOPS, utilization và saturation của đĩa.', 'Mô tả kiến trúc đĩa (HDD, SSD, NVMe) và ngăn xếp block của Linux.', 'Dùng iostat, sar, PSI, pidstat, perf, biolatency, biosnoop, iotop, biostacks, blktrace, bpftrace; tinh chỉnh.'],
  doc=[('SP', 'Ch.9: Disks', 462, 537)],
  kt=[('Khái niệm và kiến trúc', [
        ('Mô hình đĩa, cache đĩa, bộ điều khiển; thời gian I/O, thang thời gian, cache, I/O ngẫu nhiên vs tuần tự, kích thước, IOPS không bằng nhau, lệnh không truyền dữ liệu, utilization, saturation, I/O wait, đồng bộ vs bất đồng bộ.', 'SP 464; SP 466'),
        ('Loại đĩa, giao diện, loại lưu trữ, ngăn xếp I/O của OS (block layer, bộ lập lịch I/O, multi-queue).', 'SP 474')]),
      ('Phương pháp', [
        ('Công cụ, USE cho đĩa, giám sát, mô tả tải, phân tích độ trễ, tinh chỉnh tĩnh, cache, kiểm soát tài nguyên, micro-benchmark, mở rộng.', 'SP 489; SP 491; SP 493; SP 494; SP 495; SP 496')]),
      ('Công cụ và tinh chỉnh', [
        ('iostat (đọc từng cột), sar, PSI, pidstat, perf.', 'SP 498; SP 502; SP 503; SP 504'),
        ('biolatency, biosnoop, iotop/biotop, biostacks, blktrace, bpftrace, smartctl.', 'SP 507; SP 509; SP 511; SP 513; SP 514; SP 518; SP 523'),
        ('Trực quan, thử nghiệm (fio), tinh chỉnh (bộ lập lịch I/O, độ sâu hàng đợi).', 'SP 526; SP 529; SP 532')])],
  hd=['`iostat -xz 1` khi fio; đọc r_await, w_await, aqu-sz, %util.', '`sudo biolatency-bpfcc -D 10 1`.', '`sudo biosnoop-bpfcc | head -50` khi kvd always.', '`cat /sys/block/vda/queue/scheduler`.'],
  lab=dict(ten='Đĩa ảo dưới kvd',
           buoc=['Đo khả năng của đĩa ảo bằng fio: IOPS 4k ngẫu nhiên đọc/ghi, thông lượng tuần tự, độ trễ fsync.', 'Chạy kvd always và dùng biosnoop/biolatency để thấy mỗi fdatasync sinh bao nhiêu I/O và kích thước bao nhiêu.', 'Thử đổi bộ lập lịch I/O (none, mq-deadline) và cache mode của đĩa ảo phía host (cache=none vs writeback — ghi rủi ro); đo lại.', 'Thêm hàng đĩa (aqu-sz, await, PSI io) vào use.sh; kết luận vào BAOCAO.md.']),
  dat=['Biết giới hạn fsync/giây của đĩa và đối chiếu với thông lượng kvd always.', 'Mỗi thay đổi cấu hình có số đo.'],
  hoi=[('%util 100% trên SSD/NVMe có nghĩa đĩa đã bão hoà không?', 'Không chắc: %util chỉ đo thời gian có ít nhất một I/O đang chạy; thiết bị song song có thể còn dư nhiều. Nhìn await và aqu-sz.'),
       ('Vì sao một fdatasync nhỏ có thể sinh nhiều I/O?', 'Ngoài dữ liệu còn có cập nhật journal/siêu dữ liệu và lệnh flush cache của thiết bị.')],
  sau='Lưu trữ xong. Tài nguyên cuối là mạng — nơi kvd (TCP, Phần 3) phục vụ client trên cli (Phần 2).'),

 dict(id='5.10', gio='4', t='Mạng: mô hình, khái niệm, kiến trúc, phương pháp, công cụ, tinh chỉnh',
  noi='Phần 2 bài 2.8–2.10 cấu hình mạng; Phần 3 bài 3.23–3.25 lập trình socket; Phần 4 bài 4.22–4.23 đo ngắt mạng và softirq. Bài này hợp tất cả lại dưới góc hiệu năng.',
  mt=['Giải thích độ trễ mạng (DNS, ping, kết nối, byte đầu, RTT), bộ đệm, hàng đợi, kết nối, TCP (cửa sổ, tắc nghẽn, Nagle, delayed ACK).', 'Mô tả ngăn xếp mạng Linux: socket, TCP, hàng đợi, NIC, ngắt, NAPI.', 'Dùng ss, ip, nstat, sar, ethtool, tcplife, tcptop, tcpretrans, bpftrace, tcpdump; tinh chỉnh.'],
  doc=[('SP', 'Ch.10: Network', 538, 617)],
  kt=[('Khái niệm và kiến trúc', [
        ('Mô hình giao diện và controller, ngăn xếp giao thức; mạng và định tuyến, giao thức, đóng gói, kích thước gói, độ trễ, bộ đệm, hàng đợi kết nối, tự đàm phán, tắc nghẽn, utilization, cục bộ.', 'SP 540; SP 542'),
        ('Giao thức (TCP, UDP, QUIC), phần cứng, phần mềm: ngăn xếp, socket, TCP, NAPI, offload.', 'SP 548')]),
      ('Phương pháp', [
        ('Công cụ, USE cho mạng, mô tả tải, phân tích độ trễ, giám sát, bắt gói, phân tích TCP, tinh chỉnh tĩnh, kiểm soát tài nguyên, micro-benchmark.', 'SP 564; SP 565; SP 566; SP 567; SP 568; SP 569; SP 570; SP 571; SP 572')]),
      ('Công cụ và tinh chỉnh', [
        ('ss, ip, nstat, netstat, sar, nicstat, ethtool.', 'SP 573; SP 575; SP 577; SP 578; SP 582; SP 584; SP 585'),
        ('tcplife, tcptop, tcpretrans, bpftrace, tcpdump, Wireshark.', 'SP 587; SP 588; SP 589; SP 597; SP 599'),
        ('Thử nghiệm (iperf3, netperf), tinh chỉnh (sysctl bộ đệm, backlog, thuật toán tắc nghẽn, offload).', 'SP 601; SP 606')])],
  hd=['`ss -tinp` khi kvctl từ cli kết nối kvd trên srv1 (đọc rtt, cwnd, retrans).', '`nstat -az | grep -i -E "retrans|listen"`.', '`sudo tcplife-bpfcc` khi chạy nhiều kvctl ngắn.', '`iperf3 -c srv1` từ cli; `ethtool -k eth0 | head -20`.'],
  lab=dict(ten='kvd qua mạng thật',
           buoc=['Chạy `kvctl -H srv1:7070 bench` từ cli; đo p50/p99 so với bench cục bộ qua Unix socket.', 'Thêm độ trễ nhân tạo bằng `tc qdisc add dev <if> root netem delay 5ms` trên cli; đo lại; giải thích bằng RTT và số round trip mỗi thao tác.', 'Thử bật/tắt TCP_NODELAY (bài 3.25) dưới netem; quan sát hiệu ứng Nagle + delayed ACK.', 'Thêm pipelining vào kvctl (gửi nhiều yêu cầu trước khi chờ trả lời) và đo lại — kết luận vào BAOCAO.md.', 'Thêm hàng mạng (drops, retrans, backlog overflow) vào use.sh.']),
  dat=['Bảng p50/p99: Unix socket, TCP cục bộ, TCP qua mạng lab, có netem 5 ms.', 'Pipelining cải thiện thông lượng dưới netem và được giải thích.'],
  hoi=[('Vì sao thông lượng của client gửi–chờ–gửi bị giới hạn bởi RTT?', 'Mỗi thao tác tốn ít nhất một RTT; với RTT 5 ms, một kết nối tuần tự tối đa ~200 thao tác/giây.'),
       ('Hàng đợi accept đầy thì client thấy gì?', 'SYN bị bỏ hoặc kết nối bị trễ/huỷ; nstat ListenOverflows/ListenDrops tăng.')],
  sau='Đã đi hết các tài nguyên của một máy. Nhưng mọi đo đạc của bạn đều trong máy ảo; bài sau học ảo hoá và container dưới góc hiệu năng — và những gì chúng che giấu.'),

 dict(id='5.11', gio='3', t='Điện toán đám mây: ảo hoá phần cứng, ảo hoá OS (container), ảo hoá nhẹ',
  noi='Phần 2 bài 2.13 dựng máy ảo và container; mọi số đo ở Phần 5 đều bị ảo hoá ảnh hưởng. Bài này giải thích chi phí và giới hạn quan sát của từng loại ảo hoá.',
  mt=['Giải thích chi phí của ảo hoá phần cứng (CPU, bộ nhớ, I/O) và cách quan sát từ host và guest.', 'Giải thích cài đặt, chi phí, kiểm soát tài nguyên và quan sát của container (namespace, cgroup).', 'So sánh ảo hoá phần cứng, OS và nhẹ (Firecracker...).'],
  doc=[('SP', 'Ch.11: Cloud Computing', 618, 679)],
  kt=[('Nền tảng', [
        ('Kiến trúc đám mây, kế hoạch dung lượng, lưu trữ, multitenancy, điều phối.', 'SP 619')]),
      ('Ảo hoá phần cứng', [
        ('Hypervisor, chi phí CPU/bộ nhớ/I/O, kiểm soát tài nguyên, quan sát từ host và guest (steal time).', 'SP 626')]),
      ('Ảo hoá OS (container)', [
        ('Cài đặt bằng namespace và cgroup.', 'SP 646'),
        ('Chi phí của container (gần như không cho CPU, đáng kể cho một số I/O và mạng overlay).', 'SP 649'),
        ('Kiểm soát tài nguyên bằng cgroup (CPU, bộ nhớ, I/O).', 'SP 652'),
        ('Quan sát container: từ host, từ bên trong, công cụ nhận biết container.', 'SP 656')]),
      ('Khác và so sánh', [
        ('Ảo hoá nhẹ (microVM), loại khác, so sánh các loại.', 'SP 669; SP 673')])],
  hd=['Trong kdev: `mpstat 1` cột %steal khi host đang bận.', 'Chạy kvd trong container Podman (bài 2.13) và trực tiếp; so bench.', '`cat /sys/fs/cgroup/<container>/cpu.stat` khi container bị CPUQuota.', 'Trên host: `virsh domstats kdev | head -40`.'],
  lab=dict(ten='Chi phí ảo hoá và container cho kvd',
           buoc=['So bench kvd: chạy trực tiếp trên host (nếu được), trong máy ảo srv1, trong container Podman trong srv1.', 'Gây tải trên host (stress-ng) và đo steal time + p99 trong máy ảo.', 'Đặt giới hạn cgroup cho container (CPU 50%, memory 200 MB) và quan sát throttling từ bên trong (thấy gì, không thấy gì).', 'Ghi vào BAOCAO.md mục “Giới hạn của phép đo”: số liệu nào bị ảo hoá làm méo và mức độ.']),
  dat=['Bảng ba môi trường có số liệu.', 'Mục giới hạn của phép đo cụ thể, có số steal time.'],
  hoi=[('Vì sao top trong container có thể hiện CPU và bộ nhớ của cả host?', 'Nhiều công cụ đọc /proc toàn hệ thống; giới hạn cgroup không phản ánh trong /proc/meminfo, /proc/cpuinfo (trừ khi dùng lxcfs).'),
       ('Container có chi phí CPU so với chạy trực tiếp không?', 'Gần như không: tiến trình chạy thẳng trên kernel host; chi phí chủ yếu ở mạng overlay, hệ thống file overlay và cgroup accounting.')],
  sau='Đến đây bạn đã chạy rất nhiều benchmark. Bài sau học cách làm benchmark đúng — vì phần lớn benchmark trên đời đều sai.'),

 dict(id='5.12', gio='3', t='Benchmarking: các loại, phương pháp chủ động, danh sách kiểm tra, phân tích thống kê',
  noi='Từ bài 5.2 bạn đã đo kvd và kvstore. Bài này kiểm tra lại toàn bộ cách đo theo tiêu chuẩn của SP — và sửa trước khi viết báo cáo cuối.',
  mt=['Nhận ra lỗi benchmark phổ biến (không hiểu đang đo gì, benchmark tĩnh, bỏ qua lỗi, so sánh sai...).', 'Áp dụng benchmark chủ động: phân tích hệ thống trong lúc benchmark chạy để biết nó bị giới hạn bởi gì.', 'Dùng danh sách kiểm tra benchmark; tăng tải dần; kiểm tính hợp lý; phân tích thống kê.'],
  doc=[('SP', 'Ch.12: Benchmarking', 680, 709)],
  kt=[('Nền tảng', [
        ('Lý do benchmark, benchmark hiệu quả, các lỗi benchmark (casual, tin mù, số không kèm phân tích, công cụ phức tạp, đo sai thứ, bỏ qua lỗi, bỏ qua nhiễu, thay đổi nhiều yếu tố, so sánh với đối thủ...).', 'SP 681')]),
      ('Loại benchmark', [
        ('Micro-benchmark, mô phỏng, phát lại, benchmark công nghiệp.', 'SP 690')]),
      ('Phương pháp', [
        ('Benchmark thụ động (chạy rồi đọc số) và chủ động (phân tích trong lúc chạy).', 'SP 695; SP 696'),
        ('Profiling CPU, USE, mô tả tải, benchmark tuỳ biến, tăng tải dần, kiểm tính hợp lý, phân tích thống kê, danh sách kiểm tra.', 'SP 699; SP 700; SP 701; SP 703; SP 704; SP 705'),
        ('Các câu hỏi cần đặt cho một benchmark.', 'SP 706')])],
  hd=['Đọc danh sách kiểm tra SP tr.705 và trả lời cho kvctl bench.', 'Chạy bench với tải tăng dần (1, 2, 4, ... 64 thread) và vẽ thông lượng/độ trễ.', 'Kiểm tính hợp lý: thông lượng có vượt giới hạn vật lý (vd fsync/giây của đĩa) không?'],
  lab=dict(ten='Benchmark chủ động cho báo cáo cuối',
           buoc=['Viết `do/bench.sh` chạy chuẩn: khởi động, làm nóng, 5 lần lặp mỗi cấu hình, thu số thô, gọi thongke.py, lưu kèm thông tin hệ thống (kernel, CPU, cấu hình).', 'Trong lúc bench, chạy use.sh và một profiler để xác định nút cổ chai của mỗi cấu hình (benchmark chủ động).', 'Đường tăng tải 1..64 thread cho kvd và kvstore; xác định điểm gãy và giải thích.', 'Kiểm từng mục của danh sách SP tr.705; ghi những mục chưa đạt và cách khắc phục vào BAOCAO.md.']),
  dat=['bench.sh tái tạo mọi số trong báo cáo bằng một lệnh.', 'Mỗi điểm gãy trên đường tăng tải có nút cổ chai được xác định.'],
  hoi=[('Benchmark thụ động sai ở đâu?', 'Chỉ có con số cuối mà không biết hệ thống bị giới hạn bởi gì; có thể đo nhầm giới hạn của công cụ benchmark hoặc mạng thay vì hệ thống cần đo.'),
       ('Vì sao phải kiểm tính hợp lý?', 'Một con số vượt giới hạn vật lý (vd nhiều fsync hơn đĩa làm được) cho thấy benchmark đo sai thứ (cache, lỗi bị bỏ qua).')],
  sau='Ba bài cuối là ba công cụ chuyên sâu mà bạn đã dùng sơ qua: perf, Ftrace, BPF. Bắt đầu với perf — công cụ profiling chính thức của Linux.'),

 dict(id='5.13', gio='3', t='perf: sự kiện, perf stat, record, report, script, trace',
  noi='perf đã xuất hiện từ Phần 4 (perf sched) và bài 5.4 (flame graph). Bài này học nó một cách hệ thống để dùng hết khả năng.',
  mt=['Nắm các lệnh con và one-liner của perf.', 'Phân biệt sự kiện phần cứng, phần mềm, tracepoint, probe (kprobe, uprobe, USDT).', 'Dùng perf stat (khoảng, theo CPU, bộ lọc), perf record (profiling CPU, stack), report, script, trace.'],
  doc=[('SP', 'Ch.13: perf', 710, 743)],
  kt=[('Tổng quan', [
        ('Các lệnh con của perf và one-liner hay dùng.', 'SP 711; SP 713')]),
      ('Sự kiện', [
        ('Sự kiện của perf; sự kiện phần cứng và lấy mẫu theo tần số; sự kiện phần mềm; tracepoint.', 'SP 718; SP 720; SP 721; SP 722; SP 723'),
        ('Sự kiện probe: kprobe, uprobe, USDT.', 'SP 724; SP 726; SP 729')]),
      ('Lệnh', [
        ('perf stat: tuỳ chọn, thống kê theo khoảng, cân bằng theo CPU, bộ lọc, shadow statistics.', 'SP 730; SP 731; SP 732; SP 733'),
        ('perf record: tuỳ chọn, profiling CPU, duyệt stack.', 'SP 733; SP 734; SP 735'),
        ('perf report (TUI, STDIO), perf script, perf trace, lệnh khác.', 'SP 735; SP 736; SP 737; SP 740; SP 741')])],
  hd=['`sudo perf stat -e task-clock,context-switches,cpu-migrations,page-faults -p $(pidof kvd) -- sleep 10`.', '`sudo perf probe -m kvcore --add kv_get` rồi `perf record -e probe:kv_get -a -- sleep 5`.', '`sudo perf probe -x ./kvd --add handle_request`.', '`sudo perf trace -s -p $(pidof kvd) -- sleep 5`.'],
  lab=dict(ten='perf cho hai bản',
           buoc=['perf stat cho kvd và kvstore cùng tải: task-clock, context-switches, cpu-migrations, page-faults (và cycles/instructions nếu có) — điền bảng so sánh.', 'Đặt kprobe trên kv_get của kvstore và uprobe trên hàm xử lý yêu cầu của kvd; đếm số lần gọi trong 10 giây và so với số thao tác của bench (kiểm tính hợp lý).', 'perf trace -s cho kvd: syscall nào chiếm thời gian.', 'Dùng perf script + FlameGraph tạo flame graph so sánh (differential flame graph) giữa hai cấu hình kvd.']),
  dat=['Bảng perf stat hai bản; số lần probe khớp số thao tác.', 'Differential flame graph đọc được.'],
  hoi=[('Lấy mẫu theo tần số khác đếm sự kiện thế nào?', 'Đếm cho tổng chính xác; lấy mẫu chỉ ghi lại một phần (vd 99 lần/giây) kèm stack để biết nơi tốn thời gian.'),
       ('uprobe có chi phí cao hơn kprobe không?', 'Có: mỗi lần trúng uprobe gây bẫy vào kernel rồi quay lại, chi phí cỡ micro giây.')],
  sau='perf mạnh về lấy mẫu; Ftrace mạnh về theo dõi luồng thực thi trong kernel — đặc biệt function_graph để thấy kvstore gọi gì và mất bao lâu.'),

 dict(id='5.14', gio='3', t='Ftrace: tracefs, function profiler, function tracing, function_graph, kprobe, hist trigger, trace-cmd',
  noi='Phần 4 bài 4.7 lần theo đường syscall bằng mắt; Ftrace làm việc đó cho bạn, ngay trong kernel, không cần cài thêm gì.',
  mt=['Dùng tracefs trực tiếp: function profiler, function tracer, function_graph, tracepoint, kprobe, uprobe.', 'Dùng hwlat tracer và hist trigger.', 'Dùng front-end: trace-cmd, perf ftrace, perf-tools.'],
  doc=[('SP', 'Ch.14: Ftrace', 744, 789)],
  kt=[('Nền', [
        ('Khả năng của Ftrace; giao diện tracefs trong /sys/kernel/tracing.', 'SP 745; SP 747')]),
      ('Tracer và sự kiện', [
        ('Function profiler (đếm và thời gian theo hàm), function tracing.', 'SP 750; SP 752'),
        ('Tracepoint, kprobe, uprobe qua tracefs.', 'SP 756; SP 758; SP 761'),
        ('function_graph: cây gọi hàm có thời gian; hwlat phát hiện độ trễ phần cứng.', 'SP 763; SP 765'),
        ('Hist trigger: histogram tổng hợp ngay trong kernel.', 'SP 766')]),
      ('Front-end', [
        ('trace-cmd, perf ftrace, perf-tools (funccount, funcgraph, kprobe...).', 'SP 773; SP 780')])],
  hd=['`cd /sys/kernel/tracing; echo kv_get > set_ftrace_filter; echo function > current_tracer; cat trace | head`.', '`sudo trace-cmd record -p function_graph -g kv_put -- kvctl -k set a 1` rồi `trace-cmd report | head -80`.', 'Function profiler: `echo 1 > function_profile_enabled` với bộ lọc kv_*; đọc trace_stat.', 'Hist trigger trên `sched:sched_switch` theo prev_comm.'],
  lab=dict(ten='Một thao tác kvstore dưới kính hiển vi',
           buoc=['Dùng function_graph ghi lại toàn bộ đường đi của một `kvctl -k set` và một `get` từ entry_SYSCALL_64 tới hàm của bạn và quay về; đánh dấu phần nào tốn thời gian nhất.', 'Function profiler cho mọi hàm kv_* trong 10 giây bench: số lần gọi và thời gian trung bình.', 'So đường đi của `kvctl set` qua kvd (Unix socket: sendmsg, unix_stream_sendmsg, đánh thức thread, epoll) — ghi số hàm kernel mỗi bên.', 'Chạy hwlat tracer 30 giây trong máy ảo và ghi kết quả (độ trễ do hypervisor).', 'Đưa cây gọi hàm rút gọn vào BAOCAO.md.']),
  dat=['Hai cây gọi hàm (kvd và kvstore) cho cùng một thao tác.', 'Bảng function profiler cho kv_*.'],
  hoi=[('function_graph có chi phí cao không, dùng thế nào cho an toàn?', 'Rất cao nếu theo dõi mọi hàm; luôn lọc bằng set_graph_function hoặc set_ftrace_filter và chạy ngắn.'),
       ('Hist trigger hơn việc xuất mọi sự kiện ra người dùng ở đâu?', 'Tổng hợp ngay trong kernel nên chỉ chép kết quả cuối, chi phí thấp hơn nhiều với sự kiện tần suất cao.')],
  tk=[PERFTOOLS],
  sau='Bài cuối là BPF — công cụ hợp nhất khả năng của perf và Ftrace với lập trình được — và viết báo cáo hiệu năng hoàn chỉnh.'),

 dict(id='5.15', gio='5', t='BPF: BCC, bpftrace (one-liner và lập trình); tình huống nghiên cứu — tổng kết khoá học',
  noi='Từ Phần 4 bạn đã dùng bpftrace và các công cụ -bpfcc như hộp đen. Bài cuối học viết chương trình bpftrace của riêng mình, đọc một tình huống nghiên cứu thật, rồi hoàn thành báo cáo hiệu năng — dự án cuối của cả khoá.',
  mt=['Dùng các công cụ BCC chính và hiểu chúng hoạt động thế nào.', 'Viết one-liner và chương trình bpftrace: probe, biến, map, hàm, histogram.', 'Áp dụng toàn bộ phương pháp vào một tình huống và viết báo cáo hiệu năng.'],
  doc=[('SP', 'Ch.15: BPF (BCC, bpftrace)', 790, 821), ('SP', 'Ch.16: Case Study', 822, 833), ('SP', 'Appendix A: USE Method: Linux', 834, 839)],
  kt=[('BCC', [
        ('Cài đặt, bộ công cụ BCC theo tài nguyên, công cụ một mục đích và đa mục đích (trace, argdist, funccount, stackcount).', 'SP 792')]),
      ('bpftrace', [
        ('Cài đặt, công cụ có sẵn, one-liner.', 'SP 801; SP 802'),
        ('Lập trình: probe, biến (scratch, map), hàm dựng sẵn, histogram (hist, lhist), bộ lọc, stack (kstack, ustack).', 'SP 805'),
        ('Tham khảo cú pháp và tài liệu.', 'SP 813; SP 820')]),
      ('Tình huống và USE', [
        ('Một tình huống thật: “Unexplained Win” — phát biểu vấn đề, chiến lược, thống kê, cấu hình, PMC, phần mềm, tracing, kết luận.', 'SP 822'),
        ('Danh sách kiểm tra USE cho Linux theo từng thành phần.', 'SP 834')])],
  hd=['`sudo bpftrace -e \'tracepoint:syscalls:sys_enter_openat { printf("%s %s\\n", comm, str(args->filename)); }\'`.', '`sudo bpftrace -e \'kprobe:kv_get { @start[tid] = nsecs; } kretprobe:kv_get /@start[tid]/ { @us = hist((nsecs - @start[tid]) / 1000); delete(@start[tid]); }\'`.', '`sudo funccount-bpfcc "kv_*"`; `sudo stackcount-bpfcc -K kv_put`.', 'Đọc tình huống ở SP ch.16 và đối chiếu từng bước với phương pháp bài 5.1.'],
  lab=dict(ten='Hoàn thành báo cáo hiệu năng — dự án cuối khoá',
           buoc=['Viết `do/kvlat.bt`: histogram độ trễ của một thao tác end-to-end cho cả hai bản — kvd (uprobe vào hàm nhận và gửi trả lời) và kvstore (kprobe/kretprobe trên kv_get/kv_put, và tracepoint syscall write/read của kvctl).', 'Viết `do/kvwhy.bt`: đếm theo stack kernel các lý do kvd rời CPU (sched_switch với prev_state), so với kvstore.', 'Đối chiếu use.sh với Appendix A, thêm các mục còn thiếu.', 'Viết hoàn chỉnh BAOCAO.md theo cấu trúc SP ch.16: phát biểu vấn đề, phương pháp, kết quả (bảng, flame graph, histogram), phân tích nguyên nhân, ít nhất một thay đổi được kiểm chứng (vd pipelining, chế độ bền, RCU), khuyến nghị, giới hạn của phép đo.', 'Kiểm đủ ba tiêu chí của dự án Phần 5. Rồi đọc lại tiêu chí của Phần 1–4 và ghi những gì bạn sẽ làm khác nếu làm lại.']),
  dat=['Đạt cả ba tiêu chí dự án Phần 5.', 'Một người khác đọc BAOCAO.md và chạy lại được mọi số liệu chính.'],
  hoi=[('bpftrace và BCC khác nhau ở đâu, khi nào dùng cái nào?', 'bpftrace là ngôn ngữ cấp cao cho one-liner và script ngắn; BCC dùng Python/C cho công cụ phức tạp, có tham số và đầu ra tinh chỉnh.'),
       ('Vì sao BPF an toàn để chạy trên production hơn module kernel?', 'Chương trình BPF đi qua verifier: không vòng lặp vô hạn, không truy cập bộ nhớ tuỳ ý, chỉ gọi helper cho phép — không thể làm sập kernel như module.')],
  mr=['SP Appendix B–C: sar và các one-liner bpftrace (tr.840–847) — in ra làm phiếu tra cứu.', 'Đọc “BPF Performance Tools” (Gregg) nếu muốn đi sâu BPF; hoặc học libbpf/CO-RE để viết công cụ BPF bằng C.'],
  tk=[BPFTRACE, BCC, USE],
  sau='Kết thúc khoá học. Bạn đã đi từ dòng lệnh (Phần 1), vận hành máy chủ (Phần 2), lập trình hệ thống (Phần 3), bên trong kernel (Phần 4) tới đo và giải thích hiệu năng (Phần 5) — với bốn dự án nối nhau: baocao-may.sh → homelab → kvd → kvstore → báo cáo hiệu năng.'),
]

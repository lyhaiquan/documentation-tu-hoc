/* Sinh tự động bởi lap-khoa.py từ DAN-KHOA.md: đừng sửa tay. */
window.KHOA = [
 {
  "no": 1,
  "title": "Vào kernel: syscall, ngắt và thời gian",
  "read": "LKD ch5, ch7, ch8, ch11; TLPI ch3; xv6 ch3",
  "lessons": [
   {
    "id": "1.1",
    "title": "Lệnh `syscall` làm gì với CPU: đổi quyền, đổi stack, tra bảng",
    "star": false,
    "slug": "1-1-lenh-syscall.html",
    "lab": true
   },
   {
    "id": "1.2",
    "title": "vDSO: vì sao `clock_gettime` không cần vào kernel",
    "star": false,
    "slug": "1-2-vdso.html",
    "lab": true
   },
   {
    "id": "1.3",
    "title": "`copy_from_user`: vì sao kernel không được tin con trỏ của bạn",
    "star": false,
    "slug": "1-3-copy-from-user.html",
    "lab": true
   },
   {
    "id": "1.4",
    "title": "Ngắt phần cứng: card mạng gọi CPU thế nào, và vì sao handler không được ngủ",
    "star": false,
    "slug": "1-4-ngat-phan-cung.html",
    "lab": true
   },
   {
    "id": "1.5",
    "title": "Nửa trên và nửa dưới: vì sao `ksoftirqd` ăn hết một CPU",
    "star": false,
    "slug": "1-5-nua-tren-nua-duoi.html",
    "lab": true
   },
   {
    "id": "1.6",
    "title": "Tick, jiffies, hrtimer: vì sao ngủ 1 ms lại dậy muộn hơn",
    "star": false,
    "slug": "1-6-tick-jiffies-hrtimer.html",
    "lab": true
   }
  ]
 },
 {
  "no": 2,
  "title": "Tiến trình và tín hiệu",
  "read": "TLPI ch20–28, ch34; LKD ch3; OSTEP ch5",
  "lessons": [
   {
    "id": "2.1",
    "title": "`fork()` và copy-on-write: tiến trình 10 GB nhân đôi mà không cần thêm 10 GB",
    "star": false,
    "slug": "2-1-fork-copy-on-write.html",
    "lab": true
   },
   {
    "id": "2.2",
    "title": "`task_struct` và `clone`: thread khác tiến trình ở vài lá cờ",
    "star": false,
    "slug": "2-2-task-struct-clone.html",
    "lab": true
   },
   {
    "id": "2.3",
    "title": "`execve` bên trong: thay ruột tiến trình, thứ gì được giữ lại",
    "star": false,
    "slug": "2-3-execve.html",
    "lab": true
   },
   {
    "id": "2.4",
    "title": "Tự viết `ls | wc -l`: ống, `dup2`, và vì sao quên đóng một đầu là treo mãi",
    "star": false,
    "slug": "2-4-ong-dup2.html",
    "lab": true
   },
   {
    "id": "2.5",
    "title": "Tín hiệu được giao lúc nào: vì sao `printf` trong handler có thể treo chương trình",
    "star": false,
    "slug": "2-5-giao-tin-hieu.html",
    "lab": true
   },
   {
    "id": "2.6",
    "title": "`EINTR`, self-pipe và `signalfd`: đưa tín hiệu vào vòng lặp sự kiện",
    "star": false,
    "slug": "2-6-eintr-signalfd.html",
    "lab": true
   },
   {
    "id": "2.7",
    "title": "Nhóm tiến trình và phiên: vì sao Ctrl+C dừng cả ống lệnh",
    "star": false,
    "slug": "2-7-nhom-tien-trinh-phien.html",
    "lab": true
   }
  ]
 },
 {
  "no": 3,
  "title": "Bộ lập lịch",
  "read": "LKD ch4; OSTEP ch6–10; Systems Performance ch6",
  "lessons": [
   {
    "id": "3.1",
    "title": "Chuyển ngữ cảnh: kernel cất gì, nạp gì, và cái giá không thấy được",
    "star": false,
    "slug": "3-1-chuyen-ngu-canh.html",
    "lab": true
   },
   {
    "id": "3.2",
    "title": "Từ CFS tới EEVDF: chia một CPU cho công bằng",
    "star": false,
    "slug": "3-2-cfs-eevdf.html",
    "lab": true
   },
   {
    "id": "3.3",
    "title": "`nice` và trọng số: vì sao nice +5 chỉ còn một phần tư CPU",
    "star": false,
    "slug": "3-3-nice-trong-so.html",
    "lab": true
   },
   {
    "id": "3.4",
    "title": "Ngủ và đánh thức: vì sao tiến trình ở trạng thái D không chết với `kill -9`",
    "star": false,
    "slug": "3-4-ngu-danh-thuc.html",
    "lab": true
   },
   {
    "id": "3.5",
    "title": "Nhiều CPU: mỗi CPU một hàng đợi, cân bằng tải và ghim CPU",
    "star": false,
    "slug": "3-5-nhieu-cpu.html",
    "lab": true
   },
   {
    "id": "3.6",
    "title": "Realtime và đảo ngược ưu tiên: việc gấp phải chờ việc rảnh",
    "star": false,
    "slug": "3-6-dao-nguoc-uu-tien.html",
    "lab": true
   }
  ]
 },
 {
  "no": 4,
  "title": "Bộ nhớ",
  "read": "LKD ch12, ch15; OSTEP ch18–23; CSAPP ch9; TLPI ch7, ch49",
  "lessons": [
   {
    "id": "4.1",
    "title": "Bảng trang nhiều tầng và TLB: một lần đọc RAM hóa thành năm",
    "star": false,
    "slug": "4-1-bang-trang-tlb.html",
    "lab": true
   },
   {
    "id": "4.2",
    "title": "`mm_struct` và VMA: `mmap` thật ra chỉ ghi một dòng sổ",
    "star": false,
    "slug": "4-2-mm-vma.html",
    "lab": true
   },
   {
    "id": "4.3",
    "title": "Page fault: minor, major, và khi nào thành segfault",
    "star": false,
    "slug": "4-3-page-fault.html",
    "lab": true
   },
   {
    "id": "4.4",
    "title": "Bộ cấp phát buddy: còn nhiều RAM trống mà xin không được khối lớn",
    "star": false,
    "slug": "4-4-buddy.html",
    "lab": true
   },
   {
    "id": "4.5",
    "title": "Slab: cấp phát object nhỏ mà không vỡ vụn bộ nhớ",
    "star": false,
    "slug": "4-5-slab.html",
    "lab": true
   },
   {
    "id": "4.6",
    "title": "`malloc` bên trong: vì sao đã `free` mà RSS không giảm",
    "star": false,
    "slug": "4-6-malloc.html",
    "lab": true
   },
   {
    "id": "4.7",
    "title": "Thu hồi trang: LRU, `kswapd`, và lúc `malloc` của bạn phải tự dọn RAM",
    "star": false,
    "slug": "4-7-thu-hoi-trang.html",
    "lab": true
   },
   {
    "id": "4.8",
    "title": "`kmalloc`, `vmalloc` và cờ GFP: xin bộ nhớ khi không được phép ngủ",
    "star": false,
    "slug": "4-8-kmalloc-vmalloc-gfp.html",
    "lab": true
   }
  ]
 },
 {
  "no": 5,
  "title": "Đồng bộ",
  "read": "LKD ch9, ch10; OSTEP ch26–32; TLPI ch30",
  "lessons": [
   {
    "id": "5.1",
    "title": "`counter++` là ba lệnh máy: race, atomic và CAS",
    "star": false,
    "slug": "5-1-race-atomic-cas.html",
    "lab": true
   },
   {
    "id": "5.2",
    "title": "Spinlock: từ test-and-set tới ticket lock và khóa xếp hàng",
    "star": false,
    "slug": "5-2-spinlock.html",
    "lab": true
   },
   {
    "id": "5.3",
    "title": "Mutex và futex: không ai tranh thì không vào kernel",
    "star": false,
    "slug": "5-3-mutex-futex.html",
    "lab": true
   },
   {
    "id": "5.4",
    "title": "Biến điều kiện: vì sao phải `while` chứ không `if`",
    "star": false,
    "slug": "5-4-bien-dieu-kien.html",
    "lab": true
   },
   {
    "id": "5.5",
    "title": "Deadlock và lockdep: bắt lỗi khóa trước khi nó xảy ra",
    "star": false,
    "slug": "5-5-deadlock-lockdep.html",
    "lab": true
   },
   {
    "id": "5.6",
    "title": "Rào bộ nhớ: hai CPU nhìn thấy hai thứ tự ghi khác nhau",
    "star": false,
    "slug": "5-6-rao-bo-nho.html",
    "lab": true
   },
   {
    "id": "5.7",
    "title": "RCU: đọc không cần khóa, xóa phải đợi",
    "star": false,
    "slug": "5-7-rcu.html",
    "lab": true
   }
  ]
 },
 {
  "no": 6,
  "title": "File và đĩa",
  "read": "LKD ch13, ch14, ch16; OSTEP ch39–43; TLPI ch5, ch14, ch18; xv6 ch6",
  "lessons": [
   {
    "id": "6.1",
    "title": "VFS: vì sao `read()` đọc được cả file, socket và `/proc`",
    "star": false,
    "slug": "6-1-vfs.html",
    "lab": true
   },
   {
    "id": "6.2",
    "title": "fd, file đang mở, inode: vì sao cha và con sau `fork` dùng chung vị trí đọc",
    "star": false,
    "slug": "6-2-fd-file-inode.html",
    "lab": true
   },
   {
    "id": "6.3",
    "title": "Inode và liên kết: xóa file log rồi mà đĩa vẫn đầy",
    "star": false,
    "slug": "6-3-inode-lien-ket.html",
    "lab": true
   },
   {
    "id": "6.4",
    "title": "Dentry cache: đi từ `/` tới file mà không đọc đĩa",
    "star": false,
    "slug": "6-4-dentry-cache.html",
    "lab": true
   },
   {
    "id": "6.5",
    "title": "Journal: mất điện giữa chừng mà hệ thống file không hỏng",
    "star": false,
    "slug": "6-5-journal.html",
    "lab": true
   },
   {
    "id": "6.6",
    "title": "Block layer: từ `bio` tới đĩa, gộp và xếp lại yêu cầu",
    "star": false,
    "slug": "6-6-block-layer.html",
    "lab": true
   },
   {
    "id": "6.7",
    "title": "Tự viết một hệ thống file nhỏ: superblock, bitmap, inode, thư mục",
    "star": false,
    "slug": "6-7-tu-viet-he-thong-file.html",
    "lab": true
   }
  ]
 },
 {
  "no": 7,
  "title": "IPC và mạng trong kernel",
  "read": "TLPI ch43–54, ch57, ch61, ch63; Systems Performance ch10",
  "lessons": [
   {
    "id": "7.1",
    "title": "Ống bên trong: vòng đệm, `PIPE_BUF`, và lúc `write` bị chặn",
    "star": false,
    "slug": "7-1-ong-ben-trong.html",
    "lab": true
   },
   {
    "id": "7.2",
    "title": "Bộ nhớ chia sẻ và semaphore: IPC nhanh nhất cũng dễ sai nhất",
    "star": false,
    "slug": "7-2-bo-nho-chia-se.html",
    "lab": true
   },
   {
    "id": "7.3",
    "title": "Unix socket: gửi file descriptor sang tiến trình khác",
    "star": false,
    "slug": "7-3-unix-socket-gui-fd.html",
    "lab": true
   },
   {
    "id": "7.4",
    "title": "Đường đi của một gói tin nhận: DMA, NAPI, `sk_buff`, tới `recv()`",
    "star": false,
    "slug": "7-4-goi-tin-nhan.html",
    "lab": true
   },
   {
    "id": "7.5",
    "title": "`epoll` bên trong: danh sách sẵn sàng, level-triggered và edge-triggered",
    "star": false,
    "slug": "7-5-epoll-ben-trong.html",
    "lab": true
   },
   {
    "id": "7.6",
    "title": "`sendfile` và `splice`: gửi file mà không chép qua user space",
    "star": false,
    "slug": "7-6-sendfile-splice.html",
    "lab": true
   }
  ]
 },
 {
  "no": 8,
  "title": "Module, cách ly và quan sát",
  "read": "LKP ch4–5; LKP Part 2 ch1–2; LKD ch17–18; Container Security ch3–4; Systems Performance ch13–15",
  "lessons": [
   {
    "id": "8.1",
    "title": "Module kernel đầu tiên: nạp code vào kernel đang chạy, và vì sao gỡ không ra",
    "star": false,
    "slug": "8-1-module-dau-tien.html",
    "lab": true
   },
   {
    "id": "8.2",
    "title": "Thiết bị ký tự: tự làm `/dev/kvstore`",
    "star": false,
    "slug": "8-2-thiet-bi-ky-tu.html",
    "lab": true
   },
   {
    "id": "8.3",
    "title": "procfs, sysfs, `ioctl`: chọn cửa nào để nói chuyện với kernel",
    "star": false,
    "slug": "8-3-procfs-sysfs-ioctl.html",
    "lab": true
   },
   {
    "id": "8.4",
    "title": "Namespace: tự dựng container từ `clone` và `pivot_root`",
    "star": false,
    "slug": "8-4-namespace-container.html",
    "lab": true
   },
   {
    "id": "8.5",
    "title": "cgroup v2: vì sao còn CPU rảnh mà container vẫn bị kìm",
    "star": false,
    "slug": "8-5-cgroup-v2.html",
    "lab": true
   },
   {
    "id": "8.6",
    "title": "kprobe, ftrace và eBPF: gắn code vào kernel mà không làm nó sập",
    "star": false,
    "slug": "8-6-kprobe-ftrace-ebpf.html",
    "lab": true
   },
   {
    "id": "8.7",
    "title": "Đọc Oops và KASAN: tìm dòng code làm sập kernel",
    "star": false,
    "slug": "8-7-oops-kasan.html",
    "lab": true
   }
  ]
 }
];

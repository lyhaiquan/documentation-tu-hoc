# Khóa "Lập trình hệ thống và kernel"

Mỗi bài trả lời một câu hỏi thật ("vì sao…", "chuyện gì xảy ra khi…") theo cùng khuôn với khóa `thuc-chien/`:

1. Vấn đề, kèm animation kể lại cả quá trình
2. Giải pháp ban đầu
3. Giải pháp nâng cao (nếu có)
4. Cơ chế chi tiết
5. Lab: viết code ngay trên web trên mô hình thu nhỏ, kèm phần làm lại trên Linux thật (C, `strace`, module)
6. Code, rồi Đọc sâu: sách trong `sach/`, mở thẳng PDF trên ổ

**Quy mô:** 8 phần, 54 bài.

**Quan hệ với các khóa khác:**

- `khoa-hoc-linux.html` Phần 3 và 4 là khóa học bằng chữ, có dự án thật `kvd` (C) và `kvstore` (module kernel). Khóa này cho **thấy** cơ chế phía sau các bài đó, không thay phần thực hành trên máy ảo.
- `thuc-chien/` Phần 1–3 nhìn hệ điều hành từ phía ứng dụng. Chỗ nào bên đó đã giải thích thì dẫn sang, không dạy lại.

**Phiên bản kernel:** sách *Linux Kernel Development* viết cho 2.6.34, *Linux Kernel Programming* cho 6.1. Khái niệm vẫn đúng, chi tiết đã đổi thì bài phải nói rõ.

---

## Phần 1. Vào kernel: syscall, ngắt và thời gian (6 bài)
*Đọc sâu: LKD ch5, ch7, ch8, ch11; TLPI ch3; xv6 ch3*

1. Lệnh `syscall` làm gì với CPU: đổi quyền, đổi stack, tra bảng
2. vDSO: vì sao `clock_gettime` không cần vào kernel
3. `copy_from_user`: vì sao kernel không được tin con trỏ của bạn
4. Ngắt phần cứng: card mạng gọi CPU thế nào, và vì sao handler không được ngủ
5. Nửa trên và nửa dưới: vì sao `ksoftirqd` ăn hết một CPU
6. Tick, jiffies, hrtimer: vì sao ngủ 1 ms lại dậy muộn hơn

## Phần 2. Tiến trình và tín hiệu (7 bài)
*Đọc sâu: TLPI ch20–28, ch34; LKD ch3; OSTEP ch5*

1. `fork()` và copy-on-write: tiến trình 10 GB nhân đôi mà không cần thêm 10 GB
2. `task_struct` và `clone`: thread khác tiến trình ở vài lá cờ
3. `execve` bên trong: thay ruột tiến trình, thứ gì được giữ lại
4. Tự viết `ls | wc -l`: ống, `dup2`, và vì sao quên đóng một đầu là treo mãi
5. Tín hiệu được giao lúc nào: vì sao `printf` trong handler có thể treo chương trình
6. `EINTR`, self-pipe và `signalfd`: đưa tín hiệu vào vòng lặp sự kiện
7. Nhóm tiến trình và phiên: vì sao Ctrl+C dừng cả ống lệnh

## Phần 3. Bộ lập lịch (6 bài)
*Đọc sâu: LKD ch4; OSTEP ch6–10; Systems Performance ch6*

1. Chuyển ngữ cảnh: kernel cất gì, nạp gì, và cái giá không thấy được
2. Từ CFS tới EEVDF: chia một CPU cho công bằng
3. `nice` và trọng số: vì sao nice +5 chỉ còn một phần tư CPU
4. Ngủ và đánh thức: vì sao tiến trình ở trạng thái D không chết với `kill -9`
5. Nhiều CPU: mỗi CPU một hàng đợi, cân bằng tải và ghim CPU
6. Realtime và đảo ngược ưu tiên: việc gấp phải chờ việc rảnh

## Phần 4. Bộ nhớ (8 bài)
*Đọc sâu: LKD ch12, ch15; OSTEP ch18–23; CSAPP ch9; TLPI ch7, ch49*

1. Bảng trang nhiều tầng và TLB: một lần đọc RAM hóa thành năm
2. `mm_struct` và VMA: `mmap` thật ra chỉ ghi một dòng sổ
3. Page fault: minor, major, và khi nào thành segfault
4. Bộ cấp phát buddy: còn nhiều RAM trống mà xin không được khối lớn
5. Slab: cấp phát object nhỏ mà không vỡ vụn bộ nhớ
6. `malloc` bên trong: vì sao đã `free` mà RSS không giảm
7. Thu hồi trang: LRU, `kswapd`, và lúc `malloc` của bạn phải tự dọn RAM
8. `kmalloc`, `vmalloc` và cờ GFP: xin bộ nhớ khi không được phép ngủ

## Phần 5. Đồng bộ (7 bài)
*Đọc sâu: LKD ch9, ch10; OSTEP ch26–32; TLPI ch30*

1. `counter++` là ba lệnh máy: race, atomic và CAS
2. Spinlock: từ test-and-set tới ticket lock và khóa xếp hàng
3. Mutex và futex: không ai tranh thì không vào kernel
4. Biến điều kiện: vì sao phải `while` chứ không `if`
5. Deadlock và lockdep: bắt lỗi khóa trước khi nó xảy ra
6. Rào bộ nhớ: hai CPU nhìn thấy hai thứ tự ghi khác nhau
7. RCU: đọc không cần khóa, xóa phải đợi

## Phần 6. File và đĩa (7 bài)
*Đọc sâu: LKD ch13, ch14, ch16; OSTEP ch39–43; TLPI ch5, ch14, ch18; xv6 ch6*

1. VFS: vì sao `read()` đọc được cả file, socket và `/proc`
2. fd, file đang mở, inode: vì sao cha và con sau `fork` dùng chung vị trí đọc
3. Inode và liên kết: xóa file log rồi mà đĩa vẫn đầy
4. Dentry cache: đi từ `/` tới file mà không đọc đĩa
5. Journal: mất điện giữa chừng mà hệ thống file không hỏng
6. Block layer: từ `bio` tới đĩa, gộp và xếp lại yêu cầu
7. Tự viết một hệ thống file nhỏ: superblock, bitmap, inode, thư mục

## Phần 7. IPC và mạng trong kernel (6 bài)
*Đọc sâu: TLPI ch43–54, ch57, ch61, ch63; Systems Performance ch10*

1. Ống bên trong: vòng đệm, `PIPE_BUF`, và lúc `write` bị chặn
2. Bộ nhớ chia sẻ và semaphore: IPC nhanh nhất cũng dễ sai nhất
3. Unix socket: gửi file descriptor sang tiến trình khác
4. Đường đi của một gói tin nhận: DMA, NAPI, `sk_buff`, tới `recv()`
5. `epoll` bên trong: danh sách sẵn sàng, level-triggered và edge-triggered
6. `sendfile` và `splice`: gửi file mà không chép qua user space

## Phần 8. Module, cách ly và quan sát (7 bài)
*Đọc sâu: LKP ch4–5; LKP Part 2 ch1–2; LKD ch17–18; Container Security ch3–4; Systems Performance ch13–15*

1. Module kernel đầu tiên: nạp code vào kernel đang chạy, và vì sao gỡ không ra
2. Thiết bị ký tự: tự làm `/dev/kvstore`
3. procfs, sysfs, `ioctl`: chọn cửa nào để nói chuyện với kernel
4. Namespace: tự dựng container từ `clone` và `pivot_root`
5. cgroup v2: vì sao còn CPU rảnh mà container vẫn bị kìm
6. kprobe, ftrace và eBPF: gắn code vào kernel mà không làm nó sập
7. Đọc Oops và KASAN: tìm dòng code làm sập kernel

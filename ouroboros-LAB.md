# Ouroboros — Bộ lab học trước khi xây

> Bản 18/12/2026 (38 bài, bảy nhóm; thêm A8, A9, B4, C5, C6, nhóm F và nhóm G; sửa A1, A3, A6, B1, C1, C2, C3, E2; nhóm E và F chuyển thành tùy chọn). Mỗi lab là một chương trình nhỏ, thường 100–300 dòng, để học **một cơ chế** cho thật hiểu.
> Làm xong lab thì viết phần thật của dự án, lúc đó bạn đã biết mình đang làm gì.
> Lab không thay checklist trong `ouroboros-PROGRESS.md`: checklist là **xây thật**, lab là **tập trước**.

## Cách dùng bộ lab này

![Hình 1. Bản đồ lab: 7 nhóm, mỗi nhóm dẫn vào một phần của dự án.](hinh-ouroboros/6-ban-do-lab.png)

**Mỗi lab có 6 phần:**

| Phần | Nội dung |
|---|---|
| Mục tiêu | Hiểu được gì sau bài này |
| Đọc trước | Chương sách cần đọc, đều có trong `sach/` |
| Đề bài | Các bước phải làm |
| Kiểm tra | Cách tự chứng minh là mình làm đúng. Chưa qua phần này thì chưa xong |
| Câu hỏi | Trả lời bằng lời của mình, ghi vào `NOTES.md` của lab |
| Áp dụng vào dự án | Bài này phục vụ thành phần nào, tuần nào |

**Năm luật:**

1. **Lab nằm trong repo dự án, thư mục `labs/`**, mỗi bài một thư mục, ví dụ `labs/A1-fsync/`. Mỗi thư mục có `README.md` (đề bài), code, test, và `NOTES.md` (số đo, câu trả lời, chỗ bí).
2. **Code lab là code để vứt.** Không bê nguyên sang dự án. Khi xây phần thật thì viết lại cho sạch, lúc đó bạn đã hiểu nên viết nhanh hơn nhiều. Ngoại lệ là bộ test và các bản fake ở nhóm D, giữ lại được.
3. **Đo bằng số, không đo bằng cảm giác.** Bài nào có chữ "đo" thì `NOTES.md` phải có bảng số.
4. **Bí quá 45 phút thì ghi lại chỗ bí** vào `NOTES.md` rồi mới đi tìm đáp án. Đọc đáp án xong thì đóng lại và tự gõ lại.
5. **Không cần làm hết theo thứ tự.** Các làn core, nhóm, tích hợp và giao hàng chạy song song được; hai làn AI (nhóm E, F) là tùy chọn. Thứ tự gợi ý ở mục cuối.

**Ký hiệu độ khó:** ★ dễ (2–4 giờ) · ★★ vừa (4–8 giờ) · ★★★ khó (8–15 giờ).

## Nhóm A — Lưu trữ (C · phục vụ `ouro-store`, Phase 1–2)

### A1. Ghi xuống đĩa thật sự nghĩa là gì ★

**Mục tiêu:** hiểu vì sao `write()` xong chưa chắc đã có dữ liệu trên đĩa, `fsync` tốn bao nhiêu, và cách phát hiện bản ghi bị ghi dở.

**Đọc trước:** TLPI Ch13 (I/O buffering); OSTEP Ch42 (crash consistency); CSAPP Ch10.

**Đề bài:**
1. Viết `appender`: ghi 100.000 bản ghi vào cuối một file. Mỗi bản ghi có dạng `[độ dài 4 byte][CRC32 4 byte][dữ liệu]`, trong đó CRC tính trên **cả trường độ dài lẫn dữ liệu**.
2. Làm ba chế độ: không `fsync`; `fsync` sau mỗi bản ghi; `fsync` sau mỗi 100 bản ghi (group commit). Đo số bản ghi/giây của từng chế độ.
3. Viết `reader`: đọc lại từ đầu file, kiểm CRC. Phân biệt hai trường hợp: bản ghi hỏng nằm **ở đuôi file** (ghi dở lúc sập) thì cắt bỏ phần đuôi và báo đã cắt bao nhiêu byte; bản ghi hỏng mà **sau nó vẫn còn bản ghi hợp lệ** thì đó là hỏng dữ liệu thật, phải báo lỗi và dừng, không được cắt.
4. Thử hai kiểu "chết": `kill -9` tiến trình đang ghi, và (trong máy ảo) mất điện giả bằng `echo b > /proc/sysrq-trigger`. Kiểu thứ hai cần bật trước `echo 1 > /proc/sys/kernel/sysrq`. Trước khi thử, kiểm đĩa ảo của máy ảo **không** đặt chế độ cache bỏ qua flush (với QEMU/libvirt là `cache=unsafe`); nên dùng `cache=none` hoặc `cache=writethrough`.

**Kiểm tra:**
- Có bảng ba chế độ với số bản ghi/giây, ghi kèm loại ổ và chế độ cache của đĩa ảo.
- Sau `kill -9`, chế độ không `fsync` có mất bản ghi không? Giải thích được vì sao (gợi ý: dữ liệu vẫn nằm trong page cache của kernel).
- Sau khi mất điện giả: ghi lại chế độ nào mất bản ghi; không bản ghi nào đã được xác nhận (in ra sau `fsync`) được phép mất.
- `reader` không bao giờ trả về một bản ghi hỏng.
- Sửa tay một byte ở giữa file thì `reader` báo lỗi hỏng dữ liệu chứ không lặng lẽ cắt mất nửa sau của file.

**Câu hỏi:** Vì sao `kill -9` không làm mất dữ liệu đã `write()`, còn mất điện thì có? Tạo file mới xong thì có cần `fsync` cả thư mục chứa nó không? Vì sao?

**Áp dụng vào dự án:** định dạng bản ghi của `wal.c`; câu hỏi thiết kế số 3 trong SPEC (`fsync` mỗi commit hay group commit); cổng ra Phase 1.

### A2. Kho key-value bằng một file log ★★

**Mục tiêu:** xây kho dữ liệu đơn giản nhất có thể, để thấy vì sao về sau cần B-Tree và LSM.

**Đọc trước:** DDIA Ch3 (phần hash index); Database Internals Ch7 (đọc lướt).

**Đề bài:**
1. `put(key, value)`: ghi một bản ghi vào cuối file log (dùng lại định dạng A1). Bản ghi xóa là một bản ghi đặc biệt (tombstone).
2. Trong RAM giữ một bảng băm `key → vị trí trong file`. `get` tra bảng rồi đọc đúng một lần từ đĩa.
3. Khởi động lại thì đọc lại toàn bộ log để dựng lại bảng băm.
4. `compact()`: ghi ra file mới chỉ chứa giá trị mới nhất của mỗi key, rồi đổi tên đè lên file cũ một cách an toàn (`rename` là thao tác nguyên tử).

**Kiểm tra:**
- So với một `map` chạy song song trong test: 100.000 thao tác ngẫu nhiên (put, get, del), kết quả luôn khớp.
- Đo thời gian khởi động với 1 triệu key, trước và sau `compact`.
- `kill -9` giữa lúc đang `compact` rồi mở lại: không mất key nào.

**Câu hỏi:** kho này yếu ở đâu? (Gợi ý: RAM phải chứa hết các key; không quét được theo khoảng key.) B-Tree và LSM sửa điểm yếu nào?

**Áp dụng vào dự án:** đây chính là "Nấc 0–1" trong `KIEN-TRUC.md`; là tiền thân của `lsm.c`.

### A3. Slotted page ★★

**Mục tiêu:** hiểu cách một trang 4 KB chứa nhiều bản ghi có độ dài khác nhau.

**Đọc trước:** Database Internals Ch3; PostgreSQL 14 Internals (phần cấu trúc trang).

**Đề bài:**
1. Trang 4096 byte: header (số slot, chỗ trống bắt đầu ở đâu, checksum), mảng slot mọc từ đầu trang, dữ liệu mọc từ cuối trang.
2. Cài `insert` (trả về số slot), `get(slot)`, `delete(slot)`, `compact()` (dồn dữ liệu để gom chỗ trống, số slot giữ nguyên).
3. Ghi và đọc trang từ file bằng `pread`, `pwrite`, có kiểm checksum.

**Kiểm tra:**
- Test ngẫu nhiên 1 triệu thao tác so với mô hình trong RAM; sau mỗi thao tác kiểm: không hai bản ghi đè nhau, và `header + mảng slot + dữ liệu đang dùng + chỗ trống liền mạch + chỗ trống phân mảnh = 4096`.
- Sửa tay một byte trong file thì đọc lại phải báo lỗi checksum.

**Câu hỏi:** Vì sao `delete` không xóa ngay số slot? Trang 16 KB thì được gì, mất gì?

**Áp dụng vào dự án:** `page.c`, tuần 6–7; câu hỏi thiết kế "page size bao nhiêu".

### A4. B+Tree trong RAM, rồi kiểm bất biến ★★★

**Mục tiêu:** hiểu split, merge, rebalance trước khi phải lo chuyện đĩa.

**Đọc trước:** Database Internals Ch2, Ch4.

**Đề bài:**
1. Viết B+Tree trong RAM với bậc nhỏ (tối đa 4 key mỗi nút) để split xảy ra liên tục.
2. Cài `insert`, `get`, `delete` (có merge và mượn key từ nút anh em), `scan(from, to)` đi theo liên kết giữa các lá.
3. Viết hàm `check()` kiểm mọi bất biến: các key trong nút có thứ tự, mọi lá ở cùng độ sâu, nút không quá đầy và không quá vơi (trừ gốc).
4. Viết hàm in cây ra màn hình để nhìn được split xảy ra thế nào.

**Kiểm tra:** 1 triệu thao tác ngẫu nhiên, gọi `check()` sau **mỗi** thao tác, so kết quả với một `map` đã sắp xếp. `scan` trả đúng thứ tự.

**Câu hỏi:** khi đưa xuống đĩa, mỗi nút là một trang A3. Lúc split, cần ghi những trang nào, theo thứ tự nào, để mất điện giữa chừng không làm hỏng cây?

**Áp dụng vào dự án:** `btree.c`, tuần 8–10.

### A5. Mô phỏng buffer pool ★

**Mục tiêu:** thấy bằng số vì sao chính sách thay trang quan trọng.

**Đọc trước:** OSTEP Ch21–22.

**Đề bài:**
1. Bộ mô phỏng nhận một chuỗi số trang được truy cập và kích thước cache, trả về tỷ lệ trúng cache.
2. Cài ba chính sách: FIFO, LRU, CLOCK.
3. Sinh ba kiểu truy cập: quét tuần tự một lần; lặp vòng qua số trang lớn hơn cache một chút; phân bố lệch (vài trang được truy cập rất nhiều).

**Kiểm tra:** bảng 3 chính sách × 3 kiểu truy cập. Tìm được trường hợp LRU tệ hơn hẳn mong đợi (vòng lặp lớn hơn cache).

**Câu hỏi:** vì sao các DB thật thường dùng CLOCK chứ không phải LRU chính xác?

**Áp dụng vào dự án:** `bufpool.c`, tuần 11 (chính là "nhiệm vụ phụ" trong `PROGRESS.md`).

### A6. WAL và khôi phục sau khi sập ★★★

**Mục tiêu:** hiểu trọn vòng ghi nhật ký → checkpoint → khôi phục, và tự viết được bài test tra tấn.

**Đọc trước:** Database Internals Ch5; OSTEP Ch42; PostgreSQL 14 Internals (phần WAL).

**Đề bài:**
1. Kho key-value trong RAM. Mọi thay đổi ghi vào WAL trước (mỗi bản ghi có LSN tăng dần), rồi mới sửa `map`.
2. `checkpoint()`: ghi toàn bộ `map` ra snapshot kèm LSN cuối, `fsync`, `rename` nguyên tử, rồi cắt WAL.
3. Khởi động: nạp snapshot, phát lại các bản ghi WAL có LSN lớn hơn LSN của snapshot.
4. Bộ tra tấn: cha `fork` ra con; con ghi key liên tục và báo "đã xác nhận k" qua pipe sau mỗi `fsync`; cha `kill -9` con ngẫu nhiên, mở lại kho, kiểm mọi key đã xác nhận đều còn. Lặp 1000 lần.

**Kiểm tra:**
- 1000 vòng tra tấn không lỗi, kể cả khi bị giết đúng lúc đang checkpoint.
- Thêm vài vòng mất điện giả trong máy ảo như A1.

**Câu hỏi:** Snapshot đã ghi xong nhưng WAL chưa kịp cắt thì sao? Phát lại một bản ghi hai lần có sao không? (Đây là tính idempotent, sẽ gặp lại ở A8 và nhóm D.)

**Áp dụng vào dự án:** `wal.c`, tuần 12; bộ tra tấn dùng thẳng cho cổng ra Phase 1 ("1000 lần `kill -9`"). Phần khôi phục trên trang của `recovery.c` xem A8.

### A7. Đa luồng: khóa, race và thread pool ★★

**Mục tiêu:** tự gây ra race, nhìn ThreadSanitizer bắt nó, rồi sửa.

**Đọc trước:** OSTEP Ch26–31; TLPI Ch29–30.

**Đề bài:**
1. Bọc kho A2 cho nhiều luồng dùng chung. Bản 1 cố tình không khóa. Bản 2 dùng một mutex. Bản 3 dùng `pthread_rwlock` (nhiều người đọc, một người ghi).
2. Chạy bản 1 với `-fsanitize=thread` và đọc báo cáo.
3. Viết thread pool có hàng đợi giới hạn: hàng đầy thì người gửi phải chờ (backpressure).
4. Đo throughput của bản 2 và bản 3 với 1, 2, 4, 8 luồng, tỷ lệ đọc/ghi 90/10 và 50/50.

**Kiểm tra:** TSan báo lỗi ở bản 1 và sạch ở bản 2, 3; có bảng throughput; thread pool tắt êm (xử lý nốt việc đang có rồi mới thoát).

**Câu hỏi:** khi nào rwlock lại chậm hơn mutex?

**Áp dụng vào dự án:** Phase 2 (`ouro-store` chạy đa luồng, thread pool, ThreadSanitizer sạch).

### A8. Khôi phục theo trang: page LSN, WAL trước trang, torn page ★★★

**Mục tiêu:** ghép trang, buffer pool và WAL thành một cơ chế khôi phục thật: page LSN, luật "WAL trước trang", và chống torn page.

**Đọc trước:** Database Internals Ch5 (Buffer Management, Recovery, ARIES); PostgreSQL 14 Internals (WAL Structure, Checkpoint, Recovery).

**Đề bài:**
1. Ghép trang A3, buffer pool A5 (giờ là thật: pin/unpin, cờ bẩn, thay trang CLOCK) và WAL A6. Bản ghi WAL có dạng "trang P, slot S, giá trị mới" kèm LSN. Header mỗi trang có thêm trường `page_lsn`.
2. Sửa một bản ghi: ghi WAL → sửa trang trong buffer pool → đặt `page_lsn = LSN`, đánh dấu bẩn. Không ghi trang xuống đĩa ở bước này.
3. Khi buffer pool phải đẩy một trang bẩn: gọi `wal_flush(page_lsn)` trước, rồi mới `pwrite` trang.
4. Checkpoint: ghi bản ghi checkpoint, đẩy mọi trang bẩn, `fsync` file dữ liệu, rồi ghi điểm bắt đầu redo vào một file control nhỏ (ghi file mới, `fsync`, `rename`).
5. Khôi phục: đọc file control, phát lại WAL từ điểm redo; với mỗi bản ghi, đọc trang, chỉ áp nếu `LSN > page_lsn`.
6. Torn page: lần sửa đầu tiên của một trang sau mỗi checkpoint thì ghi cả ảnh trang (full page image) vào WAL. Khi khôi phục, gặp ảnh trang thì chép đè cả trang rồi mới áp tiếp. Để thử, cho hàm ghi trang một chế độ "chỉ ghi 2048 byte đầu rồi tự `kill -9`".

**Kiểm tra:**
- Bộ tra tấn của A6 chạy 1000 vòng trên engine này, với buffer pool rất nhỏ (ví dụ 8 trang) để trang bẩn bị đẩy ra liên tục.
- Cố tình bỏ luật "WAL trước trang" thì bộ tra tấn phải bắt được lỗi.
- Torn write giả lập: có full page image thì khôi phục đúng; tắt nó thì checksum trang báo hỏng và test chỉ ra được trang nào.
- Sập ngay giữa lúc đang khôi phục rồi khôi phục lại: kết quả giống hệt lần khôi phục trọn vẹn.

**Câu hỏi:** Vì sao bản ghi WAL chỉ được áp khi `LSN > page_lsn`? Vì sao sau mỗi checkpoint phải ghi lại full page image? Nếu trang của một transaction chưa commit đã bị đẩy xuống đĩa thì cần thêm gì để khôi phục đúng? (Gợi ý: undo, ARIES, chính sách steal.)

**Áp dụng vào dự án:** `bufpool.c` và `recovery.c`, tuần 11–13; mục "phát hiện torn page" và cổng ra Phase 1 trong `PROGRESS.md`.

### A9. Tiến trình, tín hiệu và tắt êm ★★

**Mục tiêu:** viết một dịch vụ biết quản lý tiến trình con và tắt êm khi nhận SIGTERM, không mất dữ liệu đã hứa.

**Đọc trước:** TLPI Ch20–22 (tín hiệu, `signalfd`), Ch26 (theo dõi tiến trình con), Ch63.5.2 (self-pipe); UNP Ch5.9, Ch5.13.

**Đề bài:**
1. Viết `supervisor`: `fork` N worker (mỗi worker là server echo B1 hoặc kho A2). Worker chết bất thường thì supervisor tạo lại.
2. Xử lý SIGCHLD bằng vòng `waitpid(-1, &st, WNOHANG)` cho tới khi hết con đã chết.
3. Không làm việc trong handler: handler chỉ ghi 1 byte vào một pipe (self-pipe); vòng `epoll` chính đọc pipe rồi mới xử lý. Làm bản thứ hai bằng `signalfd` và so sánh.
4. SIGTERM ở supervisor: ngừng tạo worker, gửi SIGTERM cho mọi worker, chờ tối đa 10 giây, còn ai thì SIGKILL. SIGTERM ở worker: ngừng `accept`, làm nốt request đang có, `fsync`, thoát mã 0.
5. SIGHUP: đọc lại file cấu hình (số worker) rồi tăng hoặc giảm cho khớp.
6. Bỏ qua SIGPIPE (hoặc gửi bằng `MSG_NOSIGNAL`) để client đóng ngang không giết worker.

**Kiểm tra:**
- `kill -9` một worker thì supervisor tạo lại trong 1 giây; sau 10.000 lần tạo/chết, `ps` không còn tiến trình `<defunct>`.
- `kill -TERM` supervisor khi đang có tải: mọi request đã nhận đều được trả lời, không bản ghi nào đã xác nhận bị mất, toàn bộ thoát trong 10 giây.
- Client đóng kết nối giữa chừng 1000 lần: không worker nào chết.
- `strace -f` cho thấy handler chỉ gọi `write`.

**Câu hỏi:** Vì sao 5 tiến trình con chết cùng lúc mà có thể chỉ nhận một SIGCHLD? Vì sao container dùng tiến trình PID 1 tự viết thường mất 10 giây mới dừng khi `docker stop`?

**Áp dụng vào dự án:** Phase 2 (TLPI Ch20–26, Ch44 trong lịch đọc); tắt êm cho `ouro-store` và `ouro-net`; tiến trình init (PID 1) của `ouro-run` ở Phase 6.

## Nhóm B — Mạng (C rồi Go · phục vụ `ouro-net`, Phase 3–4)

### B1. Một server, bốn kiến trúc ★★★

**Mục tiêu:** thấy bằng số vì sao server hiện đại dùng event loop.

**Đọc trước:** UNP Ch1–6, Ch30; TLPI Ch56–61, Ch63.

**Đề bài:**
1. Server echo, bốn bản: lần lượt từng client; `fork` mỗi kết nối; mỗi kết nối một luồng; `epoll` + event loop.
2. Client tải: mở N kết nối. Phần đo throughput tối đa thì mỗi kết nối gửi liên tục. Phần đo độ trễ thì gửi **theo lịch cố định** (ví dụ tổng 20.000 request/giây), và tính độ trễ từ **thời điểm lẽ ra phải gửi** chứ không phải thời điểm gửi thật.
3. Chạy client trên một máy (hoặc máy ảo) khác với server, để hai bên không tranh CPU.
4. Tăng N từ 10 lên 10.000.

**Kiểm tra:**
- Bảng bốn bản × số kết nối: throughput, p50, p99, RAM.
- Ghi mỗi bản chết ở bao nhiêu kết nối và vì sao (hết tiến trình, hết bộ nhớ stack, hết file descriptor).
- Có một lần đo p99 hai kiểu (gửi liên tục và gửi theo lịch) ở cùng mức tải, và giải thích được vì sao hai số khác nhau.

**Câu hỏi:** `epoll` ở chế độ edge-triggered thì bắt buộc phải đọc tới `EAGAIN`. Vì sao?

**Áp dụng vào dự án:** Phase 3 gần như chính là bài này phóng to. Bản lab giúp bạn biết trước sẽ gặp gì.

### B2. Đóng khung gói tin và đọc không trọn gói ★★

**Mục tiêu:** hiểu TCP là dòng byte chứ không phải dòng gói tin.

**Đọc trước:** UNP Ch3 (phần `readn`, `writen`); CSAPP Ch2.1 (thứ tự byte).

**Đề bài:**
1. Cài giao thức nhị phân giống SPEC: `magic 4 byte | ver 1 | opcode 1 | req_id 8 | len 4 | payload`, thứ tự byte big-endian.
2. Phía nhận phải ráp lại gói từ các mảnh đến lẻ tẻ.
3. Viết client "khó chịu": gửi từng byte một, gửi hai gói dính liền nhau, gửi `len` cực lớn, gửi `magic` sai.

**Kiểm tra:** server xử lý đúng ba kiểu gửi đầu; với `len` quá lớn hay `magic` sai thì đóng kết nối, không cấp phát bộ nhớ theo `len`, không sập.

**Câu hỏi:** vì sao không bao giờ được tin giá trị `len` từ mạng?

**Áp dụng vào dự án:** wire protocol của `ouro-net`.

### B3. Viết lại bằng Go ★★

**Mục tiêu:** cảm nhận được goroutine thay thế event loop viết tay như thế nào.

**Đọc trước:** Learning Go 2e (phần concurrency); Network Programming with Go Ch3–4.

**Đề bài:** viết lại server B2 bằng Go, mỗi kết nối một goroutine. Chạy lại đúng client tải B1 và client khó chịu B2.

**Kiểm tra:** bảng so với bản `epoll` C: số dòng code, throughput, p99, RAM ở 10.000 kết nối.

**Câu hỏi:** Go dùng gì bên dưới để 10.000 goroutine không cần 10.000 luồng hệ điều hành?

**Áp dụng vào dự án:** Phase 4 và bảng `docs/c-vs-go.md`.

### B4. Nhìn TCP làm việc: tcpdump và tc netem ★★

**Mục tiêu:** tận mắt thấy bắt tay, đóng kết nối, truyền lại và tắc nghẽn của TCP trên một mạng tồi do mình dựng.

**Đọc trước:** TCP/IP Illustrated Ch18, Ch19, Ch21, Phụ lục A (tcpdump); UNP Ch2.6; Systems Performance Ch10.5.7.

**Đề bài:**
1. Tạo hai network namespace nối nhau bằng một cặp veth (hoặc dùng hai máy ảo). Chạy server B1 bản `epoll` ở một bên, client ở bên kia. Không dùng `localhost`.
2. Bắt gói bằng `tcpdump -i <veth> -w trace.pcap`, mở bằng Wireshark. Chỉ ra bắt tay ba bước và đóng bốn bước; dùng `ss -tan` tìm socket ở `TIME_WAIT` và cho biết nó nằm ở phía nào.
3. `tc qdisc add dev <veth> root netem delay 50ms`: đo thời gian mở kết nối và thời gian truyền 100 MB.
4. Thêm `loss 1%`, rồi `loss 5%`: đếm số lần truyền lại bằng `ss -ti` và `nstat`; tìm trong pcap một lần fast retransmit (ba ACK trùng) và một lần truyền lại do hết giờ (RTO).
5. Kiểu gửi "ghi, ghi, đọc" với gói nhỏ: đo độ trễ khi có và không có `TCP_NODELAY`.
6. Gửi tới cổng không ai nghe để thấy RST. `kill -9` server giữa kết nối rồi cho client đọc và ghi tiếp: ghi lại client nhận được lỗi gì (`ECONNRESET`, `EPIPE`).

**Kiểm tra:**
- File pcap kèm `NOTES.md` chỉ ra số thứ tự gói của từng sự kiện ở bước 2, 4 và 6.
- Bảng throughput theo delay (0, 50, 100 ms) × loss (0, 1, 5%), so với công thức Mathis `throughput ≈ (MSS / RTT) × 1,22 / √p`; khớp về bậc độ lớn.
- Đo được độ trễ thêm khoảng 40 ms do Nagle gặp delayed ACK, và nó biến mất khi bật `TCP_NODELAY`.
- Sau khi làm xong, `tc qdisc show` không còn netem nào.

**Câu hỏi:** Vì sao TIME_WAIT nằm ở phía chủ động đóng và kéo dài 2MSL? Mất 1% gói làm throughput giảm bao nhiêu, và vì sao lại nhiều như vậy? Khi nào nên bật `TCP_NODELAY`?

**Áp dụng vào dự án:** Phase 3 (TCP/IP Illustrated Ch17–24); giải thích các số p99 của B1; chọn timeout và keepalive cho `ouro-net`.

## Nhóm C — Phân tán, container, điều phối (Go · phục vụ `ouro-dist`, `ouro-run`, `ouro-ctl`)

### C1. Raft: chỉ bầu leader ★★★

**Mục tiêu:** hiểu phần khó nhất của Raft khi chưa có mạng thật làm rối.

**Đọc trước:** bài báo Raft (Hình 2 là quan trọng nhất); Database Internals Ch14; DDIA Ch9.

**Đề bài:**
1. Năm node là năm goroutine, gửi tin cho nhau qua mạng giả có thể làm mất, làm trễ, hoặc cắt một node.
2. Cài bầu leader: term, phiếu bầu, heartbeat, election timeout ngẫu nhiên (ví dụ 150–300 ms).
3. Ghi log mọi sự kiện "node X thành leader ở term T".
4. Cho mỗi node một "đĩa giả" (một file, hoặc một vùng nhớ sống sót qua lần khởi động lại). `currentTerm` và `votedFor` phải được ghi bền **trước khi** node trả lời bất kỳ tin nào.
5. Thêm lỗi thứ tư vào mạng giả: **sập node** (xóa toàn bộ trạng thái trong RAM, chỉ giữ đĩa giả) rồi khởi động lại sau một lúc.

**Kiểm tra:**
- Không bao giờ có hai leader cùng một term (kiểm tự động trên log).
- Cắt leader thì có leader mới trong 1 giây.
- Nối lại leader cũ thì nó lùi về follower.
- Sập rồi khởi động lại node bất kỳ, kể cả đúng lúc nó vừa bỏ phiếu: vẫn không có hai leader cùng một term.
- Tắt việc ghi bền `votedFor` thì bộ test phải bắt được lỗi (chứng minh bộ test đủ mạnh).
- 1000 lần chạy với seed khác nhau, lần nào cũng đúng.

**Câu hỏi:** Vì sao election timeout phải ngẫu nhiên?

**Áp dụng vào dự án:** `ouro-dist`, Phase 5.

### C2. Raft: nhân bản log ★★★

**Mục tiêu:** hiểu thế nào là "đã commit" và vì sao commit thì không bao giờ mất.

**Đọc trước:** bài báo Raft, mục 5.3–5.4.

**Đề bài:**
1. Mở rộng C1: leader nhận `set k v`, gửi cho follower, commit khi đa số đã nhận.
2. Mỗi node áp lệnh đã commit vào `map` của mình.
3. Log cũng nằm trên đĩa giả của C1: follower chỉ trả lời "đã nhận" sau khi đã ghi bền các mục log.
4. Chạy kèm lỗi mạng ngẫu nhiên **và** sập/khởi động lại node ngẫu nhiên.
5. Client gắn `client_id` và số thứ tự cho mỗi lệnh; leader nhớ lệnh cuối của từng client để lệnh gửi lại (do timeout) không bị áp hai lần.
6. Ghi lịch sử mọi lời gọi của client (bắt đầu, kết thúc, kết quả) rồi kiểm linearizability bằng Porcupine.

**Kiểm tra:**
- Mọi lệnh đã báo commit xuất hiện trên mọi node theo cùng thứ tự.
- Các `map` cuối cùng giống hệt nhau.
- Sập đa số node rồi khởi động lại: không mất lệnh nào đã báo commit.
- Porcupine xác nhận lịch sử là linearizable trên 1000 lần chạy ngẫu nhiên.

**Câu hỏi:** Leader mới có thể có ít log hơn leader cũ không? Quy tắc nào ngăn nó xóa lệnh đã commit?

**Áp dụng vào dự án:** `ouro-dist`, phần replication bọc `ouro-store`.

### C3. Container trong 100 dòng Go ★★★

**Mục tiêu:** thấy container chỉ là một tiến trình bị nhốt bằng vài tính năng của Linux.

**Đọc trước:** Container Security (Liz Rice) Ch2–4; TLPI Ch28 (`clone`).

**Cần:** máy ảo Linux có quyền root. WSL2 không đủ cho phần cgroup. Phần mạng của container làm ở C5, siết quyền ở C6.

**Đề bài:**
1. `run <lệnh>`: chương trình gọi lại chính nó trong namespace mới qua `SysProcAttr.Cloneflags`.
2. Việc đầu tiên bên trong mount namespace mới: `mount(NULL, "/", NULL, MS_REC | MS_PRIVATE, NULL)` (tương đương `mount --make-rprivate /`). Trên systemd, `/` mặc định là shared nên thiếu bước này thì mọi mount bên trong lộ ra máy chủ.
3. Đặt hostname riêng. Đổi gốc sang rootfs Alpine giải nén sẵn: thử `chroot` trước; sau đó làm đúng bằng `pivot_root`: bind-mount rootfs lên chính nó (để nó thành mount point), `pivot_root` vào đó, `chdir("/")`, rồi `umount2(gốc cũ, MNT_DETACH)` và xóa thư mục gốc cũ.
4. Mount `/proc` mới.
5. Tạo cgroup v2 cho container, ghi `memory.max = 100M` và `memory.swap.max = 0`, đưa tiến trình con vào bằng `cgroup.procs`. Bộ điều khiển `memory` phải được bật trong `cgroup.subtree_control` của cgroup **cha**, và cgroup cha không được chứa tiến trình nào.

**Kiểm tra:**
- `ps` bên trong chỉ thấy vài tiến trình, PID bắt đầu từ 1.
- `hostname` bên trong khác bên ngoài.
- Sau khi container chạy, `findmnt` trên máy chủ không thấy `/proc` hay rootfs của container.
- Bên trong container, `ls /` chỉ thấy rootfs Alpine; không còn đường nào lần ra gốc của máy chủ.
- Chương trình cấp phát 200 MB bị giết vì OOM (kiểm `memory.events` có `oom_kill` tăng), kể cả khi máy có bật swap.

**Câu hỏi:** Liệt kê đúng thứ tự các syscall đã gọi. Vì sao phải mount `/proc` sau khi vào PID namespace mới? Vì sao phải đặt mount propagation thành private trước khi `pivot_root`?

**Áp dụng vào dự án:** `ouro-run`, Phase 6. Câu hỏi trên chính là tiêu chí xong của Phase 6. Mạng của container làm tiếp ở C5, siết quyền ở C6.

### C4. Vòng Reconcile mini ★★

**Mục tiêu:** hiểu cốt lõi của Kubernetes trong khoảng 150 dòng.

**Đọc trước:** Kubernetes Up & Running Ch1–5; mục `ouro-ctl` trong SPEC.

**Đề bài:**
1. Trạng thái mong muốn nằm trong file `desired.json`, ví dụ `{"web": 3}`.
2. "Thực tế" là các tiến trình do controller chạy bằng `os/exec`, mỗi bản là một server HTTP nhỏ. Controller tự ghi lại tiến trình nào thuộc dịch vụ nào.
3. Cứ 2 giây chạy một vòng: đọc mong muốn, đếm thực tế, chạy thêm hoặc tắt bớt cho khớp.
4. Sửa `desired.json` trong lúc đang chạy thì hệ thống phải tự theo.

**Kiểm tra:**
- `kill` tay một tiến trình thì trong vài giây nó được chạy lại.
- Đổi 3 thành 1 thì còn đúng 1.
- Chạy vòng lặp 100 lần liên tiếp khi đã khớp thì không có hành động nào (idempotent).
- Khởi động lại controller thì nó không tạo thừa tiến trình.

**Câu hỏi:** controller chết rồi sống lại thì làm sao biết tiến trình nào là của mình?

**Áp dụng vào dự án:** `ouro-ctl` (Phase 7). Bài này còn dùng sớm hơn: thay `os/exec` bằng Docker là có ngay bản autoscaler đầu tiên chạy trên bản BTL.

### C5. Mạng container: netns, veth, bridge, NAT ★★★

**Mục tiêu:** cho container một IP riêng bằng netns, veth, bridge và NAT, rồi dọn sạch khi container thoát.

**Đọc trước:** Container Security Ch4 (Network Namespace), Ch12 (Container Network Security).

**Đề bài:**
1. Làm tay bằng lệnh: tạo bridge `ouro0` với địa chỉ `10.88.0.1/16`; tạo netns, tạo cặp veth, đưa một đầu vào netns, gán `10.88.0.2/16`, route mặc định qua `10.88.0.1`; bật `net.ipv4.ip_forward`; thêm MASQUERADE cho `10.88.0.0/16`. Từ trong netns ping được ra ngoài.
2. Đưa vào `run` của C3: thêm `CLONE_NEWNET`. Tiến trình cha tạo veth, đẩy một đầu vào netns của con theo PID (dùng thư viện netlink hoặc gọi lệnh `ip`). Tiến trình con chờ qua một pipe tới khi cha báo mạng đã sẵn sàng rồi mới `exec`.
3. IPAM nhỏ: cấp IP từ dải, lưu vào file (có khóa), thu hồi khi container thoát.
4. `-p 8080:80`: thêm luật DNAT trên máy chủ khi chạy, gỡ khi container thoát.
5. Chạy hai container cùng lúc; chúng ping được nhau qua bridge.

**Kiểm tra:**
- Hai container ping được nhau và ra được mạng ngoài.
- Từ một máy khác, `curl <IP máy chủ>:8080` tới được server trong container.
- Tạo rồi xóa 100 container liên tiếp: số veth, số luật iptables và số IP đã cấp quay về đúng như trước.
- Container bị `kill -9` thì phần dọn dẹp vẫn chạy (lần chạy sau không còn rác).

**Câu hỏi:** Gói từ container ra Internet đi qua những interface và bảng iptables nào, theo thứ tự nào? Vì sao luật DNAT không bắt được `curl localhost:8080` trên chính máy chủ?

**Áp dụng vào dự án:** `ouro-run`, Phase 6 (mạng của container); IPAM cho `ouro-run` và `ouro-ctl`.

### C6. Siết quyền container: capabilities, seccomp, user namespace ★★★

**Mục tiêu:** siết quyền container bằng capabilities, seccomp và user namespace, rồi tự tấn công để kiểm từng lớp.

**Đọc trước:** Container Security Ch2 (Capabilities), Ch4 (User Namespace), Ch10 (Seccomp), Ch11; TLPI Ch38–39.

**Đề bài:**
1. Trước khi `exec` trong C3: thu tập bounding về đúng danh sách mặc định của Docker (CHOWN, DAC_OVERRIDE, FOWNER, FSETID, KILL, SETGID, SETUID, SETPCAP, NET_BIND_SERVICE, NET_RAW, SYS_CHROOT, MKNOD, AUDIT_WRITE, SETFCAP), rồi đặt `PR_SET_NO_NEW_PRIVS`.
2. seccomp: dùng libseccomp-golang (hoặc tự viết bộ lọc BPF) để chặn nhóm syscall nguy hiểm (`mount`, `umount2`, `reboot`, `init_module`, `kexec_load`, `ptrace`, `keyctl`, `unshare`, `setns`...) và trả `EPERM`. Chạy chế độ chỉ ghi log trước để biết chương trình thật dùng những syscall nào, rồi mới chặn.
3. User namespace: thêm `CLONE_NEWUSER`; tiến trình cha ghi `uid_map` là `0 100000 65536` và `gid_map` tương tự (ghi `deny` vào `setgroups` trước nếu cần); tiến trình con chờ cha ghi xong rồi mới đi tiếp.
4. Viết bộ "tấn công" chạy trong container: thử mount, đổi giờ hệ thống, nạp module, ghi `/proc/sysrq-trigger`, `ptrace` tiến trình khác, `chown` một file của máy chủ được bind-mount vào, mở raw socket.

**Kiểm tra:**
- Bảng tấn công × cấu hình (không siết; chỉ capabilities; capabilities + seccomp; thêm user namespace): mỗi ô ghi thành công hay bị chặn, và bị lớp nào chặn (errno, log audit).
- Có user namespace: tiến trình là UID 0 bên trong nhưng `ps` trên máy chủ thấy UID 100000; file tạo trong thư mục bind-mount thuộc UID 100000.
- Ở cấu hình siết nhất, một server Go và shell Alpine bình thường vẫn chạy được.
- `grep -E "Cap|Seccomp" /proc/self/status` bên trong khớp đúng cấu hình đã chọn (`Seccomp: 2`).

**Câu hỏi:** Vì sao `CAP_SYS_ADMIN` hay bị gọi là "root mới"? seccomp và capabilities chặn ở hai tầng khác nhau như thế nào? Root trong user namespace làm được gì và không làm được gì?

**Áp dụng vào dự án:** `ouro-run`, Phase 6 (TLPI Ch38–39, Container Security Ch2, Ch10, Ch11 trong lịch đọc); phần bảo mật của SPEC.

## Nhóm D — Dịch vụ nghiệp vụ (Go, Billing có thể là Java · phục vụ `ouro-cloud`, cả nhóm làm được)

Nhóm D làm ngay đầu HK2. Cả nhóm nên làm D1–D3 trước khi chia service.

### D1. Interface, bản fake và bộ test hợp đồng ★★

**Mục tiêu:** hiểu vì sao lớp dịch vụ viết được trước khi core tồn tại.

**Đọc trước:** Learning Go 2e (phần interface); Microservices Patterns Ch9–10 (phần testing).

**Đề bài:**
1. Định nghĩa interface `Runtime` trong Go: `Create(spec) (id, ip, error)`, `Delete(id) error`, `Status(id)`.
2. Viết `FakeRuntime` chạy trong bộ nhớ, có thể bật chế độ "lỗi ở lần gọi thứ N" và "chậm X giây".
3. Viết `DockerRuntime` gọi Docker Engine API.
4. Viết **một** bộ test hợp đồng, chạy được trên cả hai bản cài đặt.

**Kiểm tra:** cùng một bộ test pass trên cả hai bản. Bộ test với bản fake chạy dưới 1 giây và không cần Docker.

**Câu hỏi:** bộ test hợp đồng sẽ giúp gì vào năm 2028, khi thay Docker bằng `ouro-run`?

**Áp dụng vào dự án:** cả 6 interface của `ouro-cloud` làm theo đúng mẫu này. Bộ test giữ lại được, không phải viết lại.

### D2. Transactional Outbox và consumer idempotent ★★★

**Mục tiêu:** gửi sự kiện mà không bao giờ mất, và nhận trùng mà không bao giờ xử lý hai lần.

**Đọc trước:** Microservices Patterns Ch3 (phần outbox); Kafka The Definitive Guide Ch4 (consumer); DDIA Ch11 (đọc lướt).

**Đề bài:**
1. PostgreSQL có hai bảng: `instances` và `outbox`. Hàm tạo instance ghi vào **cả hai bảng trong cùng một transaction**.
2. Tiến trình relay: đọc các dòng outbox chưa gửi, đẩy lên Kafka, đánh dấu đã gửi. Nếu chạy nhiều relay thì dùng `SELECT ... FOR UPDATE SKIP LOCKED`.
3. Consumer (đóng vai Billing): mỗi sự kiện có `event_id`. Trong **cùng một transaction**, vừa ghi `event_id` vào bảng `processed_events` (khóa chính) vừa cộng usage. Gặp `event_id` đã có thì bỏ qua.
4. Viết bài test: giết relay ngẫu nhiên giữa lúc "đã đẩy lên Kafka" và "đã đánh dấu"; giết consumer ngẫu nhiên.

**Kiểm tra:** sau 1000 instance và nhiều lần giết ngẫu nhiên, tổng usage ở consumer đúng bằng 1000, không thiếu, không thừa.

**Câu hỏi:** outbox đảm bảo "ít nhất một lần" hay "đúng một lần"? Phần nào làm cho tổng cuối cùng vẫn đúng?

**Áp dụng vào dự án:** Compute API (outbox), Billing (consumer idempotent). Bạn chuyên Java làm bài này bằng Spring Boot cũng được, dùng chung PostgreSQL và Kafka.

### D3. Saga có bước bù ★★★

**Mục tiêu:** hoàn tác đúng khi một bước giữa chừng thất bại.

**Đọc trước:** Microservices Patterns Ch4; mục 5 trong tài liệu tổng quan.

**Đề bài:**
1. Dùng `FakeRuntime` từ D1 và một `FakeQuota`.
2. Cài Saga thuê container: lưu `PENDING` → `Reserve` → `Create` → `RUNNING`. Mỗi bước có bước bù.
3. Vòng đời instance là một máy trạng thái. Chuyển trạng thái không hợp lệ phải bị từ chối.
4. Có timeout cho từng bước. Saga phải chạy tiếp được nếu tiến trình điều phối chết rồi sống lại (trạng thái Saga lưu trong DB).

**Kiểm tra:** bảng tiêm lỗi: cho lỗi ở từng bước, cho chậm quá timeout ở từng bước, giết tiến trình điều phối ở từng bước. Sau mỗi trường hợp kiểm ba bất biến: hạn mức đã trả đủ, không còn container mồ côi, instance ở trạng thái `RUNNING` hoặc `FAILED` chứ không treo.

**Câu hỏi:** chuyện gì xảy ra nếu chính bước bù cũng lỗi?

**Áp dụng vào dự án:** Compute API; bài tiêm lỗi Saga cho môn Đảm bảo chất lượng.

### D4. Gateway mini ★★

**Mục tiêu:** hiểu cửa vào của một hệ microservice làm những gì.

**Đọc trước:** HTTP The Definitive Guide Ch6 (proxy); Microservices Patterns Ch8.

**Đề bài:**
1. Reverse proxy bằng `httputil.ReverseProxy` chuyển `/v1/instances` và `/v1/buckets` tới hai server giả.
2. Chuỗi middleware: gắn request ID → kiểm JWT → giới hạn tốc độ → ghi log.
3. Tự viết token bucket theo từng khóa API (không dùng thư viện), rồi so với `golang.org/x/time/rate`.
4. Thêm circuit breaker: server phía sau lỗi liên tục thì trả lỗi ngay, không gọi nữa trong một khoảng thời gian.

**Kiểm tra:** load test bằng k6, vượt giới hạn thì nhận `429`. Tắt một server phía sau thì request tới server kia không bị chậm theo. Request ID xuất hiện ở log của cả Gateway lẫn server phía sau.

**Câu hỏi:** chạy 3 bản Gateway thì token bucket nằm ở đâu để giới hạn vẫn đúng?

**Áp dụng vào dự án:** service Gateway.

### D5. Tranh chấp hạn mức ★★

**Mục tiêu:** tự tạo lỗi vượt hạn mức do nhiều request đồng thời, rồi sửa.

**Đọc trước:** DDIA Ch7 (transaction, write skew); PostgreSQL 14 Internals (phần khóa).

**Đề bài:**
1. Bảng `quota(project, used, limit)`. Bản ngây thơ: đọc `used`, kiểm `used + n <= limit` trong code, rồi ghi.
2. Bắn 100 request `Reserve` đồng thời cho cùng một project.
3. Sửa bằng hai cách: `SELECT ... FOR UPDATE`; và một câu `UPDATE ... SET used = used + n WHERE project = $1 AND used + n <= limit` rồi kiểm số dòng bị ảnh hưởng.

**Kiểm tra:** bản ngây thơ vượt hạn mức (ghi lại vượt bao nhiêu); cả hai bản sửa không bao giờ vượt. Có test giá trị biên: đúng bằng hạn mức, vượt 1 đơn vị.

**Câu hỏi:** cách nào chịu tải tốt hơn, vì sao?

**Áp dụng vào dự án:** service Quota; giá trị biên cho môn Đảm bảo chất lượng.

## Nhóm G — Tích hợp và giao hàng (Go · CI/CD, Kafka, tracing · HK2, cả nhóm)

Nhóm D dựng từng service. Nhóm G lo phần giữa các service và đường đưa code ra chạy thật: CI, build image, deploy dần, xử lý lỗi của consumer, thứ tự và schema của sự kiện, tracing xuyên service. Làm song song với nhóm D trong HK2.

### G1. Pipeline CI chặn lỗi trước khi merge ★★

**Mục tiêu:** dựng pipeline CI chặn lỗi trước khi merge, và làm nó đủ nhanh để cả nhóm chịu chờ.

**Đọc trước:** Continuous Delivery Ch3, Ch5, Ch7; Learning Go 2e Ch15; Microservices Patterns Ch9.

**Đề bài:**
1. Repo nhỏ: một service Go (ví dụ server B3 hoặc `FakeRuntime` của D1) có test đơn vị và một test tích hợp cần PostgreSQL.
2. Job commit stage: `gofmt -l` (có file chưa format là fail), `go vet`, golangci-lint, `go test -race -count=1 ./...`, ghi coverage. Mục tiêu dưới 5 phút.
3. Job thứ hai chạy test tích hợp với PostgreSQL bằng `services:`, chỉ chạy khi job đầu xanh (`needs`).
4. Bật cache module và build cache của Go; đo thời gian trước và sau.
5. Matrix hai phiên bản Go. Bật branch protection: `main` phải có đủ check xanh, cấm push thẳng.
6. Cố tình đưa vào bốn lỗi: file chưa format, một race, một test sai, một test chập chờn (dựa vào `time.Sleep`). Ghi lại CI bắt được lỗi nào, ở bước nào.

**Kiểm tra:**
- PR có lỗi bị chặn merge; PR sạch merge được.
- Bảng thời gian pipeline: không cache và có cache; các job chạy tuần tự và song song.
- Race cố tình đưa vào bị `-race` bắt.
- Test chập chờn được tìm ra bằng chạy lặp (`go test -count=50`) và sửa tận gốc, không phải bằng bấm "Re-run".

**Câu hỏi:** Vì sao commit stage phải nhanh? Test nào thuộc commit stage, test nào để sau? Bấm "Re-run" khi test đỏ thì hại gì về lâu dài?

**Áp dụng vào dự án:** CI của repo dự án (workflow đã có trên nhánh `khung-go-ouroboros`); chuẩn chung cho cả nhóm ở HK2; nền cho G2, G6.

### G2. Build một lần: image nhỏ, rõ nguồn gốc ★★

**Mục tiêu:** build image một lần ở CI: nhỏ, chạy không cần root, quét lỗ hổng, lần ra được commit gốc.

**Đọc trước:** Docker Deep Dive Ch8 (multi-stage); Container Security Ch6–8; Continuous Delivery Ch13 (Managing Binaries).

**Đề bài:**
1. Viết Dockerfile ngây thơ (`FROM golang`, `COPY . .`, `go build`, `CMD`) cho một service Go; ghi kích thước image và số gói hệ điều hành.
2. Viết lại bằng multi-stage: stage build dùng `CGO_ENABLED=0`, `-trimpath`, `-ldflags "-s -w -X main.version=<commit>"`; stage chạy dùng `gcr.io/distroless/static`, chạy bằng user không phải root.
3. Sắp lệnh để tận dụng cache: `COPY go.mod go.sum` rồi `go mod download` trước, sau đó mới chép mã nguồn. Đo thời gian build lại khi chỉ sửa một dòng code.
4. Trong CI: build, gắn tag bằng commit SHA, đẩy lên GHCR, ghi lại digest.
5. Quét bằng Trivy; CI fail nếu có lỗ hổng mức CRITICAL. Sinh SBOM kèm image.
6. Build hai lần từ cùng một commit, so sha256 của binary và của image; ghi lại phần nào khác và vì sao.

**Kiểm tra:**
- Bảng so bản ngây thơ và bản multi-stage: kích thước, số gói, số lỗ hổng.
- Sửa một dòng code thì build lại chỉ chạy các bước sau bước chép mã nguồn; có số đo thời gian.
- Container chạy bằng UID khác 0, và vẫn chạy được với `docker run --read-only`.
- Từ một tag bất kỳ trên registry, lần ra được đúng commit và lần chạy CI đã tạo ra nó.

**Câu hỏi:** Vì sao "build một lần" lại quan trọng? Tag và digest khác nhau thế nào? Deploy nên dùng cái nào?

**Áp dụng vào dự án:** Image của 6 service `ouro-cloud`; đầu vào cho G3; image để `ouro-run` chạy ở Phase 6.

### G3. Deploy dần và tự quay lui ★★★

**Mục tiêu:** deploy dưới tải mà không rơi request nào, và tự quay lui khi bản mới tệ hơn bản cũ.

**Đọc trước:** Continuous Delivery Ch10, Ch12 (Rolling Back Databases); Kubernetes Up & Running Ch9; Microservices Patterns Ch11.3.1; Observability Engineering Ch11.

**Đề bài:**
1. Service có `/healthz` (liveness: tiến trình còn sống) và `/readyz` (readiness: đã nối DB, đã nạp xong, sẵn sàng nhận tải); nhận SIGTERM thì tắt êm như A9.
2. Mở rộng C4: `desired.json` có thêm `version`. Đổi version thì rolling update: mỗi lần thay một bản, chỉ thay tiếp khi bản mới đã `readyz`; không lúc nào ít bản sẵn sàng hơn mức yêu cầu.
3. Canary qua gateway D4: chuyển 5% → 25% → 100% lưu lượng sang bản mới theo trọng số. Giữa các bước, chờ đủ số request rồi so tỷ lệ lỗi và p99 của bản mới với bản cũ.
4. Tự quay lui: bản mới có tỷ lệ lỗi vượt ngưỡng (ví dụ gấp đôi bản cũ) thì đưa trọng số về 0, trả `desired.json` về version cũ, ghi lý do vào nhật ký.
5. Thay đổi DB an toàn: thêm cột theo trình tự expand → chuyển dữ liệu → contract, để bản cũ và bản mới cùng chạy được trên một schema.
6. Bắn tải liên tục (bộ phát E1 hoặc k6) trong suốt mọi lần deploy.

**Kiểm tra:**
- Rolling update một bản tốt dưới tải: không có lỗi 5xx nào do deploy gây ra.
- Bản lỗi cố tình (trả 500 cho 10% request, hoặc chậm gấp 3): canary dừng ở 5% và tự quay lui; ghi lại số request bị ảnh hưởng.
- Bản không bao giờ `ready`: rolling update dừng lại, bản cũ vẫn phục vụ đủ tải.
- Deploy bản có cột DB mới rồi quay lui về bản cũ: bản cũ vẫn chạy bình thường.

**Câu hỏi:** Vì sao readiness và liveness phải tách nhau? Khi nào blue-green tốt hơn canary? Vì sao migration DB phải để bản cũ và bản mới cùng chạy được?

**Áp dụng vào dự án:** Rolling update của `ouro-ctl` (Phase 7); deploy 6 service `ouro-cloud` ở HK2; bài tiêm lỗi cho môn Đảm bảo chất lượng.

### G4. Retry, backoff và dead-letter ★★

**Mục tiêu:** xử lý thất bại của consumer: phân loại lỗi, retry có backoff, đẩy message hỏng sang dead-letter.

**Đọc trước:** Enterprise Integration Patterns (Dead Letter Channel, Invalid Message Channel); Kafka Ch7; Microservices Patterns Ch3.3.6; Cloud Native Go (Retry).

**Đề bài:**
1. Dùng consumer Billing của D2. Producer giả sinh sự kiện, trộn ba loại xấu: JSON hỏng; sự kiện hợp lệ nhưng DB lỗi tạm thời ngẫu nhiên 20% số lần; sự kiện tham chiếu instance không tồn tại.
2. Phân loại lỗi: lỗi tạm thời thì retry tại chỗ tối đa N lần, có exponential backoff và jitter; lỗi vĩnh viễn thì đẩy ngay sang topic `billing.dlq`, kèm header: lý do lỗi, số lần đã thử, topic/partition/offset gốc, thời điểm.
3. Retry không chặn: lỗi tạm thời kéo dài thì chuyển message sang `billing.retry.1m`, rồi `billing.retry.10m`; mỗi topic có consumer riêng chờ đến hạn mới xử lý, để partition chính chạy tiếp.
4. Công cụ `replay`: đọc DLQ, cho xem, sửa hoặc bỏ từng message, rồi đẩy lại về topic chính.
5. Metric: số message đang chờ retry, số message trong DLQ, tuổi của message cũ nhất trong DLQ.

**Kiểm tra:**
- 10.000 sự kiện có 1% hỏng: mọi sự kiện tốt được tính đúng một lần (tổng usage đúng), mọi sự kiện hỏng nằm trong DLQ, không sự kiện nào mất.
- Một poison message không làm partition dừng: consumer lag không tăng mãi.
- DB sập 2 phút rồi sống lại: không mất sự kiện, hệ tự bắt kịp; số lần retry không bùng nổ.
- Sửa rồi replay từ DLQ: tổng usage vẫn đúng, không có gì bị tính hai lần.

**Câu hỏi:** Lỗi nào nên retry, lỗi nào không? Retry topic làm hỏng thứ tự như thế nào, và khi nào chấp nhận được?

**Áp dụng vào dự án:** Billing và mọi consumer của `ouro-cloud`; vận hành Kafka ở HK2.

### G5. Consumer group, rebalance và thứ tự theo key ★★

**Mục tiêu:** hiểu consumer group, rebalance và vì sao thứ tự chỉ được bảo đảm theo key trong một partition.

**Đọc trước:** Kafka Ch4 (Consumer Groups, Rebalance, Rebalance Listeners); Microservices Patterns Ch3.3.5; EIP (Competing Consumers); DDIA Ch9 (Ordering Guarantees).

**Đề bài:**
1. Topic `instance-events` có 6 partition. Producer gửi sự kiện vòng đời (CREATED → RUNNING → STOPPED → DELETED) cho 1000 instance, key là `instance_id`, mỗi sự kiện có số thứ tự riêng của instance.
2. Consumer kiểm thứ tự: bỏ qua sự kiện có số thứ tự đã thấy (xử lý lại), báo lỗi nếu thấy số thứ tự nhảy ngược hoặc bị thiếu.
3. Chạy 1, 2, 3, 6, 8 consumer trong cùng group; đo throughput và lag.
4. Thêm, bớt consumer giữa chừng, và `kill -9` một consumer: đo thời gian rebalance và số sự kiện bị xử lý lại.
5. Thêm rebalance listener để commit offset khi bị thu hồi partition; thử chiến lược cooperative-sticky. So số sự kiện bị xử lý lại.
6. Cố tình gửi không có key; và cho consumer xử lý chậm hơn `max.poll.interval.ms`. Quan sát chuyện gì xảy ra.

**Kiểm tra:**
- Có key: không có vi phạm thứ tự nào, kể cả qua nhiều lần rebalance (sự kiện xử lý lại đã được lọc).
- Bảng throughput theo số consumer; thấy rõ trần ở 6 consumer và 2 consumer thừa ngồi không.
- Bảng số sự kiện xử lý lại mỗi lần rebalance: không listener, có listener, cooperative-sticky.
- Không có key: chỉ ra được ít nhất một vi phạm thứ tự cụ thể.

**Câu hỏi:** Vì sao Kafka chỉ bảo đảm thứ tự trong một partition? Tăng số partition của một topic đang chạy thì thứ tự theo key bị ảnh hưởng thế nào?

**Áp dụng vào dự án:** Mọi topic của `ouro-cloud`: chọn key và số partition; chạy Billing nhiều bản.

### G6. Đổi schema mà không làm vỡ ai ★★

**Mục tiêu:** đổi schema sự kiện và API mà producer, consumer cũ lẫn mới vẫn chạy, có CI kiểm hộ.

**Đọc trước:** DDIA Ch4; Kafka Ch3 (Avro); Microservices Patterns Ch3.1.3, Ch6.1.7; EIP (Format Indicator).

**Đề bài:**
1. Định nghĩa sự kiện `InstanceCreated` bản v1 bằng Protobuf. Viết producer v1 và consumer v1.
2. Thử từng thay đổi, mỗi thay đổi thử cả hai chiều (producer mới + consumer cũ, producer cũ + consumer mới): thêm trường; xóa trường; đổi tên trường; đổi số field; đổi `int32` thành `int64`; đổi kiểu số thành `string`; thêm giá trị enum mới.
3. Ghi vào Kafka lẫn lộn sự kiện v1 và v2; consumer mới đọc lại topic từ đầu.
4. Đưa kiểm tương thích vào CI của G1: `buf breaking` so với nhánh `main`; PR phá tương thích bị chặn.
5. API REST của Compute: thêm trường vào response (client cũ phải bỏ qua được trường lạ), và mở `/v2` chạy song song với `/v1` cho thay đổi phá vỡ.

**Kiểm tra:**
- Bảng thay đổi × chiều: an toàn hay vỡ, và vỡ kiểu gì (lỗi parse, mất dữ liệu âm thầm, hiểu sai nghĩa).
- PR đổi số field bị CI chặn.
- Consumer mới đọc lại toàn bộ topic lẫn v1 và v2 không lỗi.
- Client gọi `/v1` vẫn chạy sau khi `/v2` ra đời.

**Câu hỏi:** Thay đổi nào an toàn theo cả hai chiều? Vì sao không được dùng lại số field đã xóa?

**Áp dụng vào dự án:** Mọi sự kiện Kafka và API giữa 6 service `ouro-cloud`; kiểm tương thích trong CI của G1.

### G7. Tracing xuyên service bằng OpenTelemetry ★★★

**Mục tiêu:** lần theo một request qua nhiều service và qua cả Kafka bằng OpenTelemetry, tìm ra chỗ chậm và chỗ lỗi.

**Đọc trước:** Observability Engineering Ch4, Ch5, Ch7, Ch15; Microservices Patterns Ch11.3.3; Distributed Services with Go Ch6.

**Đề bài:**
1. Dựng Jaeger và OpenTelemetry Collector bằng Docker Compose.
2. Gắn OpenTelemetry vào Gateway (D4), Compute và Quota bằng middleware có sẵn (`otelhttp`, `otelgrpc`). Request ID của D4 thay bằng trace ID.
3. Truyền ngữ cảnh qua Kafka: producer ghi `traceparent` vào header của message; consumer Billing đọc ra và tạo span nối với trace gốc. Thư viện thường không làm sẵn phần này.
4. Thêm span thủ công quanh truy vấn DB và lời gọi Runtime, kèm thuộc tính `instance_id`, `project`.
5. Log JSON có `trace_id`, `span_id`; metric RED cho từng service.
6. Tiêm lỗi: Quota chậm 300 ms ở 10% request; Runtime lỗi 5%. Chỉ dùng trace và metric để tìm ra nguyên nhân, không đọc code.
7. Sampling: thử head sampling 10%, rồi tail sampling ở Collector (giữ mọi trace lỗi hoặc chậm). So lượng dữ liệu lưu lại.

**Kiểm tra:**
- Một trace đầy đủ từ Gateway tới Billing, kể cả đoạn đi qua Kafka, hiện trên giao diện Jaeger.
- Từ một dòng log lỗi tìm ra trace của nó, và ngược lại.
- Chỉ ra đúng service gây chậm và service gây lỗi đã tiêm, chỉ bằng trace và metric; các bước ghi trong `NOTES.md`.
- Tail sampling giữ 100% trace lỗi mà chỉ lưu một phần nhỏ trace bình thường; ghi tỷ lệ.
- Đo được chi phí của tracing lên p99 (bật và tắt).

**Câu hỏi:** Trace, metric và log mỗi thứ trả lời câu hỏi gì? Vì sao head sampling có thể bỏ sót đúng trace mình cần xem?

**Áp dụng vào dự án:** Quan sát 6 service `ouro-cloud` ở HK2; gỡ lỗi Saga D3; số liệu SLO cho canary G3; chương observability của Distributed Services with Go.

## Nhóm E — AI trong hạ tầng (tùy chọn · Python + Go · phục vụ phần đề xuất, làm sau 30/12)

### E1. Load generator và trace ★★

**Mục tiêu:** có tải giống thật và **phát lại được y hệt**. Thiếu cái này thì không so sánh công bằng được.

**Đọc trước:** Systems Performance Ch2 (phương pháp), Ch12 (benchmark).

**Đề bài:**
1. Sinh chuỗi "số request mỗi giây" trong 7 ngày: chu kỳ ngày đêm, cuối tuần thấp hơn, vài đợt tăng đột biến, nhiễu ngẫu nhiên. Lưu thành CSV.
2. Viết bộ phát lại: đọc CSV và bắn đúng tốc độ đó vào một server HTTP nhỏ (có thể tua nhanh, ví dụ 1 phút trace chạy trong 1 giây).
3. Thu metric mỗi giây: request/s, p50, p99, CPU.

**Kiểm tra:** phát lại cùng một trace hai lần thì hai đường request/s trùng nhau. Có biểu đồ tải theo thời gian.

**Câu hỏi:** trace tự sinh thiếu những gì so với tải thật?

**Áp dụng vào dự án:** bước 1 của phần AI (metric + load generator).

### E2. Baseline trước, model sau ★★★

**Mục tiêu:** biết đo xem một model autoscale có tốt hơn luật cứng hay không.

**Đọc trước:** Machine Learning Systems Vol 1 (phần data và đánh giá); Understanding AI Infra (đọc lướt).

**Đề bài:**
1. Chuẩn bị **hai** nguồn tải: trace tự sinh của E1, và ít nhất một trace thật công khai (ví dụ Azure Functions trace hoặc Alibaba cluster trace), gom lại thành request/phút. Trace tự sinh do chính bạn viết công thức, model học lại công thức đó thì kết quả không nói lên gì về tải thật.
2. Bộ mô phỏng: mỗi replica chịu C request/s; thêm replica mất d phút mới chạy được; phút nào tải vượt `replica × C` là vi phạm SLO.
3. Năm chính sách: luật ngưỡng; giá trị phút trước; trung bình trượt; **cùng giờ hôm qua** (seasonal naive, chuỗi có chu kỳ tuần thì dùng cùng giờ tuần trước); LSTM dự báo d phút tới.
4. Mỗi chính sách có một "núm" độ an toàn (ngưỡng, hoặc hệ số dư phòng như dự báo × 1,2). Quét núm này để được một **đường** (replica-giờ, phút vi phạm SLO) cho mỗi chính sách, thay vì một điểm.
5. Chia train/validation/test theo thời gian, không xáo trộn. Chọn núm trên validation, báo số trên test.

**Kiểm tra:**
- Biểu đồ đường đánh đổi: trục ngang replica-giờ, trục dọc phút vi phạm SLO, mỗi chính sách một đường, trên cả hai trace.
- Bảng so ở **cùng mức chi phí** (ví dụ cùng replica-giờ với luật ngưỡng): mỗi chính sách vi phạm SLO bao nhiêu phút.
- Thêm điểm "biết trước tương lai" làm mức trần.
- Kết luận ghi rõ LSTM có thắng seasonal naive trên trace thật hay không.

**Câu hỏi:** LSTM chỉ hơn seasonal naive một chút thì có đáng dùng không? d tăng lên thì khoảng cách giữa dự báo và luật cứng thay đổi thế nào? Vì sao phải so cả đường đánh đổi thay vì một điểm?

**Áp dụng vào dự án:** bước 2 của phần AI. Bảng này là bằng chứng cho môn Đảm bảo chất lượng nếu cần.

### E3. Model đứng sau interface, có dự phòng ★★

**Mục tiêu:** để model hỏng thì hệ thống vẫn chạy.

**Đọc trước:** mục 8 trong tài liệu tổng quan; Distributed Services with Go (phần gRPC).

**Đề bài:**
1. Phục vụ model E2 bằng một server gRPC viết bằng Python.
2. Trong Go, viết interface `Predictor` và một lớp bọc: timeout (ví dụ 50 ms), ngưỡng độ tin cậy, kiểm khoảng hợp lệ, kẹp min/max và bước ±k, rơi về luật cứng khi có lỗi.
3. Mỗi quyết định ghi một dòng JSON: nguồn (model hay luật), đầu vào, dự báo, độ tin cậy, lý do.
4. Gắn vào vòng Reconcile của C4.

**Kiểm tra:** tắt server model giữa chừng thì autoscale vẫn chạy bằng luật cứng, và nhật ký ghi rõ lúc nào chuyển và vì sao. Cho server model trả số vô lý (âm, cực lớn) thì bị kẹp lại.

**Câu hỏi:** độ tin cậy của model lấy từ đâu ra?

**Áp dụng vào dự án:** Autoscaler và Predictor; trang "AI đã quyết định gì và vì sao".

### E4. Phát hiện máy bất thường ★★★ (tùy chọn)

**Mục tiêu:** dùng autoencoder để bắt máy có vấn đề, và đo nó so với luật cứng.

**Đọc trước:** Machine Learning Systems Vol 1 (phần anomaly hoặc giám sát); Systems Performance Ch4.

**Đề bài:**
1. Trên 3 máy ảo, thu metric mỗi 5 giây: CPU, RAM, độ trễ đĩa, độ trễ mạng.
2. Tiêm lỗi có ghi lại thời điểm: ăn CPU bằng `stress-ng`, làm chậm mạng bằng `tc qdisc ... netem delay`, làm chậm đĩa.
3. Train autoencoder chỉ trên dữ liệu bình thường. Ngưỡng bất thường đặt theo phân vị sai số tái tạo trên tập kiểm tra.

**Kiểm tra:** bảng tỷ lệ bắt đúng, báo nhầm và thời gian phát hiện, so với luật ngưỡng cố định.

**Câu hỏi:** báo nhầm nhiều thì gây hại gì cho hệ thống tự động?

**Áp dụng vào dự án:** bước 3 của phần AI (theo dõi node).

## Nhóm F — Hạ tầng cho AI (tùy chọn · Python / Go · phục vụ Phase 8)

Nhóm E dùng AI để vận hành hạ tầng. Nhóm F làm chiều ngược lại: xây hạ tầng để chạy AI, khớp với Phase 8 và lộ trình AI Infrastructure. Cả ba bài chạy được trên CPU, không cần GPU.

### F1. Server suy luận gom lô động ★★

**Mục tiêu:** hiểu đánh đổi throughput và độ trễ khi gom lô ở server suy luận, chọn tham số bằng số đo.

**Đọc trước:** Machine Learning Systems Vol 1 (Model Serving); Vol 2 (Batching Strategies at Scale); Understanding AI Infra 8.2.

**Đề bài:**
1. Model nhỏ: một MLP vài lớp 4096 × 4096 bằng PyTorch hoặc ONNX, chạy CPU. Đo thời gian chạy một lô với kích thước 1, 2, 4, ..., 128, vẽ "thời gian mỗi lô" và "thời gian mỗi mẫu".
2. Server (FastAPI hoặc gRPC) có một hàng đợi và một luồng worker: lấy tối đa B request, hoặc chờ tối đa T ms rồi chạy lô dù chưa đủ.
3. Bắn tải theo lịch bằng bộ phát của E1, ở nhiều mức request/giây.
4. Quét (B, T): ghi throughput, p50, p99 và kích thước lô trung bình thực tế.
5. Giới hạn độ dài hàng đợi: đầy thì trả `503` ngay (load shedding).

**Kiểm tra:**
- Biểu đồ thời gian mỗi mẫu theo kích thước lô, chỉ ra điểm bão hòa.
- Bảng (B, T) × mức tải; chọn được cấu hình cho throughput cao nhất mà p99 vẫn ≤ SLO (ví dụ 100 ms).
- Ở mức tải gấp đôi sức chịu: có load shedding thì p99 của request được nhận vẫn trong SLO; không có thì p99 tăng không giới hạn.

**Câu hỏi:** Theo định luật Little, tải 500 request/giây và mỗi request nằm trong hệ 80 ms thì trung bình có bao nhiêu request trong hệ? Vì sao gom lô làm throughput tăng mà không cần thêm phần cứng?

**Áp dụng vào dự án:** Phase 8 (Machine Learning Systems: Model Serving); dịch vụ Predictor của E3 khi phục vụ nhiều autoscaler; nền cho phần serving trong lộ trình AI Infrastructure.

### F2. KV cache và cấp phát theo trang ★★★

**Mục tiêu:** thấy vì sao KV cache của LLM cần cấp phát theo trang, bằng một bộ mô phỏng không cần GPU.

**Đọc trước:** Understanding AI Infra 8.1, 8.3; Machine Learning Systems Vol 2 (Serving Regimes, Memory and Decode-Time Management); OSTEP Ch18–20.

**Đề bài:**
1. Tính tay KV cache của một model cụ thể (ví dụ 7B: 32 lớp, 32 head, head_dim 128, fp16) cho mỗi token; với GPU 24 GB, trừ trọng số model, còn chứa được bao nhiêu token.
2. Bộ mô phỏng theo bước: request đến theo trace (độ dài prompt và độ dài output lấy ngẫu nhiên theo phân phối lệch); mỗi bước, mỗi request đang chạy sinh thêm 1 token.
3. Ba bộ cấp phát: (a) cấp khối liền theo độ dài tối đa (ví dụ 2048 token); (b) cấp khối liền theo đúng độ dài thật (gian lận vì phải biết trước, dùng làm mức trần); (c) cấp theo block 16 token với bảng block cho từng request.
4. Lập lịch continuous batching: request xong thì rời lô ngay, request mới vào khi còn đủ block. Hết block thì tạm dừng request vào sau cùng, trả block của nó, chạy lại sau.
5. Chia sẻ prefix: các request có cùng system prompt dùng chung block, có đếm tham chiếu, ghi thì copy-on-write.

**Kiểm tra:**
- Bảng (a), (b), (c): số request chạy đồng thời trung bình, throughput token/giây theo mô phỏng, tỷ lệ bộ nhớ bị phí.
- Bất biến kiểm sau mỗi bước: block đang dùng + block trống = tổng số block; không block nào thuộc hai request trừ khi đếm tham chiếu lớn hơn 1.
- Với prefix chung 500 token, lượng bộ nhớ tiết kiệm được khớp với số tính tay.

**Câu hỏi:** Block của KV cache giống và khác trang bộ nhớ ảo trong OSTEP Ch18–20 ở chỗ nào? Vì sao cấp theo độ dài tối đa lại phí nhiều như vậy?

**Áp dụng vào dự án:** Phase 8; nối Phase 1 (A3, A5) với AI Infrastructure: cùng một ý tưởng quản lý trang, khác tầng.

### F3. All-reduce: tham số server, vòng và cây ★★

**Mục tiêu:** tự cài all-reduce ba kiểu và đo vì sao ring all-reduce chịu được nhiều máy.

**Đọc trước:** Machine Learning Systems Vol 2 (Data Parallelism, Collective Communication, AllReduce Algorithms); Understanding AI Infra 6.4.

**Đề bài:**
1. N tiến trình (N từ 2 tới 8) trên một máy hoặc nhiều máy ảo; mỗi tiến trình có một vector float32 kích thước M (từ 1 MB tới 256 MB).
2. Ba thuật toán: (a) tham số server: mọi tiến trình gửi về rank 0, rank 0 cộng rồi gửi lại; (b) ring all-reduce: N−1 bước reduce-scatter rồi N−1 bước all-gather; (c) cây nhị phân: reduce lên gốc rồi broadcast xuống.
3. Giới hạn băng thông và thêm trễ bằng `tc netem` (ví dụ `rate 1gbit delay 1ms`) để giống mạng giữa các máy.
4. Đo thời gian theo (N, M), so với mô hình α–β.
5. Chồng lấn tính và truyền: chia vector thành từng khối; trong lúc "tính gradient" khối sau (mô phỏng bằng `sleep`) thì all-reduce khối trước.

**Kiểm tra:**
- Cả ba cách cho kết quả đúng bằng tổng tính tuần tự, trong sai số float cho phép.
- Biểu đồ thời gian theo N và M: tham số server tăng gần tuyến tính theo N; ring gần như không đổi khi M lớn; cây thắng khi M nhỏ.
- Số đo khớp mô hình α–β trong khoảng ±30%.
- Có chồng lấn thì thời gian một "bước huấn luyện" giảm; ghi lại giảm bao nhiêu.

**Câu hỏi:** Mỗi máy trong ring gửi bao nhiêu byte cho một lần all-reduce M byte? Khi nào cây thắng ring?

**Áp dụng vào dự án:** Phase 8 (Collective Communication); nối nhóm B (mạng) và nhóm C (phân tán) với AI Infrastructure.

## Thứ tự gợi ý

Các làn chạy song song, mỗi làn đi theo thứ tự của nó. Hai làn AI là tùy chọn:

| Làn | Thứ tự | Khi nào |
|---|---|---|
| Core | A1 → A2 → A3 → A4 → A5 → A6 → A8 → A7 → A9 → B1 → B2 → B4 → B3 → C1 → C2 → C3 → C5 → C6 → C4 | Đi trước phase tương ứng khoảng 1–2 tuần |
| Nhóm (HK2) | D1 → D2 → D3, rồi mỗi người làm lab của service mình nhận (D4 cho Gateway, D5 cho Quota) | Tuần 1–4 của HK2, trước khi chia service |
| Tích hợp và giao hàng | G1 → G2 → G6 → G5 → G4 → G7 → G3 | G1, G2 ngay đầu HK2 cùng D1; G4, G5 sau D2; G3 sau C4 và D4 |
| AI (tùy chọn) | E1 → E2 → C4 → E3 → E4 | Sau 30/12/2026, sau khi xong D1; làm khi còn thời gian |
| Hạ tầng cho AI (tùy chọn) | F1 → F2 → F3 | Phase 8; F2 cần A3, A5; F3 cần B2, B4 |

**Nếu chỉ có thời gian cho 5 bài, chọn:** A1, A6, D2, D3, E2. Năm bài này đi vào đúng năm chỗ khó nhất: độ bền dữ liệu, khôi phục sau khi sập, sự kiện không mất, hoàn tác khi lỗi, và đo model cho công bằng.

**Bảng tổng hợp:**

| Lab | Tên | Độ khó | Ngôn ngữ | Áp dụng vào |
|---|---|---|---|---|
| A1 | Ghi xuống đĩa thật sự | ★ | C | `wal.c`, chính sách `fsync` |
| A2 | Kho key-value bằng log | ★★ | C | Nấc 0–1, `lsm.c` |
| A3 | Slotted page | ★★ | C | `page.c` |
| A4 | B+Tree trong RAM | ★★★ | C | `btree.c` |
| A5 | Mô phỏng buffer pool | ★ | C | `bufpool.c` |
| A6 | WAL và khôi phục | ★★★ | C | `wal.c`, cổng ra Phase 1 |
| A7 | Khóa, race, thread pool | ★★ | C | Phase 2 |
| A8 | Khôi phục theo trang | ★★★ | C | `bufpool.c`, `recovery.c`, torn page |
| A9 | Tín hiệu và tắt êm | ★★ | C | Phase 2, tắt êm, PID 1 của `ouro-run` |
| B1 | Bốn kiến trúc server | ★★★ | C | `ouro-net`, Phase 3 |
| B2 | Đóng khung gói tin | ★★ | C | Wire protocol |
| B3 | Viết lại bằng Go | ★★ | Go | Phase 4 |
| B4 | Nhìn TCP làm việc | ★★ | C / shell | Phase 3, timeout của `ouro-net` |
| C1 | Raft: bầu leader | ★★★ | Go | `ouro-dist` |
| C2 | Raft: nhân bản log | ★★★ | Go | `ouro-dist` |
| C3 | Container 100 dòng | ★★★ | Go | `ouro-run` |
| C4 | Vòng Reconcile mini | ★★ | Go | `ouro-ctl`, autoscaler bản BTL |
| C5 | Mạng container | ★★★ | Go | `ouro-run`, IPAM |
| C6 | Siết quyền container | ★★★ | Go | `ouro-run`, bảo mật |
| D1 | Interface, fake, test hợp đồng | ★★ | Go | Cả 6 interface |
| D2 | Outbox, consumer idempotent | ★★★ | Go / Java | Compute API, Billing |
| D3 | Saga có bước bù | ★★★ | Go | Compute API |
| D4 | Gateway mini | ★★ | Go | Gateway |
| D5 | Tranh chấp hạn mức | ★★ | Go | Quota |
| G1 | Pipeline CI | ★★ | Go · GitHub Actions | CI của repo, cả nhóm |
| G2 | Build image một lần | ★★ | Docker · CI | Image 6 service |
| G3 | Deploy dần, tự quay lui | ★★★ | Go | `ouro-ctl`, deploy HK2 |
| G4 | Retry, backoff, dead-letter | ★★ | Go · Kafka | Billing, mọi consumer |
| G5 | Consumer group, thứ tự | ★★ | Go · Kafka | Chọn key, số partition |
| G6 | Đổi schema an toàn | ★★ | Go · Protobuf | Sự kiện và API giữa service |
| G7 | Tracing xuyên service | ★★★ | Go | Quan sát 6 service, gỡ lỗi Saga |
| E1 | Load generator và trace | ★★ | Python / Go | Bước 1 phần AI |
| E2 | Baseline trước, model sau | ★★★ | Python | Autoscale dự đoán |
| E3 | Model sau interface, có dự phòng | ★★ | Go + Python | Autoscaler, Predictor |
| E4 | Phát hiện máy bất thường | ★★★ | Python | Theo dõi node |
| F1 | Server suy luận gom lô | ★★ | Python | Phase 8, serving |
| F2 | KV cache theo trang | ★★★ | Python / Go | Phase 8, bộ nhớ LLM |
| F3 | All-reduce | ★★ | Go | Phase 8, huấn luyện phân tán |

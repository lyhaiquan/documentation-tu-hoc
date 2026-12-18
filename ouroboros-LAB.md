# Ouroboros — Bộ lab học trước khi xây

> Bản 15/12/2026. Mỗi lab là một chương trình nhỏ, thường 100–300 dòng, để học **một cơ chế** cho thật hiểu.
> Làm xong lab thì viết phần thật của dự án, lúc đó bạn đã biết mình đang làm gì.
> Lab không thay checklist trong `ouroboros-PROGRESS.md`: checklist là **xây thật**, lab là **tập trước**.

## Cách dùng bộ lab này

![Hình 1. Bản đồ lab: 5 nhóm, mỗi nhóm dẫn vào một phần của dự án.](hinh-ouroboros/6-ban-do-lab.png)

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
5. **Không cần làm hết theo thứ tự.** Ba làn (core, nhóm, AI) chạy song song được. Thứ tự gợi ý ở mục cuối.

**Ký hiệu độ khó:** ★ dễ (2–4 giờ) · ★★ vừa (4–8 giờ) · ★★★ khó (8–15 giờ).

## Nhóm A — Lưu trữ (C · phục vụ `ouro-store`, Phase 1–2)

### A1. Ghi xuống đĩa thật sự nghĩa là gì ★

**Mục tiêu:** hiểu vì sao `write()` xong chưa chắc đã có dữ liệu trên đĩa, `fsync` tốn bao nhiêu, và cách phát hiện bản ghi bị ghi dở.

**Đọc trước:** TLPI Ch13 (I/O buffering); OSTEP Ch42 (crash consistency); CSAPP Ch10.

**Đề bài:**
1. Viết `appender`: ghi 100.000 bản ghi vào cuối một file. Mỗi bản ghi có dạng `[độ dài 4 byte][CRC32 4 byte][dữ liệu]`.
2. Làm ba chế độ: không `fsync`; `fsync` sau mỗi bản ghi; `fsync` sau mỗi 100 bản ghi (group commit). Đo số bản ghi/giây của từng chế độ.
3. Viết `reader`: đọc lại file từ đầu, kiểm CRC. Gặp bản ghi hỏng hoặc thiếu ở cuối thì cắt bỏ phần đuôi đó và báo đã cắt bao nhiêu byte.
4. Thử hai kiểu "chết": `kill -9` tiến trình đang ghi, và (trong máy ảo) mất điện giả bằng `echo b > /proc/sysrq-trigger`. Kiểu thứ hai cần bật trước `echo 1 > /proc/sys/kernel/sysrq`.

**Kiểm tra:**
- Bảng ba chế độ, có số bản ghi/giây.
- Sau `kill -9`: chế độ không `fsync` có mất bản ghi nào không? (Gợi ý: dữ liệu vẫn nằm trong page cache của kernel.)
- Sau khi mất điện giả: chế độ nào mất bản ghi, và có bản ghi nào đã được "xác nhận" (in ra sau `fsync`) mà vẫn mất không? Đáp án đúng là không được có.
- `reader` không bao giờ trả về một bản ghi hỏng.

**Câu hỏi:** vì sao `kill -9` không làm mất dữ liệu đã `write()`, còn mất điện thì có? Tạo file mới xong thì có cần `fsync` cả thư mục chứa nó không, vì sao?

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
1. Một trang 4096 byte gồm: header (số slot, chỗ trống bắt đầu ở đâu, checksum), mảng slot mọc từ đầu trang, dữ liệu mọc từ cuối trang.
2. Cài `insert` (trả về số slot), `get(slot)`, `delete(slot)`, `compact()` (dồn dữ liệu để gom chỗ trống, số slot giữ nguyên).
3. Ghi và đọc trang từ file bằng `pread` và `pwrite`, có kiểm checksum.

**Kiểm tra:**
- Test ngẫu nhiên 1 triệu thao tác, so với một mô hình đơn giản trong RAM. Sau mỗi thao tác kiểm các bất biến: không hai bản ghi đè lên nhau, tổng chỗ trống + chỗ dùng = 4096.
- Sửa tay một byte trong file thì đọc lại phải báo lỗi checksum.

**Câu hỏi:** vì sao `delete` không xóa ngay số slot? Trang lớn hơn (16 KB) thì được gì, mất gì?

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
1. Kho key-value trong RAM (một `map`). Mọi thay đổi ghi vào WAL trước (định dạng A1, mỗi bản ghi có LSN tăng dần), rồi mới sửa `map`.
2. `checkpoint()`: ghi toàn bộ `map` ra file snapshot kèm LSN cuối, `fsync`, đổi tên nguyên tử, rồi cắt bớt WAL.
3. Khởi động: nạp snapshot, rồi phát lại các bản ghi WAL có LSN lớn hơn LSN của snapshot.
4. Viết bộ tra tấn: tiến trình cha `fork` ra tiến trình con. Con ghi key liên tục và báo "đã xác nhận key k" qua pipe sau mỗi lần `fsync`. Cha `kill -9` con ở thời điểm ngẫu nhiên, mở lại kho, kiểm mọi key đã xác nhận đều còn. Lặp 1000 lần.

**Kiểm tra:** 1000 vòng tra tấn không lỗi, kể cả khi bị giết đúng lúc đang `checkpoint`. Thêm vài vòng mất điện giả trong máy ảo như ở A1.

**Câu hỏi:** nếu snapshot đã ghi xong nhưng WAL chưa kịp cắt thì sao? Phát lại một bản ghi hai lần có sao không? (Đây là idempotent, sẽ gặp lại ở nhóm D.)

**Áp dụng vào dự án:** `wal.c` và `recovery.c`, tuần 12–13; bộ tra tấn này dùng thẳng cho cổng ra Phase 1 ("1000 lần `kill -9`").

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

## Nhóm B — Mạng (C rồi Go · phục vụ `ouro-net`, Phase 3–4)

### B1. Một server, bốn kiến trúc ★★★

**Mục tiêu:** thấy bằng số vì sao server hiện đại dùng event loop.

**Đọc trước:** UNP Ch1–6, Ch30; TLPI Ch56–61, Ch63.

**Đề bài:**
1. Server echo (nhận gì trả nấy), viết bốn bản: lần lượt từng client; `fork` mỗi kết nối; mỗi kết nối một luồng; `epoll` + event loop.
2. Viết client tải: mở N kết nối, mỗi kết nối gửi liên tục, ghi lại độ trễ từng request.
3. Tăng N từ 10 lên 10.000.

**Kiểm tra:** bảng bốn bản × số kết nối: throughput, p50, p99, RAM. Ghi lại mỗi bản chết ở bao nhiêu kết nối và vì sao (hết tiến trình, hết bộ nhớ stack, hết file descriptor).

**Câu hỏi:** `epoll` ở chế độ edge-triggered thì bắt buộc phải đọc tới khi gặp `EAGAIN`. Vì sao?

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

## Nhóm C — Phân tán, container, điều phối (Go · phục vụ `ouro-dist`, `ouro-run`, `ouro-ctl`)

### C1. Raft: chỉ bầu leader ★★★

**Mục tiêu:** hiểu phần khó nhất của Raft khi chưa có mạng thật làm rối.

**Đọc trước:** bài báo Raft (Hình 2 là quan trọng nhất); Database Internals Ch14; DDIA Ch9.

**Đề bài:**
1. Năm node là năm goroutine trong cùng một chương trình. Chúng gửi tin cho nhau qua một "mạng giả" có thể làm mất tin, làm trễ tin, hoặc cắt hẳn một node.
2. Cài bầu leader: term, phiếu bầu, heartbeat, election timeout ngẫu nhiên (ví dụ 150–300 ms).
3. Ghi log mọi sự kiện "node X thành leader ở term T".

**Kiểm tra:**
- Không bao giờ có hai leader trong cùng một term (kiểm tự động trên log).
- Cắt leader khỏi mạng thì có leader mới trong vòng 1 giây.
- Nối lại leader cũ thì nó tự lùi về làm follower.
- Chạy 1000 lần với seed ngẫu nhiên khác nhau, lần nào cũng đúng.

**Câu hỏi:** vì sao election timeout phải ngẫu nhiên?

**Áp dụng vào dự án:** `ouro-dist`, Phase 5.

### C2. Raft: nhân bản log ★★★

**Mục tiêu:** hiểu thế nào là "đã commit" và vì sao commit thì không bao giờ mất.

**Đọc trước:** bài báo Raft, mục 5.3–5.4.

**Đề bài:** mở rộng C1. Leader nhận lệnh `set k v`, gửi cho follower, commit khi đa số đã nhận, rồi mỗi node áp lệnh vào `map` của mình.

**Kiểm tra:** chạy kèm lỗi mạng ngẫu nhiên. Mọi lệnh đã báo commit cho client đều xuất hiện trên mọi node theo cùng thứ tự. Các `map` cuối cùng giống hệt nhau.

**Câu hỏi:** leader mới có thể có ít log hơn leader cũ không? Quy tắc bầu chọn nào ngăn nó xóa mất lệnh đã commit?

**Áp dụng vào dự án:** `ouro-dist`, phần replication bọc `ouro-store`.

### C3. Container trong 100 dòng Go ★★★

**Mục tiêu:** thấy container chỉ là một tiến trình bị nhốt bằng vài tính năng của Linux.

**Đọc trước:** Container Security (Liz Rice) Ch2–4; TLPI Ch28 (`clone`).

**Cần:** máy ảo Linux có quyền root. WSL2 không đủ cho phần cgroup và mạng.

**Đề bài:**
1. `run <lệnh>`: chương trình tự gọi lại chính nó trong namespace mới (UTS, PID, mount) qua `SysProcAttr.Cloneflags`.
2. Bên trong: đặt hostname riêng, chuyển gốc hệ tệp sang một thư mục rootfs Alpine giải nén sẵn (`chroot` trước, `pivot_root` sau), mount `/proc`.
3. Tạo một cgroup v2, ghi `memory.max = 100M`, đưa tiến trình con vào bằng `cgroup.procs`. Nhớ bật bộ điều khiển `memory` trong `cgroup.subtree_control` của cgroup cha.

**Kiểm tra:**
- `ps` bên trong chỉ thấy vài tiến trình, PID bắt đầu từ 1.
- `hostname` bên trong khác bên ngoài.
- Một chương trình cố cấp phát 200 MB thì bị kernel giết (OOM).

**Câu hỏi:** liệt kê đúng thứ tự các syscall bạn đã gọi. Vì sao phải mount `/proc` **sau** khi vào PID namespace mới?

**Áp dụng vào dự án:** `ouro-run`, Phase 6. Câu hỏi trên chính là tiêu chí xong của Phase 6.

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

## Nhóm E — AI trong hạ tầng (Python + Go · phục vụ phần đề xuất, làm sau 30/12)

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
1. Viết bộ mô phỏng chạy offline trên trace E1. Mỗi replica chịu được C request/s. Thêm replica mất d phút mới chạy được (khởi động nguội). Phút nào tải vượt `replica × C` thì tính là vi phạm SLO.
2. Cài bốn chính sách: luật cứng theo ngưỡng; dự báo ngây thơ (giá trị phút trước); trung bình trượt; LSTM bằng PyTorch dự báo tải d phút tới.
3. Chia train/test **theo thời gian** (5 ngày đầu train, 2 ngày sau test), không xáo trộn.

**Kiểm tra:** bảng 4 chính sách × (số phút vi phạm SLO, tổng replica-giờ, số lần scale), tính trên 2 ngày test. Thêm một dòng "biết trước tương lai" làm mức trần.

**Câu hỏi:** nếu LSTM chỉ hơn trung bình trượt một chút thì có đáng dùng không? Khởi động nguội d tăng lên thì khoảng cách giữa dự báo và luật cứng thay đổi thế nào?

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

## Thứ tự gợi ý

Ba làn chạy song song, mỗi làn đi theo thứ tự của nó:

| Làn | Thứ tự | Khi nào |
|---|---|---|
| Core | A1 → A2 → A3 → A4 → A5 → A6 → A7 → B1 → B2 → B3 → C1 → C2 → C3 → C4 | Đi trước phase tương ứng khoảng 1–2 tuần |
| Nhóm (HK2) | D1 → D2 → D3, rồi mỗi người làm lab của service mình nhận (D4 cho Gateway, D5 cho Quota) | Tuần 1–4 của HK2, trước khi chia service |
| AI (đề xuất) | E1 → E2 → C4 → E3 → E4 | Sau 30/12/2026, sau khi xong D1 |

**Nếu chỉ có thời gian cho 5 bài, chọn:** A1, A6, D2, D3, E2. Năm bài này đi vào đúng năm chỗ khó nhất: độ bền dữ liệu, khôi phục sau khi sập, sự kiện không mất, hoàn tác khi lỗi, và đo model cho công bằng.

**Bảng tổng hợp:**

| Lab | Tên | Độ khó | Ngôn ngữ | Áp dụng vào |
|---|---|---|---|---|
| A1 | Ghi xuống đĩa thật sự | ★ | C | `wal.c`, chính sách `fsync` |
| A2 | Kho key-value bằng log | ★★ | C | Nấc 0–1, `lsm.c` |
| A3 | Slotted page | ★★ | C | `page.c` |
| A4 | B+Tree trong RAM | ★★★ | C | `btree.c` |
| A5 | Mô phỏng buffer pool | ★ | C | `bufpool.c` |
| A6 | WAL và khôi phục | ★★★ | C | `wal.c`, `recovery.c`, cổng ra Phase 1 |
| A7 | Khóa, race, thread pool | ★★ | C | Phase 2 |
| B1 | Bốn kiến trúc server | ★★★ | C | `ouro-net`, Phase 3 |
| B2 | Đóng khung gói tin | ★★ | C | Wire protocol |
| B3 | Viết lại bằng Go | ★★ | Go | Phase 4 |
| C1 | Raft: bầu leader | ★★★ | Go | `ouro-dist` |
| C2 | Raft: nhân bản log | ★★★ | Go | `ouro-dist` |
| C3 | Container 100 dòng | ★★★ | Go | `ouro-run` |
| C4 | Vòng Reconcile mini | ★★ | Go | `ouro-ctl`, autoscaler bản BTL |
| D1 | Interface, fake, test hợp đồng | ★★ | Go | Cả 6 interface |
| D2 | Outbox, consumer idempotent | ★★★ | Go / Java | Compute API, Billing |
| D3 | Saga có bước bù | ★★★ | Go | Compute API |
| D4 | Gateway mini | ★★ | Go | Gateway |
| D5 | Tranh chấp hạn mức | ★★ | Go | Quota |
| E1 | Load generator và trace | ★★ | Python / Go | Bước 1 phần AI |
| E2 | Baseline trước, model sau | ★★★ | Python | Autoscale dự đoán |
| E3 | Model sau interface, có dự phòng | ★★ | Go + Python | Autoscaler, Predictor |
| E4 | Phát hiện máy bất thường | ★★★ | Python | Theo dõi node |

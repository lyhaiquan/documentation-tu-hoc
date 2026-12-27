# Khóa học Hệ phân tán: đề cương chi tiết (bản nháp 1, 18/12/2026)

Đề cương này tổng hợp các tài liệu phân tán đang có trong repo của Quân. Mỗi đơn vị kiến thức chỉ lấy **một nguồn chính** (nguồn tốt nhất cho chủ đề đó); nguồn trùng được ghi ở cột "Bỏ/phụ" để thấy rõ chỗ trùng. Mục lục được đọc trực tiếp từ file PDF và `nguon-giao-an/toc.json`, không dựa vào trí nhớ.

**17 chương · 125 đơn vị kiến thức.**

## Ký hiệu nguồn

| Mã | Tài liệu | Vị trí | Bản Việt |
|---|---|---|---|
| DDIA | Designing Data-Intensive Applications (Kleppmann, 2017) | `documentation-tu-hoc/sach/` (main) | Có |
| DS | Distributed Systems: Principles and Paradigms 2nd Ed (Tanenbaum, van Steen, 2007) | như trên | Có |
| DBI | Database Internals (Petrov, 2019), Part II Ch8–14 | như trên | Có |
| DSGO | Distributed Services with Go (Jeffery, 2021) | như trên | Có |
| SDI1 | System Design Interview Vol 1 2nd Ed (Alex Xu) | như trên | Có |
| SDI2 | System Design Interview Vol 2 (Alex Xu) | như trên | Không. **File chỉ có 30 trang, không dùng được** |
| KAFKA | Kafka: The Definitive Guide 2nd Ed | như trên | Chỉ ch.1, 3, 4, 6, 7, 8 |
| MSP | Microservices Patterns (Richardson, 2018) | như trên | Có |
| DEDS | Designing Event-Driven Systems (Stopford) | như trên | Có |
| EIP | Enterprise Integration Patterns (Hohpe, Woolf) | như trên | Có |
| SLIDE | "Lập trình phân tán và giao tiếp bất đồng bộ" (108 slide: client-server, Java RMI, async, message broker, đảm bảo message, gRPC + broker) | như trên | Tiếng Việt |
| DIS-xx | Ngày thứ xx trong giáo án môn Hệ phân tán (19 ngày) | `nguon-giao-an/s_dis.py` (main), trùng với `giao-an-tu-hoc-he-thong/_src-giao-an/s_dis.py` | Tiếng Việt |
| OURO | Khung Ouroboros (code Go + test) | `documentation-tu-hoc`, nhánh `khung-go-ouroboros`, thư mục `ouroboros/` | Tiếng Việt |
| LAB-xx | Bộ lab Ouroboros (38 bài) | nhánh `claude/great-franklin-3vtil2`, `ouroboros-LAB.md` | Tiếng Việt |
| **[THIẾU]** | Chưa có trong repo, cần thêm nguồn ngoài | xem mục "Chỗ nguồn còn mỏng" cuối file | |

Số trang: DDIA, DBI, DSGO, KAFKA, MSP, SDI1 là **số trang PDF bản tiếng Anh** (khớp `toc.json` và thanh trang của trình xem). DS dẫn theo **số mục** (trang in + 19 = trang PDF).

## Quy ước trang chương: lỗi, nguyên nhân, cách sửa (từ Chương 2)

Chương 1 là chương nền tảng nên mỗi đơn vị chỉ có một bước. **Từ Chương 2 trở đi**, mỗi đơn vị chuyên sâu có hai bước liền nhau:

1. **Bước khái niệm**: cơ chế hoặc mô hình, có animation như Chương 1.
2. **Bước "Lỗi và cách sửa"** (nhãn đỏ): với từng lỗi hay gặp của đơn vị đó
   - animation cho thấy lỗi xảy ra thế nào (màn đỏ),
   - **nguyên nhân gốc**,
   - **các cách khắc phục**, liệt kê nhiều cách nếu có; mỗi cách cũng có màn animation riêng (màn xanh) và ghi **cái giá** của cách đó.

Thẻ bên phải của bước lỗi luôn theo thứ tự: Biểu hiện, Nguyên nhân, Cách khắc phục (đánh số, kèm cái giá). Nguồn vẫn dẫn đủ 3 bản (gốc, Việt, song ngữ) với chương và trang. Mục lục mở đơn vị N.k ở bước khái niệm của nó.

---

## Chương 1. Nền tảng và mô hình hệ thống

Mục tiêu: nói chính xác "hệ phân tán khó ở đâu" trước khi học bất kỳ thuật toán nào.

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 1.1 | Hệ phân tán là gì | Định nghĩa, 4 mục tiêu, các loại trong suốt, khả năng mở rộng theo 3 chiều | DS 1.1–1.2 | | Một request đi qua nhiều máy; bật/tắt từng loại trong suốt để thấy cái gì lộ ra | DIS-01 |
| 1.2 | Ngụy biện và lỗi từng phần | 8 ngụy biện, lỗi từng phần, vì sao không phân biệt được nút chậm với nút chết | DBI Ch8 "Fallacies" (tr.195) | DDIA Ch8 "Faults and Partial Failures" (tr.296) | Gói tin rơi, trễ, nhân đôi; người xem đoán "B chết hay chậm?" | DIS-04; OURO `memnet` TestDropAll, TestDelayBounded |
| 1.3 | Kiến trúc hệ phân tán | Tầng, client-server, P2P có cấu trúc/không cấu trúc, lai | DS 2.1–2.2 | | Chuyển qua lại giữa các topology, đánh dấu điểm lỗi đơn | DIS-02 |
| 1.4 | Mô hình đồng bộ | Synchronous, asynchronous, partially synchronous; timeout có nghĩa gì trong từng mô hình | DBI Ch8 "System Synchrony" (tr.211) | DDIA Ch8 "Synchronous vs Asynchronous Networks" (tr.306) | Ba trục thời gian: trễ có giới hạn, vô hạn, "cuối cùng có giới hạn" | |
| 1.5 | Mô hình lỗi | Crash-stop, crash-recovery, omission, arbitrary (Byzantine) | DBI Ch8 "Failure Models" (tr.212) | DS 8.1.2 (bảng phân loại) | Bốn nút hỏng theo bốn kiểu, cùng nhận một chuỗi tin | |
| 1.6 | Two Generals và FLP | Vì sao không có thỏa thuận chắc chắn qua kênh mất tin; FLP: không có đồng thuận tất định trong mô hình bất đồng bộ có 1 nút chết | DBI Ch8 (tr.208, 210) | | Hai tướng gửi sứ giả qua thung lũng; FLP: một nút "chậm mãi" chặn quyết định | [THIẾU] paper FLP để đi sâu chứng minh |
| 1.7 | Đo lường hệ thống | Reliability, scalability, maintainability; p50/p99; tail latency khuếch đại khi fan-out | DDIA Ch1 (tr.25–48) | | Histogram latency; fan-out 1 → 100 dịch vụ làm p99 tăng | DIS-03; OURO `internal/perf` |

## Chương 2. Truyền thông giữa các nút

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 2.1 | Kiểu truyền thông | Transient/persistent × sync/async, giao thức phân tầng | DS 4.1 | | Ma trận 4 ô, mỗi ô một luồng tin | |
| 2.2 | RPC và RMI | Stub, marshalling, truyền tham số, async RPC; RPC che mạng được đến đâu | DS 4.2 | SLIDE phần Java RMI | Lời gọi hàm bị "xẻ đôi" qua mạng, stub đóng gói tham số | |
| 2.3 | Ngữ nghĩa RPC khi có lỗi | At-most-once, at-least-once, exactly-once; idempotency, khử trùng theo client_id + seq | DS 8.3.2 | SLIDE "Đảm bảo message" | 5 kịch bản: mất request, mất reply, server sập trước/sau xử lý; retry gây làm hai lần | LAB-C2 bước 5 |
| 2.4 | Mã hóa và tiến hóa schema | JSON, Protobuf, Avro; tương thích tiến/lùi; dataflow qua DB, RPC, message | DDIA Ch4 (tr.133–166) | DSGO Ch2 (Protobuf, dùng cho phần code) | Client cũ nhận message có trường mới; trường bị đổi tên làm vỡ | LAB-G6 |
| 2.5 | gRPC trong thực tế | Service định nghĩa bằng proto, streaming, interceptor | DSGO Ch4 (tr.64–82) | | Stream hai chiều giữa client và server | OURO `netgo` tests (frame, multiplex) |
| 2.6 | Đóng khung tin | TCP là luồng byte; length-prefix, đọc không trọn gói | LAB-B2 | | Luồng byte bị cắt sai chỗ, bộ đọc ghép lại | LAB-B2 |
| 2.7 | Message-oriented và broker | Hàng đợi bền, pub/sub, kênh, điểm cuối | DS 4.3 | SLIDE "Message Broker"; EIP Ch1–3 (chỉ lấy từ vựng mẫu) | Producer và consumer tách rời bởi hàng đợi; consumer tắt mà tin vẫn còn | |
| 2.8 | Timeout, retry, backoff, circuit breaker | Chọn timeout, exponential backoff + jitter, retry storm, circuit breaker | DDIA Ch8 "Timeouts and Unbounded Delays" (tr.303) | MSP 3.2 (circuit breaker, tr.102) | Retry đồng loạt làm sập server vs backoff có jitter giãn tải | OURO `cloud/resilience` tests; LAB-G4 |

## Chương 3. Thời gian, đồng hồ và thứ tự

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 3.1 | Đồng hồ vật lý và đồng bộ | Drift, skew; Cristian, Berkeley, NTP | DS 6.1 | | Các đồng hồ trôi khác tốc độ; NTP tính offset từ 4 mốc thời gian | DIS-08 |
| 3.2 | Đồng hồ không đáng tin | Monotonic vs time-of-day; LWW mất ghi do lệch giờ; process pause (GC) | DDIA Ch8 "Unreliable Clocks" (tr.309–321) | | GC dừng 10 giây, lease hết hạn mà nút vẫn tưởng mình là leader | |
| 3.3 | Happens-before và Lamport clock | Quan hệ nhân quả, đồng hồ logic, thứ tự toàn phần (ts, id) | DS 6.2.1 | | 3 tiến trình trao tin, số Lamport nhảy theo max+1 | DIS-08 |
| 3.4 | Vector clock và version vector | Phát hiện đồng thời; so sánh vector | DS 6.2.2 | DDIA Ch5 "Detecting Concurrent Writes" (tr.206) | Vector cập nhật theo từng tin; tô màu cặp sự kiện đồng thời | DIS-08 |
| 3.5 | Thứ tự nhân quả trong hệ dữ liệu | Causality, sequence number, vì sao Lamport chưa đủ cho ràng buộc duy nhất | DDIA Ch9 "Ordering Guarantees" (tr.361–369) | | Đăng ký username: hai yêu cầu cùng lúc, chỉ biết thắng thua sau khi đã trả lời | |
| 3.6 | TrueTime và Hybrid Logical Clock | Khoảng bất định, commit-wait; HLC gộp vật lý và logic | DBI Ch13 Spanner (tr.289) | | Khoảng [earliest, latest] và commit-wait chờ hết khoảng | [THIẾU] Spanner paper, HLC paper |
| 3.7 | Snapshot toàn cục | Trạng thái toàn cục nhất quán, thuật toán Chandy-Lamport | (không sách nào có) | | Marker lan theo kênh, chụp trạng thái kênh | [THIẾU] Chandy-Lamport 1985 |

## Chương 4. Phát hiện lỗi, thành viên và gossip

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 4.1 | Heartbeat và timeout | Đánh đổi phát hiện nhanh vs báo nhầm; completeness, accuracy | DBI Ch9 "Heartbeats and Pings" (tr.217) | | Thanh trượt T: T nhỏ báo nhầm nhiều, T lớn phát hiện chậm | DIS-04 lab |
| 4.2 | Phi-accrual detector | Mức nghi ngờ liên tục từ phân phối khoảng heartbeat | DBI Ch9 (tr.220) | | Đồ thị φ tăng dần khi heartbeat trễ | |
| 4.3 | SWIM | Ping, ping-req gián tiếp, suspect, piggyback | DBI Ch9 "Gossip and Failure Detection" (tr.221) | | Vòng ping gián tiếp qua k nút | OURO `dist/gossip` (còn TODO, chưa có test); [THIẾU] SWIM paper |
| 4.4 | Gossip dissemination | Lan tin kiểu dịch bệnh, overlay, hybrid gossip, partial views | DBI Ch12 "Gossip Dissemination" (tr.271–276) | DS 4.5.2 | Tin đồn lan theo vòng; đồ thị số nút đã biết theo thời gian | |
| 4.5 | Membership và service discovery | Serf, nút gia nhập/rời, cập nhật danh sách | DSGO Ch7 (tr.119–145) | | Nút mới gia nhập, cả cụm cập nhật bảng thành viên | OURO `cloud/gateway` discovery_test, `ctl/registry` tests |

## Chương 5. Loại trừ tương hỗ, bầu lãnh đạo, lease

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 5.1 | Loại trừ tương hỗ | Tập trung, phi tập trung, Ricart-Agrawala, token ring; so số tin nhắn | DS 6.3 | | 4 thuật toán chạy cạnh nhau, đếm tin nhắn mỗi lần vào vùng găng | DIS-09 |
| 5.2 | Bầu lãnh đạo cổ điển | Bully, ring, invitation, next-in-line, candidate/ordinary | DBI Ch10 (tr.226–235) | DS 6.5 | Bully: nút ID cao "bắt nạt" dần lên tới đỉnh | DIS-09 lab |
| 5.3 | Split-brain và đa số | Sự thật do đa số quyết định; vì sao cần quorum | DDIA Ch8 "Knowledge, Truth, and Lies" (tr.322) | | Mạng chia đôi, hai leader cùng nhận ghi | DIS-09 lab |
| 5.4 | Lease và fencing token | Lease có hạn, fencing token chặn client cũ | DDIA Ch8 (tr.322–326) | | Client bị GC pause ghi trễ, storage từ chối vì token nhỏ hơn | OURO `ctl/registry` (lease, Keeper); [THIẾU] Chubby paper |
| 5.5 | Dịch vụ điều phối | ZooKeeper/etcd: lock, election, watch, ephemeral node | DDIA Ch9 "Membership and Coordination Services" (tr.392) | | Session hết hạn, node tạm biến mất, watcher được báo | OURO `ctl/registry` Watch; [THIẾU] ZooKeeper paper |

## Chương 6. Nhân bản (Replication)

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 6.1 | Leader-follower | Đồng bộ, bán đồng bộ, bất đồng bộ và giá phải trả | DDIA Ch5 (tr.174–177) | DS 7.5.2 | Ghi đi tới leader, ack từ follower; async mất ghi khi leader chết | DIS-05 lab |
| 6.2 | Thêm follower và failover | Catch-up từ snapshot + log; phát hiện leader chết, bầu mới, nguy cơ mất ghi | DDIA Ch5 (tr.177–180) | | Follower mới chép snapshot rồi đuổi theo log; failover làm mất ghi chưa nhân bản | DIS-05 |
| 6.3 | Hiện thực replication log | Statement-based, WAL shipping, logical (row) log, trigger | DDIA Ch5 (tr.180–182) | | Một lệnh UPDATE biểu diễn theo 4 kiểu log | LAB-A6 |
| 6.4 | Replication lag và đảm bảo phía client | Read-your-writes, monotonic reads, monotonic writes, writes-follow-reads, consistent prefix | DDIA Ch5 (tr.183–189) | DS 7.3 (thêm monotonic writes, writes-follow-reads) | Người dùng đăng bình luận rồi F5 thì mất; sửa bằng đọc từ leader | DIS-06 lab |
| 6.5 | Multi-leader | Use case, xung đột ghi, cách giải quyết, topology | DDIA Ch5 (tr.190–198) | | Hai DC sửa cùng khóa; topology vòng/sao/all-to-all làm tin đến sai thứ tự | |
| 6.6 | Leaderless và quorum | R + W > N, giới hạn của quorum | DDIA Ch5 (tr.199–205) | DBI Ch11 "Tunable Consistency" (tr.256); DS 7.5.3 | Thanh trượt R, W với N = 3, 5; tô vùng giao nhau | DIS-07 lab |
| 6.7 | Sloppy quorum và hinted handoff | Giữ hộ ghi khi nút chủ vắng | DDIA Ch5 (tr.205) | DBI Ch12 (tr.267) | Nút "trọ" giữ ghi, trả lại khi chủ quay về | |
| 6.8 | Phát hiện ghi đồng thời | LWW, happens-before, version vector, siblings | DDIA Ch5 (tr.206–218) | | Giỏ hàng: hai client thêm đồ cùng lúc, gộp sibling | |
| 6.9 | Giao thức nhất quán | Primary-backup, local-write, active replication, quorum-based | DS 7.5.2–7.5.3 | | So sánh đường đi của một lệnh ghi trong 4 giao thức | |
| 6.10 | Chain replication và CRAQ | Ghi đi đầu tới đuôi, đọc ở đuôi; CRAQ đọc ở mọi nút | (không sách nào có) | | Chuỗi 4 nút, ghi chảy dọc chuỗi | [THIẾU] paper van Renesse 2004, CRAQ |
| 6.11 | Witness replica | Giảm chi phí lưu trữ mà vẫn giữ quorum | DBI Ch11 (tr.257) | | Nút witness chỉ bỏ phiếu, không giữ dữ liệu đầy đủ | |

## Chương 7. Mô hình nhất quán

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 7.1 | Phổ nhất quán | Nhất quán là hợp đồng giữa store và client; continuous consistency | DBI Ch11 "Consistency Models" (tr.243) | DS 7.2.1 | Thang dọc từ strict tới eventual | |
| 7.2 | Linearizability | Định nghĩa, điểm linearization, khác serializability | DDIA Ch9 (tr.346–352) | DBI Ch11 (tr.244) | Trục thời gian hai client, kéo điểm linearization trong khoảng mỗi thao tác | DIS-10 lab |
| 7.3 | Khi nào cần linearizability | Lock, ràng buộc duy nhất, cross-channel timing | DDIA Ch9 (tr.352–354) | | Upload ảnh + hàng đợi resize đọc thấy ảnh cũ | |
| 7.4 | Hiện thực linearizable | Single-leader, consensus đạt được; multi-leader, leaderless không đạt | DDIA Ch9 (tr.354–357) | | Quorum kiểu Dynamo vẫn trả giá trị cũ | |
| 7.5 | CAP và giá của nhất quán | CAP dùng cho đúng, harvest/yield, độ trễ của linearizability | DDIA Ch9 (tr.357–360) | DBI Ch11 (tr.237–240) | Mạng chia đôi, người xem chọn C hoặc A và thấy hậu quả | [THIẾU] PACELC (Abadi) |
| 7.6 | Sequential, causal, PRAM | Định nghĩa và ví dụ lịch sử hợp lệ/không hợp lệ | DBI Ch11 (tr.248–253) | DS 7.2.2 | Cùng một lịch sử, đổi mô hình thì kết luận đổi | |
| 7.7 | Session và eventual consistency | Session models, eventual consistency nghĩa chính xác | DBI Ch11 (tr.254–256) | (đã học phía client ở 6.4) | | |
| 7.8 | Kiểm tra linearizability tự động | Thuật toán WGL, Porcupine, cách Jepsen kiểm | OURO `internal/linz` (code + chú thích) | | Cây tìm kiếm thử các thứ tự, cắt nhánh sai | OURO linz tests: TestStaleReadIllegal, TestReadGoesBackwardIllegal, TestRandomLinearizableHistories…; `make linz`; [THIẾU] bài Porcupine/Jepsen |

## Chương 8. Nhất quán cuối cùng, anti-entropy và CRDT

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 8.1 | Read repair và digest read | Sửa bản sao lệch ngay trong lúc đọc | DBI Ch12 (tr.266–267) | | Đọc 3 bản, một bản cũ được ghi đè | |
| 8.2 | Merkle tree | So hai cây hash để tìm khoảng khóa lệch | DBI Ch12 (tr.268) | | Đi từ gốc xuống nhánh có hash khác | DIS-16 |
| 8.3 | Bitmap version vector | Theo dõi ghi bị thiếu giữa các bản sao | DBI Ch12 (tr.269) | | | |
| 8.4 | Strong eventual consistency và CRDT | G-Counter, PN-Counter, OR-Set, LWW-Register; tính chất hội tụ | DBI Ch11 (tr.259–263) | | Hai bản offline sửa riêng rồi merge ra cùng kết quả | DIS-17; [THIẾU] paper Shapiro để đi sâu |
| 8.5 | Ghép lại: KV kiểu Dynamo | Consistent hashing + quorum + vector clock + hinted handoff + Merkle | SDI1 Ch6 (tr.87–109) | | Animation tổng hợp cả chương 6 và 8 | [THIẾU] Dynamo paper |

## Chương 9. Phân vùng (Sharding)

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 9.1 | Phân vùng theo khóa | Range vs hash, skew, hot spot | DDIA Ch6 (tr.223–227) | | Khóa rơi vào phân vùng; một khóa "người nổi tiếng" làm nóng một nút | |
| 9.2 | Consistent hashing | Vòng băm, nút ảo, thêm/bớt nút chỉ dịch 1/N khóa | SDI1 Ch5 (tr.71–86) | DBI Ch13 "Consistent Hashing" (tr.292) | Vòng băm, thêm nút thứ 4, đếm khóa phải dịch so với `mod N` | DIS-16 lab |
| 9.3 | Secondary index | Local (theo document) vs global (theo term), scatter/gather | DDIA Ch6 (tr.228–231) | | Truy vấn theo màu xe phải hỏi mọi phân vùng | |
| 9.4 | Rebalancing | Số phân vùng cố định, động, tỉ lệ theo nút; tự động hay thủ công | DDIA Ch6 (tr.231–236) | | Phân vùng di chuyển khi thêm nút | |
| 9.5 | Request routing | Client biết, routing tier, nút chuyển tiếp | DDIA Ch6 (tr.236–238) | | Ba đường đi của cùng một request | |
| 9.6 | DHT Chord | Flat naming, finger table, tra cứu O(log N) | DS 5.2 | | Tra khóa nhảy theo finger table | |
| 9.7 | Sinh ID duy nhất | Multi-master, UUID, ticket server, Snowflake | SDI1 Ch7 (tr.110–118) | | Bit layout Snowflake: thời gian, datacenter, máy, sequence | |
| 9.8 | Sharded KV có cấu hình thay đổi | Shard controller, chuyển shard giữa các nhóm Raft | (không sách nào có) | | Config mới, shard chuyển nhóm, request cũ bị từ chối | [THIẾU] MIT 6.5840 Lab 5 (shardkv) |

## Chương 10. Giao dịch: từ một nút tới nhiều nút

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 10.1 | ACID thật sự là gì | Atomicity, consistency, isolation, durability; single vs multi-object | DDIA Ch7 (tr.244–254) | | | |
| 10.2 | Read committed và snapshot isolation | Dirty read/write, MVCC | DDIA Ch7 (tr.256–263) | | Nhiều phiên bản một dòng; mỗi transaction thấy snapshot riêng | |
| 10.3 | Lost update, write skew, phantom | Các bất thường còn lại và cách chặn | DDIA Ch7 (tr.264–272) | | Hai bác sĩ cùng xin nghỉ trực | LAB-D5 (tranh chấp hạn mức) |
| 10.4 | Serializability | Serial execution, 2PL, SSI | DDIA Ch7 (tr.273–292) | | 2PL: khóa đọc/ghi chặn nhau; SSI: phát hiện xung đột lúc commit | |
| 10.5 | Atomic commit và 2PC | Prepare/commit, cohort chết, coordinator chết, bị treo | DBI Ch13 (tr.280–284) | DDIA Ch9 (tr.376–382); DS 8.5.1 | Coordinator chết sau prepare, participant giữ khóa chờ mãi | DIS-11 lab, DIS-17 lab |
| 10.6 | 3PC | Thêm pha để không chặn, vì sao vẫn hỏng khi chia mạng | DBI Ch13 (tr.285–286) | DS 8.5.2 | | |
| 10.7 | Giao dịch phân tán trong thực tế | XA, giao dịch dị thể, in-doubt transaction | DDIA Ch9 (tr.382–386) | | | |
| 10.8 | Calvin, Spanner, Percolator | Giao dịch tất định; TrueTime + Paxos group; SI trên Bigtable | DBI Ch13 (tr.287–295) | | Spanner commit-wait; Calvin xếp thứ tự trước khi chạy | [THIẾU] paper Calvin, Spanner, Percolator |
| 10.9 | Coordination avoidance | Invariant confluence, khi nào không cần phối hợp | DBI Ch13 (tr.296) | | | |

## Chương 11. Đồng thuận: lý thuyết và họ Paxos

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 11.1 | Bài toán đồng thuận | Agreement, validity, termination; liên hệ FLP | DDIA Ch9 "Fault-Tolerant Consensus" (tr.386–391) | DBI Ch14 mở đầu | | |
| 11.2 | Atomic / total order broadcast | Tương đương với consensus; log chung | DBI Ch14 (tr.301–303) | DDIA Ch9 "Total Order Broadcast" (tr.370) | Mọi nút nhận cùng chuỗi tin theo cùng thứ tự | |
| 11.3 | Virtual synchrony và truyền nhóm tin cậy | View, view change, giao tin trong nhóm | DBI Ch14 "Virtual Synchrony" (tr.303) | DS 8.4 | Một thành viên rời nhóm giữa lúc đang gửi tin | |
| 11.4 | ZAB | Giao thức của ZooKeeper | DBI Ch14 (tr.304) | | | |
| 11.5 | Paxos cơ bản | Proposer, acceptor, learner; prepare/promise, accept/accepted; quorum; các kịch bản lỗi | DBI Ch14 (tr.306–311) | | Hai proposer tranh nhau, số proposal tăng, giá trị được chọn | [THIẾU] Paxos Made Simple |
| 11.6 | Biến thể Paxos | Multi-Paxos, Fast Paxos, EPaxos, Flexible Paxos, lời giải tổng quát | DBI Ch14 (tr.312–320) | | Flexible Paxos: quorum pha 1 và pha 2 chỉ cần giao nhau | |
| 11.7 | Đồng thuận Byzantine | 3f + 1, PBFT pre-prepare/prepare/commit, checkpoint | DBI Ch14 (tr.326–333) | DS 8.2.3 | Một nút nói dối, các nút còn lại vẫn thống nhất | |

## Chương 12. Raft chuyên sâu (xương sống của khóa học)

Nguồn: Raft paper bản extended là nguồn chính cho cả chương (**[THIẾU] file, hiện chỉ có link trong `s_dis.py`**). DBI Ch14 "Raft" (tr.321–325) cho tổng quan; DSGO Ch8 (tr.146–174) cho code thật; OURO `dist/raft` cho bài tập. Mọi test dưới đây ở nhánh `khung-go-ouroboros`, chạy bằng `make test-raft` hoặc `make chaos-raft`.

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 12.1 | Replicated state machine và Figure 2 | Log + state machine; toàn bộ trạng thái, RPC và luật | Raft paper §2, Fig.2 | DBI Ch14 (tr.321) | Lệnh đi vào log, cùng thứ tự trên mọi nút, cùng kết quả | DIS-12 |
| 12.2 | Bầu leader | Term, vai trò, RequestVote, timeout ngẫu nhiên, mỗi term một phiếu | Raft paper §5.2 | DBI Ch14 "Leader Role" (tr.323) | Đồng hồ timeout chạy, nút nào hết trước thành candidate; tách phiếu rồi bầu lại | TestRaftInitialElection, ReElection, ManyElections; TestUnitVoteOncePerTerm, VoteStaleTerm, VoteHigherTermStepsDown; LAB-C1; DIS-13 |
| 12.3 | Nhân bản log | AppendEntries, Log Matching, kiểm prevLogIndex/Term, lùi nextIndex, cắt xung đột | Raft paper §5.3 | DSGO Ch8 (code) | Log của follower bị lệch, leader lùi dần rồi ghi đè phần sai | TestRaftBasicAgree, FailAgree, FailNoAgree, Rejoin, Backup; TestUnitAppendPrevMismatch, AppendTruncatesConflict, AppendStaleRPCNoTruncate, AppendCandidateStepsDown; LAB-C2; DIS-14 |
| 12.4 | Commit và an toàn | Election restriction (log up-to-date), chỉ commit entry của term hiện tại, Figure 8 | Raft paper §5.4 | | Tái hiện từng bước Figure 8: entry đã ở đa số vẫn bị ghi đè nếu commit sai luật | TestUnitVoteLogUpToDate, UnitCommitOnlyCurrentTerm, UnitAppendCommitIndex; TestRaftFigure8, Figure8Unreliable |
| 12.5 | Lưu bền và khôi phục | currentTerm, votedFor, log phải ghi bền trước khi trả lời; fsync | Raft paper §5 (Fig.2 "Persistent state") | | Nút sập rồi dậy: thiếu lưu bền thì bỏ phiếu hai lần | TestRaftPersist, CrashChurn, UnitVotePersisted; storage tests (Mem/File); OURO `store/wal_test`; LAB-A1, A6 |
| 12.6 | Client và linearizability | Gửi tới leader, khử trùng client_id + seq, đọc linearizable (ReadIndex, lease read) | Raft paper §8 | `dist/doc.go` (câu hỏi module) | Leader cũ chưa biết mình bị thay vẫn trả lời đọc cũ; ReadIndex sửa thế nào | LAB-C2 bước 5–6 (Porcupine); [THIẾU] luận án Ongaro §6.4 |
| 12.7 | Snapshot và InstallSnapshot | Cắt log, chụp state machine, follower tụt quá xa nhận snapshot | Raft paper §7 | | Log dài ra, bị cắt; follower mới nhận snapshot rồi đuổi theo log | TestRaftSnapshotCatchUp, UnitInstallSnapshot; TestMemStorageSnapshot, FileStorageSnapshot |
| 12.8 | Thay đổi thành viên | Joint consensus, đổi từng nút một | Raft paper §6 | | Cấu hình cũ và mới chồng nhau, tránh hai đa số | [THIẾU] luận án Ongaro Ch4; OURO chưa có test |
| 12.9 | Liveness | PreVote, CheckQuorum, nút bị cô lập làm rối cụm, sự cố Cloudflare 11/2020 | (chú thích trong `raft.go`, `memnet.go`) | | Nút bị cô lập tăng term liên tục, quay lại làm leader mất chức | [THIẾU] luận án Ongaro §9.6 |
| 12.10 | Hiệu năng | Batching, pipelining, đọc từ follower | (không sách nào sâu) | | Đường ống AppendEntries nhiều lô | TestRaftPerfCommit (`make perf`); [THIẾU] luận án Ch10 |
| 12.11 | Kiểm thử Raft kiểu 6.5840 | Mạng giả (mất, trễ, chia), chaos, kiểm linearizable cuối cùng | OURO `rafttest`, `memnet` | DIS-15 lab | Bảng điều khiển chaos: giết leader, cắt mạng, xem log hội tụ | TestRaftChaos, UnreliableAgree; memnet tests; `make chaos-raft SEEDS=50` |

## Chương 13. Xây dịch vụ KV nhân bản hoàn chỉnh

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 13.1 | Commit log | Segment, index, store; log là cấu trúc trung tâm | DSGO Ch3 (tr.34–62) | | Append, segment đầy thì mở segment mới | DIS-18 |
| 13.2 | Replicated state machine thật | Bọc storage engine sau Raft log; storage không biết mình được nhân bản | OURO `ouroboros-KIEN-TRUC.md` "Nấc 9" + `ouroboros-SPEC.md` mục ouro-dist | DSGO Ch8 "Implement Raft" (tr.149) | Lệnh đi qua Raft rồi mới apply vào store | OURO `dist` (TODO) |
| 13.3 | Discovery + nhân bản log | Nút tìm nhau rồi chép log | DSGO Ch7 (tr.129–144) | | | |
| 13.4 | Cân bằng tải phía client | Resolver, picker: ghi tới leader, đọc tới follower | DSGO Ch9 (tr.175–194) | | Picker chọn nút theo loại request | OURO `cloud/gateway` balancer tests; DIS-19 |
| 13.5 | Bảo mật giữa các dịch vụ | mTLS, xác thực, ACL | DSGO Ch5 (tr.83–106) | | | |
| 13.6 | Quan sát | Metrics, log có cấu trúc, tracing | DSGO Ch6 (tr.107–117) | | Một request vẽ thành trace xuyên 3 service | DIS-18 lab; LAB-G7 |
| 13.7 | Vòng reconcile | Trạng thái mong muốn vs thực tế, kiểu controller Kubernetes | LAB-C4 | | Sửa desired từ 3 thành 5, controller tự chạy thêm | LAB-C4; OURO `ctl` tests |
| 13.8 | Triển khai và thử lỗi trên Kubernetes | StatefulSet, xóa Pod leader, cắt mạng Pod | DSGO Ch10 (tr.195–219) | | | DIS-19 lab |

## Chương 14. Log phân tán và hệ hướng sự kiện

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 14.1 | Log làm nguồn sự thật | Event stream, database và stream, CDC | DDIA Ch11 (tr.461–485) | DEDS Ch2–5 | Mỗi thay đổi trong DB chảy ra stream, các hệ khác dựng lại trạng thái | |
| 14.2 | Kafka bên trong | Cluster membership, controller, replication (ISR, high watermark), xử lý request, lưu trữ | KAFKA Ch6 (tr.221–262) | DEDS Ch4 | ISR co lại khi follower chậm; high watermark tiến | |
| 14.3 | Giao nhận tin cậy | acks, min.insync.replicas, unclean leader election, producer/consumer tin cậy | KAFKA Ch7 (tr.263–294) | | acks=1, leader chết, tin đã "ok" bị mất | |
| 14.4 | Consumer group và thứ tự | Offset, commit, rebalance, thứ tự theo key | KAFKA Ch4 (tr.135–188) | | Partition chuyển chủ khi thêm consumer; tin xử lý lại | LAB-G5 |
| 14.5 | Exactly-once | Idempotent producer, transaction, chi phí | KAFKA Ch8 (tr.295–326) | DEDS Ch12 | Sequence number chặn ghi trùng; transaction marker | |
| 14.6 | Retry và dead-letter | Lỗi tạm thời vs vĩnh viễn, retry topic, DLQ, replay | LAB-G4 | EIP "Dead Letter Channel" | Tin xấu rẽ sang DLQ, tin tạm lỗi đi vòng retry | LAB-G4 |
| 14.7 | Xử lý stream | Window, join, chịu lỗi cho stream processor | DDIA Ch11 "Processing Streams" (tr.486–509) | DEDS Ch6 | Cửa sổ tumbling/hopping/session trượt theo thời gian | |
| 14.8 | Nhất quán trong hệ hướng sự kiện | Single writer, concurrency, ordering | DEDS Ch11 (tr.116–125) | | | |

## Chương 15. Giao dịch qua nhiều dịch vụ

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 15.1 | Vì sao không 2PC giữa microservice | Giới hạn của giao dịch phân tán khi mỗi dịch vụ có DB riêng | MSP 4.1 (tr.141–146) | | | |
| 15.2 | Saga | Choreography vs orchestration, bước bù, thiếu isolation và biện pháp | MSP 4.2–4.4 (tr.147–176) | | Saga đặt hàng: bước 3 lỗi, bù ngược bước 2 và 1 | LAB-D3; OURO `cloud/compute` saga, compute_test |
| 15.3 | Transactional outbox | Ghi DB và gửi tin nguyên tử; polling vs log tailing; consumer idempotent | MSP 3.3 (tr.115–132) | | Sập giữa "ghi DB" và "gửi Kafka"; outbox cứu | LAB-D2; OURO `cloud/outbox` |
| 15.4 | Event sourcing | Lưu sự kiện thay trạng thái; event store; snapshot | MSP Ch6 (tr.214–250) | DEDS Ch7 | Dựng trạng thái tài khoản bằng cách phát lại sự kiện | |
| 15.5 | CQRS và API composition | Tách mô hình đọc/ghi, view được cập nhật từ sự kiện | MSP Ch7 (tr.251–282) | DEDS Ch7 | | |
| 15.6 | API gateway | Định tuyến, ghép API, xác thực tập trung | MSP 8.2–8.3 (tr.289–320) | | | LAB-D4; OURO `cloud/gateway` tests |

## Chương 16. Chịu lỗi, khôi phục và kiểm thử

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 16.1 | Che lỗi bằng dư thừa | Thông tin, thời gian, vật lý; process group; TMR | DS 8.1.3, 8.2 | | Ba bản chạy song song, bỏ phiếu loại kết quả sai | |
| 16.2 | Checkpointing | Checkpoint phối hợp/độc lập, recovery line, hiệu ứng domino | DS 8.6.2 | | Lùi về checkpoint kéo theo dây chuyền | |
| 16.3 | Message logging | Pessimistic vs optimistic, orphan process | DS 8.6.3 | | | |
| 16.4 | Recovery-oriented computing | Khởi động lại nhanh thay vì cố không bao giờ lỗi | DS 8.6.4 | | | |
| 16.5 | System model vs thực tế, Byzantine | Mô hình hệ thống khác gì máy thật | DDIA Ch8 (tr.326–331) | | | |
| 16.6 | Chaos và fault injection | kill -9, tc netem, chia mạng, đo thời gian không sẵn sàng | DIS-15 lab | | Bảng điều khiển gây lỗi, đồng hồ đếm thời gian mất dịch vụ | OURO `make crash-store`, `make chaos-raft`; [THIẾU] bài viết Jepsen |

## Chương 17. Thiết kế hệ thống phân tán (tổng hợp)

| # | Đơn vị | Dạy gì | Nguồn chính | Bỏ/phụ | Animation | Lab/Test |
|---|---|---|---|---|---|---|
| 17.1 | Từ 0 tới triệu người dùng | Cache, CDN, stateless, sharding DB, nhiều DC | SDI1 Ch1 (tr.5–33) | | Hệ thống lớn dần qua từng bước | |
| 17.2 | Ước lượng nhanh | Con số độ trễ cần thuộc, ước lượng QPS và dung lượng | SDI1 Ch2 (tr.34–41) | | | |
| 17.3 | Rate limiter phân tán | Token bucket, leaking bucket, sliding window; đồng bộ giữa nhiều nút | SDI1 Ch4 (tr.51–70) | | Thùng token đầy dần và cạn dần | OURO `cloud/gateway` ratelimit tests |
| 17.4 | Chat và notification | Kết nối giữ lâu, fan-out, thứ tự tin nhắn | SDI1 Ch10, Ch12 | | | |
| 17.5 | Batch processing | MapReduce, dataflow engine, join phân tán | DDIA Ch10 (tr.411–460) | | Map, shuffle, reduce trên nhiều máy | [THIẾU] MapReduce paper |
| 17.6 | Case study kinh điển | GFS, ZooKeeper, Spanner, Aurora, FaRM | (không có) | | | [THIẾU] toàn bộ paper và bài giảng MIT 6.5840 |

---

## Chỗ trùng đã gộp (nguồn được chọn và lý do)

- **Nhân bản:** chọn DDIA Ch5 (hiện đại, ví dụ thật). Bỏ DS Ch7 phần nhân bản và DBI Ch11 đầu chương; chỉ lấy DS 7.3 cho hai đảm bảo DDIA thiếu, DS 7.5 cho giao thức.
- **Mô hình nhất quán:** chọn DBI Ch11 (định nghĩa chặt) cho phổ mô hình, DDIA Ch9 cho linearizability. Bỏ DS 7.2.2.
- **Bầu lãnh đạo:** chọn DBI Ch10. Bỏ DS 6.5.
- **2PC/3PC:** chọn DBI Ch13 (có kịch bản lỗi từng vai). DDIA Ch9 chỉ dùng phần thực tế (XA). Bỏ DS 8.5.
- **Consistent hashing:** chọn SDI1 Ch5 (hình rõ nhất). Bỏ DBI Ch13 mục này.
- **Gossip:** chọn DBI Ch12. Bỏ DS 4.5.2.
- **Raft:** chọn Raft paper (cần thêm file). DBI Ch14 chỉ dùng tổng quan, DSGO Ch8 chỉ dùng code.
- **Log phân tán:** chọn KAFKA Ch6–8 cho cơ chế, DDIA Ch11 cho khái niệm. DEDS chỉ lấy Ch11–12.
- **Không dùng:** DS Ch3 (thread, virtualization), Ch9 (security), Ch10–13 (hệ đối tượng, file, web, cơ chế phối hợp đời cũ); DDIA Ch2–3 (đã thuộc môn CSDL); DSGO Ch1, Ch11.

## Chỗ nguồn còn mỏng (cần thêm tài liệu ngoài, chưa thêm file nào)

1. **Raft paper bản extended** và **luận án Ongaro (2014)**: nguồn chính của cả chương 12; cần cho membership change, ReadIndex/lease read, PreVote, hiệu năng.
2. **Bài giảng và lab MIT 6.5840**: Raft (Lab 3), KV trên Raft (Lab 4), sharded KV (Lab 5), các case study chương 17.
3. **Paper kinh điển:** FLP 1985, Chandy-Lamport 1985, Paxos Made Simple, Dynamo 2007, Spanner 2012, ZooKeeper 2010, Chubby 2006, GFS 2003, MapReduce 2004, chain replication 2004 và CRAQ, SWIM 2002, CRDT (Shapiro 2011), Calvin, Percolator, HLC, PACELC.
4. **Kiểm thử phân tán:** bài viết Jepsen và Porcupine (đã có code `internal/linz`, chỉ thiếu tài liệu giải thích).
5. **SDI Vol 2**: file hiện có chỉ 30 trang; nếu cần các chương phân tán của Vol 2 (ví dụ distributed message queue, S3) thì cần bản đầy đủ.
6. **Bản dịch Việt Kafka TDG** chỉ có ch.1, 3, 4, 6, 7, 8 (theo ghi chú trong `s_msa.py`); phần stream processing (ch.14) chỉ có bản Anh.

## Thứ tự học gợi ý

Chương 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13, sau đó 14 → 15 → 16 → 17. Chương 12 (Raft) đi cùng phần code OURO `dist/raft` và LAB-C1, C2, nên đặt nhiều thời gian nhất.

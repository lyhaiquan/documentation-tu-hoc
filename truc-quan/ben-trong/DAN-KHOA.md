# Khóa "Mổ xẻ hệ thống lớn"

Mỗi bài lấy một hệ thống thật và **dựng lại nó từ viên gạch đầu tiên**. Khuôn đã duyệt là bài Stripe (`mau-stripe.html`).

**Nhịp của mỗi bài toán trong bài**

| Nhịp | Nội dung | Trên bản vẽ |
|---|---|---|
| Cách làm cũ | Bài toán là gì, trước đó người ta làm thế nào | Kiến trúc đang có |
| Áp vào đây | Với hệ thống này thì gãy ở đâu, kèm số đo | Dấu ✕ ở chỗ gãy |
| Giải pháp | Họ chọn gì, và cái giá còn lại | Khối mới hiện lên |

Cái giá của lời giải này thường là bài toán kế tiếp. Cuối bài có bản vẽ đầy đủ bấm được, ước lượng tải, bảng đánh đổi, và mục "Dựa vào đâu".

**Luật của khóa**

- Dùng đúng ký hiệu system design, lấy từ `HINH` trong `mau-stripe.html`.
- Tách rõ bốn loại thông tin: công ty công bố, người trong nghề kể, mình đo, mình suy luận. Ghi năm của nguồn, vì kiến trúc thay đổi theo thời gian.
- Số đo trên mô hình chỉ cho thấy **kiểu hỏng**, không nói về hiệu năng của công ty đó.
- Thứ tự bài toán sắp để dễ học. Chỗ nào khác lịch sử thật thì nói rõ.
- Chủ đề đã có ở khóa khác thì dẫn link, không dạy lại.

**Quy mô:** 10 phần, 42 bài. Ít bài hơn ước lượng ban đầu (60–70), vì mỗi bài theo khuôn Stripe đã gộp 5 đến 10 bài toán.

**Cách đo:** 🔬 chạy phần mềm thật · 🧪 dựng mô hình thu nhỏ · 📖 chỉ đọc nguồn, không có gì để đo.

## Phần 1. Dụng cụ (2 bài)

*Đọc sâu: DDIA chương 1*

1. Đọc và vẽ sơ đồ hệ thống: ký hiệu, đường gọi chờ và không chờ, ước lượng tải trên giấy 🧪
   - Chuỗi: đề bài mơ hồ → hỏi ra yêu cầu → ước lượng người dùng, lần gọi, dung lượng → tìm chỗ nghẽn đầu tiên → vẽ → tự phản biện
2. Từ một máy chủ tới một triệu người dùng: mỗi lần gãy thì thêm đúng một khối 🔬
   - Chuỗi: app và DB chung máy → tách DB → nhiều app, load balancer → phiên đăng nhập để đâu → đọc quá nhiều: cache, bản sao → ghi quá nhiều: shard → việc chậm: hàng đợi → một vùng chết: nhiều vùng

## Phần 2. Kho dữ liệu (7 bài)

*Đọc sâu: PostgreSQL 14 Internals, Database Internals, DDIA chương 3, 5, 6*

1. PostgreSQL: một câu UPDATE đi tới đâu thì an toàn 🔬
   - Chuỗi: ghi thẳng file thì hỏng khi mất điện → WAL → đọc chặn ghi → MVCC → rác phiên bản cũ → vacuum → tìm chậm → B-tree → một máy chết → bản sao, chuyển máy chính
2. Redis: một luồng mà phục vụ hàng trăm nghìn lệnh mỗi giây 🔬
   - Chuỗi: cache trong app không dùng chung → vòng lặp sự kiện → hết RAM: đuổi key → mất điện: RDB, AOF → fork làm tốn RAM → máy chết: Sentinel → một máy không đủ: 16.384 slot
3. RocksDB: viên gạch nằm dưới rất nhiều database 🧪
   - Chuỗi: B-tree ghi ngẫu nhiên → memtable và file SST → đọc phải dò nhiều file: bloom filter → file chồng chất: compaction → compaction giành ổ đĩa: chọn kiểu dọn
4. Dynamo và Cassandra: thà trả dữ liệu cũ còn hơn từ chối đơn hàng 🧪
   - Chuỗi: máy chính chết là ngừng nhận ghi → vòng băm → nút ảo → N, R, W → máy tạm vắng: hinted handoff → hai bản ghi khác nhau: version → lệch âm thầm: cây Merkle, gossip
5. DynamoDB: biến Dynamo thành dịch vụ cho hàng vạn khách dùng chung 🧪
   - Chuỗi: mỗi đội tự vận hành Dynamo thì quá khổ → bảng chia partition → khách ồn ào: hạn mức → partition nóng: tách, token dùng chung toàn bảng → bản sao chết: chỉ chép log → cache metadata rỗng làm sập dây chuyền: MemDS
6. Amazon S3: giữ hàng trăm nghìn tỷ object trên ổ đĩa hay hỏng 🧪
   - Chuỗi: chép ba bản quá đắt → erasure coding → ổ đĩa to nhưng chậm → rải đều tải → tìm object: index tách khỏi dữ liệu → bit hỏng âm thầm: kiểm liên tục → đọc ngay sau khi ghi → chứng minh code đúng: ShardStore
7. Spanner: giao dịch trên nhiều châu lục 🧪
   - Chuỗi: shard MySQL bằng tay rất khổ → chia tablet, mỗi tablet một nhóm Paxos → giao dịch chạm nhiều nhóm: 2PC trên Paxos → đồng hồ lệch nhau: TrueTime → chờ hết khoảng sai số → đọc không khóa

## Phần 3. Dòng dữ liệu và tìm kiếm (5 bài)

*Đọc sâu: DDIA chương 10, 11*

1. Kafka: đi theo một message 🔬 (đã có: `mau-kafka.html`)
   - Kiểu "hành trình", để đối chiếu với kiểu "dựng dần"
2. Kafka dựng từ đầu: từ một file log tới nền tảng của cả công ty 🔬
   - Chuỗi: N bên gửi nhân M bên nhận → log dùng chung → một consumer không kịp: nhóm → thêm máy là cả nhóm dừng: chia lại từng phần → đọc, xử lý, ghi bị lặp: giao dịch → log dài mãi: compaction → ZooKeeper thành nút cổ chai: KRaft → đĩa đầy: lưu theo tầng
3. Elasticsearch: tìm một từ trong hàng tỷ tài liệu 🧪
   - Chuỗi: `LIKE '%từ%'` quét cả bảng → inverted index → thêm tài liệu phải sửa index: segment bất biến → ghi xong chưa thấy: refresh → xếp hạng: BM25 → một máy không đủ: shard, hỏi rồi lấy → trang thứ 1.000 rất đắt
4. ClickHouse: cộng hàng tỷ dòng trong chưa tới một giây 🧪
   - Chuỗi: lưu theo dòng phải đọc cả cột thừa → lưu theo cột → nén → index thưa → chạy theo khối → ghi lắt nhắt làm nhiều mảnh: MergeTree → nhiều máy
5. Flink: tính toán trên dòng dữ liệu không bao giờ hết 🧪
   - Chuỗi: chạy lô mỗi đêm thì quá trễ → xử lý từng sự kiện → sự kiện tới muộn: watermark → máy chết mất trạng thái: checkpoint bằng rào chắn → ghi ra ngoài bị lặp: 2PC với sink

## Phần 4. Cửa vào Internet (5 bài)

*Đọc sâu: High Performance Browser Networking, TCP/IP Illustrated*

1. DNS: cuốn danh bạ mà cả Internet hỏi mỗi giây 🔬
   - Chuỗi: file hosts chép tay → chia cây phân quyền → hỏi lại mãi: cache và TTL → root quá tải: anycast → bị giả mạo: DNSSEC → bị nghe lén: DoH
2. Cloudflare: đưa nội dung tới gần người dùng và hứng đòn thay chủ nhà 🧪
   - Chuỗi: máy chủ ở xa → cache ở biên → chọn nơi gần nhất: anycast → cache trượt dồn về gốc: cache nhiều tầng → đĩa bận ghi thứ chỉ xem một lần → DDoS → Nginx hết phù hợp: Pingora
3. Maglev: cân bằng tải mà chính nó không thành điểm chết 🧪
   - Chuỗi: một hộp phần cứng đắt, chết là hết → nhiều máy thường, ECMP → gói cùng kết nối tới máy khác: băm nhất quán → bảng nối → bỏ qua kernel
4. Envoy: một request đi qua proxy như thế nào 🧪
   - Chuỗi: mỗi app tự viết retry, timeout → sidecar → đổi cấu hình phải khởi động lại: xDS → máy khỏe giả: kiểm chủ động và bị động → retry làm sập nặng hơn: ngân sách retry, ngắt mạch
5. Zanzibar: hỏi "người này được xem file này không" mười triệu lần mỗi giây 🧪
   - Chuỗi: mỗi sản phẩm tự giữ bảng quyền → bộ ba quan hệ → nhóm lồng nhóm → vừa rút quyền vẫn xem được: zookie → điểm nóng: cache, gộp câu hỏi

## Phần 5. Nhắn tin và mạng xã hội (5 bài)

*Đọc sâu: DDIA chương 1, 5, 9*

1. WhatsApp: hai triệu kết nối trên một máy chủ 🧪
   - Chuỗi: hỏi liên tục có tin mới không → giữ kết nối → mỗi kết nối một thread thì hết RAM: tiến trình Erlang → người nhận tắt máy: hộp thư tạm → tin tới hai lần: biên nhận → máy chủ không được đọc: mã hóa đầu cuối → nhóm đông
2. Discord: một tin nhắn tới máy chủ có hàng trăm nghìn người 🧪
   - Chuỗi: một tiến trình mỗi guild → rải tin quá nhiều: relay → lưu tin: MongoDB → Cassandra → partition nóng: dịch vụ gộp truy vấn → ScyllaDB → tìm trong hàng nghìn tỷ tin
3. Slack: mở app sáng thứ Hai mà không sập 🧪
   - Chuỗi: mở app tải hết cả công ty → tải lười: cache ở biên → kênh trên vòng băm → mỗi công ty một shard thì công ty lớn nghẹt: Vitess chia lại → hàng triệu máy nối lại cùng lúc
4. Dòng thời gian kiểu Twitter: ghi trước hay đọc mới tính 🧪
   - Chuỗi: gộp lúc đọc → chậm → chép sẵn lúc đăng → người nổi tiếng có trăm triệu người theo dõi → lai hai cách → mã số tăng dần không cần hỏi nhau: Snowflake → xếp hạng
5. Facebook: Memcache và TAO đỡ cho MySQL 🧪
   - Chuỗi: MySQL không chịu nổi lượt đọc → memcache cạnh bên → cả đàn cùng trượt: lease → xóa cache ở vùng xa → ghi rồi không thấy của mình → app phải tự lo cache: TAO, đồ thị điểm và cạnh

## Phần 6. Hình ảnh và video (4 bài)

*Đọc sâu: High Performance Browser Networking phần WebRTC*

1. Haystack: kho ảnh của Facebook 🧪
   - Chuỗi: mỗi ảnh một file trên NFS → đọc metadata tốn nhiều lần đĩa hơn đọc ảnh → gộp vào file lớn, index trong RAM → ảnh xóa: dọn → ảnh cũ ít xem: kho ấm f4
2. YouTube: từ lúc tải lên tới lúc phát được 🧪
   - Chuỗi: tải file lớn đứt giữa chừng → chia khúc → mỗi máy một kiểu màn hình: nhiều bản mã hóa → chuyển mã quá lâu: cắt ra làm song song → CPU đắt: chip VCU → mạng chập chờn: đổi chất lượng giữa chừng → metadata phình: Vitess
3. Netflix: đặt máy chủ vào trong nhà mạng 🧪
   - Chuỗi: thuê CDN thì đắt → tự làm Open Connect → ổ đĩa không chứa hết phim: đoán trước, nạp ban đêm → chọn máy nào để phát → cả vùng AWS chết → cố tình phá để quen
4. Gọi thoại và video nhóm: Discord voice và WebRTC 🧪
   - Chuỗi: nối thẳng từng cặp thì 10 người là 45 kết nối → máy chủ chuyển tiếp SFU → sau NAT không gọi vào được: STUN, TURN → mất gói: không gửi lại mà che đi → máy thoại chết giữa cuộc gọi

## Phần 7. Tiền và hàng hóa (4 bài)

*Đọc sâu: DDIA chương 7, 9*

1. Stripe: dựng từ viên gạch đầu tiên 🧪 (đã có: `mau-stripe.html`)
2. Sàn giao dịch LMAX: sáu triệu lệnh mỗi giây trên một luồng 🧪
   - Chuỗi: khóa và DB cho mỗi lệnh thì chậm → giữ hết trong RAM, một luồng → mất điện: ghi lại mọi đầu vào rồi phát lại → hàng đợi thành nút cổ chai: Disruptor → máy dự phòng chạy song song cùng đầu vào
3. Shopify: giờ mở bán, cả thế giới cùng bấm mua 🧪
   - Chuỗi: một DB cho mọi shop → shard → Redis chung chết kéo cả nhà: pod tách hẳn → bán quá số hàng: giữ chỗ có hạn → bot và đám đông: phòng chờ → chuyển shop sang pod khác mà không dừng
4. Đặt vé và đặt phòng: một ghế không được bán hai lần 🔬
   - Chuỗi: kiểm rồi đặt → bán trùng → khóa dòng → người giữ chỗ rồi bỏ đi: hết hạn → xem nhiều hơn đặt gấp nghìn lần: cache chấp nhận cũ → trả tiền lỗi sau khi giữ: saga

## Phần 8. Bản đồ và di chuyển (2 bài)

*Đọc sâu: DDIA chương 6*

1. Uber: tìm tài xế gần nhất khi ai cũng đang chạy 🧪
   - Chuỗi: tính khoảng cách tới mọi xe → chia ô: geohash → ô méo: lục giác H3 → vị trí đổi liên tục: giữ trong RAM → gần nhất chưa chắc tốt nhất: ghép theo đợt → một chuyến đi là máy trạng thái → giá theo cung cầu
2. Google Maps: đường ngắn nhất trong hàng chục triệu ngã tư 🧪
   - Chuỗi: gửi cả bản đồ → cắt ô vuông → Dijkstra quá chậm → tính sẵn lối tắt → kẹt xe làm số tính sẵn sai: tách phần tĩnh và động → đoán giờ tới nơi

## Phần 9. Cùng làm việc (5 bài)

*Đọc sâu: DDIA chương 5*

1. Google Docs: hai người gõ cùng một chỗ 🧪
   - Chuỗi: khóa cả file → ai lưu sau thắng → gửi thao tác thay vì cả văn bản → thao tác lệch vị trí: OT → mạng rớt: gõ trước, khớp sau → lịch sử phiên bản
2. Figma: bàn vẽ chung trong trình duyệt 🧪
   - Chuỗi: OT quá phức tạp cho hình vẽ → mỗi file một tiến trình, người ghi sau thắng theo từng thuộc tính → chèn giữa hai phần tử: chỉ số phân số → cây bị vòng → tiến trình chết: nhật ký → một Postgres quá tải: tách dọc rồi tách ngang
3. Dropbox: đồng bộ file và tự rời khỏi S3 🧪
   - Chuỗi: sửa một chữ phải gửi cả file → cắt khối, băm → khối trùng: lưu một lần → hai máy cùng sửa: bản xung đột → engine cũ không kiểm thử nổi: viết lại → S3 quá đắt: Magic Pocket
4. GitHub: giữ kho code mà không được mất commit nào 🔬
   - Chuỗi: mỗi repo một máy → máy chết: chép cả ổ đĩa → ba bản sao ở mức Git: DGit, sau là Spokes → ghi vào cả ba hay đa số → một MySQL cho mọi thứ: tách theo miền → clone khổng lồ: dùng lại packfile
5. Notion: mọi thứ đều là block 🔬
   - Chuỗi: một bảng block hàng tỷ dòng → vacuum không chạy xong → chia 480 shard logic → chuyển nhà khi đang chạy: ghi đôi, đối chiếu, đổi → trang lồng trang: đệ quy và quyền

## Phần 10. Tìm kiếm, gợi ý và AI (3 bài)

*Đọc sâu: Understanding AI Infra, Machine Learning Systems Vol 2*

1. Google Search: từ bò web tới mười kết quả 🧪
   - Chuỗi: danh bạ do người soạn → bò web mà không làm sập trang người ta → index ngược khổng lồ → nhiều trang cùng có từ đó: PageRank → chậm vì một máy lề mề: gửi dự phòng → trang mới phải chờ cả tháng: index tăng dần
2. Gợi ý video kiểu TikTok: học ngay từ cú vuốt vừa rồi 🧪
   - Chuỗi: đề xuất thứ phổ biến nhất → hàng triệu ứng viên: lọc rồi mới xếp hạng → bảng embedding không vừa RAM, bị đụng băm: Monolith → mô hình cũ vài giờ đã lỗi thời: học trực tuyến → người mới, video mới
3. Phục vụ chatbot LLM: hàng nghìn người hỏi chung một dàn GPU 🧪
   - Chuỗi: mỗi lần một người thì GPU ngồi chơi → gom lô tĩnh phải chờ câu dài nhất: gom lô liên tục → KV cache phân mảnh: PagedAttention → câu hỏi dài chặn người khác: tách prefill và decode → lời dặn giống nhau: cache tiền tố → giờ cao điểm: hàng đợi và hạn mức

## Nguồn chính của từng bài

Đã mở thử ngày 01/01/2027. Những nguồn ghi "chặn" không cho đọc tự động, nên bài đó phải dựa vào nguồn thay thế, hoặc nhờ người dùng mở trang.

| Bài | Nguồn | Tình trạng |
|---|---|---|
| 2.2 | [Redis persistence](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/) | mở được |
| 2.3 | [RocksDB Overview](https://github.com/facebook/rocksdb/wiki/RocksDB-Overview) | mở được |
| 2.4 | [Dynamo, SOSP 2007](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf) | mở được |
| 2.5 | [DynamoDB, ATC 2022](https://www.usenix.org/conference/atc22/presentation/elhemali) | mở được |
| 2.6 | [Building and operating S3](https://www.allthingsdistributed.com/2023/07/building-and-operating-a-pretty-big-storage-system.html), [ShardStore](https://www.amazon.science/publications/using-lightweight-formal-methods-to-validate-a-key-value-storage-node-in-amazon-s3) | mở được |
| 2.7 | [Spanner](https://research.google/pubs/spanner-googles-globally-distributed-database-2/) | mở được |
| 3.3 | [Elasticsearch from the Bottom Up](https://www.elastic.co/blog/found-elasticsearch-from-the-bottom-up) | mở được |
| 3.4 | [ClickHouse, VLDB 2024](https://www.vldb.org/pvldb/vol17/p3731-schulze.pdf) | mở được |
| 3.5 | Tài liệu Flink | chưa mở được lúc thử, thử lại khi viết |
| 4.1 | [RFC 1034](https://www.rfc-editor.org/rfc/rfc1034) | mở được |
| 4.2 | [Pingora](https://blog.cloudflare.com/how-we-built-pingora-the-proxy-that-connects-cloudflare-to-the-internet/), [cache trong RAM](https://blog.cloudflare.com/why-we-started-putting-unpopular-assets-in-memory/) | mở được |
| 4.3 | [Maglev](https://research.google/pubs/maglev-a-fast-and-reliable-software-network-load-balancer/) | mở được |
| 4.4 | [Life of a Request](https://www.envoyproxy.io/docs/envoy/latest/intro/life_of_a_request) | mở được |
| 4.5 | [Zanzibar](https://research.google/pubs/zanzibar-googles-consistent-global-authorization-system/) | mở được |
| 5.1 | [1 million is so 2011](https://blog.whatsapp.com/1-million-is-so-2011) | mở được, nguồn mỏng |
| 5.2 | [5 triệu người cùng lúc](https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users), [lưu tin](https://discord.com/blog/how-discord-stores-trillions-of-messages), [tìm tin](https://discord.com/blog/how-discord-indexes-trillions-of-messages) | mở được |
| 5.3 | [Real-time Messaging](https://slack.engineering/real-time-messaging/), [Vitess ở Slack](https://slack.engineering/scaling-datastores-at-slack-with-vitess/) | mở được |
| 5.4 | DDIA chương 1; blog kỹ thuật của X | blog X chặn |
| 5.5 | [Memcache, NSDI 2013](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala), [TAO, ATC 2013](https://www.usenix.org/conference/atc13/technical-sessions/presentation/bronson) | mở được |
| 6.1 | [Haystack, OSDI 2010](https://www.usenix.org/legacy/event/osdi10/tech/full_papers/Beaver.pdf) | mở được |
| 6.2 | [VCU](https://research.google/pubs/warehouse-scale-video-acceleration-co-design-and-deployment-in-the-wild/), [lịch sử Vitess](https://vitess.io/docs/overview/history/) | mở được |
| 6.3 | [Open Connect](https://openconnect.netflix.com/en/); Netflix TechBlog | TechBlog chặn |
| 6.4 | [Discord voice](https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc) | mở được |
| 7.2 | [The LMAX Architecture](https://martinfowler.com/articles/lmax.html), [LMAX Disruptor](https://lmax-exchange.github.io/disruptor/disruptor.html) | mở được |
| 7.3 | [Shopify Pods](https://shopify.engineering/a-pods-architecture-to-allow-shopify-to-scale) | mở được |
| 7.4 | Không có công ty nào làm gốc; Airbnb viết về trả tiền trùng | Airbnb chặn, bài này chủ yếu là mô hình |
| 8.1 | Blog Uber về H3 và dịch vụ chuyến đi | Uber chặn, cần tài liệu H3 mã mở thay thế |
| 8.2 | [Đoán giờ tới nơi](https://deepmind.google/discover/blog/traffic-prediction-with-advanced-graph-neural-networks/) | mở được, phần tìm đường dựa vào thuật toán đã công bố |
| 9.1 | [Cách Google Docs cộng tác](https://drive.googleblog.com/2010/09/whats-different-about-new-google-docs_22.html) | mở được |
| 9.2 | [Multiplayer](https://www.figma.com/blog/how-figmas-multiplayer-technology-works/), [database](https://www.figma.com/blog/how-figmas-databases-team-lived-to-tell-the-scale/) | mở được |
| 9.3 | [Magic Pocket](https://dropbox.tech/infrastructure/inside-the-magic-pocket), [viết lại engine](https://dropbox.tech/infrastructure/rewriting-the-heart-of-our-sync-engine) | mở được |
| 9.4 | [DGit](https://github.blog/engineering/infrastructure/introducing-dgit/), [tách database](https://github.blog/engineering/infrastructure/partitioning-githubs-relational-databases-scale/) | mở được |
| 9.5 | [Chia shard Postgres](https://www.notion.com/blog/sharding-postgres-at-notion) | mở được |
| 10.1 | [Bài báo Google 1998](https://research.google/pubs/the-anatomy-of-a-large-scale-hypertextual-web-search-engine/) | mở được, hệ thống nay đã khác xa |
| 10.2 | [Monolith](https://arxiv.org/abs/2209.07663) | mở được |
| 10.3 | [Orca](https://www.usenix.org/conference/osdi22/presentation/yu), [PagedAttention](https://arxiv.org/abs/2309.06180) | mở được |

## Quan hệ với các khóa khác

| Chủ đề | Đã có ở | Khóa này làm gì |
|---|---|---|
| WAL, MVCC, B-tree, LSM, khóa | `thuc-chien` Phần 6 | Đi theo một câu lệnh qua mọi lớp, rồi tới bản sao |
| Redis một luồng, dồn cache, CDN | `thuc-chien` 8.3, 8.6, 8.7 | Redis khi chia cụm, CDN khi cache nhiều tầng |
| Kafka so với RabbitMQ | `thuc-chien` 9.6, `phan-tan` chương 14 | Nhóm, giao dịch, compaction, KRaft |
| Discord lưu tin nhắn | `thuc-chien` 14.8 | Chỉ tóm lại phần lưu, trọng tâm là rải tin tới hàng trăm nghìn người |
| Raft, Paxos, 2PC, CRDT | `phan-tan` chương 8, 10–13 | Dùng như viên gạch có sẵn |
| Service, Ingress, proxy trong cụm | `container` Phần 7 | Envoy và Maglev nhìn từ ngoài Internet |

## Phần mềm để đo

- Đã có trên máy: PostgreSQL 16, Kafka 3.9.1, Java 17, Node 24, Python, Git.
- Cần hỏi trước khi tải: Redis (2.2). Các bài 🧪 khác tự viết mô hình thu nhỏ, không cần tải.

## Thứ tự viết gợi ý

Viết lần lượt theo phần. Nếu muốn xem bài hấp dẫn sớm thì làm trước 5.2 Discord, 8.1 Uber, 6.3 Netflix: mỗi bài tự đứng được, chỉ dẫn link về Phần 2 cho chỗ cần nền.

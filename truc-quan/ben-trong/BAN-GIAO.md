# Bàn giao: khóa "Mổ xẻ hệ thống lớn"

Đọc file này là đủ để viết bài tiếp. Không cần đọc lại hội thoại cũ. Chỉ mở thêm: phần của bài đang viết trong `DAN-KHOA.md`, và `nguon/7-1-stripe/` làm mẫu.

## Đang ở đâu

- Dàn ý 42 bài đã duyệt: `DAN-KHOA.md` (chuỗi bài toán và nguồn của từng bài). Đã có 1.1 Đọc và vẽ sơ đồ, 1.2 Từ một máy tới một triệu người, 2.1 PostgreSQL, 2.2 Redis, 2.3 RocksDB, 2.4 Dynamo, 2.5 DynamoDB, 2.6 S3, 2.7 Spanner, 3.1 Kafka, 3.2 Kafka dựng từ đầu, 3.3 Elasticsearch, 3.4 ClickHouse, 3.5 Flink, 4.1 DNS, 4.2 Cloudflare, 4.3 Maglev, 4.4 Envoy, 4.5 Zanzibar, 5.1 WhatsApp, 5.2 Discord, 5.3 Slack, 5.4 Twitter, 5.5 Facebook, 6.1 Haystack, 6.2 YouTube, 6.3 Netflix, 6.4 Gọi nhóm, 7.1 Stripe, 7.2 LMAX, 7.3 Shopify, 7.4 Đặt vé, 8.1 Uber, 8.2 Google Maps, 9.1 Google Docs, 9.2 Figma, 9.3 Dropbox, 9.4 GitHub, 9.5 Notion, 10.1 Google Search, 10.2 Gợi ý video, 10.3 Phục vụ LLM.
- Người dùng đã duyệt cách làm của 4.1 và bảo **viết tiếp từ Phần 4 trở đi**, không cần dừng chờ duyệt từng bài. **Cả 42 bài đã xong** (1/1/2027). Việc còn lại nếu có: sửa theo góp ý của người dùng.
- Nhánh `claude/status-check-6b82d6-3u59qq` (phiên cloud). Người dùng dặn ngày 1/1/2027: **xong cái nào push ngay cái đó, cứ viết tiếp tới hết khóa**. Repo công khai: không commit `.claude/`.
- Phiên cloud chạy Linux, dùng `python3`. Nguồn nào bị chặn mạng thì nhờ người dùng cho phép trang đó. Bộ kiểm tự tìm Chromium có sẵn.

## Người dùng muốn gì

- Trả lời và viết bài bằng tiếng Việt.
- Khuôn bài Stripe: mỗi bài toán đi ba nhịp **cách làm cũ → áp vào đây thì gãy ở đâu → giải pháp và cái giá**, nối tiếp nhau từ viên gạch đầu tới hệ thống đầy đủ.
- **Càng chi tiết càng tốt** (xem "Độ sâu" bên dưới).
- Ký hiệu system design thật, không vẽ toàn hộp chữ nhật.
- Link tài liệu mở ở **tab mới** (`tao-bai.py` tự thêm). Sách trong `sach/` thì mở thẳng PDF: `../../../sach/<tên file>#page=N`.
- Tự làm, chỉ giao subagent khi thật cần. Tiết kiệm context: không in file dài, không đọc lại thứ đã biết.
- Hỏi trước khi tải hay cài thứ gì.
- Repo có sách bản quyền: không đưa PDF, key, tên máy, đường dẫn cá nhân vào commit. Không chép đoạn dài của nguồn, viết lại bằng lời mình.

## Độ sâu của một bài

1. 7–10 bài toán, mỗi bài toán 3 nhịp, cộng nhịp mở đầu và nhịp tổng kết.
2. Mỗi nhịp "giải pháp" có ô **Đào sâu** (ô thứ 8 trong `bai.txt`, 150–300 từ): cấu trúc dữ liệu, định dạng gói tin hoặc file, thuật toán từng bước, trường hợp biên.
3. `cuoi.html` gồm: bản vẽ đầy đủ, ước lượng tải, **một yêu cầu đi từ đầu tới cuối** (bảng từng chặng, kèm độ trễ hoặc byte thật), bảng cái giá, **code lõi** (30–60 dòng, đã chạy thử), **tự làm lại** (lệnh đã chạy, kèm kết quả), câu hỏi tự kiểm có đáp án gập lại, khi nào đừng dùng, dựa vào đâu.
4. Ít nhất 4 chỗ "gãy" có số đo. Chạy phần mềm thật nếu có, không thì mô hình thu nhỏ bằng Java, Node hoặc Python.
5. Nguồn: tách rõ công ty công bố, người trong nghề kể, mình đo, mình suy luận, kèm năm. Con số nào không thấy trong nguồn thì bỏ. Trang chặn đọc tự động thì tìm nguồn khác, không lách.

## Dựng một bài

Tạo `nguon/<phần>-<số>-<tên>/` rồi viết bốn file:

| File | Nội dung |
|---|---|
| `dau.txt` | `tieu-de`, `mo-ta`, `day` (chú giải dây: `d …; b …`), `chan` |
| `bai.txt` | mỗi dòng một nhịp: `nơi\|m a b c\|nhãn\|tiêu đề\|đoạn 1\|nhãn~số;nhãn~số\|đoạn 2\|đào sâu` (m: mở, kết · a: cách cũ · b: gãy · c: giải pháp) |
| `ban-ve.js` | `const BAI={…}`: khối, dây, chỗ gãy, chấm chạy, khung nhìn. Chép từ bài Stripe rồi sửa, chú thích có sẵn trong file |
| `cuoi.html` | các mục sau hành trình. Giữ `#banve`, `<svg id="to">`, `#tin` như bài Stripe |

Code đo để cùng thư mục, mỗi phép đo một hàm trong `do.mjs`; `bash nguon/chay-do.sh <bài> "phép1 phép2"` chạy hết rồi ghi `ket-qua-do.txt`. Rồi chạy trong `truc-quan/ben-trong/`:

```sh
python -X utf8 nguon/ghep-cuoi.py 4-2-cloudflare bien.mjs   # từ cuoi.mau.html sinh cuoi.html, chèn code và số đo (@@CODE@@, @@ten@@)
python -X utf8 tao-bai.py 4-1-dns
python -X utf8 lap-khoa.py
node qa/kiem-hanh-trinh.mjs bai/4-1-dns.html <thư_mục_ảnh> 0,3,6 1440,860,toi
```

Xem ảnh: `bash qa/chup.sh <thư_mục_ảnh> <bài>` chụp cả bốn cấu hình rồi ghép tấm; `node qa/phan-cuoi.mjs <thư_mục_ảnh> <bài>` bấm thử mọi khối.

Phải ra `ĐẠT`, rồi vẫn phải xem ảnh (ghép nhiều ảnh vào một tấm cho đỡ tốn). Kiểm khoảng 1 phút. Quy tắc giao diện: mục "Khóa Mổ xẻ hệ thống lớn" ở cuối `../QA-RULES.md`.

**Mẹo vẽ**

- Nhịp đánh số từ 0. Bài toán p chiếm nhịp 3p−2, 3p−1, 3p.
- Khối cách nhau khoảng 250 ngang, 250–270 dọc. Tên nằm dưới khối (y+90), nên dây đi xuống bắt đầu từ y+114, dây đi lên từ y−64.
- Khung nhìn mỗi nhịp rộng không quá 1.014 thì chữ trên điện thoại mới đủ 12 px. Cần rộng hơn thì thêm khung riêng vào `HEP`.
- Vị trí khối được nội suy giữa hai mốc liền nhau. Khối đứng yên tới nhịp 11 rồi mới dời ở nhịp 12 thì ghi cả `[11,x,y]` và `[12,x2,y2]`, nếu không nó trôi dần từ đầu bài.
- Chấm phải chạy trên dây đang hiện ở nhịp đó.
- Hình có sẵn: nguoi maychu cum cong lb khien tokenizer thanhtoan bonoi version proxy db shard khothe bangkhoa redis hangdoi worker dongho ml nganhang the chuyen xo so bang. Thiếu thì thêm qua `BAI.hinh`.

## Đồ nghề có sẵn

- WSL Ubuntu 24.04 không có root, PostgreSQL 16 (`nguon/7-1-stripe/pg.sh len|xuong`), Java 17, Node 24, Python. Kho Maven có Kafka 3.9.1 và driver PostgreSQL.
- Java nối PostgreSQL cần `-Duser.timezone=UTC`.
- Thử mạng chỉ trên 127.0.0.1 hoặc trong network namespace riêng. Không đổi cấu hình hệ thống, không bật Docker Desktop.
- Blog của Uber, X, Netflix TechBlog, Airbnb chặn đọc tự động.

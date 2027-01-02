# DataGrip mini — Thiết kế (bản nháp)

> File này mới tạo ngày 15/12/2026 và hiện **chỉ có phần đề xuất về AI**. Phần
> thiết kế chính (kết nối DB, trình soạn SQL, duyệt schema, chia dịch vụ) chưa
> được viết ở đây; giáo án môn MSA có các bài lab vẽ kiến trúc và viết ADR cho
> DataGrip mini, kết quả các bài đó nên ghi vào file này.

---

## Đề xuất: AI trong DataGrip mini (ghi 15/12/2026, chưa chốt)

Cùng hướng với Ouroboros (xem mục *Đề xuất: AI trong hạ tầng* ở
`ouroboros-SPEC.md`): AI chính là một **model ML nhỏ có số đo**, còn LLM chỉ là
lớp mỏng làm sau cùng.

### 1. Model ước lượng số dòng để gợi ý index

- **Việc của nó:** với một câu truy vấn và một index giả định, ước lượng số dòng
  mỗi bước sẽ trả về, từ đó đoán index nào giảm chi phí nhiều nhất.
- **Baseline để so:** con số ước lượng mà chính DB đưa ra trong `EXPLAIN` (dựa trên
  thống kê và histogram), và số dòng thật lấy từ `EXPLAIN ANALYZE`.
- **Cách đo:** q-error (tỉ số giữa ước lượng và thực tế, lấy chiều lớn hơn) trên
  một bộ truy vấn chưa dùng khi train; với gợi ý index thì đo thời gian truy vấn
  trước và sau khi tạo index được gợi ý.
- **Khi model lỗi hoặc không chắc:** dùng ước lượng của DB và luật đơn giản (cột
  hay xuất hiện trong `WHERE`/`JOIN`, độ chọn lọc cao).
- Train bằng Python, chạy trong backend Go qua ONNX hoặc một dịch vụ gRPC, giống
  Ouroboros.
- **Gợi ý, không tự làm:** DataGrip mini chỉ đưa ra câu `CREATE INDEX` kèm lý do
  và con số ước lượng; người dùng tự bấm chạy.

### 2. Agent LLM (làm sau cùng)

- **Dịch câu tiếng Việt ra SQL:** "khách hàng nào mua nhiều nhất tháng trước" →
  câu `SELECT`. Đưa schema đang mở vào ngữ cảnh. Luôn **hiện SQL cho người dùng xem
  trước khi chạy**; mặc định chỉ cho câu đọc, câu ghi phải xác nhận riêng.
- **Giải thích explain plan:** đọc kết quả `EXPLAIN` và nói bằng tiếng Việt bước
  nào tốn nhất và vì sao (ví dụ quét cả bảng vì thiếu index).
- Hai việc này đứng trên phần 1 và trên các API sẵn có, không thay chúng.

### Thứ tự đề xuất

1. Thu thập dữ liệu: chạy bộ truy vấn mẫu, lưu `EXPLAIN ANALYZE` (ước lượng và thực tế).
2. Baseline: q-error của chính DB.
3. Model ước lượng số dòng, so với baseline.
4. Gợi ý index dựa trên model.
5. Agent: tiếng Việt → SQL, rồi giải thích explain plan.

### Câu hỏi còn mở

1. DataGrip mini nhắm DB nào trước (PostgreSQL? cả `ouro-store`?)
2. Bộ truy vấn và dữ liệu để train lấy ở đâu: tự sinh, hay dùng bộ benchmark công khai có sẵn truy vấn?
3. Đánh giá index giả định bằng cách tạo index thật trên bản sao DB, hay dùng extension index ảo?

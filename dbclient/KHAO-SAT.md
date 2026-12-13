# Khảo sát DataGrip và DBeaver

Mục đích: biết hai công cụ lớn làm gì và dựng ra sao, để chọn phần nào đáng làm
cho bản "nhẹ hơn nhưng vẫn chất lượng" của mình. Mỗi ý có nguồn ở cuối dòng. Ý nào
là suy luận của mình (không có trong nguồn) thì ghi **(suy luận)**.

Ngày khảo sát: 13/12/2026.

## 1. Tính năng

| Nhóm | DataGrip | DBeaver | Ghi chú cho mình |
|---|---|---|---|
| Kết nối | Hơn 50 loại CSDL [G1] | 350+ driver qua JDBC/ODBC ở bản Community [D1] | Mình chỉ cần **PostgreSQL** trước, có interface để thêm loại khác |
| Duyệt schema | Database Explorer nạp từ introspection [G2] | Navigator, có tách plugin model khỏi plugin UI [D1] | Lõi |
| Soạn SQL, tự gợi ý | Smart completion, kiểm lỗi khi gõ, quick-fix, refactor [G1] | SQL Assist: semantic analysis đọc toàn cấu trúc câu và phạm vi tên (lexical scopes), legacy theo vị trí con trỏ, combined, hippie engine gợi ý từ chữ đã có trong tệp [D2] | Lõi: gợi ý bảng, cột, alias. Refactor để sau |
| Chạy truy vấn | Console chạy và tối ưu truy vấn, kết quả ở cửa sổ riêng hoặc ngay trong console [G1] | SQL editor, kế hoạch thực thi [D1] | Lõi |
| Lưới kết quả, sửa dữ liệu | Editor kiểu Excel; chia trang, số dòng trên thanh công cụ là một "result set page"; sửa ô, Submit, Revert; chế độ Manual transaction có Submit and Commit; xem trước câu DML sắp chạy; lọc và sắp xếp phía server chỉ cho bảng, không cho result set của câu truy vấn; transpose; value editor cho JSON và mảng [G3] | Data editor [D1] | Lõi: chia trang, sửa ô có khóa chính, xem trước DML, Submit trong giao dịch |
| Cỡ trang và lấy dữ liệu | "Limit page size" (số dòng một trang) và "Result set prefetch size" (số dòng lấy một lượt; lớn thì ít vòng mạng hơn nhưng tốn bộ nhớ hơn) [G4] | | Mình làm bằng portal của giao thức Postgres: Execute giới hạn số dòng [P1] |
| Kế hoạch thực thi | Explain Plan và Explain Analyse; xem dạng cây kèm bảng, sơ đồ, flame graph theo total cost hoặc startup cost, xem bản gốc JSON [G5] | Có sơ đồ kế hoạch thực thi ở cả bản Lite [D3] | Làm sau: cây từ `EXPLAIN (FORMAT JSON)` |
| So sánh schema | So hai đối tượng cùng loại, sinh script migration để Target giống Origin, bỏ chọn từng thay đổi [G6] | Trong bảng so sánh chỉ có ở Enterprise, Ultimate, Team; trang đó không nói về bản Community [D3] | Làm sau: đẹp cho CV nhưng không phải lõi |
| ER diagram | Có trang help "Create diagrams", mình chưa mở kỹ (cần kiểm lại) | Có ở mọi bản trong bảng so sánh [D3] | Làm sau: vẽ từ khóa ngoại đã nạp |
| Nhập, xuất | Nhập và xuất nhiều định dạng, định dạng tự định nghĩa [G1] | Xuất, nhập, di chuyển dữ liệu [D1] | Lõi: xuất CSV, JSON. Nhập CSV bằng COPY để sau |
| Lịch sử | Local History [G1] | | Lõi: lịch sử truy vấn đã chạy |
| AI | AI hiểu schema, viết SQL từ ngôn ngữ tự nhiên [G1] | AI chat [D1] | Không làm |
| Git, VCS | Có [G1] | | Không làm |
| SSH tunnel, proxy | | Có [D1] | Làm sau |
| Bản web | | CloudBeaver: cùng phần lõi chạy trên server, giao diện web [D4] | Ý tưởng kiến trúc chính của mình, xem mục 3 |

## 2. Kiến trúc

### DataGrip: introspection và bộ nhớ đệm metadata

- **Introspection** là đọc cấu trúc CSDL (bảng, cột, routine…) để đổ vào cây
  Database Explorer, hiện DDL, và làm nền cho gợi ý code, điều hướng, tìm kiếm [G2].
- Chỉ introspect các schema người dùng chọn hiện, không phải cả server [G2].
- Hai kiểu làm mới: **full** (cả schema đã chọn) và **fragment** (chỉ đối tượng bị
  refresh, hoặc đối tượng mà câu lệnh vừa chạy trong console **có thể** đã sửa;
  DataGrip phân tích câu lệnh để đoán) [G2].
- **Incremental**: lần sau chỉ nạp đối tượng đã đổi từ lần trước, với loại CSDL hỗ trợ [G2].
- **Ba mức**: mức 1 chỉ tên và chữ ký (kiểu cột hiện `unknown`), mức 2 mọi thứ trừ
  mã nguồn routine, mức 3 tất cả. Tự chọn theo số đối tượng N: schema đang dùng
  mức 3 nếu N ≤ 1000, mức 2 nếu N ≤ 3000; schema khác không bao giờ mức 3;
  schema hệ thống mức 2 nếu N ≤ 100 [G7].
- Bài học cho mình **(suy luận)**: metadata là một **bản sao có hạn dùng** của
  catalog. Cần lưu xuống đĩa để mở app không phải nạp lại, cần cách biết bản sao đã
  cũ, và cần giới hạn lượng nạp khi schema lớn. Đây là bài toán cache giống ở
  hệ phân tán (DDIA Ch5 Replication › Problems with Replication Lag).

### DBeaver: nền plugin, model tách UI

- Viết chủ yếu bằng Java, OSGi quản lý 130+ plugin, Eclipse RCP cho giao diện desktop,
  JDBC là lớp kết nối cơ bản; phân tích SQL dùng JSQLParser và Antlr4 [D1].
- **Plugin model tách khỏi plugin UI**, nhờ vậy CloudBeaver dùng lại được phần
  back-end [D1].
- Gợi ý code có ba engine; engine semantic đọc toàn bộ cấu trúc câu và phạm vi tên,
  có thể đọc bảng và cột từ CSDL để phân tích, và có thể không hiểu cú pháp riêng
  của từng loại CSDL [D2].

### CloudBeaver: lõi chạy ở server, client nói chuyện qua API

- Server Java trên OSGi (Equinox), web server Jetty, API cho front-end là
  **GraphQL**. Phần kết nối CSDL là phần "headless" của DBeaver [D4].
- Sự kiện thời gian thực (cập nhật giao diện, tiến độ job nền) đi qua **WebSocket**;
  bị chặn thì lùi về **HTTP long polling** [D4].

### PostgreSQL: giao thức client và server

- Khởi động: client gửi StartupMessage (user, database, phiên bản), server đòi xác
  thực (SASL cho SCRAM), xong thì gửi ParameterStatus, **BackendKeyData** (phải giữ
  để hủy truy vấn sau này) và ReadyForQuery [P1 §54.2.1].
- Simple query: một chuỗi nhiều câu, trả RowDescription, DataRow, CommandComplete
  cho từng câu; nhiều câu trong một Query chạy như một giao dịch ngầm [P1 §54.2.2].
- Extended query: Parse, Bind, Describe, Execute, Sync. **Execute nhận số dòng tối
  đa**; đủ số dòng thì server trả PortalSuspended, gửi Execute tiếp để lấy trang sau.
  Portal có tên sống tới hết giao dịch, Sync đóng giao dịch ngầm [P1 §54.2.3].
- **Hủy truy vấn**: mở **kết nối mới**, gửi CancelRequest kèm PID và khóa bí mật;
  server không trả lời gì, client vẫn phải chờ kết quả của truy vấn cũ [P1 §54.2.8].

## 3. Ba bài học chọn hướng

1. **Tách lõi khỏi giao diện như DBeaver và CloudBeaver.** Lõi (kết nối, chạy truy
   vấn, introspection, lưu lịch sử) là một tiến trình riêng nói chuyện qua API. Giao
   diện desktop, trang web, hay console của Ouroboros đều là client của API đó. Với
   nhóm hai người viết hai ngôn ngữ, ranh giới này chính là hợp đồng API [D1, D4].
2. **Metadata là cache có mức nạp và có hạn dùng như DataGrip.** Ba mức nạp, làm mới
   từng mảnh sau câu DDL, lưu xuống đĩa [G2, G7].
3. **Chia trang bằng chính giao thức, không bằng LIMIT/OFFSET.** Execute có số dòng
   tối đa và PortalSuspended cho phép lấy trang tiếp mà không chạy lại truy vấn
   [P1 §54.2.3]. LIMIT/OFFSET chạy lại truy vấn mỗi trang và lệch kết quả nếu dữ
   liệu đổi giữa chừng **(suy luận)**.

## Nguồn

- [G1] JetBrains, DataGrip features overview: https://lp.jetbrains.com/datagrip/features-overview/
- [G2] DataGrip 2026.3 Help, Introspection: https://www.jetbrains.com/help/datagrip/2026.3/introspection.html
- [G3] DataGrip Help, Data editor and viewer: https://jetbrains.com/help/datagrip/table-editor.html
- [G4] DataGrip 2026.3 Help, Data views settings: https://www.jetbrains.com/help/datagrip/2026.3/settings-tools-database-data-views.html
- [G5] DataGrip 2026.3 Help, Query execution plan: https://www.jetbrains.com/help/datagrip/2026.3/query-execution-plan.html
- [G6] DataGrip 2026.3 Help, Schema comparison and migration: https://www.jetbrains.com/help/datagrip/2026.3/schema-comparison-and-migration.html
- [G7] DataGrip 2026.3 Help, Introspection levels: https://www.jetbrains.com/help/datagrip/2026.3/introspection-levels.html
- [D1] DBeaver, README trên GitHub: https://github.com/dbeaver/dbeaver
- [D2] DBeaver docs, SQL Assist and Auto Complete: https://dbeaver.com/docs/dbeaver/SQL-Assist-and-Auto-Complete/
- [D3] DBeaver, so sánh các bản: https://dbeaver.com/edition/
- [D4] CloudBeaver docs, Server Architecture: https://dbeaver.com/docs/cloudbeaver/Server-Architecture
- [P1] PostgreSQL docs, Message Flow (Ch54 Frontend/Backend Protocol): https://www.postgresql.org/docs/current/protocol-flow.html

Mã nguồn DBeaver là Apache-2.0 [D1], đọc để học cách tổ chức được; đừng chép code
sang dự án nếu chưa đọc kỹ điều khoản giấy phép.

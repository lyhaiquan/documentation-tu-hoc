p='bai/7-7.txt';s=open(p,encoding='utf8').read()
def rep(x,y,n=1):
    global s
    assert s.count(x)==n,(x,s.count(x)); s=s.replace(x,y)
# 4. số liệu
rep("ứng dụng ghi 200 lần mỗi giây","ứng dụng ghi 2 lần mỗi giây")
rep("200 lần ghi mỗi giây × 86.400 giây = 17.280.000 lần mỗi ngày. Giả sử B lỗi hoặc timeout 1 trên 100.000 lần","2 lần ghi mỗi giây × 86.400 giây = 172.800 lần mỗi ngày. Giả sử B lỗi hoặc timeout 1 trên 1.000 lần")
rep("← luồng còn trễ vài trăm ms","← luồng còn trễ 1–2 giây")
# 1, 2. SQL áp
rep("vị trí của thay đổi đã tạo ra nó, và chỉ nhận cái mới hơn:","vị trí của thay đổi đã tạo ra nó (trong SQL là hai cột `src_lsn`, `src_seq`), và chỉ nhận cái mới hơn:")
a=s.index("```sql ap-su-kien.sql"); b=s.index("```sql anh-chup.sql")
s=s[:a]+'''```sql ap-su-kien.sql · áp ở B, chạy lại bao nhiêu lần cũng được
ALTER TABLE orders
  ADD COLUMN src_lsn pg_lsn  NOT NULL DEFAULT '0/0',   -- LSN commit ở A
  ADD COLUMN src_seq int     NOT NULL DEFAULT 0,       -- thứ tự trong transaction đó
  ADD COLUMN deleted boolean NOT NULL DEFAULT false;
-- có mặc định để sau cắt sang, INSERT của ứng dụng vẫn chạy
-- các cột dữ liệu phải cho phép NULL để chứa được bia mộ

INSERT INTO orders (id, status, total, src_lsn, src_seq, deleted)
VALUES ($1, $2, $3, $4, $5, $6)                        -- xóa: $6 = true
ON CONFLICT (id) DO UPDATE
SET status = EXCLUDED.status, total = EXCLUDED.total, deleted = EXCLUDED.deleted,
    src_lsn = EXCLUDED.src_lsn, src_seq = EXCLUDED.src_seq
WHERE (orders.src_lsn, orders.src_seq) < (EXCLUDED.src_lsn, EXCLUDED.src_seq);
-- mọi câu đọc và đối soát ở B phải thêm: WHERE NOT deleted
```
'''+s[b:]
# anh-chup
rep("(giữ mở tới khi phiên 2 đã SET SNAPSHOT)","(giữ mở, KHÔNG chạy lệnh nào khác tới khi phiên 2 SET SNAPSHOT xong)")
# 3, 2. cắt sang
a=s.index("-- trên A: chặn ghi (app_role"); b=s.index("SELECT pg_current_wal_lsn();                                     --")
s=s[:a]+'''-- trên A: tìm MỌI role đang được ghi vào bảng
SELECT DISTINCT grantee FROM information_schema.role_table_grants
WHERE table_name = 'orders' AND privilege_type IN ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE');
-- thu quyền của tất cả (ví dụ). Chủ bảng và superuser vẫn ghi được: rà riêng
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON orders FROM app_role, cron_role, admin_tool;
SELECT pid FROM pg_locks                                         -- chờ tới khi rỗng
WHERE relation = 'orders'::regclass AND mode = 'RowExclusiveLock';
'''+s[b:]
rep("-- đối soát lần cuối những đơn vừa đổi, rồi trên B, nếu id lấy từ sequence:","-- đối soát lần cuối những đơn vừa đổi. Rồi trên B, khi không còn gì bị giao lại:\nDELETE FROM orders WHERE deleted;                                -- dọn bia mộ\n-- nếu id lấy từ sequence:")
rep("-- rồi: tắt luồng A → B, bật luồng B → A không chép lại dữ liệu (copy_data = false), đổi cấu hình ứng dụng","-- tắt luồng A → B. Luồng ngược chỉ gửi các cột A có (PostgreSQL 15 trở lên):\nCREATE PUBLICATION lui FOR TABLE orders (id, status, total);\n-- trên A: CREATE SUBSCRIPTION ... PUBLICATION lui WITH (copy_data = false); rồi đổi cấu hình ứng dụng")
rep("4. Đối soát lần cuối phần vừa đổi.\n5. Đẩy sequence","4. Đối soát lần cuối phần vừa đổi.\n5. Dọn bia mộ ở B (chunk đã chép xong, không còn gì bị giao lại), để ứng dụng không đọc phải đơn đã xóa.\n6. Đẩy sequence")
rep("6. Tắt luồng A → B, bật luồng B → A từ vị trí hiện tại. Bật cả hai cùng lúc thì thay đổi chạy vòng.\n7. Cho ứng dụng ghi vào B.","7. Tắt luồng A → B, bật luồng B → A từ vị trí hiện tại, chỉ gửi các cột A có. Bật cả hai cùng lúc thì thay đổi chạy vòng.\n8. Cho ứng dụng ghi vào B.")
rep("từ bước 1 tới bước 7","từ bước 1 tới bước 8")
rep("(thu quyền), để đường ghi bị quên","(thu quyền của mọi role được ghi), để đường ghi bị quên")
# 5. callout
rep("chunk có thể đã chứa thay đổi 102 mà đóng nhãn 100, sau đó sự kiện 101 đè lên, rồi 102 sửa lại.","giả sử đơn 3 đổi hai lần, ở 103 và 104, trước khi chunk đọc nó. Chunk đã chứa giá trị của 104 mà đóng nhãn 100, sự kiện 103 tới đè giá trị cũ hơn lên, rồi 104 sửa lại.")
# 6. animation
rep('''      { w: "", r: "A", flow: "ab", info:''','''      { w: "A", r: "B", flow: "ab", info: ["chuyển đọc sang B, ghi vẫn vào A", "lùi: trỏ đọc về A, không mất gì"],
        term: [T("đọc từ B · trễ của luồng nay người dùng thấy được", "p")],
        n: "Chuyển đọc trước, chuyển ghi sau. Nếu B đọc sai hoặc chậm thì trỏ về A ngay, vì A vẫn là nơi nhận ghi. Người vừa ghi có thể chưa thấy thay đổi của mình cho tới khi luồng đuổi kịp." },
      { w: "", r: "B", flow: "ab", info:''')
rep('''      if (S.sh) g.arrow(''','''      if (S.r === "B" && S.w !== "B") g.arrow([540, 70], [720, 168], "đọc", { ok: true, key: "rb" });
      if (S.sh) g.arrow(''')
rep('"đẩy sequence của A, đảo luồng, trỏ về A"','"đẩy sequence của A, đảo luồng, trỏ về A"') 
# phụ
rep("Hai bảng giống nhau thì không lấy dòng nào.","Hai bảng giống nhau thì tối đa 20 lần `digest` và không lấy dòng nào.")
rep("WHERE id >= 400001 AND id < 500001;","WHERE id >= 400000 AND id < 500000;")
open(p,'w',encoding='utf8',newline='').write(s)

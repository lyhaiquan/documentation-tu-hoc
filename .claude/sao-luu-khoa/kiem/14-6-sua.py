import pathlib,re
root=pathlib.Path('D:/Temp/claude/s/808512082245/scratchpad')
def edit(p,pairs):
    s=p.read_text(encoding='utf8')
    for a,b in pairs:
        assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
    p.write_text(s,encoding='utf8')
F=root/'bai/14-6.txt'
s=F.read_text(encoding='utf8')
a=s.index('Cùng kiểu lỗi 4% ở bước 4'); b=s.index('@4 Cơ chế chi tiết')
s=s[:a]+'''Giả sử bên mới có đúng cái lỗi 4% của đêm chuyển, lần này gặp ở bước 4 với mức 1%:
```text
router  GET /customers/:id  mode=new percent=1                   (log minh họa)
09:00:12  mẫu=60 lỗi=2 (3,3%) > maxError 2%  → mode=old trip=error   [[← tự lùi sau vài giây]]
09:00:12  request lỗi tới người dùng: 0                              [[← đã gọi lại bên cũ]]
```
Kể cả không có tự lùi: 1% của 5 request/s trong 3 giờ là 540 request vào bên mới, chừng 22 lỗi, đều được gọi lại bên cũ. Đêm chuyển là 86.400 lỗi tới tay người dùng.

'''+s[b:]
F.write_text(s,encoding='utf8')
edit(F,[
 ('1. Bên cũ **từ chối ghi**, ngay ở database.','1. Bên cũ **từ chối ghi**, ngay ở database, rồi chờ các transaction đang ghi dở kết thúc.'),
 ('3. Đổi bên nhận ghi sang dịch vụ mới.\n4. Bật đồng bộ ngược mới → cũ. Để cả hai chiều cùng chạy là thay đổi quay vòng mãi.','3. Bật đồng bộ ngược mới → cũ, **sau khi** chiều kia đã tắt, nếu không thay đổi quay vòng mãi.\n4. Đổi bên nhận ghi sang dịch vụ mới. Đổi trước khi bật đồng bộ ngược thì lượt ghi rơi vào khoảng giữa có thể mất.'),
 ('@@ Ghi: một nguồn sự thật','''@@ Ngưỡng tự lùi
`maxError` 2%, `maxMismatch` 1%, `minSamples` 20 là số ví dụ. Với 20 mẫu, một lỗi đã là 5%, nên một lỗi đủ làm route lùi. Muốn chịu được vài lỗi lẻ thì `minSamples` phải gấp nhiều lần `1/maxError`, đổi lại route ít traffic sẽ phát hiện chậm hơn. Sau khi đã lật ghi, đường đọc chỉ được lùi về bên cũ khi đồng bộ ngược đang chạy và đã kịp.
@@ Ghi: một nguồn sự thật'''),
 ('làm tròn điểm]]','lớp dịch đọc sai cờ VIP]]'),
 ('nên bug làm tròn điểm','nên bug xếp hạng'),
 ('Một **mẫu** là một lần gọi bên mới có kết quả: khớp, lệch, hoặc lỗi (quá giờ tính là lỗi).','Một **mẫu** là một lần gọi bên mới có kết quả: khớp, lệch, hoặc lỗi (quá giờ tính là lỗi). Bên mới phục vụ thành công cũng là một mẫu khớp.'),
 ('4. Xóa dòng `norm` trong `demo.mjs` rồi chạy lại','4. Trong `demo.mjs`, đổi `norm: { … }` thành `norm: {}` rồi chạy lại'),
 ('? "gold" : "basic" };','? "gold" : "silver" };'),
 ('''REVOKE INSERT, UPDATE, DELETE ON customers FROM shop_app;
''','''REVOKE INSERT, UPDATE, DELETE ON customers FROM shop_app;
BEGIN;
SET LOCAL lock_timeout = '5s';                          -- bài 7.2
LOCK TABLE customers IN SHARE MODE;                     -- chờ transaction đang ghi dở xong
COMMIT;
'''),
 ('   OR o.phone IS DISTINCT FROM n.phone OR btrim(o.cust_nm) IS DISTINCT FROM n.name;','''   OR regexp_replace(o.phone, '^0', '+84') IS DISTINCT FROM n.phone      -- cùng luật chuẩn hóa với shadow
   OR btrim(o.cust_nm) IS DISTINCT FROM n.name
   OR CASE WHEN o.vip_flg = 'Y' THEN 'gold' ELSE 'silver' END IS DISTINCT FROM n.tier;'''),
 ('      { name: "Shadow lỗi không chạm người dùng",','''      { name: "Bên mới phục vụ khỏe", desc: "percent 100: người dùng chỉ chờ bên mới 30 ms, bên cũ không bị gọi, mỗi lần thành công là một mẫu khớp.",
        async run(e) { const a = e.make({ get: R({ mode: "new", percent: 100 }) }, { newData: () => ({ from: "new" }) }); const t = now(); eq(await a.get(), { from: "new" }, "kết quả"); eq(now() - t, 30, "thời gian chờ (ms)"); await a.many(49); eq(a.calls.old.length, 0, "số lần gọi bên cũ"); st(a.stats(), 50, 0, 0, "sau 50 lần"); } },
      { name: "Shadow lỗi không chạm người dùng",'''),
])
edit(root/'kiem/14-6.mjs',[
 ('  "không trộn tên mảnh":','''  "new mode vẫn gọi cũ trước": ['        try {\\n          const res = await within', '        const o = await oldSvc(req);\\n        try {\\n          const res = await within'],
  "bên mới thành công không tính mẫu": ['          record(r, st, "ok");\\n          return res;', '          return res;'],
  "không trộn tên mảnh":'''),
 ('const words = page.split("<main>")[1].split("</main>")[0]','const words = readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/14-6.txt", "utf8").replace(/\\r\\n/g, "\\n").split("===html")[1].split("===sach")[0].replace(/```[\\s\\S]*?```/g, " ")'),
 ('"số từ html (không tính code):"','"số từ ===html (không tính code):"'),
])

import re
p='bai/6-8.txt'; s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
# 1. bộ kiểm chấp nhận cả cách bỏ tombstone theo từng khóa
rep('const LAYERS = [[["a", 1], ["c", 3]],','const LAYERS = [[["a", 1], ["b", 1], ["c", 3]],')
rep('"a=1 c=3"','"a=1 b=1 c=3"',2)
rep('const x = build(e, [[["q", 1]], [["r", TOMB], ["s", 2]]]);','const x = build(e, [[["r", 1]], [["r", TOMB], ["s", 2]]]);')
rep('["r=✕ s=2", "q=1"]','["r=✕ s=2", "r=1"]')
# 2. write stall
rep('["nén được: " + comp, "", ""]','["rút khỏi L0: " + comp, "", ""]')
rep('Tải thường ngày thấp hơn sức trộn nhiều.','Số “rút khỏi L0” là lượng dữ liệu người dùng rời L0 mỗi giây, không phải băng thông đĩa (đĩa còn phải viết lại nó nhiều lần). Tải thường ngày thấp hơn mức này nhiều.')
rep('Đĩa bị việc khác chiếm, nén tụt còn 10 MB/s: nợ vượt trần','Đĩa bị việc khác chiếm, mức rút tụt còn 10 MB/s: nợ vượt trần')
# 3. bảng thống kê
rep('Cùng tải đó trên một kho dùng RocksDB','Bảng Compaction Stats dưới đây vẽ theo cách chia tầng tĩnh (`level_compaction_dynamic_level_bytes = false`); bản RocksDB mới mặc định tính cỡ tầng ngược từ tầng cuối nên số sẽ khác. Cùng tải đó trên một kho dùng RocksDB')
# 5. khoảng trắng trong SVG, lệnh đầy đủ
a=s.index('===anim'); b=s.index('===start')
s=s[:a]+s[a:b].replace('   ',' · ') if False else s
head,anim,tail=s[:a],s[a:b],s[b:]
anim=re.sub(r'(?<=[=✕\d])   (?=[a-z]=)',' · ',anim)
s=head+anim+tail
FL='`docker exec cas nodetool flush lab ev`'
DUMP="`docker exec cas bash -c 'for f in /var/lib/cassandra/data/lab/ev-*/*Data.db; do echo $f; /opt/cassandra/tools/bin/sstabledump $f; done'`"
CP='`docker exec cas nodetool compact lab ev`'
i=s.index('4. Ghi đè và xóa'); j=s.index('5. `docker exec cas nodetool tablestats')
s=s[:i]+f'4. Ghi đè rồi xả: `docker exec cas cqlsh -e "UPDATE lab.ev SET v=\'moi\' WHERE id=1;"`, rồi {FL}. Xóa rồi xả: `docker exec cas cqlsh -e "DELETE FROM lab.ev WHERE id=2;"`, rồi {FL}.\n'+s[j:]
i=s.index('6. `docker exec cas nodetool compact'); j=s.index('8. Dọn:')
s=s[:i]+f'6. {CP}, rồi chạy lại lệnh xem file ở bước 5: còn một file, `cu` biến mất, dấu xóa của id 2 **vẫn còn** vì chưa qua 10 ngày.\n7. Chỉ để thử: `docker exec cas cqlsh -e "ALTER TABLE lab.ev WITH gc_grace_seconds = 0;"`, rồi {CP} và {DUMP}: dấu xóa biến mất.\n'+s[j:]
# 4. đĩa theo vị trí và mũi tên
a=s.index('    { name: "B-tree ghi"'); b=s.index('    { name: "Đọc", sub:')
m=s[a:b]
# B-tree: thay hàng "đĩa" bằng dải ô đĩa
disks=[('đĩa theo vị trí: đọc lá 93 (8 KB), đầu đọc nhảy tới đó','{ 12: "warn" }','[["up", 3, 12]]'),
       ('đĩa: nối WAL 200 byte ở ô đầu; lá 93 chưa được ghi ra','{ 0: "ok", 12: "" }','[]'),
       ('đĩa: đọc thêm 3 lá, mỗi lá một chỗ (24 KB)','{ 0: "ok", 1: "warn", 8: "warn", 17: "warn" }','[["up", 0, 1], ["up", 1, 17], ["up", 2, 8]]'),
       ('đĩa: bốn lần ghi 8 KB ở bốn chỗ xa nhau','{ 0: "ok", 1: "bad", 8: "bad", 12: "bad", 17: "bad" }','[["down", 0, 1], ["down", 1, 17], ["down", 2, 8], ["down", 3, 12]]')]
it=iter(disks)
def disk(_):
    lab,c,ar=next(it); return f'], strip: ["{lab}", {c}], ar: {ar},\n        '
m,n=re.subn(r', L\("đĩa", \[\[.*?\]\], 4\)\],\n        ',disk,m); assert n==4,n
# LSM: put ở cột trái, mũi tên thật, dải đĩa
lsm=m.index('    { name: "LSM ghi"'); head,body=m[:lsm],m[lsm:]
extra=[('"put d=4"','đĩa: WAL nối liền nhau','{ 0: "ok" }','["wal", "mem"]'),
       ('"put c=3"','đĩa: WAL nối liền nhau','{ 0: "ok", 1: "ok", 2: "ok" }','["wal", "mem"]'),
       ('"put a=9"','đĩa: WAL nối liền nhau','{ 0: "ok", 1: "ok", 2: "ok", 3: "ok" }','["wal", "mem"]'),
       ('"put b=2"','đĩa: WAL nối liền nhau','{ 0: "ok", 1: "ok", 2: "ok", 3: "ok", 4: "ok" }','["wal", "mem"]'),
       ('""','đĩa: SSTable 1 là một dải ô liền nhau, ghi một mạch','{ 6: "hl", 7: "hl", 8: "hl", 9: "hl", 10: "hl", 11: "hl" }','["flush"]'),
       ('"del c"','đĩa: WAL mới nối tiếp, SSTable 1 giữ nguyên chỗ','{ 6: "", 7: "", 8: "", 9: "", 10: "", 11: "", 12: "ok" }','["wal", "mem"]')]
it2=iter(extra)
def put(mm):
    cmd,lab,c,ar=next(it2); return f'put: {cmd}, strip: ["{lab}", {c}], ar: {ar},\n        term:'
body,n=re.subn(r'\n        term:',lambda mm:'\n        '+put(mm),body); assert n==6,n
s=s[:a]+head+body+s[b:]
i=s.index('  draw(g, S) {'); j=s.index('===start')
s=s[:i]+'''  draw(g, S, M, i, m) {
    const lsm = m === 1, top = S.strip ? 30 : S.l.length === 3 ? 60 : 30;
    S.l.forEach(([label, items, cols], r) => {
      const y = top + r * 100, x0 = lsm && r < 2 ? 230 : 20, w = (880 - x0 - 10 * (cols - 1)) / cols;
      g.text(x0, y - 9, label, { size: 15, weight: 700 });
      items.forEach(([title, sub, state], k) => g.box(x0 + k * (w + 10), y, w, 60, { title, sub, state, center: true, mono: cols === 1 || cols >= 5, key: r + ":" + k + title + sub }));
    });
    if (S.put) g.box(20, 80, 140, 60, { title: S.put, center: true, mono: true, state: "hl", key: "put" + S.put });
    if (S.strip) {
      const [label, on] = S.strip, sy = lsm ? 340 : 300;
      for (let k = 0; k < 20; k++) g.box(20 + k * 43.4, sy, 35, 40, { r: 4, state: k in on ? on[k] : "ghost", fill: k in on ? "panel2" : "none", key: "d" + k + on[k] });
      g.text(20, sy + 66, label, { size: 15, weight: 700 });
    }
    for (const a of S.ar || []) {
      if (a === "wal") g.arrow([162, 92], [226, 62], "", { ok: true, key: "aw" + S.put });
      else if (a === "mem") g.arrow([162, 128], [226, 158], "", { key: "am" + S.put });
      else if (a === "flush") g.arrow([450, 192], [450, 218], "", { ok: true, key: "af" });
      else {
        const [dir, leaf, cell] = a, p = [20 + leaf * 217.5 + 104, 192], q = [20 + cell * 43.4 + 17, 298];
        if (dir === "up") g.arrow(q, p, "", { color: "warn", key: "u" + leaf + cell }); else g.arrow(p, q, "", { bad: true, key: "w" + leaf + cell });
      }
    }
    if (S.v) g.text(450, 432, S.v, { anchor: "middle", size: 15, weight: 700, color: S.good ? "ok" : "bad" });
  },
});
'''+s[j:]
open(p,'w',encoding='utf8',newline='\n').write(s)

q='kiem/6-8.mjs'; k=open(q,encoding='utf8').read()
k=k.replace('let bad = 0;\n','''let bad = 0;
/* các cách làm đúng khác: phải qua hết */
const VALID = {
  "bỏ tombstone theo từng khóa (bloom các file cũ hơn)": sub(["!(reachesOldest && v === TOMB)", "!(v === TOMB && !tables.slice(start + count).some(t => t.mayContain(k)))"], ["filter(([, v]) =>", "filter(([k, v]) =>"]),
  "bỏ tombstone theo từng khóa (đọc các file cũ hơn)": sub(["!(reachesOldest && v === TOMB)", "!(v === TOMB && !tables.slice(start + count).some(t => t.mayContain(k) && ![undefined, TOMB].includes(t.get(k))))"], ["filter(([, v]) =>", "filter(([k, v]) =>"]),
};
for (const [n, c] of Object.entries(VALID)) { const r = run(c); console.log("cách đúng khác:", n, r.length ? r : `qua ${TESTS.length}/${TESTS.length}`); if (r.length) bad++; }
''')
k=k.replace('  opt.draw({\n','''  const inside = (...p) => { if (p.some(([x, y]) => x < 0 || x > 900 || y < 0 || y > 440)) issues.push(at + ": đường ngoài khung"); };
  opt.draw({
    arrow: (a, b) => inside(a, b), line: (a, b) => inside(a, b),
''').replace('}, S, m, i);','}, S, m, i, opt.modes.indexOf(m));')
open(q,'w',encoding='utf8',newline='\n').write(k)

p='bai/12-6.txt'; s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
# 1. key không chứa trạng thái
rep('key: "c" + c + st }','key: "c" + c }')
rep('key: "p" + k + ver + st }','key: "p" + k + ver }')
rep('key: "x" + k + t + st }','key: "x" + k + t }')
rep('key: "y" + k + t + st }','key: "y" + k + t }')
# 2. nhiều rollout chồng nhau
rep('      live = [live[live.length - 1], s.to];\n','      live = [...live.filter(v => v !== s.to), s.to];       // rollout dở thì bản cũ hơn vẫn còn pod\n')
rep('if (live.length > 1) { standby = live[0]; live = [live[1]]; }','if (live.length > 1) { standby = live[live.length - 2]; live = [live[live.length - 1]]; }')
rep('- Các bản đang chạy. `rollout` thì có hai bản: bản mới nhất trước đó và bản `to`. `done` thì còn bản `to`.',
    '- Các bản đang chạy, cũ đứng trước. `rollout` thêm `to` vào cuối; các bản đang có pod vẫn còn, kể cả khi rollout trước chưa `done`. `done` thì chỉ còn bản cuối.')
rep('- Đích rollback: bản vừa bị thay, từ lúc `done`','- Đích rollback: bản ngay trước bản cuối, từ lúc `done`')
rep('Bảng đã có sẵn dữ liệu.\n','Bảng đã có sẵn dữ liệu. Lúc đầu coi như không cột nào chứa `NULL`.\n')
rep('`live = [bản cuối của live, to]`, `standby = null`. `done`: `standby = live[0]`, `live = [live[1]]`.',
    'bỏ `to` khỏi `live` nếu đã có, thêm vào cuối, `standby = null`. `done`: `standby` là bản áp chót, `live` chỉ giữ bản cuối.')
rep('      report: { reads: ["id", "total"], writes: [] },\n','      v3: { reads: ["id", "total", "coupon_code"], writes: ["total", "coupon_code"] },\n      report: { reads: ["id", "total"], writes: [] },\n')
rep('      { name: "NOT NULL khi thêm cột",','''      { name: "Deploy chồng lên deploy", desc: "Rollout v3 bắt đầu khi rollout v2 chưa xong thì pod v1 vẫn còn. Chỉ done mới dọn hết bản cũ.",
        run(e) { e.check("v1 còn sống", [ADD, GO("v2"), GO("v3"), DROP], hit(3, "missing", "legacy_note", "v1")); e.check("đã done", [ADD, GO("v2"), GO("v3"), DONE, DROP], null); e.check("đích rollback là bản áp chót", [ADD, GO("v2"), GO("v3"), DONE, M(op("drop", "coupon_code"))], hit(4, "missing", "coupon_code", "v3")); } },
      { name: "NOT NULL khi thêm cột",''')
# 3. bảng số theo pha + bước giây 60
rep('6.825 cộng 5.175 đúng bằng 12.000','''Hai con số đó cộng từ lịch rollout, mỗi 30 giây có 3.000 request:
| Giây | Pod Ready V1 / V2 | V1 nhận | V2 nhận |
| 0–30 | 5 / 0 | 3.000 | 0 |
| 30–60 | 5 / 3 | 1.875 | 1.125 |
| 60–90 | 2 / 3 | 1.200 | 1.800 |
| 90–120 | 2 / 6 | 750 | 2.250 |
| Cộng | | 6.825 | 5.175 |
6.825 cộng 5.175 đúng bằng 12.000''')
rep('      { bar: FIRST, at: 1, sch: swapped, pods: NEW, e1: "6.825"','''      { bar: FIRST, at: 1, sch: swapped, pods: P(2, "bad", 3, "ok", 3), e1: "4.875", e2: "0", v: "Còn 2 pod V1, chúng vẫn nhận request",
        n: "V2 đã đủ tuổi để được tính là xong đợt đầu, nên Kubernetes xóa thêm ba pod V1 và tạo nốt ba pod V2. Hai pod V1 còn lại vẫn nhận 2 trên 5 phần request.",
        term: [T("t = 60 s · đợt hai", "p")] },
      { bar: FIRST, at: 1, sch: swapped, pods: NEW, e1: "6.825"''')
rep('      { bar: LAST, at: 0, sch: before, pods: NEW.map','''      { bar: LAST, at: 0, sch: before, pods: P(2, "ok", 3, "bad", 3), e1: "0", e2: "1.125", v: "Đợt hai vẫn chạy tiếp dù V2 đang lỗi",
        n: "Readiness xanh nên rollout không dừng. Kubernetes xóa thêm ba pod V1, tức là xóa bớt đúng những pod còn tạo được đơn.",
        term: [T("t = 60 s · đợt hai", "p")] },
      { bar: LAST, at: 0, sch: before, pods: NEW.map''')
# 4. lock_timeout + thử lại
rep('''      try {
        await client.query("BEGIN");
        await client.query("SET LOCAL lock_timeout = '2s'");       // thử lại: xem bài 7.2
        await client.query(f.sql);
        await client.query(add, [f.version, sha(f.sql), true]);
        await client.query("COMMIT");
      } catch (e) {
        await client.query("ROLLBACK");
        throw e;                                                   // dừng, không chạy file sau
      }
''','''      for (let attempt = 1; ; attempt++) {
        try {
          await client.query("BEGIN");
          await client.query("SET LOCAL lock_timeout = '2s'");     // bài 7.2
          await client.query(f.sql);
          await client.query(add, [f.version, sha(f.sql), true]);
          await client.query("COMMIT");
          break;
        } catch (e) {
          await client.query("ROLLBACK");
          if (e.code !== "55P03" || attempt === 5) throw e;        // dừng, không chạy file sau
          await sleep(Math.random() * 1000 * 2 ** attempt);        // hết giờ chờ khóa: lùi rồi thử lại
        }
      }
''')
rep('- Đặt `lock_timeout` cho mỗi lệnh DDL và thử lại (bài 7.2).','- Đặt `lock_timeout` cho mỗi lệnh DDL và thử lại (bài 7.2), trừ `CONCURRENTLY`.')
# 5. bị giết giữa chừng
rep('Kết nối đóng, database hủy transaction và nhả khóa. Migration cần','Server có thể còn chạy tiếp câu đang dở, tới khi nhận ra mất kết nối mới hủy transaction và nhả khóa. Migration cần')
rep('Cũng nhớ rằng Job bị giết không có nghĩa là câu lệnh trên server dừng ngay.','''Job bị giết không có nghĩa là câu lệnh trên server dừng ngay: index có thể vẫn dựng xong. Vì vậy dọn theo thứ tự:
1. Xem `pg_stat_activity` câu lệnh còn chạy không. Còn thì đợi.
2. Xem `indisvalid` của index.
3. Index hợp lệ: chỉ sửa dòng lịch sử thành `done = true`. `INVALID`: xóa index, xóa dòng, chạy lại Job.''')
rep('Người trực xóa index hỏng và dòng dở dang rồi mới chạy lại.','Người trực xem câu lệnh còn chạy không, rồi xem index. Index INVALID như ở đây thì xóa nó cùng dòng dở dang rồi chạy lại.')
# 6. bổ sung
rep('Đặt `ALTER DEFAULT PRIVILEGES` một lần để quyền tự cấp.','Đặt `ALTER DEFAULT PRIVILEGES` một lần để quyền tự cấp. Lệnh này chỉ áp cho bảng tạo **sau** đó. Hệ thống đang chạy còn phải `ALTER TABLE … OWNER TO migrator` và `GRANT` cho `app` trên bảng, sequence đã có.')
rep('Bản đang chạy (V1) ghi cột `legacy_note`. Bản mới (V2) bỏ cột đó và ghi thêm `coupon_code`.','Bản đang chạy (V1) nhét mã giảm giá lẫn trong cột ghi chú `legacy_note`. Bản mới (V2) ghi mã vào cột riêng `coupon_code` và bỏ cột cũ.')
rep('Bước thu hẹp phụ thuộc vào nó,','Ở đây job tách mã của các đơn cũ từ `legacy_note` sang `coupon_code`, nên xóa cột trước khi job xong là mất dữ liệu. Bước thu hẹp phụ thuộc vào nó,')
rep('          command: ["node", "run-migrations.js"]      # gọi migrate() ở trên','          command: ["node", "run-migrations.js"]')
rep('```yaml migrate-job.yaml','''```js run-migrations.js · đọc thư mục rồi gọi migrate() (đặt chung file hoặc require)
const fs = require("node:fs");
const { Client } = require("pg");

const files = fs.readdirSync("migrations").filter(n => n.endsWith(".sql")).sort().map(n => {
  const sql = fs.readFileSync("migrations/" + n, "utf8");
  return { version: n, sql, noTx: sql.startsWith("-- no-transaction") };   // dòng đầu file
});
const client = new Client({ connectionString: process.env.DATABASE_URL });
client.connect()
  .then(() => migrate(client, files))
  .then(() => client.end())
  .catch(e => { console.error(e.message); process.exit(1); });
```
```yaml migrate-job.yaml''')
open(p,'w',encoding='utf8').write(s)

p='kiem/12-6.mjs'; s=open(p,encoding='utf8').read()
rep('["rollout coi như tức thời", "live = [live[live.length - 1], s.to];", "standby = live[0]; live = [s.to];"],',
 '''["rollout coi như tức thời", "live = [...live.filter(v => v !== s.to), s.to];", "standby = live[0]; live = [s.to];"],
  ["chỉ giữ hai bản khi rollout chồng nhau", "live = [...live.filter(v => v !== s.to), s.to];", "live = [live[live.length - 1], s.to];"],
  ["done chọn đích rollback là bản cũ nhất", "standby = live[live.length - 2];", "standby = live[0];"],''')
rep('["rollout giữ nguyên bản cũ đầu tiên", "[live[live.length - 1], s.to]", "[live[0], s.to]"],','["rollout giữ nguyên bản cũ đầu tiên", "[...live.filter(v => v !== s.to), s.to]", "[live[0], s.to]"],')
rep('''for (const [m, M] of opt.modes.entries()) for''','''const seen = new Map();   // ô cùng chữ mà đổi state thì key phải giữ nguyên (không nháy lại)
for (const [m, M] of opt.modes.entries()) for''')
rep('''    box(x, y, w, h, o = {}) {''','''    box(x, y, w, h, o = {}) {
      const id = [m, x, y, o.title].join("|"), was = seen.get(id);
      if (was && was.sub === o.sub && was.state !== o.state && was.key !== o.key) issues.add(`${at}: key đổi theo state: ${o.title}`);
      seen.set(id, { state: o.state, key: o.key, sub: o.sub });''')
open(p,'w',encoding='utf8').write(s)

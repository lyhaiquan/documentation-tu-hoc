// daychuyen.js: mười dịch vụ trên đồng hồ ảo. node daychuyen.js [che_do] [phong_thu,...]
const MODE = process.argv[2] || "de-nguyen", D = new Set((process.argv[3] || "").split(",").filter(Boolean));
let now = 0, seq = 0; const H = [];                       // hàng đợi sự kiện (heap)
const less = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
function after(ms, fn) { let i = H.push([now + ms, seq++, fn]) - 1, x = H[i];
  while (i && less(x, H[(i - 1) >> 1])) { H[i] = H[(i - 1) >> 1]; i = (i - 1) >> 1; } H[i] = x; }
function pop() { const top = H[0], x = H.pop(); if (H.length) { let i = 0;
  for (let c; (c = 2 * i + 1) < H.length; i = c) { if (c + 1 < H.length && less(H[c + 1], H[c])) c++; if (!less(H[c], x)) break; H[i] = H[c]; } H[i] = x; } return top; }
let r = 7; const rnd = () => (r = (r * 48271) % 2147483647) / 2147483647;

// tên: [số chỗ mỗi pod, số pod, ms tự làm]
const SVC = { gateway: [500, 2, 5], home: [50, 2, 20], search: [50, 2, 30], cart: [50, 2, 15], checkout: [30, 2, 40],
  product: [50, 4, 10], recommend: [50, 2, 30], inventory: [50, 2, 10], payment: [25, 2, 100], user: [100, 2, 5], db: [6, 1, 40] };
// bên gọi: [bên được gọi, tỉ lệ request có gọi, timeout ms, số lần thử, mềm?]
const CALL = {
  gateway: [["user", 1, 10000, 1], ["home", .3, 10000, 1], ["search", .2, 10000, 1], ["cart", .16, 10000, 1], ["checkout", .04, 10000, 1]],
  home: [["product", 1, 2000, 3]], search: [["product", 1, 2000, 3]],
  cart: [["product", .8, 2000, 3], ["inventory", 1, 2000, 3]],
  checkout: [["cart", 1, 3000, 2], ["inventory", 1, 2000, 3], ["payment", 1, 3000, 1], ["user", 1, 2000, 3]],
  product: [["recommend", 1, 5000, 1]],                  // lỗi thiết kế: gợi ý là "cứng", chờ 5 s
};
if (D.has("vong")) CALL.recommend = [["product", .2, 2000, 3]];   // thử thêm: gợi ý gọi ngược product
if (D.has("timeout")) Object.assign(CALL.product[0], { 2: 200 });
if (D.has("mem")) CALL.product[0][4] = true;
if (D.has("retry")) for (const k in CALL) CALL[k].forEach(c => (c[3] = 1));

const pods = {};
const newPod = (slots) => ({ slots, busy: 0, q: [], gen: 0, up: true, warm: 1, fails: 0 });
for (const n in SVC) pods[n] = Array.from({ length: SVC[n][1] }, () => newPod(SVC[n][0]));
let slow = 30, admit = 1, rr = 0;
const breaker = new Map();

function call(name, done, prio) {                        // done(ok)
  const up = pods[name].filter(p => p.up);
  if (!up.length) return after(1, () => done(false));
  const p = up[rr++ % up.length];
  const job = { done, at: now, gen: p.gen, name };
  if (p.busy < p.slots) return run(p, job);
  if (D.has("shed") && name !== "db" && p.q.length >= p.slots / 2) return after(1, () => done(false));
  p.q.push(job);
}
function run(p, job) {
  p.busy++;
  const end = ok => { if (job.gen !== p.gen) return; p.busy--; job.done(ok);
    while (p.busy < p.slots && p.q.length) run(p, p.q.shift()); };
  const name = job.name, own = name === "recommend" ? slow : SVC[name][2];
  after(own, () => {
    const deps = (CALL[name] || []).slice(), next = () => {
      if (job.gen !== p.gen) return;
      const c = deps.shift();
      if (!c) return end(true);
      if (rnd() >= c[1]) return next();
      attempt(name, c, c[3], ok => (ok || c[4] ? next() : end(false)));
    };
    if (name === "product" && rnd() >= 0.95 * p.warm) {   // trượt cache trong RAM của pod: hỏi DB
      let late = false, got = false;
      after(500, () => { if (!got) { late = true; end(false); } });
      call("db", ok => { if (late) return; got = true; p.warm = Math.min(1, p.warm + 1 / 2000); next(); });
    } else next();
  });
}
function attempt(from, c, left, done) {
  const key = from + ">" + c[0];
  let b = breaker.get(key); if (!b) breaker.set(key, (b = { n: 0, bad: 0, since: 0, until: 0 }));
  if (D.has("breaker") && now < b.until) return done(false);
  let over = false;
  const finish = ok => {
    if (over) return; over = true;
    if (now - b.since > 5000) Object.assign(b, { n: 0, bad: 0, since: now });
    b.n++; if (!ok) b.bad++;
    if (b.n >= 20 && b.bad / b.n > 0.5) { b.until = now + 5000; b.n = b.bad = 0; }
    if (!ok && left > 1) attempt(from, c, left - 1, done); else done(ok);
  };
  after(c[2], () => finish(false));
  call(c[0], finish);                                    // bên gọi bỏ đi, bên kia vẫn làm tiếp
}
function restart(p, ms) {                                 // hàng đang chờ bị rớt, cache mất
  const lost = p.q; p.q = []; p.busy = 0; p.gen++; p.warm = 0; p.fails = 0; p.up = false;
  lost.forEach(j => after(1, () => j.done(false)));
  after(ms, () => (p.up = true));
}
// liveness của product: đi chung hàng với request, chờ quá 1 s ba lần liền thì bị giết
pods.product.forEach((p, i) => { const probe = () => { after(5000, probe);
  if (!p.up || D.has("probe")) return;
  const q = p.q[0], stuck = p.busy >= p.slots && q && now - q.at > 1000;
  p.fails = stuck ? p.fails + 1 : 0; if (p.fails >= 3) restart(p, 10000); };
  after(1000 * (i + 1), probe); });

const W = 10000, stat = [];
function tick() {                                         // 500 request/giây vào gateway
  after(2, tick);
  const w = Math.floor(now / W), s = (stat[w] ||= { sent: 0, ok: 0, pods: 4, dbq: 0, full: new Set() });
  if (rnd() >= admit) return void s.sent++;              // bị từ chối ngay ở cửa
  const t0 = now; s.sent++;
  call("gateway", ok => { if (ok && now - t0 <= 3000) s.ok++; });
}
function sample() { after(500, sample); const s = stat[Math.floor(now / W)]; if (!s) return;
  s.pods = Math.min(s.pods, pods.product.filter(p => p.up).length);
  s.dbq = Math.max(s.dbq, pods.db[0].q.length);
  for (const n in pods) if (n !== "db" && pods[n].some(p => p.busy >= p.slots)) s.full.add(n); }
const first = {}; (function w() { after(100, w); for (const n in pods) if (!first[n] && now >= 10000 && pods[n].every(p => p.busy >= p.slots)) console.log("  full", n, first[n] = now / 1000); })();
after(0, tick); after(1, sample);
after(10000, () => (slow = 8000));                        // giây 10: recommend chậm
after(70000, () => (slow = 30));                          // giây 70: đã rollback, hết nguyên nhân
if (MODE === "khoi-dong-lai") after(100000, () => Object.values(pods).flat().forEach(p => restart(p, 5000)));
if (MODE === "dap-lua") {
  after(100000, () => { admit = 0.3;                             // 1. chặn 70% ngay ở cửa
    for (const k in CALL) CALL[k].forEach(c => (c[3] = 1));      // 2. tắt thử lại
    Object.values(pods).flat().forEach(p => restart(p, 5000)); });   // 3. vứt hàng ứ
  [[130000, 0.5], [140000, 0.75], [150000, 1]].forEach(([t, a]) => after(t, () => (admit = a)));   // 4. mở dần
}
while (H.length && H[0][0] < 180000) { const [t, , fn] = pop(); now = t; fn(); }

console.log(`che_do=${MODE}  phong_thu=${[...D].join(",") || "không"}`);
console.log("giay      ok%   product_pod  db_hang  cạn chỗ");
stat.slice(0, 18).forEach((s, i) => console.log(`${String(i * 10).padStart(3)}-${String(i * 10 + 10).padEnd(4)} ${String(Math.round(100 * s.ok / s.sent)).padStart(4)}   ${s.pods}/4          ${String(s.dbq).padStart(6)}  ${[...s.full].join(" ")}`));

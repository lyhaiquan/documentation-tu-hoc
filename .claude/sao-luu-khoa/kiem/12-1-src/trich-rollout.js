const che_do = process.argv[2] === "sua" ? "sua" : "sai";
const REPLICAS = 6, SURGE = 2, UNAVAIL = 1;        // 25% của 6
const START = 30, MIN_READY = 30, TTL = 120;       // giây
const RPS = 600, PRODUCTS = 500, UNDO_AT = 180;    // TTL trung bình 120, lệch ±30

let seed = 7;                                      // ngẫu nhiên có hạt giống: chạy lại ra đúng số cũ
const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;

// Hai bản của cùng một đoạn đọc/ghi cache (Map đứng thay Redis)
const APP = {
  v1: { key: id => "p:" + id,
        write: price => JSON.stringify({ price }),
        read: s => JSON.parse(s).price.toFixed(0) },
  v2: { key: id => (che_do === "sua" ? "p:v2:" : "p:") + id,
        write: price => JSON.stringify({ price: { amount: price, currency: "VND" } }),
        read: s => { const p = JSON.parse(s).price; return (p.amount ?? p).toFixed(0); } },
};
const cache = new Map();
for (let id = 0; id < PRODUCTS; id++) cache.set("p:" + id, { val: APP.v1.write(1000 + id), exp: 1 + id % TTL });

let pods = Array.from({ length: REPLICAS }, () => ({ v: "v1", born: -999 }));
let target = "v1";
const ready = (p, t) => t - p.born >= START;                   // nhận traffic
const available = (p, t) => t - p.born >= START + MIN_READY;   // được tính là xong

function reconcile(t) {
  const old = pods.filter(p => p.v !== target), fresh = pods.filter(p => p.v === target);
  let budget = pods.filter(p => available(p, t)).length - (REPLICAS - UNAVAIL);
  for (const p of old) {
    if (available(p, t)) { if (budget <= 0) continue; budget--; }
    pods.splice(pods.indexOf(p), 1);
  }
  let n = Math.min(REPLICAS + SURGE - pods.length, REPLICAS - fresh.length);
  while (n-- > 0) pods.push({ v: target, born: t });
}

console.log("che_do=" + che_do);
console.log("giay     lenh      v1  v2  request  loi_o_v1  loi_o_v2  query_db");
let row = null;
for (let t = 0; t < 480; t++) {
  if (t === 0) target = "v2";                      // kubectl set image ...
  if (t === UNDO_AT) target = "v1";                // kubectl rollout undo ...
  reconcile(t);
  if (t % 30 === 0) row = { req: 0, v1: 0, v2: 0, db: 0, cmd: t === 0 ? "deploy" : t === UNDO_AT ? "undo" : "" };
  const serving = pods.filter(p => ready(p, t));
  for (let i = 0; i < RPS; i++) {
    const v = serving[Math.floor(rand() * serving.length)].v, app = APP[v];
    const id = Math.floor(rand() * PRODUCTS), k = app.key(id);
    let e = cache.get(k);
    if (!e || e.exp <= t) { row.db++; e = { val: app.write(1000 + id), exp: t + TTL - 30 + Math.floor(rand() * 60) }; cache.set(k, e); }
    row.req++;
    try { app.read(e.val); } catch { row[v]++; }   // handler trả 500
  }
  if (t % 30 === 29) {
    const c = v => serving.filter(p => p.v === v).length;
    console.log(`${String(t - 29).padStart(3)}-${String(t + 1).padEnd(3)}  ${row.cmd.padEnd(6)}  ${String(c("v1")).padStart(4)}${String(c("v2")).padStart(4)}` +
      `${String(row.req).padStart(9)}${String(row.v1).padStart(10)}${String(row.v2).padStart(10)}${String(row.db).padStart(10)}`);
  }
}
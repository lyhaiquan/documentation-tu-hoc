// node cum.js <sai | ready | dung>     (không cần cài gì, chạy 2,5 phút)
// 6 pod là 6 HTTP server thật; database, kubelet và load balancer thu nhỏ nằm cùng file.
const http = require("http");
const MODE = process.argv[2] || "sai";
const agent = new http.Agent({ keepAlive: true });

// Database: 4 query chạy cùng lúc, mỗi query 20 ms → khoảng 200 query/giây
const db = { busy: 0, queue: [], ms: 20, count: 0 };
function query(timeout = 1000, cost) {               // → Promise<true | false>
  return new Promise(res => {
    const job = { res, cost };
    job.timer = setTimeout(() => { job.gone = true; res(false); }, timeout);
    db.queue.push(job); db.count++; pump();
  });
}
function pump() {
  while (db.busy < 4 && db.queue.length) {
    const job = db.queue.shift();
    if (job.gone) continue;                          // app đã bỏ: khỏi chạy
    db.busy++;
    setTimeout(() => { db.busy--; clearTimeout(job.timer); job.res(!job.gone); pump(); }, job.cost || db.ms);
  }
}

// Pod: cache nằm trong bộ nhớ của pod, chết là mất
const pods = [...Array(6)].map((_, i) => ({ i, port: 0, ready: true, restarts: 0, cache: new Set() }));
for (let k = 0; k < 2000; k++) pods.forEach(p => p.cache.add(k));       // cache đang ấm
function start(p) {
  p.server = http.createServer(async (req, res) => {
    const send = ok => { res.statusCode = ok ? 200 : 503; res.end(); };
    if (req.url === "/live")  return send(MODE === "sai" ? await query(1000) : true);
    if (req.url === "/ready") return send(MODE === "dung" ? true : await query(1000));
    const key = +req.url.slice(1);
    if (p.cache.has(key)) return send(true);
    const ok = await query(1000);                    // timeout cho mọi lời gọi database
    if (ok) p.cache.add(key);
    send(ok);
  });
  return new Promise(r => p.server.listen(p.port, () => { p.port = p.server.address().port; r(); }));
}
const get = (port, path, timeout) => new Promise(res => {
  const req = http.get({ port, path, agent }, r => { r.resume(); clearTimeout(t); res(r.statusCode === 200); });
  const t = setTimeout(() => { req.destroy(); res(false); }, timeout);
  req.on("error", () => { clearTimeout(t); res(false); });
});

// Kubelet: liveness 10 s × 3 lần, readiness 5 s × 2 lần, timeout 1 s
function probe(p, path, period, threshold, onFail, onOk) {
  let fails = 0;
  return setInterval(async () => {
    if (p.down) { fails = 0; return; }
    if (await get(p.port, path, 1000)) { fails = 0; onOk && onOk(); }
    else if (++fails >= threshold && !p.down) { fails = 0; onFail(); }
  }, period);
}
async function restart(p) {
  p.down = true; p.ready = false; p.restarts++;
  p.server.closeAllConnections(); p.server.close();
  p.cache = new Set();                               // cache lạnh
  await new Promise(r => setTimeout(r, 5000));       // khởi động 5 giây
  await Promise.all([...Array(10)].map(() => query(60000, 100)));   // mở lại 10 connection, mỗi cái 100 ms
  await start(p); p.down = false;                  // chỉ ready lại khi readiness đạt
}

(async () => {
  await Promise.all(pods.map(start));
  pods.forEach(p => setTimeout(() => {               // mỗi pod lệch pha một ít
    probe(p, "/live", 10000, 6, () => restart(p));
    probe(p, "/ready", 5000, 2, () => (p.ready = false), () => (p.ready = true));
  }, p.i * 1700));

  const t0 = Date.now(), W = [];
  const cell = () => (W[Math.floor((Date.now() - t0) / 10000)] ||= { ok: 0, loi: 0, q: 0, ready: 6, restarts: 0 });
  let sent = 0, rr = 0, seed = 1, lastQ = 0;
  const rnd = () => (seed = (seed * 48271) % 2147483647);
  setTimeout(() => { db.ms = 2000; }, 20000);        // giây 20: database chậm
  setTimeout(() => { db.ms = 20; }, 50000);          // giây 50: database bình thường lại
  const gen = setInterval(() => {                    // 600 request/giây
    const t = Date.now() - t0;
    if (t >= 150000) return;
    for (; sent < t * 0.6; sent++) {
      const up = pods.filter(p => p.ready), c = cell();
      if (!up.length) { c.loi++; continue; }         // Service hết endpoint
      const key = rnd() % 10 ? rnd() % 2000 : 100000 + sent;   // 10% là khóa chưa ai hỏi
      get(up[rr++ % up.length].port, "/" + key, 2000).then(ok => c[ok ? "ok" : "loi"]++);
    }
  }, 10);
  const sample = setInterval(() => {
    const c = cell();
    c.ready = pods.filter(p => p.ready).length;
    c.restarts = pods.reduce((s, p) => s + p.restarts, 0);
    c.q += db.count - lastQ; lastQ = db.count;
  }, 500);
  setTimeout(() => {
    clearInterval(gen); clearInterval(sample);
    console.log(`che_do=${MODE}`);
    console.log("giay     pod_ready  restart     ok    loi  query_db");
    let OK = 0, ERR = 0;
    W.slice(0, 15).forEach((c, i) => {
      OK += c.ok; ERR += c.loi;
      console.log(`${String(i * 10).padStart(3)}-${String(i * 10 + 10).padEnd(3)}  ${String(c.ready).padStart(9)}  ${String(c.restarts).padStart(7)}  ${String(c.ok).padStart(5)}  ${String(c.loi).padStart(5)}  ${String(c.q).padStart(8)}`);
    });
    console.log(`tong: ok ${OK}, loi ${ERR} (${(100 * ERR / (OK + ERR)).toFixed(1)}% lỗi)`);
    process.exit(0);
  }, 153000);
})();

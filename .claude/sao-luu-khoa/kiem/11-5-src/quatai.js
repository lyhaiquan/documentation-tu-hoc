// node quatai.js <chế độ>   (không cần cài gì)
// Server: 16 chỗ làm việc, mỗi việc 80 ms → khoảng 200 việc/giây.
// Client: 300 request/giây trong 10 giây, rồi 150/giây trong 20 giây; bỏ đi sau 1 giây.
const http = require("http");
const { performance } = require("perf_hooks");

const CHE_DO = {
  khongtran: { maxQueue: Infinity },
  tran1000:  { maxQueue: 1000 },
  quahan:    { maxQueue: Infinity, boQuaHan: true },
  khongkip:  { maxQueue: Infinity, boKhongKip: true },
  lifo:      { maxQueue: 1000, lifo: true, boKhongKip: true },
  shed:      { maxQueue: 32, boKhongKip: true },
};
const ten = process.argv[2] || "khongtran";
const CFG = CHE_DO[ten];
const LIMIT = 16, WORK = 80, TIMEOUT = 1000;
const now = () => performance.now();

let running = 0, est = WORK;
const queue = [];

function pump() {
  while (running < LIMIT && queue.length) {
    const job = CFG.lifo ? queue.pop() : queue.shift();
    const conLai = job.deadline - now();
    if ((CFG.boQuaHan && conLai <= 0) || (CFG.boKhongKip && conLai < est)) { reject(job.res); continue; }
    running++;
    const t0 = now();
    setTimeout(() => {
      est = 0.9 * est + 0.1 * (now() - t0);          // thời gian làm thật, đo dần
      running--;
      if (!job.res.destroyed) job.res.end("ok");
      pump();
    }, WORK);
  }
}
function reject(res) {
  if (res.destroyed) return;
  res.writeHead(503, { "Retry-After": "1" });
  res.end();
}
const server = http.createServer((req, res) => {
  if (queue.length >= CFG.maxQueue) return reject(res);
  queue.push({ res, deadline: now() + TIMEOUT });
  pump();
});

server.listen(0, () => {
  const port = server.address().port;
  const agent = new http.Agent({ keepAlive: true });
  const o = [];                                       // một ô cho mỗi 5 giây
  const cell = i => (o[i] ||= { gui: 0, ok: 0, tuChoi: 0, hetGio: 0, ms: [], hang: 0 });
  const start = now();
  let sent = 0, inflight = 0;
  const planned = t => t < 10 ? 300 * t : 3000 + 150 * (t - 10);      // số request phải gửi tới giây t
  function send(i) {
    const c = cell(i), t0 = now();
    let xong = false;
    c.gui++; inflight++;
    const done = kind => {
      if (xong) return;
      xong = true; inflight--; clearTimeout(timer);
      if (kind === "ok") { c.ok++; c.ms.push(now() - t0); } else c[kind]++;
    };
    const req = http.get({ port, agent }, res => { res.resume(); done(res.statusCode === 200 ? "ok" : "tuChoi"); });
    req.on("error", () => done("hetGio"));
    const timer = setTimeout(() => { done("hetGio"); req.destroy(); }, TIMEOUT);
  }
  const gen = setInterval(() => {
    const t = (now() - start) / 1000;
    if (t >= 30) { clearInterval(gen); return; }
    while (sent < planned(t)) { send(Math.floor(t / 5)); sent++; }
  }, 5);
  const sample = setInterval(() => {
    const i = Math.floor((now() - start) / 5000 - 0.02);
    if (i >= 0 && i < 6) cell(i).hang = queue.length;
  }, 100);
  const end = setInterval(() => {
    if ((now() - start) < 30000 || inflight) return;
    clearInterval(end); clearInterval(sample);
    console.log(`che_do=${ten}  viec_lam_that=${est.toFixed(0)}ms`);
    console.log("giay     gui    ok  503  het_gio  p99_ok   hang_cuoi");
    let G = 0, OK = 0;
    o.forEach((c, i) => {
      c.ms.sort((a, b) => a - b);
      const p99 = c.ms.length ? c.ms[Math.ceil(c.ms.length * 0.99) - 1].toFixed(0) + "ms" : "-";
      G += c.gui; OK += c.ok;
      console.log(`${String(i * 5).padStart(2)}-${String(i * 5 + 5).padEnd(2)}  ${String(c.gui).padStart(5)} ${String(c.ok).padStart(5)} ${String(c.tuChoi).padStart(4)}  ${String(c.hetGio).padStart(7)}  ${p99.padStart(6)}  ${String(c.hang).padStart(9)}`);
    });
    console.log(`tong    ${String(G).padStart(5)} ${String(OK).padStart(5)}`);
    process.exit(0);
  }, 100);
});

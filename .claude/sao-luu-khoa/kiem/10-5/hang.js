const { Worker, isMainThread, parentPort } = require("worker_threads");
const { performance } = require("perf_hooks");
const S = 10;                              // mỗi request tốn trung bình 10 ms CPU
if (!isMainThread) {
  parentPort.on("message", job => {
    const end = performance.now() + job.need;
    while (performance.now() < end);       // đốt CPU thật
    parentPort.postMessage(job);
  });
} else {
  const [mode = "rieng", rate = 320, secs = 60, n = 4] = process.argv.slice(2);
  const N = +n;
  let seed = 7;                            // cùng hạt giống: hai chế độ nhận cùng lịch request
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const exp = mean => -mean * Math.log(rnd());
  const jobs = [];                         // khoảng cách ngẫu nhiên, không phải nhịp đều
  for (let at = exp(1000 / rate); at < secs * 1000; at += exp(1000 / rate))
    jobs.push({ at, need: exp(S), lane: Math.floor(rnd() * N) });
  const workers = [...Array(N)].map(() => new Worker(__filename));
  const queue = [], idle = [...workers], times = [];
  let t0, next = 0, area = 0, inSystem = 0, last = 0;
  const count = d => { const t = performance.now() - t0; area += inSystem * (t - last); last = t; inSystem += d; };
  const give = () => { while (queue.length && idle.length) idle.pop().postMessage(queue.shift()); };
  workers.forEach(w => w.on("message", job => {
    count(-1);
    times.push(performance.now() - t0 - job.at);      // tính từ giờ ĐÁNG LẼ phải tới
    if (mode === "chung") { idle.push(w); give(); }
    if (times.length === jobs.length) report();
  }));
  const feed = () => {                     // tải mở: không chờ request trước xong
    while (next < jobs.length && jobs[next].at <= performance.now() - t0) {
      const job = jobs[next++];
      count(+1);
      if (mode === "chung") { queue.push(job); give(); }
      else workers[job.lane].postMessage(job);        // hàng riêng của worker được chọn
    }
    if (next < jobs.length) setImmediate(feed);
  };
  const report = () => {
    times.sort((a, b) => a - b);
    const mean = times.reduce((s, x) => s + x, 0) / times.length;
    const util = jobs.reduce((s, j) => s + j.need, 0) / (N * last);
    console.log(`che_do=${mode}  request=${jobs.length}  req/s=${(jobs.length / last * 1000).toFixed(0)}  cpu_ban=${(util * 100).toFixed(0)}%`);
    console.log(`latency_tb=${mean.toFixed(1)}ms  p99=${times[Math.floor(times.length * 0.99)].toFixed(0)}ms  dang_trong_he=${(area / last).toFixed(1)}`);
    process.exit(0);
  };
  Promise.all(workers.map(w => new Promise(r => w.on("online", r)))).then(() => { t0 = performance.now(); feed(); });
}

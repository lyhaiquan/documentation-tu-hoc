// độ ổn định của các ngưỡng thống kê qua nhiều seed (200 lần mỗi bài, ở lời giải)
import fs from "node:fs";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/8-5.txt", "utf8").replace(/\r/g, "");
const sol = src.split("===sol\n")[1].split("===worker")[0], w = src.split("===worker\n")[1];
const api = new Function(sol + ";return{ttlCoJitter,canLamMoi}")();
let body = w.slice(w.indexOf("const seeded"), w.indexOf("const TESTS"));
const results = {};
for (let k = 0; k < 40; k++) {
  const shift = w.slice(w.indexOf("const seeded"), w.indexOf("const TESTS")).replace("seeded(77)", `seeded(${1000 + k})`).replace("seeded(1234)", `seeded(${5000 + k})`);
  const f = new Function("sleep", "now", shift + ";return{hotKey,seeded}")();
  const a = f.hotKey(api, 1, 2000), b = f.hotKey(api, 2, 1000);
  const R = f.seeded(k), bk = new Int32Array(3601); let peak = 0;
  for (let i = 0; i < 200000; i++) { const s = Math.floor(api.ttlCoJitter(3600000, 0.25, R) / 1000); if (++bk[s] > peak) peak = bk[s]; }
  const R2 = f.seeded(k + 99); const share = (left, beta) => { let n = 0; for (let i = 0; i < 20000; i++) if (api.canLamMoi({ delta: 200, hetHan: 1e4 }, 1e4 - left, beta, R2)) n++; return n / 20000; };
  for (const [n, v] of Object.entries({ dup1: a.dup, dup2: b.dup, early: a.early, peak, p1: share(200, 1), p3: share(600, 1) })) { const r = results[n] ||= [v, v]; r[0] = Math.min(r[0], v); r[1] = Math.max(r[1], v); }
}
console.log("min/max:", results, "\nngưỡng: dup1 2.47..2.97, dup2 1.50..1.80, early 790..910, peak<=300, p1 .348..388, p3 .0418...0578");

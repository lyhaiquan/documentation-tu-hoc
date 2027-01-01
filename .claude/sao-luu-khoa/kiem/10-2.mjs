// Kiểm bài 10.2: số liệu, lab (lời giải / code ban đầu / bản sai), animation (chạy draw bằng g giả).
import fs from "node:fs";
const src = fs.readFileSync(new URL("../bai/10-2.txt", import.meta.url), "utf8").replace(/\r/g, "");
const [, ...rest] = src.split(/^===(\w+)\n/m);
const S = {}; for (let i = 0; i < rest.length; i += 2) S[rest[i]] = rest[i + 1];
let failed = 0;
const chk = (c, m) => { if (!c) { failed++; console.log("SAI:", m); } };

/* ---------- số liệu ---------- */
const exp = g => g.flatMap(([v, c]) => Array(c).fill(v)).sort((a, b) => a - b);
const nr = (a, q) => a[Math.max(1, Math.ceil(q * a.length - 1e-9)) - 1];
const lin = (a, q) => { const h = (a.length - 1) * q, l = Math.floor(h); return a[l] + (h - l) * ((a[l + 1] ?? a[l]) - a[l]); };
const prom = (a, les, q) => { const cum = les.map(le => a.filter(v => v <= le).length); const rank = q * a.length; const k = cum.findIndex(c => c >= rank); const lo = k ? les[k - 1] : 0, before = k ? cum[k - 1] : 0; return lo + (les[k] - lo) * (rank - before) / (cum[k] - before); };
const A = exp([[8, 8550], [120, 450]]), B = exp([[8, 700], [900, 300]]), ALL = [...A, ...B].sort((a, b) => a - b);
const DEF = [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000];
const r1 = x => Math.round(x * 10) / 10;
const num = {
  avg: r1(ALL.reduce((s, v) => s + v, 0) / ALL.length), p50: nr(ALL, .5), p95: nr(ALL, .95), p99: nr(ALL, .99),
  pA: nr(A, .99), pB: nr(B, .99), hA: r1(prom(A, DEF, .99)), hB: r1(prom(B, DEF, .99)), hAvg: r1((prom(A, DEF, .99) + prom(B, DEF, .99)) / 2),
  h50: r1(prom(ALL, DEF, .5)), h95: r1(prom(ALL, DEF, .95)), h99: r1(prom(ALL, DEF, .99)),
  n95: r1(prom(ALL, [...DEF, 125, 750].sort((a, b) => a - b), .95)), n99: r1(prom(ALL, [...DEF, 125, 750].sort((a, b) => a - b), .99)),
  slo: ALL.filter(v => v <= 250).length / ALL.length, little: r1(10000 / 60 * 0.0398),
};
console.log(JSON.stringify(num));
chk(JSON.stringify(num) === JSON.stringify({ avg: 39.8, p50: 8, p95: 120, p99: 900, pA: 120, pB: 900, hA: 220, hB: 983.3, hAvg: 601.7, h50: 7.7, h95: 183.3, h99: 833.3, n95: 113.9, n99: 916.7, slo: .97, little: 6.6 }), "số trong bài không khớp");
const flip = exp([[8, 9900], [900, 100]]); chk(nr(flip, .99) === 8, "trường hợp đảo");
const ten = exp([[8, 8], [120, 1], [900, 1]]); chk(nr(ten, .9) === 120 && Math.round(lin(ten, .9)) === 198, "10 mẫu");
// khoảng 95% của mức phân vị thật tại mẫu hạng k = ceil(0.99n): P(mức <= p) = P(Bin(n,p) >= k)
const tail = (n, p, k) => { const F = [0]; for (let i = 1; i <= n; i++) F[i] = F[i - 1] + Math.log(i); let t = 0; for (let j = k; j <= n; j++) t += Math.exp(F[n] - F[j] - F[n - j] + j * Math.log(p) + (n - j) * Math.log1p(-p)); return t; };
for (const [n, lo, hi] of [[100, 94.6, 99.8], [1000, 98.2, 99.4], [10000, 98.8, 99.2]]) {
  const inv = t => { let a = .5, b = .9999999; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; tail(n, m, Math.ceil(.99 * n - 1e-9)) < t ? a = m : b = m; } return a * 100; };
  const l = inv(.025), u = inv(.975); console.log("n", n, l.toFixed(3), u.toFixed(3)); chk(Math.abs(l - lo) <= .051 && Math.abs(u - hi) <= .051, "khoảng n=" + n);
}
console.log("0.99^100 =", (0.99 ** 100).toFixed(3));

/* ---------- lab ---------- */
const head = `const ok=(c,m)=>{if(!c)throw {fail:m}};
const load=(code,names)=>{const got=new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();names.forEach(n=>{if(!got[n])throw new Error("thiếu "+n)});return got};`;
const { makeEnv, TESTS } = new Function(head + S.worker + "\nreturn {makeEnv,TESTS};")();
const run = code => TESTS.map((t, i) => { try { t.run(makeEnv(code)); return null; } catch (x) { return { i: i + 1, msg: x.fail || x.message }; } }).filter(Boolean);
const t0 = Date.now(), sol = run(S.sol); console.log("lời giải:", TESTS.length - sol.length + "/" + TESTS.length, Date.now() - t0, "ms", sol); chk(!sol.length, "lời giải trượt");
const st = run(S.start); console.log("code ban đầu trượt bài:", st.map(x => x.i).join(",")); chk(st.length, "code ban đầu qua hết");

const sub = (a, b) => s => { if (!s.includes(a)) throw new Error("không thấy: " + a); return s.replace(a, b); };
const chain = (...f) => s => f.reduce((x, g) => g(x), s);
const REP = "return 2 * g ** i / (g + 1);";
const bad = {
  "floor thay ceil ở hạng": sub("Math.ceil(q * h.n - 1e-9)", "Math.floor(q * h.n)"),
  "không trừ 1e-9": sub("Math.ceil(q * h.n - 1e-9)", "Math.ceil(q * h.n)"),
  "round thay ceil ở hạng": sub("Math.ceil(q * h.n - 1e-9)", "Math.round(q * h.n)"),
  "trả cận trên bucket": sub(REP, "return g ** i;"),
  "floor chỉ số bucket": sub("Math.ceil(Math.log(ms)", "Math.floor(Math.log(ms)"),
  "> thay >=": sub("if (seen >= rank) return 2", "if (seen > rank) return 2"),
  "sort theo chuỗi": sub(".map(Number).sort((a, b) => a - b)", ".sort()"),
  "không sort": sub(".map(Number).sort((a, b) => a - b)", ""),
  "bỏ số 0": sub("if (ms <= 0) { h.zero++; return; }", "if (ms <= 0) { h.n--; return; }"),
  "bins là Map": chain(sub("bins: {} };", "bins: new Map() };"), sub("h.bins[i] = (h.bins[i] || 0) + 1;", "h.bins.set(i, (h.bins.get(i) || 0) + 1);"), sub("for (const i in h.bins) out.bins[i] = (out.bins[i] || 0) + h.bins[i];", "for (const [i, c] of h.bins) out.bins.set(i, (out.bins.get(i) || 0) + c);"), sub("Object.keys(h.bins).map(Number)", "[...h.bins.keys()]"), sub("seen += h.bins[i];", "seen += h.bins.get(i);")),
  "merge sửa đầu vào đầu tiên": chain(sub("const out = create(list.length ? list[0].alpha : undefined);", "const out = list[0] || create();"), sub("for (const h of list) {", "for (const h of list.slice(1)) {")),
  "merge dùng chung bins khi 1 phần tử": sub("function merge(list) {", "function merge(list) {\n  if (list.length === 1) return { ...list[0] };"),
  "merge ghi đè thay vì cộng": sub("out.bins[i] = (out.bins[i] || 0) + h.bins[i];", "out.bins[i] = h.bins[i];"),
  "merge quên zero": sub("out.zero += h.zero;", ""),
  "merge không kiểm alpha": sub('if (h.alpha !== out.alpha) throw new Error("không gộp được hai histogram khác alpha");', ""),
  "merge dùng alpha mặc định": sub("create(list.length ? list[0].alpha : undefined)", "create()"),
  "rỗng trả 0": sub("if (!h.n) return null;", "if (!h.n) return 0;"),
  "giữ mọi giá trị": chain(sub("bins: {} };", "bins: {}, all: [] };"), sub("h.n++;", "h.n++; h.all.push(ms);")),
  "bucket theo Math.round(ms)": chain(sub("const i = Math.ceil(Math.log(ms) / Math.log(gammaOf(h.alpha)));", "const i = Math.round(ms);"), sub(REP, "return i;")),
  "bỏ sai số: bucket rộng gấp 2": sub("(1 + alpha) / (1 - alpha)", "(1 + 2 * alpha) / (1 - 2 * alpha)"),
  "trung bình quantile các máy": chain(sub("const out = create(list.length ? list[0].alpha : undefined);", "if (list.length > 1) return { avgOf: list, n: list.length };\n  const out = create(list.length ? list[0].alpha : undefined);"), sub("if (!h.n) return null;", "if (!h.n) return null;\n  if (h.avgOf) return h.avgOf.reduce((s, x) => s + quantile(x, q), 0) / h.avgOf.length;")),
  "trung bình có trọng số": chain(sub("const out = create(list.length ? list[0].alpha : undefined);", "if (list.length > 1) return { avgOf: list, n: list.reduce((s, x) => s + x.n, 0) };\n  const out = create(list.length ? list[0].alpha : undefined);"), sub("if (!h.n) return null;", "if (!h.n) return null;\n  if (h.avgOf) return h.avgOf.reduce((s, x) => s + (x.n ? x.n * quantile(x, q) : 0), 0) / h.n;")),
};
for (const [name, mut] of Object.entries(bad)) { const r = run(mut(S.sol)); console.log((r.length ? "trượt " : "LỌT  ") + name + ": " + r.map(x => x.i).join(",")); chk(r.length, "bản sai lọt: " + name); }

/* ---------- animation ---------- */
let opt; new Function("TC", "const T=(t,c)=>[t,c];\n" + S.anim)({ stepper: o => opt = o });
const W = (s, o) => String(s).length * Math.max(o.size || 16, 19.5) * (o.mono ? .6 : (o.weight || 400) >= 600 ? .58 : .55);
let issues = 0;
opt.modes.forEach((M, m) => M.steps.forEach((St, i) => {
  const boxes = [], texts = [], where = `[${m + 1}.${i + 1}]`;
  const say = x => { issues++; console.log(where, x); };
  const str = s => { if (/undefined|NaN|\[object/.test(String(s))) say("chữ lạ " + s); };
  const g = {
    box(x, y, w, h, o = {}) {
      boxes.push({ x, y, w, h, o });
      if (x < 3 || x + w > 897 || y < 0 || y + h > 440) say("ô ra ngoài " + o.title);
      for (const [s, size, bold] of [[o.title, o.ts || 16, true], [o.sub, o.ss || 13.5, false]]) { if (!s) continue; str(s); if (W(s, { size, weight: bold ? 700 : 400, mono: o.mono && bold }) > w - 4) say(`tràn ô (${w}) "${s}"`); }
      if (o.title && o.sub && h < 56) say("ô hai dòng thấp " + o.title);
    },
    text(x, y, s, o = {}) { str(s); const w = W(s, o), x0 = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x; const h = Math.max(o.size || 16, 19.5); texts.push({ x: x0, y: y - h * .8, w, h, s }); if (x0 < 0 || x0 + w > 900) say("chữ ra khung " + s); },
    line() {}, arrow() {}, dot() {},
  };
  opt.draw(g, St, M, i, m);
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  boxes.forEach((a, k) => boxes.slice(k + 1).forEach(b => hit(a, b) && say(`ô đè ô ${a.o.title} / ${b.o.title}`)));
  texts.forEach((t, k) => { texts.slice(k + 1).forEach(u => hit(t, u) && say(`chữ đè chữ ${t.s} / ${u.s}`)); boxes.forEach(b => hit(t, b) && say(`chữ đè ô "${t.s}" / ${b.o.title}`)); });
}));
console.log("animation:", opt.modes.length, "chế độ,", opt.modes.reduce((s, m) => s + m.steps.length, 0), "bước,", issues, "vấn đề");
chk(!issues, "animation có vấn đề");
console.log(failed ? "HỎNG " + failed : "TẤT CẢ ĐẠT");

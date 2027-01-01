import fs from "fs";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/14-7.txt", "utf8").replace(/\r/g, "");
const sec = n => src.split(new RegExp("^===" + n + "\\n", "m"))[1].split(/^===\w+\n/m)[0];
const start = sec("start"), sol = sec("sol"), worker = sec("worker");
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.join(",") + "};")();
const { makeEnv, TESTS } = new Function("load", "ok", worker + "\n;return { makeEnv, TESTS };")(load, ok);
function run(code) {
  const fails = [];
  for (const t of TESTS) { try { t.run(makeEnv(code)); } catch (e) { fails.push(t.name + " — " + (e.fail || e.message)); } }
  return fails;
}
const rep = (a, b) => { if (!sol.includes(a)) throw new Error("không tìm thấy: " + a); return sol.replace(a, b); };
const PW = sol.slice(sol.indexOf("function pickWorkers"), sol.indexOf("function blast"));
const pw = body => rep(PW, "function pickWorkers(shop, workers, k) {\n" + body + "\n}\n");
const bad = {
  "hash % n, lấy k pod liền nhau": pw("const s = hash32(shop) % Math.max(1, workers.length); return Array.from({length: Math.min(k, workers.length)}, (_, i) => workers[(s + i) % workers.length]);"),
  "vòng ring: k pod kế tiếp": pw("const r = [...workers].sort((a,b)=>hash32(a)-hash32(b)); let i = r.findIndex(w => hash32(w) >= hash32(shop)); if (i < 0) i = 0; return Array.from({length: Math.min(k, r.length)}, (_, j) => r[(i + j) % r.length]);"),
  "điểm = hash(shop) XOR hash(pod)": pw("return [...workers].sort((a,b)=>((hash32(shop)^hash32(b))>>>0)-((hash32(shop)^hash32(a))>>>0)).slice(0,k);"),
  "điểm chỉ theo pod": rep('hash32(shop + "|" + w)', "hash32(w)"),
  "trộn Fisher-Yates theo seed": pw("const a=[...workers]; let s=hash32(shop); for(let i=a.length-1;i>0;i--){s=hash32(shop+s); const j=s%(i+1); [a[i],a[j]]=[a[j],a[i]];} return a.slice(0,k);"),
  "sắp xếp tại chỗ mảng đầu vào": pw('return workers.sort((a,b)=>hash32(shop+"|"+b)-hash32(shop+"|"+a)).slice(0,k);'),
  "nhớ kết quả theo tên shop": sol.replace("function pickWorkers(", "function raw(") + "\nconst memo = new Map(); function pickWorkers(s, w, k) { if (!memo.has(s+k)) memo.set(s+k, raw(s,w,k)); return memo.get(s+k); }",
  "pod chết gộp theo tên cho mọi ô": rep("if (!cell.customers.includes(poison)) continue;", "").replace("const dead = new Set(pickWorkers(poison, cell.workers, k));", "const dead = new Set(pickWorkers(poison, cell.workers, k));"),
  "thử lại có hoàn lại (d/k)^t": rep("p *= (hit - j) / (set.length - j)", "p *= hit / set.length"),
  "bỏ qua tries": rep("Math.min(tries, set.length)", "1"),
  "không cắt tries theo k": rep("Math.min(tries, set.length)", "tries").replace("failed += Math.max(0, p);", "failed += p || 0;"),
  "down gồm cả shop trùng một phần": rep("(hit === set.length ? down : degraded).push(shop);", "down.push(shop);"),
  "hit === k thay vì set.length": rep("hit === set.length", "hit === k"),
  "bỏ shop độc khỏi down": rep("if (!hit) continue;", "if (!hit || shop === poison) continue;"),
  "phần trăm theo cỡ ô": rep("downPct: pct(down.length)", "downPct: down.length / 250 * 100"),
  "không xử lý rỗng (chia 0)": rep("total ? n / total * 100 : 0", "n / total * 100"),
  "router thay pod chết (giết cả ô)": rep("const dead = new Set(pickWorkers(poison, cell.workers, k));", "const dead = new Set(cell.workers);"),
};
const s = run(sol), st = run(start);
console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua hết " + TESTS.length + "/" + TESTS.length);
console.log("code ban đầu: trượt", st.length + "/" + TESTS.length);
let lot = 0;
for (const [n, c] of Object.entries(bad)) { const f = run(c); if (!f.length) lot++; console.log((f.length ? "✓ " : "✕ LỌT ") + n + " → " + f.length + (f.length ? " · " + f[0].slice(0, 110) : "")); }
const m = load(sol, ["pickWorkers", "blast"]);
const ids = (a, n) => Array.from({ length: n }, (_, i) => "shop-" + String(a + i).padStart(4, "0"));
const W = Array.from({ length: 8 }, (_, i) => "w" + (i + 1));
const cells = Array.from({ length: 8 }, (_, c) => ({ workers: c === 1 ? W : W, customers: ids(c * 250 + 1, 250) }));
for (const [k, t] of [[8, 2], [2, 1], [2, 2]]) { const r = m.blast(cells, k, "shop-0444", t); console.log("số trong bài k=" + k, "tries=" + t, r.down.length, r.degraded.length, r.downPct, r.errorPct.toFixed(2)); }
for (const i of ["0444", "0263", "0251", "0301"]) console.log(i, m.pickWorkers("shop-" + i, W, 2).join(","));
let moved = 0; for (const x of ids(1, 2000)) { const a = m.pickWorkers(x, W, 2); moved += m.pickWorkers(x, [...W, "w9"], 2).some(p => !a.includes(p)); }
console.log("đổi khi thêm pod:", moved / 20, "%");
if (s.length || !st.length || lot) process.exit(1);

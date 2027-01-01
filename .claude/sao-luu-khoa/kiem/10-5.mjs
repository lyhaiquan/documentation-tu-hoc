import fs from "fs";
import vm from "vm";
const SP = "D:/Temp/claude/s/808512082245/scratchpad";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync(SP + "/bai/10-5.txt", "utf8").replace(/\r/g, "");
const sec = n => src.split(new RegExp("^===" + n + "\\n", "m"))[1].split(/^===\w+\n/m)[0];
const START = sec("start"), SOL = sec("sol"), WORKER = sec("worker");

/* ---- 1. lab: lời giải, code đầu, bản sai ---- */
function runTests(code) {
  const ok = (c, m) => { if (!c) throw { fail: m }; };
  const load = (c, names) => new Function('"use strict";\n' + c + "\n;return {" + names.join(",") + "}")();
  const TESTS = new Function("ok", "load", WORKER + "\n;return TESTS;")(ok, load);
  const t0 = Date.now(), fails = [];
  TESTS.forEach((t, i) => { try { t.run(new Function("ok", "load", WORKER + "\n;return makeEnv;")(ok, load)(code)); } catch (x) { fails.push([i + 1, x.fail || x.message]); } });
  return { n: TESTS.length, fails, ms: Date.now() - t0 };
}
const rep = (a, b) => s => { if (!s.includes(a)) throw new Error("không thấy đoạn: " + a); return s.replace(a, b); };
const BAD = {
  "không sắp theo giờ tới": rep(".sort((a, b) => jobs[a].at - jobs[b].at || a - b)", ""),
  "chỉ sắp khi hàng chung": rep("jobs[a].at - jobs[b].at || a - b", "mode === \"chung\" ? jobs[a].at - jobs[b].at || a - b : a - b"),
  "tới cùng lúc thì đảo thứ tự": rep("|| a - b)", "|| b - a)"),
  "sắp thẳng mảng đầu vào": rep("const order = jobs.map((_, i) => i).sort((a, b) => jobs[a].at - jobs[b].at || a - b);", "jobs.sort((a, b) => a.at - b.at); const order = jobs.map((_, i) => i);"),
  "wait trả theo thứ tự đã sắp": s => rep("wait[i] = start - at;", "wait.n = wait.n || 0; wait[wait.n++] = start - at;")(s),
  "hàng chung xoay vòng": s => rep("let w = lane;", "let w = lane; if (mode === 'chung') w = (simulate.k = (simulate.k || 0) + 1) % c;")(rep("if (mode === \"chung\") {", "if (false) {")(s)),
  "bận cả thì chọn worker 0": rep("for (let k = 1; k < c; k++) if (free[k] < free[w]) w = k;", "const k = free.findIndex(f => f <= at); w = k < 0 ? 0 : k;"),
  "quên max(at, free)": rep("Math.max(at, free[w])", "free[w]"),
  "bỏ qua lane": rep('if (mode === "chung") {', "if (true) {"),
  "L chỉ đếm việc đang chờ": rep("area += inside(at, free[w]);", "area += inside(at, start);"),
  "L = λW, không cắt cửa sổ": rep("L: area / (to - from)", "L: jobs.reduce((s, j, i) => s + j.need + wait[i], 0) / (to - from)"),
  "không cắt mép trái": rep("Math.max(a, from)", "a"),
  "không cắt mép phải": rep("Math.min(b, to)", "b"),
  "cắt nhưng quên chặn âm": rep("Math.max(0, Math.min(b, to) - Math.max(a, from))", "(Math.min(b, to) - Math.max(a, from))"),
  "util không chia c": rep("busy / (c * (to - from))", "busy / (to - from)"),
  "util = tổng need / (c × cửa sổ)": rep("util: busy / (c * (to - from))", "util: jobs.reduce((s, j) => s + j.need, 0) / (c * (to - from))"),
  "util tính cả lúc chờ": rep("busy += inside(start, free[w]);", "busy += inside(at, free[w]);"),
  "rỗng ra NaN": rep("return { wait, util:", "if (!jobs.length) return { wait, util: NaN, L: NaN }; return { wait, util:"),
  "wait là thời gian trong hệ": rep("wait[i] = start - at;", "wait[i] = free[w] - at;"),
  "M/M/1 bằng công thức, không mô phỏng": s => `function simulate(jobs,c,mode,from,to){const rho=jobs.reduce((s,j)=>s+j.need,0)/c/(to-from);return {wait:jobs.map(j=>j.need*rho/(1-rho)),util:rho,L:rho/(1-rho)}}`,
};
let bad = 0;
const s = runTests(SOL); console.log("lời giải:", s.n - s.fails.length + "/" + s.n, s.ms + " ms", JSON.stringify(s.fails)); if (s.fails.length) bad++;
const st = runTests(START); console.log("code đầu trượt:", st.fails.map(f => f[0]).join(",")); if (!st.fails.length) bad++;
for (const [name, f] of Object.entries(BAD)) { const r = runTests(f(SOL)); console.log((r.fails.length ? "trượt " : "LỌT   ") + name + " → " + r.fails.map(x => x[0]).join(",")); if (!r.fails.length) bad++; }

/* ---- 2. số trong bài ---- */
const C = (c, r) => { const a = c * r; let B = 1; for (let k = 1; k <= c; k++) B = a * B / (k + a * B); return B / (1 - r * (1 - B)); };
const W = (c, r) => 1 + C(c, r) / (c * (1 - r));
const maxRho = (c, lim) => { let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; W(c, m) <= lim ? lo = m : hi = m; } return lo; };
const eq = (label, got, want, tol) => { const o = Math.abs(got - want) <= tol; console.log((o ? "  ok " : "  SAI ") + label + ": " + got.toFixed(4) + " / bài ghi " + want); if (!o) bad++; };
console.log("số trong bài:");
for (const [r, x] of [[.5, 2], [.8, 5], [.9, 10], [.95, 20]]) eq("M/M/1 W/S ρ=" + r, W(1, r), x, 1e-9);
for (const [c, x] of [[1, 50], [2, 71], [4, 83], [8, 91], [16, 95], [32, 97]]) eq("ρ tối đa W≤2S c=" + c, 100 * maxRho(c, 2), x, 0.55);
eq("W≤1,25S c=4", 100 * maxRho(4, 1.25), 65, .5); eq("W≤1,25S c=32", 100 * maxRho(32, 1.25), 93, .5);
for (const [c, p, w] of [[1, 80, 5], [4, 60, 1.75], [10, 41, 1.2], [32, 16, 1.025]]) { eq("P(chờ) c=" + c, 100 * C(c, .8), p, .5); eq("W/S c=" + c, W(c, .8), w, .006); }
eq("W chung 4 worker ms", 10 * W(4, .8), 17.5, .06); eq("L chung", 320 * .01 * W(4, .8), 5.6, .03);
eq("c=3 ρ max", 100 * maxRho(3, 2), 79, .5); eq("×3/4", maxRho(3, 2) * 75, 59, .5); eq("req/s ở 59%", .59 * 4 / .01, 237, 1.1);
eq("5 worker ρ", 100 * 3.2 / 5, 64, .5); eq("5 worker W ms", 10 * W(5, .64), 11.6, .05); eq("mất một còn 4: ρ dưới max", Math.min(3.2 / 4, maxRho(4, 2)), .8, 1e-9); eq("W chung 360 ms", 10 * W(4, .9), 29.7, .05);
eq("Little 320×59,3ms", 320 * .0593, 19, .05); eq("p99 50%", 20 * Math.log(100), 92, .5); eq("p99 80%", 50 * Math.log(100), 230, .5);
eq("chờ 4 worker ms (test 10)", 10 * (W(4, .8) - 1), 7.46, .01);

/* ---- 3. cú pháp trang đã dựng + 4. vẽ thử mọi bước ---- */
const html = fs.readFileSync(KH + "/bai/10-5-little-hang-doi.html", "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
scripts.forEach((c, i) => new vm.Script(c, { filename: "script" + i }));
let opt; new Function("TC", scripts[0])({ stepper: o => opt = o });
const wid = (t, size, o = {}) => t.length * Math.max(size, 19.5) * (o.mono ? .6 : o.bold ? .58 : .55);
const issues = []; let exp;
for (const [mi, M] of opt.modes.entries()) for (const [i, S] of M.steps.entries()) {
  const at = `[${mi}.${i}]`, texts = [], boxes = [];
  const num = (...v) => { if (v.some(x => !Number.isFinite(x))) issues.push(at + " toạ độ không phải số " + v); };
  const text = (x, y, t, size, anchor, o) => { const w = wid(t, size, o), x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x; num(x, y); if (x0 < 0 || x0 + w > 900 || y > 450) issues.push(`${at} chữ tràn: "${t}" ${x0.toFixed(0)}..${(x0 + w).toFixed(0)}`); texts.push({ t, x0, x1: x0 + w, y0: y - Math.max(size, 19.5) * .75, y1: y + 3 }); };
  const g = {
    text: (x, y, t, o = {}) => text(x, y, String(t), o.size || 16, o.anchor || "start", { bold: o.weight >= 600, mono: o.mono }),
    box(x, y, w, h, o = {}) {
      num(x, y, w, h); if (x < 3 || x + w > 897 || y < 0 || y + h > 450) issues.push(`${at} ô tràn ${x},${y},${w},${h} ${o.title || ""}`);
      if (o.title && o.sub && h < 56) issues.push(at + " ô hai dòng thấp " + h);
      for (const [t, mono] of [[o.title, o.mono], [o.sub, false]]) if (t && wid(t, o.ts || 16, { bold: true, mono }) > w - 4) issues.push(`${at} chữ tràn ô ${w.toFixed(0)}: "${t}" cần ${wid(t, o.ts || 16, { bold: true, mono }).toFixed(0)}`);
    },
    line: (a, b) => num(...a, ...b), arrow: (a, b) => num(...a, ...b), dot: (x, y) => num(x, y),
  };
  opt.draw(g, S, M, i, mi);
  texts.forEach((a, k) => texts.slice(k + 1).forEach(b => { if (a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1) issues.push(`${at} chữ đè: "${a.t}" / "${b.t}"`); }));
}
console.log("cảnh:", opt.modes.map(m => m.steps.length).join("+"), "bước; lỗi bố cục:", issues.length); issues.forEach(x => console.log("  " + x)); if (issues.length) bad++;
/* số trong cảnh */
const draw = new Function("TC", scripts[0] + "\n;return { run, EVEN, BUNCH, BURST };")({ stepper() {} });
const b = draw.run(draw.BUNCH, 1).map((x, i) => x - draw.BUNCH[i].at);
console.log("chờ (dồn):", b.join(" "), "| đều:", draw.run(draw.EVEN, 1).map((x, i) => x - draw.EVEN[i].at).join(" "));
console.log("đợt dồn util:", draw.BURST.bars.map(x => Math.round(x.util * 100)).join(" "), "\n  chờ:", draw.BURST.bars.map(x => x.wait).join(" "), "\n  lâu nhất", draw.BURST.worst, "ms; TB", draw.BURST.bars.reduce((s, x) => s + x.util, 0) / 20);
console.log(bad ? "CÓ LỖI: " + bad : "TẤT CẢ ĐẠT");

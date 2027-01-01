import fs from "fs";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/12-5.txt", "utf8");
const parts = src.split(/^===(\w+)\n/m), M = {};
for (let i = 1; i < parts.length; i += 2) M[parts[i]] = parts[i + 1];
const lab = fs.readFileSync("D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/assets/tc-lab.js", "utf8");
const body = f => f.slice(f.indexOf("function HARNESS() {") + 20, f.indexOf("const bodyOf")).replace(/\}\s*$/, "");
async function run(code) {
  const { Worker } = require("worker_threads");
  const w = `const { parentPort, MessageChannel } = require("worker_threads"); globalThis.MessageChannel = MessageChannel; let onmessage; const postMessage = m => { parentPort.postMessage(m); };
  ${body(lab).replace("onmessage = async", "onmessage = async")}\n${M.worker}\n parentPort.on("message", c => onmessage({ data: c }).then(() => process.exit(0)));`;
  return new Promise(res => { const x = new Worker(w, { eval: true }); const t = setTimeout(() => { x.terminate(); res({ timeout: true }); }, 5000); x.on("message", m => { clearTimeout(t); res(m); x.terminate(); }); x.on("error", e => { clearTimeout(t); res({ fatal: e.message }); }); x.postMessage(code); });
}
const sol = M.sol;
const bad = (a, b) => { if (!sol.includes(a)) throw new Error("không thấy: " + a); return sol.replace(a, b); };
const V = {
  "lời giải": sol, "code ban đầu": M.start,
  "không dung sai": bad("if (Math.abs(ratio - 1) <= 0.1 + EPS) return n;", ""),
  "dung sai không epsilon": bad("<= 0.1 + EPS", "<= 0.1"),
  "ceil không epsilon": bad("base * ratio - EPS", "base * ratio"),
  "round thay ceil": bad("Math.ceil(base * ratio - EPS)", "Math.round(base * ratio)"),
  "bỏ qua pod chưa ready khi tăng": bad("ratio > 1 && ready.length < n", "false"),
  "tính value của pod chưa ready": bad("ratio = sum(ready) / n / target;", "ratio = sum(pods) / n / target;"),
  "đảo chiều vẫn giảm": bad("if (ratio <= 1) return n;", ""),
  "giảm nhân cả pod chưa ready": bad("ratio > 1 ? n : ready.length", "n"),
  "không cửa sổ": bad("if (want < current) next", "if (false) next"),
  "cửa sổ lấy đề xuất cuối": bad("Math.max(want, ...history.map(h => h.want))", "history[0].want"),
  "cửa sổ tính cả mốc hết hạn": bad("h.at > now - window", "h.at >= now - window"),
  "cửa sổ làm tăng pod": bad("Math.min(current, Math.max(want, ...history.map(h => h.want)))", "Math.max(want, ...history.map(h => h.want))"),
  "cửa sổ cho cả chiều tăng": bad("if (want < current) next = Math.min(current, Math.max(want, ...history.map(h => h.want)));", "next = Math.max(...history.map(h => h.want));"),
  "không trần tốc độ": bad("next = Math.min(next, Math.max(current * 2, current + 4));", ""),
  "trần chỉ gấp đôi": bad("Math.max(current * 2, current + 4)", "current * 2"),
  "trần chỉ +4": bad("Math.max(current * 2, current + 4)", "current + 4"),
  "kẹp min/max trước trần": bad("next = Math.min(next, Math.max(current * 2, current + 4));\n    return Math.min(max, Math.max(min, next));", "next = Math.min(max, Math.max(min, next));\n    return Math.min(next, Math.max(current * 2, current + 4));"),
  "hàng âm (để dành sức dư)": bad("q = Math.max(0, q + x - capacity[i]);", "q = q + x - capacity[i];"),
  "emptyFrom là lần rỗng đầu": bad("if (q > 0) emptyFrom = null;\n    else if (emptyFrom === null) emptyFrom = i;", "if (q > 0) emptyFrom = null;\n    else if (emptyFrom === null) emptyFrom = i;\n    if (peak > 0 && q === 0 && load.first === undefined) load.first = i;\n    if (load.first !== undefined) emptyFrom = load.first;"),
};
let fail = 0;
for (const [name, code] of Object.entries(V)) {
  const r = await run(code);
  const bads = r.results ? r.results.filter(x => !x.ok) : [];
  const passAll = r.results && !bads.length;
  const good = name === "lời giải" ? passAll : !passAll;
  if (!good) fail++;
  console.log(good ? "OK " : "LỖI", name, r.results ? `${r.results.length - bads.length}/${r.results.length} ` + bads.slice(0, 2).map(x => x.name + ": " + x.msg).join(" | ") : JSON.stringify(r));
}
/* mô hình so với số trong bài */
const sim = require("./12-5-src/sim.js");
const exp = [[{}, 73500, 435], [{ target: 40, min: 6 }, 34500, 245], [{ mode: "rps" }, 51000, 295], [{ mode: "rps", slots: 16 }, 39000, 155], [{ mode: "rps", slots: 16, start: 30, min: 6, max: 16 }, 13500, 80], [{ min: 15, max: 20, slots: 16 }, 0, null]];
for (const [o, peak, clear] of exp) { const r = sim(o); const g = Math.round(r.peak) === peak && (clear === null || r.clear === clear); if (!g) fail++; console.log(g ? "OK " : "LỖI", "mô hình", JSON.stringify(o), r.peak, r.clear); }
/* thời gian chờ FIFO của đợt đầu bài */
{ const rows = sim({}).rows; let sc = 0; const served = rows.map(r => (sc += r.served));
  const wait = t => served.findIndex(v => v >= t * 900) + 1 - t; let m = 0, at = 0;
  for (let t = 1; t <= 435; t++) if (wait(t) > m) { m = wait(t); at = t; }
  const g = m === 82 && at === 214 && wait(300) === 53; if (!g) fail++; console.log(g ? "OK " : "LỖI", "chờ FIFO lâu nhất", m, "ở giây", at, "· giây 300:", wait(300)); }
/* draw mọi bước với g giả, ước lượng chữ cỡ 19,5 */
let opt; const TC = { stepper: o => (opt = o) };
new Function("TC", "const T=(t,c)=>[t,c];\n" + M.anim)(TC);
const [W, H] = opt.vb; let issues = [];
opt.modes.forEach((m, mi) => m.steps.forEach((S, si) => {
  const texts = [], boxes = [];
  const tw = (s, size, weight, mono) => s.length * 19.5 * (mono ? 0.6 : weight >= 700 ? 0.58 : 0.55);
  const add = (s, x, y, an, weight, mono) => { const w = tw(s, 0, weight, mono); const x0 = an === "middle" ? x - w / 2 : an === "end" ? x - w : x; texts.push({ s, x0, x1: x0 + w, y }); };
  const g = {
    text: (x, y, s, o = {}) => add(s, x, y, o.anchor || "start", o.weight || 400, o.mono),
    box: (x, y, w, h, o = {}) => { boxes.push({ x, y, w, h }); if (o.title) { add(o.title, o.center ? x + w / 2 : x + 14, y + h / 2 + 6, o.center ? "middle" : "start", 600, o.mono); const t = texts.at(-1); if (t.x1 - t.x0 > w - 4) issues.push(`${mi}.${si} tràn ô: ${o.title}`); } },
    line: () => {}, arrow: () => {},
  };
  opt.draw(g, S, m, si, mi);
  for (const t of texts) if (t.x0 < 0 || t.x1 > W || t.y > H - 2 || t.y < 16) issues.push(`${mi}.${si} chữ ngoài khung: ${t.s} [${t.x0 | 0}..${t.x1 | 0}]`);
  for (const b of boxes) if (b.x < 3 || b.x + b.w > W - 3 || b.y < 0 || b.y + b.h > H) issues.push(`${mi}.${si} ô sát mép ${b.x},${b.y},${b.w}`);
  texts.forEach((a, i) => texts.slice(i + 1).forEach(b => { if (Math.abs(a.y - b.y) < 30 && a.x0 < b.x1 && b.x0 < a.x1) issues.push(`${mi}.${si} chữ đè: "${a.s}" / "${b.s}"`); }));
  /* chữ rời đè lên ô không chứa nó */
  for (const t of texts) for (const b of boxes) { const inside = t.x0 >= b.x && t.x1 <= b.x + b.w && t.y > b.y && t.y < b.y + b.h; if (!inside && t.x0 < b.x + b.w && t.x1 > b.x && t.y > b.y && t.y - 15 < b.y + b.h) issues.push(`${mi}.${si} chữ đè ô: "${t.s}" ô ${b.x},${b.y},${b.w}x${b.h}`); }
}));
issues = [...new Set(issues)];
console.log("animation:", opt.modes.length, "chế độ,", opt.modes.reduce((s, m) => s + m.steps.length, 0), "bước,", issues.length, "vấn đề"); issues.slice(0, 40).forEach(x => console.log("  " + x));
console.log(fail || issues.length ? "CÓ LỖI" : "TẤT CẢ ĐẠT");

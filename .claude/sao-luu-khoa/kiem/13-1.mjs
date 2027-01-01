// Kiểm bài 13.1: lab (lời giải, code đầu, bản sai) và bố cục animation (giả lập stepper)
import fs from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync(new URL("../bai/13-1.txt", import.meta.url), "utf8").replace(/\r/g, "");
const parts = src.split(/^===(\w+)\n/m), X = {};
for (let i = 1; i < parts.length; i += 2) X[parts[i]] = parts[i + 1];

// ---- lab: dùng đúng HARNESS của tc-lab.js ----
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const harness = lab.slice(lab.indexOf("function HARNESS"), lab.indexOf("const bodyOf"));
const bodyOf = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const run = code => new Promise(res => {
  let onm;
  const env = new Function("postMessage", "MessageChannel", "code", "let onmessage;\n" + bodyOf(harness) + "\n" + X.worker + "\nreturn onmessage;");
  class MC { constructor() { this.port1 = {}; this.port2 = { postMessage: () => setImmediate(() => this.port1.onmessage()) }; } }
  onm = env(m => res(m), MC);
  onm({ data: code });
});
const sol = X.sol, mut = (a, b) => { if (!sol.includes(a)) throw new Error("không thấy đoạn: " + a); return sol.replace(a, b); };
const BAD = {
  "observe dùng < thay ≤": mut("if (v <= le)", "if (v < le)"),
  "observe không cộng dồn": mut("bounds.forEach((le, i) => { if (v <= le) counts[i] += 1; });", "const j = bounds.findIndex(le => v <= le); if (j >= 0) counts[j] += 1;"),
  "snapshot trả mảng gốc": mut("return counts.slice();", "return counts;"),
  "quên +Inf": mut("counts[bounds.length] += 1;", ""),
  "increase lấy cuối trừ đầu": mut("const total = snaps[0].map(() => 0);", "if (snaps.length) return snaps[snaps.length-1].map((v,k)=>v-snaps[0][k]); const total = [];"),
  "reset thì kẹp về 0": mut("reset ? v : v - prev[k]", "Math.max(0, v - prev[k])"),
  "reset xét từng bucket": mut("reset ? v : v - prev[k]", "v < prev[k] ? v : v - prev[k]"),
  "một ảnh thì lấy luôn giá trị": mut("if (!snaps.length) return [];", "if (!snaps.length) return []; if (snaps.length === 1) return snaps[0].slice();"),
  "reset chỉ xét +Inf": mut("cur.some((v, k) => v < prev[k])", "cur[cur.length - 1] < prev[prev.length - 1]"),
  "chỉ xử lý một lần reset": mut("const reset = cur.some((v, k) => v < prev[k]);", "const reset = !snaps.done && cur.some((v, k) => v < prev[k]); if (reset) snaps.done = true;"),
  "increase sửa đầu vào": mut("const total = snaps[0].map(() => 0);", "const total = snaps[0].fill(0);"),
  "không nội suy": mut("return lo + (bounds[i] - lo) * (rank - below) / (cum[i] - below);", "return bounds[i];"),
  "luôn nội suy từ 0": mut("const lo = i ? bounds[i - 1] : 0,", "const lo = 0,"),
  "chọn bucket bằng >": mut("c => c >= rank", "c => c > rank"),
  "+Inf trả Infinity": mut("return bounds[bounds.length - 1];", "return Infinity;"),
  "rỗng trả 0": mut("if (!total) return null;", "if (!total) return 0;"),
  "trung bình p99 các pod": mut("  const sum = Array", "  const each = pods.map(s => quantile(q, bounds, increase(s))).filter(x => x !== null); if (each.length) return each.reduce((a, b) => a + b, 0) / each.length;\n  const sum = Array"),
  "cộng trước rồi trừ": mut("  const sum = Array", "  const n = Math.max(0, ...pods.map(p => p.length)); const t = []; for (let i = 0; i < n; i++) t.push(Array.from({ length: bounds.length + 1 }, (_, k) => pods.reduce((a, p) => a + (p[i] ? p[i][k] : 0), 0))); return quantile(q, bounds, increase(t));\n  const sum = Array"),
  "dùng ảnh cuối, không trừ": mut("increase(snaps).forEach", "snaps[snaps.length - 1].forEach"),
};
let fail = 0;
for (const [name, code] of [["LỜI GIẢI", sol], ["CODE BAN ĐẦU", X.start], ...Object.entries(BAD)]) {
  const r = await run(code);
  if (r.fatal) { console.log(name, "FATAL", r.fatal); fail++; continue; }
  const bad = r.results.map((t, i) => t.ok ? null : i + 1).filter(Boolean);
  const good = name === "LỜI GIẢI" ? !bad.length : bad.length > 0;
  if (!good) fail++;
  console.log(good ? "ok " : "SAI", name, "trượt:", bad.join(",") || "-", name === "LỜI GIẢI" && bad.length ? JSON.stringify(r.results.filter(t => !t.ok)) : "");
}

// ---- bảng api: cột trái ≤ 26 ký tự ----
for (const l of X.html.split("\n")) { if (l.startsWith("|api ")) continue; const c = l.match(/^\| `([^`]+)` \|/); if (c && c[1].length > 26) { console.log("SAI cột api dài:", c[1]); fail++; } }

// ---- animation: chữ ở cỡ phóng to 19,5 ----
let opt;
const T = (t, c) => [t, c];
new Function("TC", "T", X.anim)({ stepper: o => (opt = o) }, T);
const F = 19.5, issues = [];
opt.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const texts = [], boxes = [], where = `chế độ ${m + 1} bước ${i + 1}`;
  const add = (x, y, s, anchor, k, size = F) => {
    const w = s.length * size * k, x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
    texts.push({ x0, x1: x0 + w, y, s });
    if (x0 < 0 || x0 + w > 900 || y > opt.vb[1] - 4 || y < 16) issues.push(`${where}: chữ tràn khung: ${s} [${x0 | 0},${(x0 + w) | 0}] y=${y}`);
  };
  const keyCheck = k => { if (k && /(hl|ok|bad|warn|ghost)$/.test(String(k)) && !/^(x|res)/.test(k)) issues.push(`${where}: key có trạng thái? ${k}`); };
  const g = {
    text(x, y, s, o = {}) { keyCheck(o.key); add(x, y, String(s), o.anchor || "start", o.mono ? 0.6 : o.weight >= 600 ? 0.58 : 0.55); },
    box(x, y, w, h, o = {}) {
      keyCheck(o.key);
      boxes.push({ x, y, w, h, o });
      if (x < 3 || x + w > 897 || y + h > opt.vb[1]) issues.push(`${where}: ô ngoài khung ${x},${y},${w},${h}`);
      const cx = o.center ? x + w / 2 : x + 14, an = o.center ? "middle" : "start";
      const fit = (s, k) => { if (s.length * F * k > w - (o.center ? 4 : 28)) issues.push(`${where}: chữ tràn ô (${w}): ${s}`); };
      if (o.title && o.sub) {
        if (h < 56) issues.push(`${where}: ô hai dòng thấp ${o.title}`);
        fit(o.title, o.mono ? 0.6 : 0.58); fit(o.sub, 0.55);
        add(cx, y + h / 2 - 6, o.title, an, 0.58); add(cx, y + h / 2 + 20, o.sub, an, 0.55);
      } else if (o.title) { fit(o.title, o.mono ? 0.6 : 0.58); add(cx, y + h / 2 + 6, o.title, an, o.mono ? 0.6 : 0.58); }
    },
    line() {}, dot() {}, arrow() {},
  };
  opt.draw(g, S, M, i, m);
  for (let a = 0; a < texts.length; a++) for (let b = a + 1; b < texts.length; b++) {
    const p = texts[a], q = texts[b], dy = Math.abs(p.y - q.y);
    const sameBox = dy === 26 && Math.abs((p.x0 + p.x1) - (q.x0 + q.x1)) < 1;
    if (!sameBox && dy < 30 && p.x0 < q.x1 && q.x0 < p.x1) issues.push(`${where}: chữ đè: "${p.s}" / "${q.s}" dy=${dy}`);
  }
  for (const t of texts) for (const b of boxes) {
    const inside = t.y > b.y && t.y < b.y + b.h && t.x0 >= b.x - 1 && t.x1 <= b.x + b.w + 1;
    if (!inside && t.x0 < b.x + b.w && t.x1 > b.x && t.y > b.y - 1 && t.y - 14 < b.y + b.h) issues.push(`${where}: chữ đè ô: "${t.s}" ô y=${b.y} x=${b.x | 0}`);
  }
  if (!M.steps.slice(0, i + 1).some(s => s.term)) issues.push(`${where}: terminal trống`);
}));
console.log("bố cục:", issues.length ? "\n" + [...new Set(issues)].join("\n") : "không lỗi");
process.exit(fail || issues.length ? 1 : 0);

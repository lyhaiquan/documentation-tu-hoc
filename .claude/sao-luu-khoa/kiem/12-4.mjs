// node 12-4.mjs : bài kiểm của lab (lời giải, code ban đầu, bản sai) và kiểm hình animation (nhãn, khung)
import fs from "fs";
const R = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const DIR = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(DIR + "/bai/12-4.txt", "utf8").replace(/\r/g, "");
const X = {}; const parts = src.split(/^===(\w+)\n/m); for (let i = 1; i < parts.length; i += 2) X[parts[i]] = parts[i + 1];
const lab = fs.readFileSync(R + "/assets/tc-lab.js", "utf8");
const body = f => f.slice(f.indexOf("{") + 1, f.lastIndexOf("}"));
const a = lab.indexOf("function HARNESS()"), b = lab.indexOf("const bodyOf");
const all = body(lab.slice(a, b).trim()) + "\n" + X.worker;
const run = code => new Promise(res => {
  let port;
  const self = { postMessage: d => { res(d); port.close(); } };
  class MC extends MessageChannel { constructor() { super(); port = this.port1; } }
  new Function("MessageChannel", "self", "let onmessage; const postMessage = self.postMessage;\n" + all + "\nself.on = onmessage;")(MC, self);
  self.on({ data: code });
});
const bad = {
  "code ban đầu": null,
  "quota thừa được cộng dồn": ["let periods = 0, throttled = 0, worstDelay = 0;", "let periods = 0, throttled = 0, worstDelay = 0, saved = 0;", "let budget = quota;", "let budget = quota + saved;", "if (queue.length) throttled++;", "saved = budget; if (queue.length) throttled++;"],
  "bằng quota cũng tính throttle": ["if (queue.length) throttled++;", "if (queue.length || budget === 0) throttled++;"],
  "không chạy nốt khi mảng hết": ["i < demand.length || queue.length", "i < demand.length"],
  "việc mới chen trước (LIFO)": ["const job = queue[0]", "const job = queue[queue.length - 1]", "queue.shift();", "queue.pop();"],
  "đếm cả chu kỳ rảnh": ["if (queue.length) periods++;", "periods++;"],
  "chỉ làm một job mỗi chu kỳ": ["while (queue.length && budget > 0)", "if (queue.length && budget > 0)"],
  "delay tính cả chu kỳ đang làm (+1)": ["i - job.at)", "i - job.at + 1)"],
  "delay chỉ lấy của job cuối": ["worstDelay = Math.max(worstDelay, i - job.at)", "worstDelay = i - job.at"],
  "quota = limit (quên chia 10)": ["limit / 10", "limit"],
  "không xử lý limit null": ["limit === null ? Infinity : limit / 10", "limit / 10"],
  "minLimit dùng < thay vì <=": ["> maxDelay", ">= maxDelay && limit < 100000"],
  "minLimit lấy theo đỉnh, bỏ maxDelay": ["let limit = 100;\n  while (replay(limit, demand).worstDelay > maxDelay) limit += 100;\n  return limit;", "return Math.max(100, Math.ceil(Math.max(0, ...demand) / 10) * 100);"],
  "request làm tròn gần nhất": ["Math.ceil(p / 50)", "Math.round(p / 50)"],
  "sort theo chuỗi": ["use.sort((a, b) => a - b);", "use.sort();"],
  "cửa sổ cuối chia cho window": ["10 / w.length", "10 / window"],
  "phân vị dùng floor": ["Math.max(1, Math.ceil(pct * use.length / 100)) - 1", "Math.min(use.length - 1, Math.floor(pct * use.length / 100))"],
  "request lấy trung bình cả mảng": ["const p = use[Math.max(1, Math.ceil(pct * use.length / 100)) - 1];", "const p = use.reduce((s, x) => s + x, 0) / use.length;"],
  "request lấy đỉnh từng chu kỳ": ["i += window", "i += 1", "demand.slice(i, i + window)", "demand.slice(i, i + 1)"],
};
let fail = 0;
for (const [name, edit] of [["lời giải", []], ...Object.entries(bad)]) {
  let code = name === "code ban đầu" ? X.start : X.sol;
  for (let i = 0; edit && i < edit.length; i += 2) { if (!code.includes(edit[i])) { console.log("KHÔNG TÌM THẤY", name, edit[i]); fail++; } code = code.replace(edit[i], () => edit[i + 1]); }
  code = code.replace("limit += 100;", "{ limit += 100; if (limit > 100000) break; }");   // chặn lặp vô hạn ở bản sai (trên web, worker tự bị dừng)
  code = code.replace("i < demand.length || queue.length; i++", "(i < demand.length || queue.length) && i < 3000; i++").replace("limit > 100000", "limit > 20000");
  // chạy từng kết quả
  const res = await new Promise(resolve => {
    let port; const out = [];
    const self = { postMessage: d => { if (d.fatal || d.done || d.results) resolve(d); out.push(d); } };
    class MC extends MessageChannel { constructor() { super(); port = this.port1; } }
    new Function("MessageChannel", "self", "let onmessage; const postMessage = self.postMessage;\n" + all + "\nself.on = onmessage;")(MC, self);
    self.on({ data: code }).then(() => { port.close(); resolve(out); });
  });
  const list = Array.isArray(res) ? res.flatMap(d => d.results || (d.name ? [d] : [])) : res.results || [];
  const bads = list.filter(r => r.ok === false).map(r => r.name);
  const good = name === "lời giải" ? list.length === 10 && !bads.length : bads.length > 0;
  if (!good) fail++;
  console.log(good ? "✓" : "✗ LỖI", name, "→", list.length, "bài, trượt:", bads.join(", ") || "không", name === "lời giải" && bads.length ? list.filter(r => !r.ok).map(r => r.msg) : "");
}
/* ---------- hình: chạy mọi bước, đo khung và nhãn đè nhau khi chữ to 19,5 ---------- */
let opt; const T = (t, c) => [t, c];
new Function("TC", "T", X.anim)({ stepper: o => (opt = o) }, T);
let n = 0;
opt.modes.forEach((M, m) => M.steps.forEach((S, s) => {
  const texts = [], boxes = [];
  const add = (x, y, str, o = {}) => { const size = Math.max(o.size || 16, 19.5), w = str.length * size * (o.mono ? 0.6 : (o.weight || 400) >= 600 ? 0.58 : 0.55);
    const x0 = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x; texts.push({ str, x0, x1: x0 + w, y }); };
  const g = { text: add, line() {}, arrow() {}, dot() {}, box(x, y, w, h, o = {}) {
    boxes.push({ x, y, w, h });
    const inner = (str, yy, size, wt) => { if (str.length * 19.5 * wt > w - 4) { console.log("tràn ô", m, s, str, Math.round(w)); fail++; } add(x + w / 2, yy, str, { anchor: "middle", size }); };
    if (o.title && o.sub) { if (h < 56) fail++; inner(o.title, y + h / 2 - 6, 15, 0.58); inner(o.sub, y + h / 2 + 20, 13.5, 0.55); }
    else if (o.title) inner(o.title, y + h / 2 + 6, o.ts || 16, 0.58);
  } };
  opt.draw(g, S, M, s, m); n++;
  for (const t of texts) if (t.x0 < 0 || t.x1 > opt.vb[0] || t.y > opt.vb[1] - 4) { console.log("ra khung", m, s, t.str, Math.round(t.x0), Math.round(t.x1), t.y); fail++; }
  for (const bx of boxes) if (bx.x < 3 || bx.x + bx.w > opt.vb[0] - 3) { console.log("ô sát mép", m, s, bx); fail++; }
  texts.forEach((p, i) => texts.slice(i + 1).forEach(q => { if (Math.abs(p.y - q.y) < 26 && p.x0 < q.x1 - 1 && q.x0 < p.x1 - 1) { console.log("chữ đè", m, s, p.str, "|", q.str); fail++; } }));
}));
console.log("đã vẽ", n, "bước. Số lỗi:", fail);
process.exit(fail ? 1 : 0);

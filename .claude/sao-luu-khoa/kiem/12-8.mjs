import fs from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/12-8-phat-hanh-lien-tuc.html", "utf8").replace(/\r/g, "");
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const harness = lab.slice(lab.indexOf("function HARNESS() {") + 20, lab.indexOf("const bodyOf")).trim().replace(/\}$/, "");
const tpl = name => eval("`" + page.split(`const ${name} = \``)[1].split("`;\n")[0] + "`");
const START = tpl("LAB_START"), SOL = tpl("LAB_SOL");
const worker = page.split("worker: function () {\n")[1].split("\n  },\n});")[0];
const src = harness + "\n" + worker + "\nreturn d => onmessage(d);";
async function run(code) {
  let out; const post = m => (out = m);
  const h = new Function("postMessage", "let onmessage;\n" + src)(post);
  await h({ data: code });
  if (out.fatal) return { fatal: out.fatal, fail: ["nạp"], n: 0 };
  return { n: out.results.length, fail: out.results.map((r, i) => (r.ok ? null : i + 1)).filter(Boolean), results: out.results };
}
let bad = 0;
const sol = await run(SOL); console.log("lời giải: qua", sol.n - sol.fail.length, "/", sol.n); if (sol.fail.length) { bad++; console.log(sol.results.filter(r => !r.ok)); }
const st = await run(START); console.log("code ban đầu trượt bài:", st.fail.join(",") || "KHÔNG TRƯỢT"); if (!st.fail.length) bad++;

const sub = (a, b) => s => { if (!s.includes(a)) throw new Error("không thấy đoạn: " + a); return s.replace(a, b); };
const chain = (...f) => s => f.reduce((x, g) => g(x), s);
const HAI = `if (!(await land(group.slice(0, mid)))) return false;
      return land(group.slice(mid));`;
const WRONG = {
  "hai nửa thử trên trunk cũ": chain(sub("async function land(group) {", "async function land(group, base = [...merged]) {"),
    sub("await passes([...merged, ...group])", "await passes([...base, ...group])"),
    sub(HAI, "const b = [...merged];\n      if (!(await land(group.slice(0, mid), b))) return false;\n      return land(group.slice(mid), b);")),
  "hai nửa chạy song song": sub(HAI, "const [a, b] = await Promise.all([land(group.slice(0, mid)), land(group.slice(mid))]);\n      return a && b;"),
  "bỏ một thủ phạm rồi nhận phần còn lại không thử": sub("    if (group.length > 1) {\n      const mid", "    if (group.length > 1) {\n      for (const c of group) if (!(await passes([...merged, c]))) { if (!(await passes(merged))) return false; rejected.push(c); merged.push(...group.filter(x => x !== c)); return true; }\n      const mid"),
  "tìm được thủ phạm đầu thì thôi nửa phải": sub(HAI, "const n = rejected.length;\n      if (!(await land(group.slice(0, mid)))) return false;\n      if (rejected.length > n) { merged.push(...group.slice(mid)); return true; }\n      return land(group.slice(mid));"),
  "loại cả lô": sub("if (group.length > 1) {", "if (group.length > 1) {\n      if (!(await passes(merged))) return false;\n      rejected.push(...group); return true;"),
  "nửa phải trước": sub(HAI, "if (!(await land(group.slice(mid)))) return false;\n      return land(group.slice(0, mid));"),
  "thử từng cái một": sub("i < queue.length && !halted; i += maxBatch)\n    halted = !(await land(queue.slice(i, i + maxBatch)));", "i < queue.length && !halted; i++)\n    halted = !(await land([queue[i]]));"),
  "retries thiếu 1": sub("i <= retries", "i < retries"),
  "retries thừa 1": sub("i <= retries", "i <= retries + 1"),
  "hạn chạy lại dùng chung cả hàng": chain(sub("async function passes(list) {\n    for (let i = 0; i <= retries; i++) if (await test([...list])) return true;\n    return false;", "let con = retries;\n  async function passes(list) {\n    for (;;) { if (await test([...list])) return true; if (con <= 0) return false; con--; }")),
  "không chạy lại": sub("i <= retries", "i <= 0"),
  "bỏ qua maxBatch": sub("halted = !(await land(queue.slice(i, i + maxBatch)));", "{ halted = !(await land(queue)); break; }"),
  "mất lô lẻ cuối": sub("i < queue.length && !halted", "i + maxBatch <= queue.length && !halted"),
  "mặc định maxBatch khác": sub("maxBatch = 8", "maxBatch = 4"),
  "trunk đỏ vẫn đổ cho thay đổi": sub("if (!(await passes(merged))) return false;", ""),
  "trunk đỏ nhưng vẫn làm lô sau": sub("i < queue.length && !halted; i += maxBatch)\n    halted = !(await land(queue.slice(i, i + maxBatch)));", "i < queue.length; i += maxBatch)\n    if (!(await land(queue.slice(i, i + maxBatch)))) halted = true;"),
  "nửa trái báo dừng vẫn thử nửa phải": sub(HAI, "const a = await land(group.slice(0, mid));\n      const b = await land(group.slice(mid));\n      return a && b;"),
  "pending quên trừ rejected": sub(" && !rejected.includes(c));", ");"),
  "sửa mảng queue": sub("let halted = false;", "let halted = false;\n  queue.reverse(); queue.reverse(); queue.push('x'); queue.pop(); if (queue.length) queue.splice(0, 0, 'z');"),
  "thử trunk không chạy lại": sub("if (!(await passes(merged))) return false;", "if (!(await test([...merged]))) return false;"),
  "quên await": sub("if (await passes([...merged, ...group]))", "if (passes([...merged, ...group]))"),
};
for (const [name, f] of Object.entries(WRONG)) {
  const r = await run(f(SOL));
  console.log((r.fail.length ? "trượt " : "LỌT   ") + name + ": " + (r.fatal || r.fail.join(",")));
  if (!r.fail.length) bad++;
}

/* ---- animation: vết chạy của lời giải khớp dữ liệu chế độ 3 và 4 ---- */
const anim = page.slice(page.indexOf("/* ---------- animation ---------- */"), page.indexOf("/* ---------- LAB ---------- */")).replace(/<\/script>\s*<script>\s*$/, "");
let A; new Function("TC", anim)({ stepper: o => (A = o) });
const pq = new Function(SOL + "\nreturn processQueue;")();
const num = l => l.map(c => +c);
{
  const calls = [];
  const r = await pq([1, 2, 3, 4, 5, 6, 7, 8], { maxBatch: 8, retries: 0, test: async l => { const g = !(l.includes(2) && l.includes(7)); calls.push({ l, g }); return g; } });
  const steps = A.modes[2].steps;
  const khop = steps.length === calls.length && steps.every((s, i) => JSON.stringify([...s.base, ...s.add]) === JSON.stringify(calls[i].l) && s.ok === calls[i].g);
  console.log("chế độ 3 khớp vết chạy:", khop, "| merged", r.merged.join(""), "rejected", r.rejected.join(""));
  if (!khop) bad++;
  steps.forEach((s, i) => { s.n || bad++; });
}
{
  const calls = []; let hong = false, lan = 0;
  const r = await pq([1, 2, 3, 4, 5, 6, 7, 8], { maxBatch: 4, retries: 2, test: async l => { let g; if (calls.length === 0) g = false; else if (!hong) { g = true; hong = true; } else g = false; calls.push({ l: l.join(""), g }); return g; } });
  const want = ["1234", "1234", "12345678", "12345678", "12345678", "123456", "123456", "123456", "12345", "12345", "12345", "1234", "1234", "1234"];
  const ok = JSON.stringify(calls.map(c => c.l)) === JSON.stringify(want) && r.halted && r.pending.join("") === "5678" && !r.rejected.length;
  console.log("chế độ 4 khớp vết chạy:", ok, calls.length, "lượt"); if (!ok) bad++;
}
/* ---- mophong.js trong bài cho đúng đầu ra ở mục ① ---- */
{
  const lines = []; const log = console.log; const code = fs.readFileSync(new URL("./12-8-src/mophong.js", import.meta.url), "utf8");
  new Function("console", code)({ log: (...a) => lines.push(a.join(" ")) });
  const text = fs.readFileSync(new URL("../bai/12-8.txt", import.meta.url), "utf8").replace(/\r/g, "");
  const block = text.split("```text\n")[1].split("\n```")[0].replace(/\[\[|\]\]/g, "").split("\n");
  const same = block.every((l, i) => l.trimEnd() === lines.join("\n").split("\n")[i].trimEnd());
  log("đầu ra mục ① khớp mophong.js:", same); if (!same) bad++;
}
/* ---- bố cục animation ở cỡ chữ 19,5 ---- */
const [W, H] = A.vb; const issues = new Set();
A.modes.forEach((M, m) => M.steps.forEach((step, i) => {
  const texts = [], boxes = [];
  const width = (s, o) => String(s).length * (o.mono ? 11.7 : (o.weight || 400) >= 600 ? 11.3 : 10.7);
  const text = (x, y, s, o = {}) => { const w = width(s, o), a = o.anchor || "start", x0 = a === "middle" ? x - w / 2 : a === "end" ? x - w : x; texts.push({ s, x0, x1: x0 + w, y }); };
  const at = `${M.name} b${i + 1}`;
  const stateKey = k => { if (/(hl|ok|bad|warn|ghost|true|false)$/.test(k || "")) issues.add(`${at} key chứa trạng thái: ${k}`); };
  A.draw({ text: (x, y, s, o = {}) => { stateKey(o.key); text(x, y, s, o); }, line() {}, dot() {}, arrow() {}, box: (x, y, w, h, o = {}) => {
    stateKey(o.key);
    boxes.push({ x, y, w, h });
    if (o.title && width(o.title, { weight: 700 }) > w - 4) issues.add(`${at} tên tràn ô: ${o.title} ${w}`);
    if (o.sub && (width(o.sub, {}) > w - 4 || h < 56)) issues.add(`${at} dòng phụ tràn hoặc ô thấp: ${o.sub} ${w}x${h}`);
  } }, step, M, i, m);
  if (!step.n) issues.add(at + " thiếu lời dẫn");
  texts.forEach((t, k) => {
    if (t.x0 < 0 || t.x1 > W || t.y < 16 || t.y > H - 4) issues.add(`${at} tràn khung: ${t.s}`);
    texts.slice(k + 1).forEach(u => { if (Math.abs(t.y - u.y) < 30 && t.x0 < u.x1 && u.x0 < t.x1) issues.add(`${at} chữ đè: ${t.s} / ${u.s}`); });
    boxes.forEach(b => { if (t.x0 < b.x + b.w && b.x < t.x1 && t.y > b.y && t.y - 16 < b.y + b.h) issues.add(`${at} chữ đè ô: ${t.s}`); });
  });
  boxes.forEach((b, k) => {
    if (b.x < 3 || b.x + b.w > W - 3 || b.y < 0 || b.y + b.h > H) issues.add(`${at} ô sát mép ${b.x},${b.y}`);
    boxes.slice(k + 1).forEach(c => { if (b.x < c.x + c.w && c.x < b.x + b.w && b.y < c.y + c.h && c.y < b.y + b.h) issues.add(`${at} ô đè ô (${b.x},${b.y})/(${c.x},${c.y})`); });
  });
}));
console.log("bố cục:", issues.size ? [...issues] : "sạch");
const html = fs.readFileSync(new URL("../bai/12-8.txt", import.meta.url), "utf8").replace(/\r/g, "").split("===html")[1].split("===sach")[0];
console.log("số từ mục html:", html.split(/\s+/).length);
console.log(bad + issues.size ? "CÓ LỖI" : "ĐẠT");
process.exit(0);

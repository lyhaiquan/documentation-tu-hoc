// Kiểm bài 7.6: lab (lời giải, code đầu, bản sai) chạy bằng HARNESS thật của tc-lab.js; animation vẽ thử bằng g giả.
import fs from "node:fs";
import { Worker } from "node:worker_threads";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/7-6.txt", "utf8").replace(/\r/g, "");
const parts = src.split(/^===(\w+)\n/m); const M = {};
for (let i = 1; i < parts.length; i += 2) M[parts[i]] = parts[i + 1];
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r/g, "");
const H = lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf"));
const harness = H.slice(H.indexOf("{") + 1, H.lastIndexOf("}"));
const boot = `const { parentPort, workerData } = require("node:worker_threads");
globalThis.postMessage = m => { parentPort.postMessage(m); process.exit(0); };
let onmessage;\n${harness}\n${M.worker}\nonmessage({ data: workerData });`;
const run = code => new Promise(res => {
  const w = new Worker(boot, { eval: true, workerData: code });
  const t = setTimeout(() => { w.terminate(); res({ fatal: "timeout" }); }, 5000);
  w.on("message", m => { clearTimeout(t); res(m); });
  w.on("error", e => { clearTimeout(t); res({ fatal: e.message }); });
});
const sol = M.sol;
const sub = (a, b) => { if (!sol.includes(a)) throw new Error("không thấy đoạn: " + a); return sol.replace(a, () => b); };
const bad = {
  "ghi giá trị cũ thay vì fix(cũ)": sub("good: job.fix(old.phone) }", "good: old.phone }"),
  "không kiểm lại lúc ghi": sub("if (row.phone !== p.bad) return null;", ""),
  "xét bug trước ok": sub('if (cur === job.fix(old) || cur === old) return "ok";', 'if (cur === job.bug(old)) return "repair";\n  if (cur === job.fix(old) || cur === old) return "ok";'),
  "quên trường hợp job chưa tới": sub(" || cur === old) return", ") return"),
  "chạy thử khi apply bị bỏ trống thành ghi": sub("if (apply !== true)", "if (apply === false)"),
  "trần dùng >=": sub("plan.length > max", "plan.length >= max"),
  "trần kiểm trong lúc ghi": sub('if (plan.length > max) throw new Error("cần sửa " + plan.length + " dòng, vượt trần " + max);\n', "").replace("if (wrote) report.repair.push(p.id);", 'if (wrote) report.repair.push(p.id);\n    if (report.repair.length >= max && plan.length > max) throw new Error("trần");'),
  "không xét nhật ký": sub('if (kind === "repair" && logged.has(id)) kind = "review";', ""),
  "kiểm lại lỏng: chỉ tránh giá trị đúng": sub("if (row.phone !== p.bad) return null;", "if (row.phone === p.good) return null;"),
  "ghi chen không đưa vào review": sub("report.review.push(p.id);", ";"),
  "chép cả dòng từ snap": sub("return { phone: p.good };", 'return { phone: p.good, name: "khách " + p.id };'),
  "không ghi nhật ký": sub("log({ id: p.id, truoc: p.bad, sau: p.good });", ""),
  "nhật ký đảo trước sau": sub("truoc: p.bad, sau: p.good", "truoc: p.good, sau: p.bad"),
  "ghi hụt nào cũng vào review": sub('else if (seen !== null && classify(p.old, seen, job) !== "ok") report.review.push', 'else if (seen !== null) report.review.push'),
  "không bỏ qua dòng đã xóa": sub("if (!cur) continue;", ""),
  "undo không kiểm": sub("row => row.phone === e.sau ? { phone: e.truoc } : null", "() => ({ phone: e.truoc })"),
  "undo đi xuôi": sub("(await db.history()).reverse()", "(await db.history())"),
  "coi không có bản cũ là ok": sub('return "unknown";', 'return "ok";'),
  "không gom review ở lượt đọc": sub('else if (kind !== "ok") report[kind].push(id);', 'else if (kind === "unknown") report[kind].push(id);'),
  "đã có nhật ký thì bỏ luôn phần sửa": sub("for (const p of plan) {", "for (const p of plan) { if (logged.size) break;"),
};
let fail = 0;
const s = await run(sol);
const sp = s.results?.filter(r => r.ok).length;
console.log("lời giải:", s.fatal || sp + "/" + s.results.length);
s.results?.filter(r => !r.ok).forEach(r => console.log("   ✕", r.name, r.msg));
if (s.fatal || sp !== s.results.length) fail++;
for (const [name, code] of [["code ban đầu", M.start], ...Object.entries(bad)]) {
  const r = await run(code);
  const f = r.results ? r.results.filter(x => !x.ok) : [];
  console.log(name + ":", r.fatal ? "FATAL " + r.fatal : "trượt " + f.length + "  [" + f.map(x => r.results.indexOf(x) + 1).join(",") + "]");
  if (r.fatal || !f.length) fail++;
}
// animation
let opt; const TC = { stepper: o => { opt = o; } }, T = (t, c) => [t, c];
new Function("TC", "T", M.anim)(TC, T);
const issues = []; let n = 0;
for (const [mi, m] of opt.modes.entries()) for (const [si, S] of m.steps.entries()) {
  const boxes = [], at = `chế độ ${mi + 1} bước ${si + 1}`; n++;
  const g = {
    box(x, y, w, h, o = {}) {
      const cap = o.center ? (w - 4) / 11.3 : (w - 28) / 10.7;
      const capT = o.mono ? (w - 4) / 11.7 : cap;
      if (o.title && o.title.length > capT) issues.push(`${at}: tiêu đề dài "${o.title}"`);
      if (o.sub && o.sub.length > cap) issues.push(`${at}: dòng phụ dài "${o.sub}"`);
      if (o.title && o.sub && h < 56) issues.push(`${at}: ô hai dòng thấp`);
      if (x < 0 || y < 0 || x + w > opt.vb[0] || y + h > opt.vb[1]) issues.push(`${at}: ô ra ngoài`);
      for (const b of boxes) if (x < b[0] + b[2] && b[0] < x + w && y < b[1] + b[3] && b[1] < y + h) issues.push(`${at}: ô đè nhau`);
      boxes.push([x, y, w, h]);
    },
    text(x, y, s, o = {}) {
      const w = String(s).length * 19.5 * 0.58, l = o.anchor === "middle" ? x - w / 2 : x;
      if (l < 0 || l + w > opt.vb[0] || y > opt.vb[1]) issues.push(`${at}: chữ ra ngoài "${s}"`);
      for (const b of boxes) if (y > b[1] && y - 16 < b[1] + b[3] && l < b[0] + b[2] && b[0] < l + w) issues.push(`${at}: chữ đè ô "${s}"`);
    },
    line() {}, arrow() {}, dot() {},
  };
  if (!S.n) issues.push(at + ": thiếu lời dẫn");
  opt.draw(g, S, m, si, mi);
}
console.log("animation:", n, "bước, lỗi:", issues.length); issues.forEach(x => console.log("  ", x));
if (issues.length) fail++;
console.log(fail ? "CÓ LỖI" : "ĐẠT");

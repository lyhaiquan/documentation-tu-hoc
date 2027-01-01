// Kiểm bài 12.1: lab (HARNESS thật của tc-lab.js), bố cục animation, khối code ⑥
import fs from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/12-1.txt", "utf8").replace(/\r/g, "");
const parts = src.split(/^===(\w+)\n/m), X = {};
for (let i = 1; i < parts.length; i += 2) X[parts[i]] = parts[i + 1];
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const H = lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf"));
const body = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
function runLab(code) {
  return new Promise(res => {
    const done = m => res(m);
    new Function("postMessage", "onmessage_", `let onmessage;\n${body(H)}\n${X.worker}\nonmessage({data: onmessage_});`)(done, code);
  });
}
const mut = (a, b) => { if (!X.sol.includes(a)) throw new Error("không thấy đoạn: " + a); return X.sol.replace(a, b); };
const BAD = {
  "surge làm tròn xuống": mut("spec.replicas, Math.ceil)", "spec.replicas, Math.floor)"),
  "unavailable làm tròn lên": mut("spec.replicas, Math.floor)", "spec.replicas, Math.ceil)"),
  "quên 0/0": mut("if (surge === 0 && unavailable === 0) unavailable = 1;", ""),
  "bỏ minReadySeconds": mut("&& now - p.readySince >= spec.minReadySeconds", ""),
  "đếm cả pod terminating": mut("pods.filter(p => !p.terminating)", "pods.slice()"),
  "không cho xóa pod cũ hỏng": mut("    remove.push(p.name); ", "    if (isAvailable(p)) remove.push(p.name); "),
  "chỉ dùng ngân sách available": mut("if (isAvailable(p)) {", "{"),
  "ngân sách tính theo ready": mut("alive.filter(isAvailable).length", "alive.filter(p => p.ready).length"),
  "tinh vi: > thay >=": mut(">= spec.minReadySeconds", "> spec.minReadySeconds"),
  "tinh vi: nhân số thực": mut("round(replicas * parseInt(value, 10) / 100)", "round(replicas * (parseInt(value, 10) / 100))"),
  "tinh vi: available quên ready": mut("p => p.ready && now", "p => now"),
  "tinh vi: bản cũ = version nhỏ hơn": mut("p.version !== spec.version", "p.version < spec.version"),
  "tinh vi: tạo không chặn replicas": mut("Math.min(room, spec.replicas - fresh)", "room"),
  "mỗi lần tạo 1 pod, chờ available": mut("return { create, remove };", "return { create: alive.some(p => p.version === spec.version && !isAvailable(p)) ? 0 : Math.min(create, 1), remove };"),
  "xóa theo ngân sách không trừ dần": mut("      budget--;\n", ""),
  "xóa pod theo thứ tự, hỏng cũng tính ngân sách": mut("for (const p of old) {", "for (const p of old) { if (budget <= 0) break;"),
};
let fail = 0;
const report = async (name, code, wantPass) => {
  const m = await runLab(code);
  if (m.fatal) { console.log("FATAL", name, m.fatal); fail++; return; }
  const bad = m.results.filter(r => !r.ok);
  const good = wantPass ? !bad.length : bad.length > 0;
  if (!good) fail++;
  console.log(good ? "ok  " : "SAI ", name, `${m.results.length - bad.length}/${m.results.length}`, bad.slice(0, wantPass ? 20 : 2).map(r => r.name + (wantPass ? ": " + r.msg : "")).join(" | "));
};
await report("lời giải", X.sol, true);
await report("code ban đầu", X.start, false);
for (const [n, c] of Object.entries(BAD)) await report(n, c, false);

/* ---- bố cục animation, chữ phóng to 19,5 ---- */
let opt;
new Function("TC", "const T = (t, c) => [t, c];\n" + X.anim)({ stepper: o => (opt = o) });
const [W, Hh] = opt.vb, issues = new Set();
// key: ô cùng chỗ, cùng tiêu đề ở hai bước liền nhau phải giữ nguyên key
opt.modes.forEach((M, m) => { let prev = new Map(); M.steps.forEach((S, i) => {
  const cur = new Map(), g = { text() {}, line() {}, dot() {}, arrow() {}, box(x, y, w, h, o = {}) { cur.set(x + "," + y + "," + o.title, o.key); } };
  opt.draw(g, S, M, i, m);
  for (const [k, key] of cur) if (prev.has(k) && prev.get(k) !== key) issues.add(`[${M.name} ${i + 1}] ô nháy lại: ${k} ${prev.get(k)} → ${key}`);
  prev = cur;
}); });
opt.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const texts = [], boxes = [], at = `[${M.name} ${i + 1}]`;
  const add = (x, y, s, size, anchor, owner, mono, bold) => {
    const fs_ = Math.max(size, 19.5), w = [...s].length * fs_ * (mono ? 0.6 : bold ? 0.58 : 0.55);
    const x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
    texts.push({ x0, x1: x0 + w, y, s, owner });
  };
  const g = {
    text: (x, y, s, o = {}) => add(x, y, s, o.size || 16, o.anchor || "start", null, o.mono, (o.weight || 400) > 500),
    box(x, y, w, h, o = {}) {
      const b = { x, y, w, h, t: o.title }; boxes.push(b);
      const cx = o.center ? x + w / 2 : x + 14, an = o.center ? "middle" : "start";
      if (o.title && o.sub) { add(cx, y + h / 2 - 6, o.title, o.ts || 15, an, b, o.mono, true); add(cx, y + h / 2 + 20, o.sub, o.ss || 13.5, an, b); if (h < 56) issues.add(at + " ô hai dòng thấp " + o.title); }
      else if (o.title) add(cx, y + h / 2 + 6, o.title, o.ts || 16, an, b, o.mono, true);
    },
    arrow(a, b, label, o = {}) { if (label) add(o.lx ?? (a[0] + b[0]) / 2, o.ly ?? (a[1] + b[1]) / 2 - 10, label, o.size || 15, "middle", null, false, true); },
    line() {}, dot() {},
  };
  opt.draw(g, S, M, i, m);
  for (const b of boxes) if (b.x < 3 || b.x + b.w > W - 3 || b.y < 0 || b.y + b.h > Hh) issues.add(at + " ô sát mép " + b.t);
  texts.forEach((t, k) => {
    if (t.x0 < 0 || t.x1 > W || t.y > Hh - 4) issues.add(at + " chữ tràn khung: " + t.s);
    if (t.owner && (t.x0 < t.owner.x + 1 || t.x1 > t.owner.x + t.owner.w - 1)) issues.add(at + " chữ tràn ô: " + t.s);
    if (!t.owner) for (const b of boxes) if (t.x1 > b.x && t.x0 < b.x + b.w && t.y > b.y && t.y - 16 < b.y + b.h) issues.add(at + " chữ đè ô: " + t.s + " / " + b.t);
    texts.slice(k + 1).forEach(u => { if (t.owner && t.owner === u.owner) return; if (Math.abs(t.y - u.y) < 30 && t.x1 > u.x0 && u.x1 > t.x0) issues.add(at + " chữ đè chữ: " + t.s + " / " + u.s); });
  });
}));
console.log("bố cục:", issues.size ? [...issues] : "0 lỗi");

/* ---- judge.js ở mục ⑥ với số trong animation ---- */
const block = n => X.html.match(new RegExp("```js " + n.replace(".", "\\.") + "\\n([\\s\\S]*?)\\n```"))[1];
const judge = new Function(block("judge.js") + "\nreturn judge;")();
const v = (a, b, n) => judge({ n, err: a }, { n, err: b }, { n: n * 2, err: a + b });
console.log("judge:", v(1, 3, 600), v(2, 12, 2400), v(2, 3, 2400), judge({ n: 9, err: 0 }, { n: 9, err: 0 }, { n: 1000, err: 90 }));
fs.writeFileSync("D:/Temp/claude/s/808512082245/scratchpad/kiem/12-1-src/trich-rollout.js", block("rollout.js"));
process.exit(fail || issues.size ? 1 : 0);

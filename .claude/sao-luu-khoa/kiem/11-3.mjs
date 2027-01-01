// Kiểm bài 11.3: nạp trang đã dựng, chạy bài kiểm với lời giải, code đầu, các bản sai; vẽ thử mọi bước animation
import fs from "node:fs";
import vm from "node:vm";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/11-3-circuit-breaker.html", "utf8");
const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
let lab, anim;
const ctx = { TC: { mountLab: o => (lab = o), stepper: o => (anim = o) } };
vm.createContext(ctx);
scripts.forEach((s, i) => vm.runInContext(s + (i === 1 ? "\nthis.START = LAB_START; this.SOL = LAB_SOL;" : ""), ctx));

const tcLab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const body = f => { const s = f.toString(); return s.slice(s.indexOf("{") + 1, s.lastIndexOf("}")); };
const HARNESS = body(vm.runInNewContext("(" + tcLab.slice(tcLab.indexOf("function HARNESS"), tcLab.indexOf("const bodyOf")).trim() + ")"));
const src = HARNESS + "\n" + body(lab.worker);
function run(code) {
  return new Promise(resolve => {
    const w = { MessageChannel, postMessage: d => { resolve(d); w.ch?.(); }, setTimeout };
    const chans = [];
    w.MessageChannel = class extends MessageChannel { constructor() { super(); chans.push(this); } };
    w.ch = () => chans.forEach(c => c.port1.close());
    vm.createContext(w);
    vm.runInContext(src, w);
    w.onmessage({ data: code });
  });
}
const SOL = ctx.SOL;
const bad = [
  ["đếm lỗi liên tiếp", "samples.push({ t, bad });", "if (!bad) samples = []; samples.push({ t, bad });"],
  ["không có số mẫu tối thiểu", "samples.length >= minCalls &&", ""],
  ["cửa sổ reset theo đợt", "samples = samples.filter(s => t - s.t < windowMs);", "if (samples.length > 1 && t - samples[0].t >= windowMs) samples = [samples.at(-1)];"],
  ["N lời gọi gần nhất", "samples = samples.filter(s => t - s.t < windowMs);", "samples = samples.slice(-minCalls);"],
  ["biên cửa sổ <=", "t - s.t < windowMs", "t - s.t <= windowMs"],
  ["ngưỡng > thay vì >=", "samples.length >= failRate", "samples.length > failRate"],
  ["không bỏ kết quả cũ", "if (myGen !== gen) return;", ""],
  ["so tên trạng thái thay vì thế hệ", "const myGen = gen,", "const myState = state, myGen = () => state === myState,", "if (myGen !== gen) return;", "if (!myGen()) return;"],
  ["thăm dò cũ trả chỗ đợt sau", "if (myGen !== gen) return;", "if (myGen !== gen) { if (state === \"half-open\") inflight--; return; }"],
  ["lời bỏ qua không trả chỗ", "inflight--;                              // trả chỗ, kể cả khi không tính\n      if (bad === null) return;", "if (bad === null) return;\n      inflight--;"],
  ["fn ném lỗi ngay làm rò chỗ", "return new Promise(resolve => resolve(fn())).then(", "return fn().then("],
  ["chỉ xét khi có lỗi", "if (samples.length >= minCalls &&", "if (bad && samples.length >= minCalls &&"],
  ["4xx là lỗi", "record(myGen, ignored(error) ? null : true)", "record(myGen, true)"],
  ["4xx là thành công", "record(myGen, ignored(error) ? null : true)", "record(myGen, ignored(error) ? false : true)"],
  ["mọi 4xx đều bỏ qua", "&& e.status !== 408 && e.status !== 429", ""],
  ["không xóa cửa sổ khi đóng", "  samples = [];\n", ""],
  ["mở lại không tính giờ mới", "if (next === \"open\") openedAt = now();", "if (next === \"open\" && !openedAt) openedAt = now();"],
  ["một lần tốt là đóng", "else if (++passed >= probes) to(\"closed\");", "else to(\"closed\");"],
  ["chậm không tính", "record(myGen, now() - start > slowMs)", "record(myGen, false)"],
  ["slow >=", "now() - start > slowMs", "now() - start >= slowMs"],
  ["openMs >", "now() - openedAt >= openMs", "now() - openedAt > openMs"],
  ["probes là tổng đồng thời, không trừ lần đã tốt", "inflight + passed >= probes", "inflight >= probes"],
  ["giữ chỗ sau khi gọi (await)", "if (state === \"half-open\") inflight++;     // giữ chỗ TRƯỚC khi gọi", "if (state === \"half-open\") queueMicrotask(() => inflight++);"],
  ["không giới hạn thăm dò", "(state === \"half-open\" && inflight + passed >= probes)", "false"],
  ["lỗi cũ lúc đang mở đẩy lùi đồng hồ", "if (myGen !== gen) return;", "if (myGen !== gen) { if (state === \"open\") openedAt = now(); return; }"],
  ["404 chậm tính là xấu", "record(myGen, ignored(error) ? null : true)", "record(myGen, ignored(error) ? (now() - start > slowMs ? true : null) : true)"],
  ["số viết cứng: minCalls", "samples.length >= minCalls", "samples.length >= 10"],
  ["số viết cứng: failRate", ">= failRate) to", ">= 0.5) to"],
  ["số viết cứng: windowMs", "t - s.t < windowMs", "t - s.t < 10000"],
  ["số viết cứng: openMs", "now() - openedAt >= openMs", "now() - openedAt >= 5000"],
  ["số viết cứng: probes", "inflight + passed >= probes", "inflight + passed >= 3", "++passed >= probes", "++passed >= 3"],
  ["mẫu đóng dấu lúc đi", "record(myGen, now() - start > slowMs); return value;", "record(myGen, now() - start > slowMs, start); return value;", "record(myGen, ignored(error) ? null : true)", "record(myGen, ignored(error) ? null : true, start)", "function record(myGen, bad) {", "function record(myGen, bad, at) {", "samples.push({ t, bad });", "samples.push({ t: at, bad });"],
  ["thăm dò lỗi không mở", "if (bad) to(\"open\");", "if (bad) passed = 0;"],
];
let fail = 0;
const show = async (name, code, wantPass) => {
  const d = await run(code);
  if (d.fatal) { console.log("LỖI NẠP", name, d.fatal); fail++; return; }
  const f = d.results.filter(r => !r.ok);
  const good = wantPass ? !f.length : f.length > 0;
  if (!good) fail++;
  console.log(good ? "ok " : "SAI", name, `${d.results.length - f.length}/${d.results.length}`, wantPass ? f.map(r => r.name + ": " + r.msg).join(" | ") : "← " + f.map(r => r.name).slice(0, 3).join("; "));
};
await show("lời giải", SOL, true);
await show("code ban đầu", ctx.START, false);
for (const [name, ...reps] of bad) {
  let code = SOL;
  for (let i = 0; i < reps.length; i += 2) {
    if (!code.includes(reps[i])) { console.log("KHÔNG KHỚP", name, reps[i]); fail++; }
    code = code.replace(reps[i], reps[i + 1]);
  }
  await show(name, code, false);
}
console.log("ntests", lab.ntests);

// animation: vẽ mọi chế độ, mọi bước; ước lượng bề rộng chữ ở khung hẹp
const [W, H] = anim.vb, issues = [];
anim.modes.forEach((M, mi) => M.steps.forEach((S, i) => {
  const at = `chế độ ${mi} bước ${i}`, texts = [];
  const tw = (s, o = {}) => String(s).length * (o.mono ? 11.7 : o.weight >= 600 ? 11.3 : 10.7);
  const text = (x, y, s, o = {}) => {
    const w = tw(s, o), l = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x;
    if (l < 3 || l + w > W - 3 || y > H) issues.push(`${at}: chữ tràn "${s}" ${l | 0}..${(l + w) | 0},${y}`);
    texts.push({ l, r: l + w, t: y - 16, b: y + 4, s });
  };
  const boxes = [];
  const g = {
    c: n => n, text, line() {}, dot() {},
    box(x, y, w, h, o = {}) {
      boxes.push({ x, y, w, h, s: o.title });
      if (x < 3 || x + w > W - 3 || y + h > H) issues.push(`${at}: ô tràn ${o.title}`);
      for (const s of [o.title, o.sub]) if (s && String(s).length * 11.3 > w - 4) issues.push(`${at}: chữ quá rộng trong ô "${s}" (${w})`);
      if (o.title && o.sub && h < 56) issues.push(`${at}: ô 2 dòng thấp ${o.title}`);
    },
    arrow(a, b, label, o = {}) { if (label && o.color && !["acc", "ok", "bad", "warn", "purple", "blue"].includes(o.color)) issues.push(`${at}: nhãn mũi tên sai màu ${label}`); if (label) text(o.lx ?? (a[0] + b[0]) / 2, o.ly ?? (a[1] + b[1]) / 2 - 10, label, { anchor: "middle", weight: 700 }); },
  };
  anim.draw(g, S, M, i, mi);
  texts.forEach((a, k) => {
    for (const b of texts.slice(k + 1)) if (a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b) issues.push(`${at}: chữ đè "${a.s}" / "${b.s}"`);
    for (const b of boxes) if (a.l < b.x + b.w && b.x < a.r && a.t < b.y + b.h && b.y < a.b) issues.push(`${at}: chữ "${a.s}" đè ô ${b.s}`);
  });
}));
console.log(issues.length ? issues.join("\n") : "animation: không thấy vấn đề");
console.log(fail ? `CÒN ${fail} LỖI` : "TẤT CẢ ĐẠT");

// Nạp bài ĐÃ DỰNG: chạy lab (lời giải, code đầu, bản sai) và vẽ mọi bước animation bằng g giả.
import fs from "node:fs";
import vm from "node:vm";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/11-7-health-check.html", "utf8");
const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
let anim, lab;
for (const s of scripts) vm.runInNewContext(s, { TC: { stepper: o => (anim = o), mountLab: o => (lab = o) } });

const bodyOf = f => { const s = f.toString(); return s.slice(s.indexOf("{") + 1, s.lastIndexOf("}")); };
const tc = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const harness = tc.slice(tc.indexOf("function HARNESS"), tc.indexOf("const bodyOf"));
const src = bodyOf(harness.trim()) + "\n" + bodyOf(lab.worker);
function run(code) {
  return new Promise((res, rej) => {
    const timer = setTimeout(() => rej(new Error("quá 5 giây")), 5000);
    const ctx = { MessageChannel, postMessage: d => { clearTimeout(timer); res(d); port.close(); } };
    let port;
    ctx.MessageChannel = class { constructor() { const c = new MessageChannel(); port = c.port1; return c; } };
    vm.createContext(ctx);
    vm.runInContext(src + "\n;this.go = onmessage;", ctx);
    ctx.go({ data: code });
  });
}
const failed = d => d.fatal ? ["fatal: " + d.fatal] : d.results.map((r, i) => r.ok ? null : i + 1).filter(Boolean);
let bad = 0;
const sol = await run(lab.solution);
console.log("số bài", lab.ntests, "· lời giải trượt:", failed(sol)); if (failed(sol).length) { bad++; console.log(sol.results?.filter(r => !r.ok)); }
const st = failed(await run(lab.start));
console.log("code đầu trượt:", st.join(",")); if (!st.length) bad++;
const M = [
  ["live luôn true", "const live = () => isStarted", "const live = () => true || isStarted"],
  ["live phụ thuộc kiểm tra", "? clock.now() - lastBeat <= opt.maxBeatAgeMs", "? clock.now() - lastBeat <= opt.maxBeatAgeMs && [...checks.values()].every(c => c.up)"],
  ["phụ thuộc chung làm mất ready", 'if (c.kind === "own" && (', "if ((c.kind === \"own\" || !c.up) && ("],
  ["không fail-open", "return (panic ? serving : ready)", "return ready"],
  ["một lần hỏng là rút", "if (++c.streak >= (good ? opt.rise : opt.fall))", "if (++c.streak >= (good ? opt.rise : 1))"],
  ["không xóa chuỗi khi trái chiều", "{ c.streak = 0; return; }", "{ return; }"],
  ["nhịp tim dùng <", "lastBeat <= opt.maxBeatAgeMs", "lastBeat < opt.maxBeatAgeMs"],
  ["fail-open dùng <=", "ready.length * 100 < panicPct", "ready.length * 100 <= panicPct"],
  ["tỉ lệ tính trên mọi pod", "panicPct * serving.length", "panicPct * pods.length"],
  ["fail-open gửi cả pod đã tắt", "(panic ? serving : ready)", "(panic ? pods : ready)"],
  ["started không tính nhịp", "started() { isStarted = true; lastBeat = clock.now(); }", "started() { isStarted = true; }"],
  ["đang khởi động không hạn", ": clock.now() - born <= opt.startupMs;", ": true;"],
  ["ready bỏ qua nhịp", "if (!isStarted || !live()) return false;", "if (!isStarted) return false;"],
  ["không xét độ cũ", "|| clock.now() - c.at > opt.staleMs", ""],
  ["độ cũ dùng >=", "c.at > opt.staleMs", "c.at >= opt.staleMs"],
  ["degraded kê cả riêng", 'c.kind === "shared" && !c.up', "!c.up && c.at > 0"],
  ["một bộ đếm chung", "if (++c.streak >= (good ? opt.rise : opt.fall)) { c.up = good; c.streak = 0; }", "checks.all = (checks.all || 0) + 1; if (checks.all >= (good ? opt.rise : opt.fall)) { c.up = good; checks.all = 0; }"],
  ["riêng bắt đầu ở đạt", 'up: kind === "shared"', "up: true"],
  ["một lần tốt là vào lại", "(good ? opt.rise : opt.fall)", "(good ? 1 : opt.fall)"],
  ["ready pod không serving vẫn chọn", "const ready = serving.filter(p => p.ready);", "const ready = pods.filter(p => p.ready);"],
  ["degraded xếp theo chữ cái", "map(([name]) => name),", "map(([name]) => name).sort(),"],
  ["beat coi như started", "beat() { lastBeat = clock.now(); },", "beat() { isStarted = true; lastBeat = clock.now(); },"],
  ["đổi trạng thái không xóa chuỗi", "{ c.up = good; c.streak = 0; }", "{ c.up = good; }"],
  ["report tính là nhịp tim", "c.at = clock.now();", "c.at = clock.now(); lastBeat = clock.now();"],
  ["sắp lại id", "return (panic ? serving : ready).map(p => p.id);", "return (panic ? serving : ready).map(p => p.id).sort((a, b) => a - b);"],
  ["chỉ fail-open khi không còn pod nào", "const panic = ready.length * 100 < panicPct * serving.length;", "const panic = ready.length === 0 && panicPct > 0;"],
];
for (const [name, from, to] of M) {
  if (!lab.solution.includes(from)) { console.log("KHÔNG TÌM THẤY:", name); bad++; continue; }
  const f = failed(await run(lab.solution.replace(from, to)));
  console.log((f.length ? "bắt được " : "LỌT      ") + name + " → " + f.join(","));
  if (!f.length) bad++;
}

/* ---- animation ---- */
const issues = [];
anim.modes.forEach((mode, m) => mode.steps.forEach((S, i) => {
  const boxes = [], at = `chế độ ${m + 1} bước ${i + 1}`;
  const chk = s => { if (/undefined|NaN/.test(String(s))) issues.push(at + ": chữ " + s); };
  const g = {
    box(x, y, w, h, o) {
      chk(o.title); chk(o.sub ?? "");
      if (x < 3 || x + w > 897 || y + h > anim.vb[1]) issues.push(at + ": ô tràn " + o.title);
      if (o.title && o.sub && h < 56) issues.push(at + ": ô hai dòng thấp");
      for (const t of [o.title, o.sub]) if (t) { const max = o.center ? (w - 4) / (o.mono ? 11.7 : 11.3) : (w - 28) / 10.7; if (t.length > max) issues.push(`${at}: "${t}" ${t.length} > ${max.toFixed(1)}`); }
      for (const b of boxes) if (x < b.x + b.w && b.x < x + w && y < b.y + b.h && b.y < y + h) issues.push(at + ": ô chồng " + o.title);
      boxes.push({ x, y, w, h });
    },
    text(x, y, s, o = {}) {
      chk(s);
      const w = String(s).length * 11.3, left = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x;
      if (left < 3 || left + w > 897 || y > anim.vb[1] - 4) issues.push(at + ": chữ tràn " + s);
      for (const b of boxes) if (left < b.x + b.w && b.x < left + w && y - 15 < b.y + b.h && b.y < y + 4) issues.push(at + ": chữ đè ô " + s);
    },
    line() {}, arrow() {}, dot() {},
  };
  const ctx = { g, S, mode, i, m };
  anim.draw(ctx.g, S, mode, i, m);
  if (!S.n || !S.term) issues.push(at + ": thiếu n/term");
}));
console.log("animation:", anim.modes.length, "chế độ,", anim.modes.reduce((s, m) => s + m.steps.length, 0), "bước,", issues.length ? issues : "0 lỗi");
if (issues.length) bad++;
console.log(bad ? "CÒN " + bad + " VẤN ĐỀ" : "ĐẠT");
process.exit(bad ? 1 : 0);

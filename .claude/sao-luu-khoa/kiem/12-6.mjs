// Kiểm bài 12.6: chạy lab (lời giải, code ban đầu, bản sai) và đo hình animation.
import fs from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/12-6-migration-pipeline.html", "utf8");
const lib = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");

/* ---- lab: dùng đúng HARNESS của tc-lab.js và code đã dựng trong trang ---- */
const body = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const harness = body(lib.slice(lib.indexOf("function HARNESS"), lib.indexOf("const bodyOf")).trim());
let cfg;
const labJs = page.slice(page.indexOf("const LAB_START"), page.lastIndexOf("</script>"));
new Function("TC", labJs + "\n;TC.out={start:LAB_START,sol:LAB_SOL}")(globalThis.TCX = { mountLab: o => (cfg = o) });
const { start, sol } = TCX.out;
const src = harness + "\n" + body(cfg.worker.toString());
function run(code) {
  return new Promise(res => {
    class MC { constructor() { this.port1 = {}; this.port2 = { postMessage: () => setImmediate(() => this.port1.onmessage()) }; } }
    let on;
    new Function("MessageChannel", "postMessage", "let onmessage;\n" + src + "\n;this.set(onmessage)")
      .call({ set: f => (on = f) }, MC, res);
    on({ data: code });
  });
}
const bad = [
  ["rollout coi như tức thời", "live = [...live.filter(v => v !== s.to), s.to];", "standby = live[0]; live = [s.to];"],
  ["chỉ giữ hai bản khi rollout chồng nhau", "live = [...live.filter(v => v !== s.to), s.to];", "live = [live[live.length - 1], s.to];"],
  ["done chọn đích rollback là bản cũ nhất", "standby = live[live.length - 2];", "standby = live[0];"],
  ["quên đích rollback", 'if (standby) checks.push([standby, "rollback"]);', ""],
  ["close không làm gì", 'else if (s.type === "close") standby = null;', ""],
  ["chỉ xét cột đọc", "[...reads, ...writes].find", "reads.find"],
  ["bỏ qua default khi kiểm INSERT", "c.notNull && !c.def && !writes", "c.notNull && !writes"],
  ["add NOT NULL không báo lỗi", "if (o.notNull && !o.def) return failed;", ""],
  ["NULL chỉ sinh lúc add, không sinh lại", "if (!c.def && !writes.includes(col)) c.nulls = true;", ";"],
  ["đích rollback cũng sinh NULL", "for (const v of live) {", "for (const v of [...live, ...(standby ? [standby] : [])]) {"],
  ["kiểm bản mới trước", "for (const [version, role] of checks)", "for (const [version, role] of checks.reverse())"],
  ["bản chỉ đọc cũng bị required", "if (!writes.length) continue;                         // không INSERT", ""],
  ["rollout giữ nguyên bản cũ đầu tiên", "[...live.filter(v => v !== s.to), s.to]", "[live[0], s.to]"],
  ["bỏ qua dropNotNull", "c.notNull = false;", ";"],
  ["sửa thẳng plan.columns", "const c = cols.get(o.col);", 'const c = cols.get(o.col); if (o.op === "drop") delete plan.columns[o.col];'],
  ["add không đánh dấu dòng cũ là NULL", "nulls: !o.def });", "nulls: false });"],
  ["backfill lấp mọi cột", 'else if (o.op === "backfill") c.nulls = false;', 'else if (o.op === "backfill") cols.forEach(x => (x.nulls = false));'],
];
let fail = 0;
const score = r => r.fatal ? r.fatal : r.results.filter(x => x.ok).length + "/" + r.results.length;
for (const [name, code, wantAll] of [["lời giải", sol, true], ["code ban đầu", start, false],
  ...bad.map(([n, a, b]) => { if (!sol.includes(a)) throw new Error("không thấy đoạn: " + n); return [n, sol.replace(a, b), false]; })]) {
  const r = await run(code);
  const all = !r.fatal && r.results.every(x => x.ok);
  if (all !== wantAll || r.fatal) fail++;
  console.log((all === wantAll ? "ok  " : "SAI ") + name + ": " + score(r) +
    (wantAll ? "" : " · trượt: " + (r.results || []).map((x, i) => x.ok ? "" : i + 1).filter(Boolean).join(",")));
}

/* ---- animation: vẽ mọi bước bằng g giả, đo ở cỡ chữ khung hẹp (19,5) ---- */
const anim = page.slice(page.indexOf("/* ---------- animation"), page.indexOf("/* ---------- LAB"));
const js = anim.slice(0, anim.lastIndexOf("</script>"));
let opt;
new Function("TC", js)({ stepper: o => (opt = o) });
const F = 19.5, issues = new Set();
const seen = new Map();   // ô cùng chữ mà đổi state thì key phải giữ nguyên (không nháy lại)
for (const [m, M] of opt.modes.entries()) for (const [i, S] of M.steps.entries()) {
  const texts = [], boxes = [], at = `${M.name} b${i + 1}`;
  const wid = (s, bold, mono) => s.length * F * (mono ? 0.6 : bold ? 0.58 : 0.55);
  const tx = (x, y, s, anchor, bold, mono) => {
    const w = wid(s, bold, mono), x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
    if (x0 < 0 || x0 + w > opt.vb[0]) issues.add(`${at}: tràn khung: ${s}`);
    texts.push({ x0, x1: x0 + w, y, s });
  };
  const g = {
    text: (x, y, s, o = {}) => tx(x, y, s, o.anchor, o.weight >= 600, o.mono),
    box(x, y, w, h, o = {}) {
      const id = [m, x, y, o.title].join("|"), was = seen.get(id);
      if (was && was.sub === o.sub && was.state !== o.state && was.key !== o.key) issues.add(`${at}: key đổi theo state: ${o.title}`);
      seen.set(id, { state: o.state, key: o.key, sub: o.sub });
      if (x < 3 || x + w > 897 || y + h > opt.vb[1]) issues.add(`${at}: ô sát mép: ${o.title}`);
      boxes.push({ x, y, w, h });
      for (const [s, bold] of [[o.title, true], [o.sub, false]]) if (s && wid(s, bold, o.mono) > w - 4) issues.add(`${at}: chữ tràn ô ${w}: ${s}`);
      if (o.title && o.sub && h < 56) issues.add(`${at}: ô hai dòng thấp: ${o.title}`);
    },
    line() {}, arrow() {}, dot() {},
  };
  opt.draw(g, S, M, i, m);
  for (const [a, t] of texts.entries()) {
    for (const u of texts.slice(a + 1)) if (Math.abs(t.y - u.y) < 30 && t.x0 < u.x1 && u.x0 < t.x1) issues.add(`${at}: chữ đè chữ: ${t.s} / ${u.s}`);
    for (const b of boxes) if (t.x0 < b.x + b.w && b.x < t.x1 && t.y + 5 > b.y && t.y - F * 0.8 < b.y + b.h) issues.add(`${at}: chữ đè ô: ${t.s}`);
  }
}
console.log("animation:", opt.modes.length, "chế độ,", opt.modes.reduce((s, m) => s + m.steps.length, 0), "bước;", issues.size, "lỗi hình");
for (const x of issues) console.log("  " + x);

/* ---- số liệu rollout: 100 request/s, chia đều pod Ready (lịch bài 12.1) ---- */
const phases = [[5, 0], [5, 3], [2, 3], [2, 6]];   // [V1 Ready, V2 Ready] mỗi 30 giây
const e1 = phases.reduce((s, [a, b]) => s + 3000 * a / (a + b), 0), e2 = 12000 - e1;
console.log("đơn hỏng: chạy trước", e1, "· chạy sau", e2);
if (e1 !== 6825 || e2 !== 5175) fail++;
process.exit(fail || issues.size ? 1 : 0);

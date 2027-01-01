import fs from "fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/7-3-backfill-theo-lo.html", "utf8").replace(/\r\n/g, "\n");
const tclab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const scripts = [...page.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map(m => m[1]);
let OPT; new Function("TC", scripts[1])({ mountLab: o => (OPT = o) });
const HARNESS = new Function("return " + tclab.slice(tclab.indexOf("function HARNESS"), tclab.indexOf("const bodyOf")))();
const bodyOf = f => { const s = f.toString(); return s.slice(s.indexOf("{") + 1, s.lastIndexOf("}")); };
const SRC = bodyOf(HARNESS) + "\n" + bodyOf(OPT.worker);
const run = code => new Promise(res => {
  globalThis.postMessage = res;
  new Function(SRC)();
  globalThis.onmessage({ data: code });
});

const SOL = OPT.solution;
const sub = (a, b) => { if (!SOL.includes(a)) throw new Error("không thấy đoạn: " + a); return SOL.replace(a, () => b); };
const WAIT = `    while (true) {
      const lag = await db.lag();
      if (lag !== null && lag <= opt.maxLag) break;
      await sleep(100);
    }`;

// lời giải đúng thứ hai, viết theo kiểu khác
const SOL2 = `async function backfill(db, opt) {
  let size = opt.batch;
  let last = await db.tx(t => t.checkpoint());
  for (;;) {
    let lag = await db.lag();
    while (lag == null || lag > opt.maxLag) { await sleep(500); lag = await db.lag(); }
    const t0 = now();
    const hi = await db.tx(async t => {
      const rows = await t.select({ gt: last, limit: size });
      if (rows.length === 0) return null;
      for (const r of rows) {
        if (r.locale !== null) continue;
        const v = guessLocale(r.country);
        await t.update({ gt: r.id - 1, lte: r.id, where: x => x.locale == null, set: () => ({ locale: v }) });
      }
      const end = rows.at(-1).id;
      await t.saveCheckpoint(end);
      return end;
    });
    if (hi === null) break;
    last = hi;
    const ms = Math.max(1, now() - t0);
    const next = Math.round(size * opt.targetMs / ms);
    size = Math.min(opt.maxBatch, Math.max(opt.minBatch, Math.min(next, size * 2)));
    await sleep(20);
  }
}`;

const BAD = {
  "không IS NULL": sub("where: row => row.locale === null", "where: row => true"),
  "lọc null ở JS, UPDATE vô điều kiện": sub(`      await t.update({
        gt: last,
        lte: hi,
        where: row => row.locale === null,
        set: row => ({ locale: guessLocale(row.country) }),
      });`, `      for (const r of rows) if (r.locale === null) await t.update({ gt: r.id - 1, lte: r.id, set: () => ({ locale: guessLocale(r.country) }) });`),
  "bước id cố định, dừng khi 0 dòng": sub("const hi = rows[rows.length - 1].id;", "const hi = last + size;").replace("await t.saveCheckpoint(hi);\n      return false;", "await t.saveCheckpoint(hi);\n      return false;").replace("if (!rows.length) return true;", "").replace("await t.update({", "const n = await t.update({").replace("return false;", "return n === 0;").replace("const rows = await t.select({ gt: last, limit: size });", ""),
  "dừng khi sửa 0 dòng": sub("await t.update({", "const n = await t.update({").replace("return false;", "return n === 0;"),
  "lưu điểm dừng trước, transaction riêng": sub("const hi = rows[rows.length - 1].id;", "const hi = rows[rows.length - 1].id;\n      await db.tx(u => u.saveCheckpoint(hi));").replace("      await t.saveCheckpoint(hi);\n", ""),
  "không lưu điểm dừng": sub("await t.saveCheckpoint(hi);", "mem = hi;").replace("const last = await t.checkpoint();", "const last = mem;").replace("let size = opt.batch;", "let size = opt.batch;\n  let mem = 0;"),
  "điểm dừng = id đầu lô + limit": sub("await t.saveCheckpoint(hi);", "await t.saveCheckpoint(last + size);"),
  "điểm dừng vượt một lô": sub("await t.saveCheckpoint(hi);", "await t.saveCheckpoint(hi + size);"),
  "if thay vì while khi chờ replica": sub(WAIT, `    { const lag = await db.lag(); if (lag === null || lag > opt.maxLag) await sleep(500); }`),
  "null coi là ổn": sub("if (lag !== null && lag <= opt.maxLag) break;", "if (lag <= opt.maxLag) break;"),
  "chỉ kiểm lag một lần đầu": sub(WAIT, "").replace("let size = opt.batch;", "let size = opt.batch;\n  while (true) { const lag = await db.lag(); if (lag !== null && lag <= opt.maxLag) break; await sleep(100); }"),
  "sleep trong transaction": sub("await t.saveCheckpoint(hi);", "await t.saveCheckpoint(hi);\n      await sleep(50);"),
  "chờ replica bên trong transaction": sub(WAIT, "").replace("const last = await t.checkpoint();", "while (true) { const lag = await db.lag(); if (lag !== null && lag <= opt.maxLag) break; await sleep(100); }\n      const last = await t.checkpoint();"),
  "không bao giờ tăng cỡ lô": sub("else if (took < opt.targetMs / 2) size = Math.min(opt.maxBatch, size * 2);", ""),
  "không bao giờ giảm cỡ lô": sub("if (took > opt.targetMs) size = Math.max(opt.minBatch, Math.floor(size / 2));\n    else ", ""),
  "không sàn": sub("Math.max(opt.minBatch, Math.floor(size / 2))", "Math.max(1, Math.floor(size / 2))"),
  "không trần": sub("Math.min(opt.maxBatch, size * 2)", "size * 2"),
  "dừng khi lô ngắn hơn limit, trước khi sửa": sub("if (!rows.length) return true;", "if (rows.length < size) return true;"),
  "select không dùng điểm dừng": sub("select({ gt: last, limit: size })", "select({ gt: 0, limit: size })"),
  "tính giá trị từ bản đọc cũ, có where IS NULL nhưng where đặt ở JS": sub("where: row => row.locale === null,", "where: row => rows.find(x => x.id === row.id).locale === null,"),
  "bỏ qua lô đầu khi chạy lại (checkpoint + 1)": sub("const last = await t.checkpoint();", "let last = await t.checkpoint(); if (last) last += 3;"),
};
Object.assign(BAD, {
  "lag < maxLag": sub("lag <= opt.maxLag", "lag < opt.maxLag"),
  "ngưỡng lag ghi cứng 10": sub("lag <= opt.maxLag", "lag <= 10"),
  "bắt đầu từ minBatch": sub("let size = opt.batch;", "let size = opt.minBatch;"),
  "bắt đầu từ maxBatch": sub("let size = opt.batch;", "let size = opt.maxBatch;"),
  "đo giờ từ trước khi chờ replica": sub("const start = now();", "").replace("// 1. Chờ replica.", "const start = now();\n    // 1. Chờ replica."),
});
const t0 = Date.now();
let fail = 0;
for (const [name, code, want] of [["LỜI GIẢI", SOL, 1], ["LỜI GIẢI 2", SOL2, 1], ["CODE BAN ĐẦU", OPT.start, 0], ...Object.entries(BAD).map(([n, c]) => [n, c, 0])]) {
  const t = Date.now();
  const r = await run(code);
  if (r.fatal) { console.log(name, "FATAL", r.fatal); fail++; continue; }
  const bad = r.results.map((x, i) => [x, i + 1]).filter(([x]) => !x.ok);
  const good = want ? bad.length === 0 : bad.length > 0;
  if (!good) fail++;
  console.log(good ? "ok " : "SAI", name, `${r.results.length - bad.length}/${r.results.length}`, `${Date.now() - t}ms`, "trượt:", bad.map(([, i]) => i).join(","), want && bad.length ? bad.map(([x]) => x.name + ": " + x.msg).join(" | ") : bad[0] ? "· " + bad[0][0].msg.slice(0, 110) : "");
}
console.log("sai kỳ vọng:", fail, "tổng", Date.now() - t0, "ms");

/* ---- animation: chạy draw cho mọi chế độ, mọi bước với g giả ---- */
let A; new Function("TC", "document", scripts[0])({ stepper: o => (A = o) }, {});
let probs = [], n = 0;
const W = (s, size, mono, bold) => String(s).length * size * (mono ? 0.6 : bold ? 0.58 : 0.55);
const big = s => Math.max(s, 19.5);   // cỡ phóng to ở khung hẹp
A.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  n++; const at = `${M.name} b${i + 1}`;
  const texts = [], boxes = [], arrows = [];
  const text = (x, y, s, o = {}) => { const sz = big(o.size || 16), w = W(s, sz, o.mono, o.weight >= 600); const x0 = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x; if (x0 < 0 || x0 + w > 900 || y > A.vb[1]) probs.push(`${at}: chữ ra ngoài "${s}" ${x0.toFixed(0)}..${(x0 + w).toFixed(0)}`); texts.push([x0, x0 + w, y, s]); };
  const g = {
    text,
    box(x, y, w, h, o = {}) {
      boxes.push([x, y, w, h, o.title]);
      if (x < 0 || x + w > 900 || y + h > A.vb[1]) probs.push(`${at}: ô ra ngoài ${o.title}`);
      if (o.title && o.sub && h < 56) probs.push(`${at}: ô hai dòng thấp ${o.title}`);
      const room = w - (o.center ? 4 : 28);
      for (const [s, sz, b] of [[o.title, o.ts || 16, 1], [o.sub, o.ss || 13.5, 0]]) if (s && W(s, big(sz), o.mono, b) > room) probs.push(`${at}: chữ tràn ô "${s}" ${W(s, big(sz), o.mono, b).toFixed(0)}>${room}`);
    },
    line() {}, dot() {},
    arrow(a, b, lab) { arrows.push([a, b]); if (lab) text((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10, lab, { anchor: "middle", size: 15, weight: 700 }); },
  };
  try { A.draw(g, S, M, i, m); } catch (e) { probs.push(`${at}: ${e.message}`); }
  for (let a = 0; a < texts.length; a++) for (let b = a + 1; b < texts.length; b++) { const p = texts[a], q = texts[b]; if (Math.abs(p[2] - q[2]) < 18 && p[0] < q[1] && q[0] < p[1]) probs.push(`${at}: chữ đè "${p[3]}" / "${q[3]}"`); }
  for (const [p, q] of arrows) for (const [x, y, w, h, title] of boxes) for (let k = 1; k < 50; k++) { const px = p[0] + (q[0] - p[0]) * k / 50, py = p[1] + (q[1] - p[1]) * k / 50; if (px > x + 1 && px < x + w - 1 && py > y + 1 && py < y + h - 1) { probs.push(`${at}: mũi tên xuyên ô "${title}"`); break; } }
  if (!S.n) probs.push(at + ": thiếu n");
}));
console.log("animation:", n, "bước,", probs.length, "vấn đề"); console.log([...new Set(probs)].join("\n"));
process.exit(fail || probs.length ? 1 : 0);

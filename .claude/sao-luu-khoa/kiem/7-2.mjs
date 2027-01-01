// Kiểm lab và bố cục animation của bài 7.2 (không cần trình duyệt)
import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad/";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/";
const src = fs.readFileSync(S + "bai/7-2.txt", "utf8").replace(/\r\n/g, "\n");
const parts = src.split(/^===(\w+)\n/m), M = {};
for (let i = 1; i < parts.length; i += 2) M[parts[i]] = parts[i + 1];

// dùng đúng HARNESS của tc-lab.js
const lab = fs.readFileSync(KH + "assets/tc-lab.js", "utf8");
const h = lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf"));
const harness = h.slice(h.indexOf("{") + 1, h.lastIndexOf("}"));
const worker = (code) => new Promise(res => {
  let onmessage;
  const fn = new Function("postMessage", "setH", harness.replace("onmessage = async", "const __on = async") + "\n" + M.worker + "\nsetH(__on);");
  fn(res, f => (onmessage = f));
  onmessage({ data: code });
});

const sol = M.sol;
const rep = (a, b) => { if (!sol.includes(a)) throw new Error("không tìm thấy đoạn: " + a); return sol.replace(a, () => b); };
const SET = "await conn.query(`SET LOCAL lock_timeout = '${lockTimeoutMs}ms'`);";
const SLEEP = "await sleep(random() * Math.min(capMs, baseMs * 2 ** (attempt - 1)));";
const bad = {
  "không đặt lock_timeout": rep(SET, ""),
  "SET LOCAL trước BEGIN": rep('await conn.query("BEGIN");\n        ' + SET, SET + '\n        await conn.query("BEGIN");'),
  "timeout chỉ ở lần đầu": rep(SET, "if (attempt === 1) " + SET),
  "không ROLLBACK": rep('await conn.query("ROLLBACK");', ""),
  "không ngủ": rep(SLEEP, ""),
  "ngủ cố định": rep(SLEEP, "await sleep(1000);"),
  "không jitter": rep("random() * ", ""),
  "không trần": rep("Math.min(capMs, baseMs * 2 ** (attempt - 1))", "(baseMs * 2 ** (attempt - 1))"),
  "số mũ lệch 1": rep("2 ** (attempt - 1)", "2 ** attempt"),
  "thử lại mọi lỗi": rep('err.code !== "55P03" || ', ""),
  "nuốt lỗi cuối": rep("attempt >= maxAttempts) throw err;", "attempt >= maxAttempts) { if (err.code !== \"55P03\") throw err; tries.push(attempt); break; }\n        if (err.code !== \"55P03\") throw err;"),
  "thừa một lần thử": rep("attempt >= maxAttempts", "attempt > maxAttempts"),
  "ngủ sau lần cuối": rep("if (err.code !== \"55P03\" || attempt >= maxAttempts) throw err;", "if (err.code !== \"55P03\") throw err;\n        if (attempt >= maxAttempts) { await sleep(1000); throw err; }"),
  "SET bằng db.query (khác kết nối)": rep(SET, "await db.query(`SET lock_timeout = '${lockTimeoutMs}ms'`);"),
  "SET cấp phiên, không RESET": rep("SET LOCAL lock_timeout", "SET lock_timeout"),
  "quên release": rep("conn.release();", ""),
  "đếm lần thử dùng chung": rep("const tries = [];", "const tries = []; let used = 0;").replace("attempt >= maxAttempts", "++used >= maxAttempts"),
  "gộp mọi câu một transaction": `async function migrate(db, steps, o) {
    if (!steps.length) return [];
    for (let a = 1; ; a++) { const c = await db.connect();
      try { await c.query("BEGIN"); await c.query("SET LOCAL lock_timeout = '" + o.lockTimeoutMs + "ms'");
        for (const s of steps) await c.query(s); await c.query("COMMIT"); return steps.map(() => a);
      } catch (e) { await c.query("ROLLBACK"); if (e.code !== "55P03" || a >= o.maxAttempts) throw e; } finally { c.release(); }
      await sleep(random() * Math.min(o.capMs, o.baseMs * 2 ** (a - 1))); } }`,
  "chạy lại cả danh sách": `async function migrate(db, steps, o) {
    for (let a = 1; ; a++) { try { const out = [];
        for (const s of steps) { const c = await db.connect();
          try { await c.query("BEGIN"); await c.query("SET LOCAL lock_timeout = '" + o.lockTimeoutMs + "ms'"); await c.query(s); await c.query("COMMIT"); out.push(a); }
          catch (e) { await c.query("ROLLBACK"); throw e; } finally { c.release(); } }
        return out;
      } catch (e) { if (e.code !== "55P03" || a >= o.maxAttempts) throw e; }
      await sleep(random() * Math.min(o.capMs, o.baseMs * 2 ** (a - 1))); } }`,
  "ngủ trong catch, chưa trả kết nối": rep(SLEEP, "").replace('if (err.code !== "55P03" || attempt >= maxAttempts) throw err;', () => 'if (err.code !== "55P03" || attempt >= maxAttempts) throw err;\n        ' + SLEEP),
  "một kết nối cho mọi lần thử": rep("    for (let attempt = 1; ; attempt++) {\n      const conn = await db.connect();", "    const conn = await db.connect();\n    try { for (let attempt = 1; ; attempt++) {").replace("      } finally {\n        conn.release();\n      }", "      }").replace("      await sleep(random() * Math.min(capMs, baseMs * 2 ** (attempt - 1)));\n    }", () => "      " + SLEEP + "\n    } } finally { conn.release(); }"),
  "lock_timeout tính bằng giây thiếu đơn vị": rep("'${lockTimeoutMs}ms'", "'${lockTimeoutMs / 1000}'"),
};

let failed = 0;
const uf = rep("'${lockTimeoutMs}ms'", "'${lockTimeoutMs / 1000}s'");
for (const [name, code, want] of [["LỜI GIẢI viết bằng giây", uf, true], ["LỜI GIẢI", sol, true], ["CODE BAN ĐẦU", M.start, false], ...Object.entries(bad).map(([n, c]) => [n, c, false])]) {
  const t0 = Date.now();
  const r = await worker(code);
  if (r.fatal) { console.log(name, "FATAL", r.fatal); failed++; continue; }
  const miss = r.results.filter(x => !x.ok);
  const pass = miss.length === 0;
  if (pass !== want) failed++;
  console.log(`${pass === want ? "ok " : "SAI"} ${name}: qua ${r.results.length - miss.length}/${r.results.length} (${Date.now() - t0} ms)` +
    (miss.length ? " · trượt " + miss.map(x => r.results.indexOf(x) + 1).join(",") : ""));
  if (want && !pass) miss.forEach(x => console.log("   ", x.name, "→", x.msg, x.meta));
  if (name === "CODE BAN ĐẦU" || name === "LỜI GIẢI") console.log("    bài 1:", r.results[0].meta, r.results[0].msg || "");
}

// ---------- animation: vẽ mọi bước bằng g giả, kiểm chữ và ô ----------
let opt;
new Function("TC", "const T = (t, c) => [t, c];\n" + M.anim)({ stepper: o => (opt = o) });
const issues = [];
const width = (s, size, bold, mono) => [...s].length * (mono ? 0.6 : bold ? 0.58 : 0.55) * Math.max(19.5, size);
opt.modes.forEach((mode, m) => mode.steps.forEach((st, i) => {
  const at = `chế độ ${m + 1} bước ${i + 1}`, boxes = [], texts = [];
  const add = (x, y, s, size, bold, mono, anchor, where) => {
    const w = width(s, size, bold, mono), fs = Math.max(19.5, size);
    const x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
    if (x0 < 0 || x0 + w > 900 || y > opt.vb[1] || y - fs < 0) issues.push(`${at}: chữ ra ngoài khung: ${s}`);
    if (where) texts.push({ s, x0, x1: x0 + w, y0: y - fs * 0.8, y1: y + fs * 0.2 });
  };
  const g = {
    text: (x, y, s, o = {}) => add(x, y, String(s), o.size || 16, o.weight >= 700, o.mono, o.anchor, true),
    box(x, y, w, h, o = {}) {
      boxes.push({ x, y, w, h, t: o.title });
      if (x < 0 || x + w > 900 || y + h > opt.vb[1]) issues.push(`${at}: ô ra ngoài khung: ${o.title}`);
      if (o.title && o.sub && h < 56) issues.push(`${at}: ô hai dòng thấp: ${o.title}`);
      for (const [s, bold] of [[o.title, true], [o.sub, false]]) if (s && width(s, 15, bold, o.mono) > (o.center ? w - 4 : w - 28)) issues.push(`${at}: chữ tràn ô ${w}: ${s}`);
      if (o.key && /(hl|ok|bad|warn|ghost)$/.test(o.key) && o.state && o.key.endsWith(o.state) && !String(o.title).endsWith(o.state)) issues.push(`${at}: key chứa trạng thái: ${o.key}`);
    },
    line() {}, dot() {},
    arrow(a, b, label, o = {}) { if (label) add(o.lx ?? (a[0] + b[0]) / 2, o.ly ?? (a[1] + b[1]) / 2 - 10, label, 15, true, false, "middle", true); },
  };
  opt.draw(g, st, mode, i, m);
  const hit = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
  const R = b => ({ x0: b.x, x1: b.x + b.w, y0: b.y, y1: b.y + b.h });
  boxes.forEach((a, k) => boxes.slice(k + 1).forEach(b => { if (hit(R(a), R(b))) issues.push(`${at}: ô đè ô: ${a.t} / ${b.t}`); }));
  texts.forEach((a, k) => {
    texts.slice(k + 1).forEach(b => { if (hit(a, b)) issues.push(`${at}: chữ đè chữ: ${a.s} / ${b.s}`); });
    boxes.forEach(b => { if (hit(a, R(b))) issues.push(`${at}: chữ đè ô: ${a.s} / ${b.t}`); });
  });
}));
console.log(issues.length ? [...new Set(issues)].join("\n") : "animation: không thấy lỗi bố cục (ước lượng)", "· số bước:", opt.modes.map(x => x.steps.length).join("+"));
console.log(failed ? `\n${failed} trường hợp KHÔNG như mong đợi` : "\nTẤT CẢ ĐÚNG NHƯ MONG ĐỢI");
process.exit(failed || issues.length ? 1 : 0);

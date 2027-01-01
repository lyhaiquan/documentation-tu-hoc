// Kiểm lab bài 17.2: node 17-2.mjs  (đọc thẳng file nguồn)
import fs from "fs";
const SP = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(SP + "/bai/17-2.txt", "utf8").replace(/\r/g, "");
const sec = n => { const a = src.indexOf("\n===" + n + "\n") + n.length + 5; const b = src.indexOf("\n===", a); return src.slice(a, b < 0 ? src.length : b); };
const sol = sec("sol"), start = sec("start"), worker = sec("worker");
const HARNESS = `const ok=(c,m)=>{if(!c)throw {fail:m}};
const load=(code,names)=>{const got=new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();names.forEach(n=>{if(!got[n])throw new Error("thiếu "+n)});return got;};\n`;
const { makeEnv, TESTS, metaOf } = new Function(HARNESS + worker + "\nreturn {makeEnv,TESTS,metaOf};")();
const run = code => TESTS.map(T => { try { T.run(makeEnv(code)); return { n: T.name, ok: true, m: metaOf() }; } catch (x) { return { n: T.name, ok: false, m: x.fail || x.message }; } });
const must = (s, a, b) => { if (!s.includes(a)) throw new Error("không tìm thấy đoạn để sửa: " + a); return s.replace(a, b); };
const BAD = {
  "quá hạn là đóng cả kết nối": s => must(s, 'p.done = true; cb(new Error("timeout")); }', 'p.done = true; cb(new Error("timeout")); drop(s, c); }'),
  "quá hạn thì rút lệnh khỏi hàng": s => must(s, 'p.done = true; cb(new Error("timeout")); }', 'p.done = true; c.pending.splice(c.pending.indexOf(p), 1); cb(new Error("timeout")); }'),
  "không bao giờ đóng kết nối chết": s => must(s, "function watch(s, c) { c.quiet = env.setTimer(() => drop(s, c), opt.silentMs); }", "function watch(s, c) {}"),
  "đồng hồ im lặng đặt lại mỗi lần gửi": s => must(s, "if (c.pending.length === 1) watch(s, c);", "env.clearTimer(c.quiet); watch(s, c);"),
  "nhận trả lời không đặt lại đồng hồ": s => must(s, "env.clearTimer(c.quiet); c.quiet = null;\n        if (c.pending.length) watch(s, c);", "if (!c.pending.length) env.clearTimer(c.quiet);"),
  "hạn quay số theo từng kết nối": s => must(s, "while (dialing < opt.maxDialing && queue.length)", "while (queue.length)"),
  "quay hỏng không trả chỗ": s => must(s, "if (!c.open) { dialing--; fails++; }", "if (!c.open) { fails++; }"),
  "không đặt lại số lần hỏng": s => must(s, "dialing--; fails = 0; pump();", "dialing--; pump();"),
  "backoff riêng từng ô": s => { s = must(s, "if (!c.open) { dialing--; fails++; }", "if (!c.open) { dialing--; s.f = (s.f || 0) + 1; }"); s = must(s, "2 ** fails", "2 ** (s.f || 0)"); return must(s, "dialing--; fails = 0; pump();", "dialing--; s.f = 0; pump();"); },
  "không có trần backoff": s => must(s, "Math.min(opt.capMs, opt.baseMs * 2 ** fails)", "opt.baseMs * 2 ** fails"),
  "không chờ backoff": s => must(s, "env.random() * Math.min", "0.5 + 0 * Math.min"),
  "jitter cố định một nửa (bỏ ngẫu nhiên)": s => must(s, "env.random() * Math.min", "0.5 * Math.min"),
  "không có connectMs": s => must(s, "c.connectTimer = env.setTimer(() => drop(s, c), opt.connectMs);", ""),
  "lệnh quá hạn không tính vào maxPending": s => must(s, "if (c.pending.length >= opt.maxPending)", "if (c.pending.filter(p => !p.done).length >= opt.maxPending)"),
  "không chặn hàng chờ": s => must(s, 'return cb(new Error("overloaded"));', "{}"),
  "luôn dùng kết nối đầu tiên": s => must(s, "x.conn.pending.length < s.conn.pending.length", "false"),
  "đóng mà không báo lệnh đang chờ": s => must(s, 'for (const p of c.pending.splice(0)) if (!p.done) { p.done = true; env.clearTimer(p.timer); p.cb(new Error("closed")); }', ""),
  "đóng thì báo cả lệnh đã quá hạn": s => must(s, "for (const p of c.pending.splice(0)) if (!p.done) {", "for (const p of c.pending.splice(0)) {"),
  "không bỏ qua onOpen của socket đã bỏ": s => must(s, "onOpen() {\n        if (c.dead) return;", "onOpen() {"),
};
let fail = 0; const t0 = Date.now();
const a = run(sol); const ms = Date.now() - t0;
console.log("LỜI GIẢI", a.filter(r => r.ok).length + "/" + a.length, ms + " ms"); a.forEach(r => { if (!r.ok) { fail++; console.log("   ✕", r.n, "|", r.m); } }); a.slice(-2).forEach(r => console.log("   ", r.m));
const b = run(start); console.log("CODE BAN ĐẦU qua", b.filter(r => r.ok).length + "/" + b.length); b.forEach(r => console.log("   ", r.ok ? "✓" : "✕", r.n, r.ok ? "" : "| " + r.m)); if (b.every(r => r.ok)) fail++;
for (const [name, f] of Object.entries(BAD)) { const t = Date.now(); const r = run(f(sol)); const bad = r.map((x, i) => x.ok ? 0 : i + 1).filter(Boolean); console.log(bad.length ? "trượt" : "LỌT  ", name, "→ bài", bad.join(","), Date.now() - t + " ms"); if (!bad.length) fail++; }
if (ms > 3000) { console.log("lời giải chạy quá lâu"); fail++; }
console.log(fail ? "CÓ " + fail + " LỖI" : "ĐẠT"); process.exit(fail ? 1 : 0);

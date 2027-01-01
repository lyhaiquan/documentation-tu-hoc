// Kiểm bài 11.8: lab (nạp từ trang đã dựng, HARNESS thật), mọi bước animation (g giả), số trong bài so với bao.js
import fs from "fs";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const html = fs.readFileSync(KH + "/bai/11-8-connection-storm.html", "utf8");
const body = f => { const s = f.toString(); return s.slice(s.indexOf("{") + 1, s.lastIndexOf("}")); };
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const harness = lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf")).trim();
let cfg;
new Function("TC", html.split("<script>").pop().split("</script>")[0])({ mountLab: o => (cfg = o) });
const src = body(new Function("return (" + harness + ")")()) + "\n" + body(cfg.worker);
const run = code => new Promise((res, rej) => {
  const h = new Function("postMessage", "MessageChannel", "let onmessage;\n" + src + "\n;return onmessage;")(res, MessageChannel);
  h({ data: code }).catch(rej);
});
const sol = cfg.solution;
const sub = (a, b, from = sol) => { if (!from.includes(a)) throw new Error("không thấy đoạn: " + a); return from.replace(a, () => b); };
const MUT = {
  "nối ngay sau khi rớt ổn": sub("window = spread;                      // cả đám vừa rớt cùng lúc", "window = 0;"),
  "đặt lại backoff ngay khi mở": sub("openedAt = env.now();", "openedAt = env.now(); fails = 0;"),
  "mốc mở dùng chung giữa các socket": sub("    let openedAt = null;                    // riêng cho TỪNG socket\n", "", sub("let fails = 0, serverSpread = null;", "let fails = 0, serverSpread = null, openedAt = null;")),
  "ổn là > thay vì >=": sub(">= opt.stableMs", "> opt.stableMs"),
  "rớt sớm chỉ dùng backoff": sub("openedAt !== null ? spread : info.spreadMs ?? 0", "info.spreadMs ?? 0"),
  "gợi ý lúc đóng bị nhớ lại": sub("const spread = info.spreadMs ?? serverSpread ?? opt.spreadMs;", "const spread = (serverSpread = info.spreadMs ?? serverSpread) ?? opt.spreadMs;"),
  "bỏ qua welcome": sub("serverSpread = welcome?.spreadMs ?? serverSpread;", ""),
  "welcome thiếu số thì xóa số cũ": sub("serverSpread = welcome?.spreadMs ?? serverSpread;", "serverSpread = welcome?.spreadMs ?? null;"),
  "một số random dùng mãi": sub("env.random() * window", "(R ??= env.random()) * window", sub("let fails = 0, serverSpread = null;", "let fails = 0, serverSpread = null, R;")),
  "jitter nửa (equal)": sub("env.random() * window", "window / 2 + env.random() * window / 2"),
  "afterMs thay cho jitter": sub("(info.afterMs ?? 0) + env.random() * window", "info.afterMs ?? env.random() * window"),
  "hẹn cả ở onError": sub("onError() {},", "onError() { if (sock === me) schedule(openedAt, {}); },"),
  "không trần cap": sub("Math.min(opt.capMs, opt.baseMs * 2 ** (fails - 1))", "opt.baseMs * 2 ** (fails - 1)"),
  "số mũ lệch một": sub("2 ** (fails - 1)", "2 ** fails"),
  "start() hai lần hai vòng": sub("if (running) return;                  // chỉ một vòng nối", ""),
  "stop() không hủy hẹn giờ": sub("if (timer !== null) env.clearTimer(timer);", ""),
  "không lọc socket cũ ở onClose": sub("if (sock !== me) return;\n        sock = null;", "if (!running) return;\n        sock = null;"),
  "start() lại không đặt lại backoff": sub("      fails = 0;\n      connect();", "      connect();"),
  "start() không nối ngay": sub("fails = 0;\n      connect();", "fails = 0;\n      timer = env.setTimer(connect, env.random() * opt.spreadMs);"),
  "xô không trần": sub("Math.min(opt.burst, tokens + (now - last) * opt.ratePerSec / 1000)", "tokens + (now - last) * opt.ratePerSec / 1000"),
  "nạp token nguyên (mất phần lẻ)": sub("(now - last) * opt.ratePerSec / 1000", "Math.floor((now - last) * opt.ratePerSec / 1000)"),
  "đầy chỗ vẫn mất token": sub("if (inflight >= opt.maxInflight || tokens < 1 - 1e-9)", "const had = tokens >= 1 - 1e-9; if (had) tokens -= 1;\n      if (inflight >= opt.maxInflight || !had)").replace("      tokens -= 1;\n      inflight++;", "      inflight++;"),
  "done() trả nhiều lần": sub("if (finished) return;", ""),
  "không có trần đang dở": sub("inflight >= opt.maxInflight || ", ""),
  "drain đóng một lượt": sub("i * opt.overMs / conns.length", "0"),
  "drain không gợi ý": sub("c.close({ spreadMs: opt.spreadMs })", "c.close()"),
  "drain cách nhau overMs": sub("i * opt.overMs / conns.length", "i * opt.overMs"),
  "drain theo lô 10 giây": sub("i * opt.overMs / conns.length", "Math.floor(i * 2 / conns.length) * opt.overMs / 2"),
};
let fail = 0; const T0 = Date.now();
for (const [name, code, want] of [["lời giải", sol, true], ["code ban đầu", cfg.start, false], ...Object.entries(MUT).map(([n, c]) => [n, c, false])]) {
  const t = Date.now(); const d = await run(code);
  if (d.fatal) { console.log(name, d.fatal); fail++; continue; }
  const bad = d.results.map((r, i) => r.ok ? null : i + 1).filter(Boolean);
  const good = want ? !bad.length : bad.length > 0;
  if (!good) fail++;
  console.log(good ? "OK " : "SAI", name, "→ trượt:", bad.join(",") || "không", `(${Date.now() - t} ms)`);
  if (want) d.results.forEach((r, i) => console.log("    ", i + 1, r.name, r.ok ? r.meta || "" : r.msg));
}
console.log("tổng", Date.now() - T0, "ms; ntests", cfg.ntests, "sai", fail);

/* lời giải không được phập phù: chạy bài mô phỏng với nhiều seed */
for (let s = 1; s <= 25; s++) {
  const w = sub("let seed = 7;", `let seed = ${s};`, src);
  const d = await new Promise(res => { const h = new Function("postMessage", "MessageChannel", "let onmessage;\n" + w + "\n;return onmessage;")(res, MessageChannel); h({ data: sol }); });
  const bad = d.results.filter(r => !r.ok);
  if (bad.length) { console.log("seed", s, bad.map(r => r.name + " " + r.msg)); fail++; }
}
console.log("25 seed: xong");

/* animation */
const anim = html.split("<script>").slice(-2)[0].split("</script>")[0];
let opt; new Function("TC", anim)({ stepper: o => (opt = o) });
const problems = [];
opt.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const at = `${M.name} bước ${i + 1}`, boxes = [];
  const num = (...a) => a.forEach(v => { if (!Number.isFinite(v)) problems.push(at + ": toạ độ NaN"); });
  const g = {
    box(x, y, w, h, o = {}) { num(x, y, w, h); boxes.push([x, y, w, h]); if (x < 3 || x + w > 897 || y + h > opt.vb[1]) problems.push(at + " ô ra mép " + o.title);
      if (o.sub && h < 56) problems.push(at + " ô hai dòng thấp");
      for (const [s, k] of [[o.title, 11.3], [o.sub, 10.7]]) if (s && String(s).length * k > w - 4) problems.push(at + " chữ tràn ô: " + s); },
    text(x, y, s, o = {}) { num(x, y); const k = (o.size || 16) >= 25 ? (o.size * 0.6) : (o.weight >= 600 ? 11.3 : 10.7); const w = String(s).length * k; const l = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x; if (l < 0 || l + w > 900 || y > opt.vb[1]) problems.push(at + " chữ tràn khung: " + s); },
    line(a, b) { num(...a, ...b); }, arrow(a, b, label) { num(...a, ...b); if (label && label.length * 11.3 > 640) problems.push(at + " nhãn mũi tên dài: " + label); }, dot() {},
  };
  const seqText = g.text;
  try { opt.draw(g, S, M, i, m); } catch (e) { problems.push(at + ": " + e.message); }
  if (!S.n) problems.push(at + " thiếu n");
}));
console.log("animation:", opt.modes.length, "chế độ", problems.length ? problems.join("\n") : "ổn");
if (problems.length) fail++;

/* số trong bài và animation phải khớp bao.js */
const un = s => s.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const pres = [...html.split("<script")[0].matchAll(/<pre>([\s\S]*?)<\/pre>/g)].map(m => un(m[1]));
const baoSrc = pres.find(p => p.startsWith("// bao.js"));
const m = { exports: {} }; new Function("module", "require", "process", baoSrc)(m, undefined, { argv: [] });
const KQ = new Function(anim.slice(anim.indexOf("const KQ"), anim.indexOf("const vn")) + "return KQ;")();
const R = {};
for (const k of ["ngay", "backoff", "rai", "cua", "cua2000", "cahai"]) R[k] = m.exports(k);
for (const [k, v] of Object.entries(KQ)) for (const [a, b] of [["xong", "xong"], ["phi", "phi"], ["tc", "tu_choi"], ["cho", "cho"]]) {
  const got = R[k].dong.map(r => +r[b].toFixed(1));
  if (JSON.stringify(got) !== JSON.stringify(v[a])) { console.log("lệch", k, a, got.join()); fail++; }
}
let rows = 0;
for (const p of pres) {
  const k = (p.match(/^che_do=(\w+)/) || [])[1]; if (!k || !p.includes("thu_noi")) continue;
  for (const l of p.split("\n")) {
    const x = l.match(/^\s*(\d+)-(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+([\d.]+) s\s+da_noi=(\d+)/); if (!x) continue;
    const i = x[1] / 10, r = R[k].dong[i], tong = R[k].dong.slice(0, i + 1).reduce((s, q) => s + q.xong, 0);
    const want = [r.thu, r.xong, r.phi, r.tu_choi, +r.cho.toFixed(1), tong].join(), got = [x[3], x[4], x[5], x[6], x[7], x[8]].map(Number).join();
    rows++; if (want !== got) { console.log("lệch chữ", k, l, want); fail++; }
  }
}
console.log("dòng output trong bài đã đối chiếu:", rows, "| từ chối tổng (cua):", R.cua.dong.reduce((s, r) => s + r.tu_choi, 0), R.cua.t_het, "| cahai:", R.cahai.xong, R.cahai.t_het);
console.log("html chữ (không kể code):", html.split("<script")[0].replace(/<pre>[\s\S]*?<\/pre>/g, "").length, "| sai:", fail);
process.exit(fail ? 1 : 0);

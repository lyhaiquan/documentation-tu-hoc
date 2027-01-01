// Kiểm bài 10.3: lab (lời giải, code ban đầu, các bản sai) và cảnh animation (giả lập g).
import fs from "node:fs";
import vm from "node:vm";

const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const html = fs.readFileSync(KH + "/bai/10-3-tail-latency.html", "utf8").replace(/\r\n/g, "\n");
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/10-3.txt", "utf8").replace(/\r\n/g, "\n");
const sec = n => src.split("===" + n + "\n")[1].split(/\n===\w+\n/)[0];
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");

// HARNESS thật lấy từ tc-lab.js
const bodyOf = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const a = lab.indexOf("function HARNESS()"), b = lab.indexOf("const bodyOf");
const harness = bodyOf(lab.slice(a, b).trim()), worker = sec("worker");

function runLab(code) {
  return new Promise((resolve, reject) => {
    const ctx = { MessageChannel, AbortController, console, postMessage: d => { chPorts.forEach(c => { c.port1.close(); c.port2.close(); }); resolve(d); } };
    const chPorts = [];
    ctx.MessageChannel = class { constructor() { const c = new MessageChannel(); chPorts.push(c); return c; } };
    vm.createContext(ctx);
    vm.runInContext(harness + "\n" + worker, ctx);
    ctx.onmessage({ data: code }).catch(reject);
  });
}
process.on("unhandledRejection", () => {});

// Code đúng như trang đã dựng
const pick = name => vm.runInNewContext("`" + html.split("const " + name + " = `")[1].split("`;\n")[0] + "`");
const SOL = pick("LAB_SOL"), START = pick("LAB_START");

const sub = (from, to) => { if (!SOL.includes(from)) throw new Error("không thấy đoạn: " + from); return SOL.replace(from, to); };
const BAD = {
  "không abort bản thua": sub("for (const c of running) if (c !== winner) c.abort();", ""),
  "abort cả bản thắng": sub("if (c !== winner) c.abort();", "c.abort();"),
  "vẫn gửi sau khi đã xong": sub("if (done || budget.tokens < 100) return;", "if (budget.tokens < 100) return;"),
  "trừ token ngay từ đầu": sub("const running = new Set();", "const reserved = budget.tokens >= 100; if (reserved) budget.tokens -= 100;\n    const running = new Set();").replace("if (done || budget.tokens < 100) return; // kiểm và trừ ngay tại lúc gửi\n      budget.tokens -= 100;", "if (done || !reserved) return;"),
  "kiểm token lúc đầu, trừ lúc gửi": sub("const running = new Set();", "const can = budget.tokens >= 100;\n    const running = new Set();").replace("done || budget.tokens < 100", "done || !can"),
  "hết ngân sách thì reject": sub("if (done || budget.tokens < 100) return;", "if (done) return; if (budget.tokens < 100) return finish(reject, new Error('hết'));"),
  "> 100 thay vì >= 100": sub("budget.tokens < 100", "budget.tokens <= 100"),
  "không trần max": sub("Math.min(budget.max, budget.tokens + budget.percent)", "budget.tokens + budget.percent"),
  "lỗi nhanh vẫn chờ hedge": sub("if (!running.size) finish(reject, firstError);", "if (!running.size) sleep(delay).then(() => { if (!running.size) finish(reject, firstError); });"),
  "lỗi đầu tiên là reject": sub("if (!running.size) finish(reject, firstError);", "finish(reject, error);"),
  "reject bằng lỗi cuối": sub("finish(reject, firstError);\n        });", "finish(reject, error);\n        });"),
  "bỏ qua signal ngoài": sub('if (signal) signal.addEventListener("abort", onAbort);', ""),
  "abort sẵn vẫn gọi": sub('if (signal && signal.aborted) return reject(new Error("Đã hủy"));', ""),
  "chờ bản thua rồi mới trả": sub("value => finish(resolve, value, c),", "value => { const me = c; const others = [...running].filter(x => x !== me); for (const x of others) x.abort(); Promise.allSettled(all).then(() => finish(resolve, value, c)); },").replace("const send = primary => {", "const all = [];\n    const send = primary => {").replace("call(c.signal).then(\n        value => { const me", "const p = call(c.signal); all.push(p); p.then(\n        value => { const me"),
  "một controller chung": sub("const c = new AbortController();\n      running.add(c);", "const c = shared; running.add(c);").replace("const send = primary => {", "const shared = new AbortController();\n    const send = primary => {"),
  "gather chờ đủ ms": sub("Promise.all(all).then(finish);", ""),
  "gather chờ tất cả, không hạn": sub("sleep(ms).then(finish);", ""),
  "gather không abort": sub("for (const c of running.values()) c.abort();\n      resolve", "resolve"),
  "gather trả mảng sống": sub("resolve(snapshot);", "resolve(results);"),
  "gather theo thứ tự xong": sub("const results = calls.map(() => ({ ok: false }));", "const results = calls.map(() => ({ ok: false })); let n = 0;").replace("results[i] = { ok: true, value };", "results[n++] = { ok: true, value };"),
  "hedge gửi ngay": sub("sleep(delay).then(", "Promise.resolve().then("),
  "không nạp token": sub("budget.tokens = Math.min(budget.max, budget.tokens + budget.percent);", ""),
};

let wrong = 0;
const show = async (name, code, wantPass) => {
  const t = Date.now(), d = await runLab(code);
  if (d.fatal) { console.log(name, "FATAL", d.fatal); wrong++; return; }
  const failed = d.results.map((r, i) => r.ok ? null : i + 1).filter(Boolean);
  const good = wantPass ? !failed.length : failed.length > 0;
  if (!good) wrong++;
  console.log(`${good ? "OK " : "SAI"} ${name}: trượt [${failed}] / ${d.results.length} · ${Date.now() - t} ms`);
  if (wantPass) d.results.forEach(r => { if (!r.ok) console.log("   ", r.name, r.msg); if (r.meta) console.log("   meta:", r.meta); });
};
await show("lời giải", SOL, true);
await show("code ban đầu", START, false);
for (const [n, c] of Object.entries(BAD)) await show(n, c, false);

// ----- animation: chạy draw mọi chế độ, mọi bước với g giả -----
const anim = html.split("/* ---------- animation ---------- */")[1].split("</script>")[0];
let opt; vm.runInNewContext(anim, { TC: { stepper: o => { opt = o; } } });
const issues = [];
opt.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const boxes = [], texts = [];
  const width = (s, size, bold, mono) => s.length * Math.max(size, 19.5) * (mono ? 0.6 : bold ? 0.58 : 0.55);
  const text = (x, y, s, o = {}) => {
    const w = width(String(s), o.size || 16, (o.weight || 400) >= 600, o.mono), an = o.anchor || "start";
    const x0 = an === "middle" ? x - w / 2 : an === "end" ? x - w : x;
    texts.push({ s, x0, x1: x0 + w, y0: y - 15, y1: y + 4 });
  };
  const g = {
    text,
    box(x, y, w, h, o = {}) {
      boxes.push({ x, y, w, h, t: o.title });
      if (o.title && o.sub && h < 56) issues.push(`${m}.${i} ô hai dòng thấp: ${o.title}`);
      for (const [s, bold] of [[o.title, 1], [o.sub, 0]]) if (s && width(s, 16, bold) > w - (o.center ? 4 : 28)) issues.push(`${m}.${i} chữ tràn ô: ${s}`);
    },
    line() {}, dot() {},
    arrow(a, b, label) { if (label) text((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10, label, { anchor: "middle" }); },
  };
  opt.draw(g, S, M, i, m);
  if (!S.n) issues.push(`${m}.${i} thiếu lời dẫn`);
  boxes.forEach(r => { if (r.x < 3 || r.x + r.w > 897 || r.y < 0 || r.y + r.h > 440) issues.push(`${m}.${i} ô ra ngoài: ${r.x},${r.y},${r.w}`); });
  texts.forEach((t, k) => {
    if (t.x0 < 0 || t.x1 > 900 || t.y1 > 440 || t.y0 < 0) issues.push(`${m}.${i} chữ ra khung: ${t.s} [${t.x0.toFixed(0)},${t.x1.toFixed(0)}]`);
    texts.slice(k + 1).forEach(u => { if (t.x0 < u.x1 && u.x0 < t.x1 && t.y0 < u.y1 && u.y0 < t.y1) issues.push(`${m}.${i} chữ đè chữ: "${t.s}" / "${u.s}"`); });
    boxes.forEach(r => {
      const hit = t.x0 < r.x + r.w && r.x < t.x1 && t.y0 < r.y + r.h && r.y < t.y1;
      const inside = t.x0 >= r.x && t.x1 <= r.x + r.w && t.y0 >= r.y && t.y1 <= r.y + r.h;
      if (hit && !inside) issues.push(`${m}.${i} chữ đè ô: "${t.s}" / ô ${r.x},${r.y}`);
    });
  });
}));
console.log("chế độ:", opt.modes.length, "bước:", opt.modes.map(M => M.steps.length).join("+"));
console.log("vấn đề cảnh:", issues.length ? "\n" + issues.join("\n") : "không");
console.log(wrong ? `CÒN ${wrong} CHỖ SAI` : "LAB ĐẠT");

if (process.argv[2] === "chu") opt.modes.forEach(M => M.steps.forEach((S, i) => {
  const out = [], g = { text: (x, y, s) => out.push(s), box: (x, y, w, h, o = {}) => out.push(...[o.title, o.sub].filter(Boolean)), line() {}, dot() {}, arrow: (a, b, l) => l && out.push(l) };
  opt.draw(g, S, M, i, opt.modes.indexOf(M));
  console.log(`[${M.name} ${i + 1}] ${out.join(" | ")}`);
}));

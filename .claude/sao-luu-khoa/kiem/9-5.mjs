import { readFileSync } from "node:fs";
import { Worker } from "node:worker_threads";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = readFileSync(KH + "/bai/9-5-backpressure.html", "utf8").replace(/\r/g, "");
const lab = readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r/g, "");
const lit = n => eval("`" + page.match(new RegExp("const " + n + " = `([\\s\\S]*?)`;\\n"))[1] + "`");
const START = lit("LAB_START"), SOL = lit("LAB_SOL");
const body = page.split("worker: function () {\n")[1].split("\n  },\n});")[0];
const h = lab.slice(lab.indexOf("function HARNESS() {") + 20, lab.indexOf("const bodyOf"));
const harness = h.slice(0, h.lastIndexOf("}"));
const shim = 'const { parentPort } = require("node:worker_threads"); process.on("unhandledRejection", () => {}); let onmessage; const postMessage = d => parentPort.postMessage(d);\n';
const src = shim + harness + "\n" + body + "\nparentPort.on('message', d => onmessage({ data: d }));";

const run = code => new Promise(res => {
  const w = new Worker(src, { eval: true }); const t0 = Date.now();
  const done = v => { clearTimeout(k); w.terminate(); res({ ...v, ms: Date.now() - t0 }); };
  const k = setTimeout(() => done({ timeout: true }), 5000);
  w.on("message", done); w.on("error", e => done({ fatal: e.message })); w.postMessage(code);
});
const sub = (a, b) => { if (!SOL.includes(a)) throw new Error("không tìm thấy: " + a); return SOL.replace(a, () => b); };
const EXP = "if (now() >= job.deadline) { expired++; continue; }";
const BAD = {
  "biên hạn dùng >": sub("now() >= job.deadline", "now() > job.deadline"),
  "trần lệch một (>)": sub("waiting.length >= limit", "waiting.length > limit"),
  "trần tính cả việc đang chạy": sub("running >= concurrency && waiting.length >= limit", "running + waiting.length >= limit"),
  "trần chỉ xét hàng chờ": sub("running >= concurrency && waiting.length >= limit", "waiting.length >= limit"),
  "bỏ tin cũ nhất thay vì từ chối": sub("rejected++;\n      return false;", "rejected++;\n      waiting.shift();"),
  "kiểm hạn chỉ lúc push": sub(EXP, "").replace("function push(job) {", "function push(job) {\n    if (now() >= job.deadline) { expired++; return true; }"),
  "if thay while": sub("while (running < concurrency && waiting.length)", "if (running < concurrency && waiting.length)").replace("expired++; continue;", "expired++; return;"),
  "quá hạn thì dừng bơm": sub(EXP, "if (now() >= job.deadline) { expired++; return; }"),
  "quá hạn chiếm chỗ": sub(EXP, "if (now() >= job.deadline) { running++; expired++; continue; }"),
  "không trả chỗ khi lỗi": sub(".finally(() => { running--; pump(); });", ".then(() => {}); ").replace("done++, () => failed++", "(done++, running--, pump()), () => failed++"),
  "không bắt lỗi ném ngay": sub("Promise.resolve()\n        .then(() => handler(job))", "handler(job)"),
  "LIFO": sub("waiting.shift()", "waiting.pop()"),
  "tuổi lấy tin mới nhất": sub("now() - waiting[0].at", "now() - waiting[waiting.length - 1].at"),
  "lỗi cũng tính done": sub("done++, () => failed++", "done++, () => { failed++; done++; }"),
  "không giới hạn đồng thời": sub("while (running < concurrency && waiting.length)", "while (waiting.length)"),
  "làm theo lô": sub("while (running < concurrency && waiting.length)", "if (running > 0 && waiting.length < concurrency) return; while (running < concurrency && waiting.length)"),
  "dọn quá hạn ở đầu hàng khi push": sub("function push(job) {", "function push(job) {\n    while (waiting.length && now() >= waiting[0].job.deadline) { waiting.shift(); expired++; }"),
  "không có trần": sub("running >= concurrency && waiting.length >= limit", "false"),
};
/* cách viết khác mà vẫn đúng: phải qua hết */
const ALT = {
  "async/await": sub("Promise.resolve()\n        .then(() => handler(job))\n        .then(() => done++, () => failed++)\n        .finally(() => { running--; pump(); });         // lỗi hay không cũng trả chỗ", "(async () => { try { await handler(job); done++; } catch { failed++; } finally { running--; pump(); } })();"),
};
for (const [name, code] of Object.entries(ALT)) {
  const r = await run(code); const bad = r.results?.filter(x => !x.ok).map(x => x.name + ": " + x.msg);
  console.log(bad && !bad.length ? "OK  " : "LỖI ", "cách khác:", name, bad?.length ? bad : r.fatal || "");
}
let fail = 0;
for (const [name, code] of [["LỜI GIẢI", SOL], ["CODE BAN ĐẦU", START], ...Object.entries(BAD)]) {
  const r = await run(code);
  const bad = r.results ? r.results.map((x, i) => x.ok ? null : i + 1).filter(Boolean) : null;
  const good = name === "LỜI GIẢI" ? bad && !bad.length : !bad || bad.length > 0;
  if (!good) fail++;
  console.log(good ? "OK  " : "LỖI ", name, "| trượt:", bad ? bad.join(",") || "không" : JSON.stringify(r), "|", r.ms, "ms", "| số bài", r.results?.length);
  if (name === "LỜI GIẢI") for (const x of r.results) console.log("     ", x.ok ? "✓" : "✕ " + x.msg, x.name, x.meta?.slice(0, 160));
}

/* bố cục animation: chạy draw() với g giả, ước lượng bề rộng chữ ở khung hẹp */
const anim = page.split("/* ---------- animation ---------- */\n")[1].split("</script>")[0];
let opt; new Function("TC", anim)({ stepper: o => opt = o });
const [W, H] = opt.vb, issues = [];
opt.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const at = `chế độ ${m + 1} bước ${i + 1}`, fit = (s, max) => { if (s && s.length * 11.3 > max) issues.push(`${at}: "${s}" rộng hơn ${max | 0}`); };
  opt.draw({
    box(x, y, w, h, o = {}) { if (x < 3 || x + w > W - 3 || y + h > H) issues.push(`${at}: ô ra ngoài ${x},${y},${w}`); fit(o.title, w - 4); fit(o.sub, w - 4); },
    text(x, y, s) { fit(s, W - 6); }, arrow(a, b, l) { if (l) fit(l, Math.abs(b[0] - a[0])); }, line() {},
  }, S, M, i, m);
}));
console.log("bố cục:", issues.length ? issues : "không thấy tràn (ước lượng)");
console.log(fail ? fail + " trường hợp sai kỳ vọng" : "mọi trường hợp đúng kỳ vọng");

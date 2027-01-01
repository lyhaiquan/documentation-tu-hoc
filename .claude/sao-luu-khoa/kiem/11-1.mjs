import fs from "fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/11-1-timeout.html", "utf8").replace(/\r/g, "");
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const lit = n => eval(page.match(new RegExp("const " + n + " = (`(?:\\\\[\\s\\S]|[^`\\\\])*`);"))[1]);
const start = lit("LAB_START"), sol = lit("LAB_SOL");
const harness = lab.slice(lab.indexOf("function HARNESS() {") + 20, lab.indexOf("const bodyOf"));
const hbody = harness.slice(0, harness.lastIndexOf("}"));
const wk = page.slice(page.indexOf("worker: function () {") + 21, page.lastIndexOf("\n  },\n});"));
const run = code => new Promise(res => {
  const post = d => res(d);
  const fn = new Function("postMessage", "let onmessage;\n" + hbody + "\n" + wk + "\n;return onmessage;");
  fn(post)({ data: code });
});
const M = (a, b) => code => { if (!code.includes(a)) throw new Error("không thấy: " + a); return code.replace(a, b); };
const bad = {
  "sort kiểu chuỗi": M(".sort((a, b) => a - b)", ".sort()"),
  "sắp tại chỗ (sửa samples)": M("[...samples].sort", "samples.sort"),
  "không có epsilon": M(" + 1e-9", ""),
  "lệch một mẫu": M("sorted.length - 1 - allowed", "sorted.length - allowed"),
  "quên trần tài nguyên": M("Math.min(budgetMs, freeSlots * 1000 / rate)", "budgetMs"),
  "floor > ceiling vẫn trả": M("floor !== null && floor <= ceiling ? floor : null", "floor === null ? null : Math.min(floor, ceiling)"),
  "floor < ceiling (biên)": M("floor <= ceiling", "floor < ceiling"),
  "không abort": M("if (req) req.abort();", ""),
  "idle không đặt lại": M('body += chunk; arm(opt.idle, "idle");', "body += chunk;"),
  "idle chỉ từ khúc đầu": M('onHeaders() { if (done) return; arm(opt.idle, "idle"); }', "onHeaders() { if (done) return; clock.clearTimeout(phaseTimer); }"),
  "total đặt lại mỗi giai đoạn": M('clock.clearTimeout(phaseTimer);\n      if', 'clock.clearTimeout(phaseTimer);\n      if (totalTimer !== undefined && opt.total !== undefined) { clock.clearTimeout(totalTimer); totalTimer = clock.setTimeout(() => cut(failure("TIMEOUT", "total")), opt.total); }\n      if'),
  "không xóa timer giai đoạn khi không khai": M('clock.clearTimeout(phaseTimer);\n      if (ms !== undefined)', 'if (ms !== undefined) clock.clearTimeout(phaseTimer);\n      if (ms !== undefined)'),
  "chỉ dọn khi hết giờ": M('clock.clearTimeout(totalTimer);\n      if (signal)', 'if (err && err.code === "TIMEOUT") clock.clearTimeout(totalTimer);\n      if (signal)'),
  "không gỡ listener": M('if (signal) signal.removeEventListener("abort", onAbort);', ""),
  "callback muộn đặt lại timer": M('onConnect() { if (done) return;', 'onConnect() {'),
  "bỏ qua deadline": M("const limit = Math.min(total, left);", "const limit = total;"),
  "deadline hiểu là khoảng": M("opt.deadline - clock.now()", "opt.deadline"),
  "phase luôn total": M('total <= left ? "total" : "deadline"', '"total"'),
  "deadline đã qua vẫn gọi": M('if (left <= 0) return reject(failure("TIMEOUT", "deadline"));', ""),
  "bỏ sẵn vẫn gọi": M('if (signal && signal.aborted) return reject(failure("CANCELLED"));', ""),
  "không nghe signal": M('if (signal) signal.addEventListener("abort", onAbort);', ""),
  "sent luôn true": M("code, phase, sent });", "code, phase, sent: true });"),
  "lỗi thật bị gói lại": M("finish(Object.assign(err, { sent }));", 'finish(failure("TIMEOUT", "total"));'),
  "onError thiếu sent": M("finish(Object.assign(err, { sent }));", "finish(err);"),
  "tự đặt trần mặc định 30s": M("const total = opt.total === undefined ? Infinity : opt.total;", "const total = opt.total === undefined ? 30000 : opt.total;"),
};
const show = (name, d) => {
  if (d.fatal) return console.log(name, "FATAL", d.fatal);
  const f = d.results.filter(r => !r.ok);
  console.log(`${name}: qua ${d.results.length - f.length}/${d.results.length}` + (f.length ? " · trượt: " + f.map(r => r.name).join(", ") : ""));
  return f;
};
const s = await run(sol); const sf = show("LỜI GIẢI", s); (sf || []).forEach(r => console.log("   ", r.name, r.msg));
let holes = 0;
show("BAN ĐẦU", await run(start));
for (const [n, f] of Object.entries(bad)) { const x = show(n, await run(f(sol))); if (x && !x.length) holes++; }
console.log("lỗ:", holes);
process.exit(holes || (sf && sf.length) ? 1 : 0);

// node 11-5.mjs  : chạy bài kiểm của lab với lời giải, code ban đầu và các bản sai
import fs from "fs";
const R = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/11-5.txt", "utf8");
const X = {}; const parts = src.split(/^===(\w+)\n/m); for (let i = 1; i < parts.length; i += 2) X[parts[i]] = parts[i + 1];
const lab = fs.readFileSync(R + "/assets/tc-lab.js", "utf8");
const body = f => f.slice(f.indexOf("{") + 1, f.lastIndexOf("}"));
const a = lab.indexOf("function HARNESS()"), b = lab.indexOf("const bodyOf");
const all = body(lab.slice(a, b).trim()) + "\n" + X.worker;
const run = code => new Promise(res => {
  const self = { postMessage: d => { res(d); port.close(); } };
  let port;
  class MC extends MessageChannel { constructor() { super(); port = this.port1; } }
  new Function("MessageChannel", "self", "let onmessage; const postMessage = self.postMessage;\n" + all + "\nself.on = onmessage;")(MC, self);
  self.on({ data: code });
});
const sol = X.sol;
const bad = {
  "code ban đầu": null,
  "không cộng estMs": ["clock.now() + opt.estMs > job.deadline", "clock.now() > job.deadline"],
  "vừa đúng hạn cũng bỏ": ["clock.now() + opt.estMs > job.deadline", "clock.now() + opt.estMs >= job.deadline"],
  "rò chỗ khi lỗi": ["e => { free(); item.reject(e); }", "e => { item.reject(e); }"],
  "không bắt lỗi ném ngay": ["new Promise(r => r(job.run()))", "job.run()"],
  "limit dùng <=": ["if (running < opt.limit && !queue.length)", "if (running <= opt.limit && !queue.length)"],
  "không dọn trước khi báo đầy": ["if (queue.length >= opt.maxQueue) purge();", ""],
  "đẩy cả việc cùng mức": ["worst <= job.priority", "worst < job.priority"],
  "đẩy việc mới nhất của mức kém": ["const i = queue.findIndex(x => x.job.priority === worst);", "const i = queue.map(x => x.job.priority).lastIndexOf(worst);"],
  "nạn nhân không được reject": ['victim.reject(shed("evicted"));', ""],
  "không đẩy ai": ['if (i < 0 || worst <= job.priority)', 'if (true)'],
  "chỉ bỏ một việc hết hạn rồi dừng": ['if (hopeless(item.job)) item.reject(shed("expired"));', 'if (hopeless(item.job)) { item.reject(shed("expired")); break; }'],
  "không kiểm hạn lúc lấy ra": ['if (hopeless(item.job)) item.reject(shed("expired"));\n      else start(item);', 'start(item);'],
  "không kiểm hạn lúc nhận": ['if (hopeless(job)) return reject(shed("expired"));', ''],
  "cùng mức luôn LIFO": ["const item = stale ? same[same.length - 1] : same[0];", "const item = same[same.length - 1];"],
  "bỏ qua ưu tiên khi lấy": ["const same = queue.filter(x => x.job.priority === best);", "const same = queue;"],
  "LIFO dùng >=": ["> opt.lifoAfterMs", ">= opt.lifoAfterMs"],
  "health chiếm chỗ": ['if (job.priority === "health") return call(job);', 'if (job.priority === "health") { running++; return call(job).finally(() => { running--; pump(); }); }'],
  "health xếp hàng như thường": ['if (job.priority === "health") return call(job);', ''],
  "retryAfter luôn 1": ["Math.max(1, Math.ceil(queue.length * opt.estMs / opt.limit / 1000))", "1"],
  "mức 0 bị coi là thiếu": ["const item = { job, resolve,", "job = { ...job, priority: job.priority || 2 }; const item = { job, resolve,"],
  "maxQueue lệch một": ["if (queue.length >= opt.maxQueue) purge();\n      if (queue.length >= opt.maxQueue) {", "if (queue.length > opt.maxQueue) purge();\n      if (queue.length > opt.maxQueue) {"],
};
Object.assign(bad, {
  "dọn hàng quên estMs": ["if (!hopeless(queue[i].job)) continue;", "if (!(clock.now() > queue[i].job.deadline)) continue;"],
  "LIFO xét việc cũ nhất cả hàng": ["clock.now() - same[0].at", "clock.now() - queue[0].at"],
  "kiểm hạn trước health": ['if (job.priority === "health") return call(job);', 'if (job.priority === "health" && !hopeless(job)) return call(job);'],
});
let fail = 0;
const t0 = Date.now();
const s = await run(sol);
const sp = s.results.filter(r => r.ok).length;
console.log("lời giải:", sp + "/" + s.results.length, Date.now() - t0, "ms");
for (const r of s.results) if (!r.ok) { console.log("  ✕", r.name, r.msg); fail++; }
for (const r of s.results.slice(-2)) console.log("  ", r.name, r.meta);
for (const [name, m] of Object.entries(bad)) {
  if (m && !sol.includes(m[0])) { console.log("KHÔNG TÌM THẤY đoạn cho", name); fail++; continue; }
  const d = await run(m ? sol.replace(m[0], m[1]) : X.start);
  const f = d.results ? d.results.filter(r => !r.ok) : [{ name: d.fatal }];
  console.log(name + ": trượt " + f.length + (f.length ? " (" + f.map(r => r.name).join("; ") + ")" : "  ← LỌT"));
  if (!f.length) fail++;
}
console.log(fail ? "CÓ VẤN ĐỀ " + fail : "ĐẠT"); process.exit(0);

import fs from "fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/11-4-bulkhead.html", "utf8").replace(/\r/g, "");
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r/g, "");
const lit = n => eval(page.match(new RegExp("const " + n + " = (`(?:\\\\[\\s\\S]|[^`\\\\])*`);"))[1]);
const start = lit("LAB_START"), sol = lit("LAB_SOL");
const harness = lab.slice(lab.indexOf("function HARNESS() {") + 20, lab.indexOf("const bodyOf"));
const hbody = harness.slice(0, harness.lastIndexOf("}"));
const wk = page.slice(page.indexOf("worker: function () {") + 21, page.lastIndexOf("\n  },\n});"));
const run = code => new Promise(res => {
  new Function("postMessage", "let onmessage;\n" + hbody + "\n" + wk + "\n;return onmessage;")(res)({ data: code });
});
const M = (a, b) => code => { if (!code.includes(a)) throw new Error("không thấy: " + a); return code.replace(a, () => b); };
const bad = {
  "không giữ chỗ đảm bảo (một bộ đếm tổng)": M("inUse[n] < parts[n].min || borrowed() < shared", "names.reduce((s, k) => s + inUse[k], 0) < total"),
  "chia cứng, không cho mượn": M("(inUse[n] < parts[n].min || borrowed() < shared)", "inUse[n] < parts[n].min"),
  "borrowed = tổng dùng − tổng min": M("names.reduce((sum, n) => sum + Math.max(0, inUse[n] - parts[n].min), 0)", "names.reduce((sum, n) => sum + inUse[n] - parts[n].min, 0)"),
  "đảm bảo vẫn bị chặn bởi chỗ chung": M("(inUse[n] < parts[n].min || borrowed() < shared)", "borrowed() < shared"),
  "bỏ qua max": M("inUse[n] < (parts[n].max ?? total) && ", ""),
  "lệch một (<= min)": M("inUse[n] < parts[n].min ||", "inUse[n] <= parts[n].min ||"),
  "release nhiều lần": M("if (done) return;\n      done = true;", ""),
  "không kiểm tổng min": M('if (shared < 0) throw new Error("tổng min vượt total");', ""),
  "hàng chung một trần": M("queue.length >= part.queue", "names.reduce((s, k) => s + queues[k].length, 0) >= part.queue"),
  "trần hàng lệch một": M("queue.length >= part.queue", "queue.length > part.queue"),
  "thời hạn cố định": M("part.waitMs)", "1000)"),
  "hết hạn mà không rời hàng": M("queue.splice(queue.indexOf(waiter), 1);", ""),
  "rời hàng bỏ nhầm người đầu": M("queue.splice(queue.indexOf(waiter), 1);", "queue.shift();"),
  "không xóa timer khi được cấp": M("clock.clearTimeout(timer);", ""),
  "không gỡ listener": M('if (signal) signal.removeEventListener("abort", onAbort);', ""),
  "không nghe signal": M('if (signal) signal.addEventListener("abort", onAbort);', ""),
  "abort sẵn vẫn chiếm chỗ": M('if (signal && signal.aborted) return reject(fail("CANCELLED"));', ""),
  "release không cấp cho hàng": M("inUse[n]--;\n      pump();", "inUse[n]--;"),
  "cấp chậm (không ngay trong release)": M("inUse[n]--;\n      pump();", "inUse[n]--;\n      Promise.resolve().then(pump);"),
  "chỉ cấp cho khoang vừa trả": M("for (const n of names) {\n        const w", "for (const n of (only ? [only] : names)) {\n        const w"),
  "ưu tiên theo thứ tự khai báo": M("(!best || w.seq < best.seq)", "!best"),
  "LIFO trong khoang": M("const w = queues[n][0];", "const w = queues[n][queues[n].length - 1];"),
  "người cũ nhất không đủ điều kiện thì dừng": M("if (w && canTake(n) && (!best || w.seq < best.seq)) best = w;", "if (w && (!best || w.seq < best.seq)) best = w;"),
  "tên lạ dùng 'in'": M("!names.includes(name)", "!(name in parts)"),
};
bad["chỉ cấp cho khoang vừa trả"] = c => M("function pump() {", "function pump(only) {")(M("for (const n of names) {\n        const w", "for (const n of (only ? [only] : names)) {\n        const w")(M("      pump();\n", "      pump(n);\n")(c)));
// bản "người cũ nhất không đủ điều kiện thì dừng" phải dừng thay vì cấp
bad["người cũ nhất không đủ điều kiện thì dừng"] = c => M("if (!best) return;", "if (!best || !canTake(best.name)) return;")(M("if (w && canTake(n) && (!best || w.seq < best.seq)) best = w;", "if (w && (!best || w.seq < best.seq)) best = w;")(c));
const show = (name, d) => {
  if (d.fatal) return console.log(name, "FATAL", d.fatal);
  const f = d.results.filter(r => !r.ok);
  console.log(`${name}: qua ${d.results.length - f.length}/${d.results.length}` + (f.length ? " · trượt: " + f.map(r => r.name).join(", ") : ""));
  return f;
};
const sf = show("LỜI GIẢI", await run(sol)); (sf || []).forEach(r => console.log("   ", r.name, r.msg));
let holes = 0;
const st = show("BAN ĐẦU", await run(start)); if (st && !st.length) holes++;
for (const [n, f] of Object.entries(bad)) { const x = show(n, await run(f(sol))); if (x && !x.length) holes++; }
console.log("lỗ:", holes);
process.exit(holes || (sf && sf.length) ? 1 : 0);

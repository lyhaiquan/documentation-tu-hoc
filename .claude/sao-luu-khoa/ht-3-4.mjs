import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-3-4.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS, metaOf } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS, metaOf };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const VAO = "      if (!k.queued(e)) cheDo.exclusive ? k.addTail(wq, e) : k.addHead(wq, e);\n      k.setState(cheDo.state);               // tuyên bố ngủ TRƯỚC khi kiểm\n";
const VONG = sol.slice(sol.indexOf("  for (;;) {"), sol.indexOf("  k.setState(k.RUNNING);\n  k.remove(wq, e);\n  return 0;"));
const viet = than => [VONG, than];
const enq = "cheDo.exclusive ? k.addTail(wq, e) : k.addHead(wq, e);";
const catN = "const c = () => ((cheDo.state & 1) && k.signalPending()) || ((cheDo.state & 0x100) && k.fatalPending());";
const bad = {
  "kiểm rồi mới đặt trạng thái (LKD tr.86)": viet(`${catN}\n  while (!dieuKien()) {\n    if (!k.queued(e)) ${enq}\n    k.setState(cheDo.state);\n    if (c()) { k.setState(0); k.remove(wq, e); return -512; }\n    k.schedule();\n  }\n`),
  "đặt trạng thái sau khi kiểm": viet(`${catN}\n  for (;;) {\n    if (!k.queued(e)) ${enq}\n    if (dieuKien()) break;\n    if (c()) { k.setState(0); k.remove(wq, e); return -512; }\n    k.setState(cheDo.state);\n    k.schedule();\n  }\n`),
  "if thay vì vòng lặp": viet(`${catN}\n  ${enq}\n  k.setState(cheDo.state);\n  if (!dieuKien()) { if (c()) { k.setState(0); k.remove(wq, e); return -512; } k.schedule(); }\n`),
  "vào hàng một lần ngoài vòng": viet(`${catN}\n  ${enq}\n  for (;;) {\n    k.setState(cheDo.state);\n    if (dieuKien()) break;\n    if (c()) { k.setState(0); k.remove(wq, e); return -512; }\n    k.schedule();\n  }\n`),
  "đặt trạng thái một lần ngoài vòng": viet(`${catN}\n  k.setState(cheDo.state);\n  for (;;) {\n    if (!k.queued(e)) ${enq}\n    if (dieuKien()) break;\n    if (c()) { k.setState(0); k.remove(wq, e); return -512; }\n    k.schedule();\n  }\n`),
  "xét tín hiệu sau điều kiện, không xét lại": viet(`${catN}\n  for (;;) {\n    if (!k.queued(e)) ${enq}\n    k.setState(cheDo.state);\n    if (dieuKien()) break;\n    if (c()) { k.setState(0); k.remove(wq, e); return -512; }\n    k.schedule();\n  }\n`),
  "có tín hiệu là trả lỗi ngay": ["    if (dieuKien()) break;\n    if (catNgang) return", "    if (!catNgang && dieuKien()) break;\n    if (catNgang) return"],
  "bỏ qua mọi tín hiệu": ["const catNgang = ", "const catNgang = false && "],
  "D cũng nghe tín hiệu": ["(cheDo.state & k.INTERRUPTIBLE) && k.signalPending()", "k.signalPending()"],
  "killable nghe tín hiệu thường": ["(cheDo.state & k.INTERRUPTIBLE) && k.signalPending()", "(cheDo.state !== 2) && k.signalPending()"],
  "killable không nghe SIGKILL": ["((cheDo.state & k.WAKEKILL) && k.fatalPending())", "false"],
  "trả lỗi quên gỡ khỏi hàng": ["      k.remove(wq, e);                       // rời", "      // rời"],
  "đặt trạng thái trước khi xét tín hiệu, trả lỗi không đặt lại": ["    if (catNgang) {\n      k.remove(wq, e);", "    if (catNgang) {\n      k.setState(cheDo.state);\n      k.remove(wq, e);"],
  "về 0 quên đặt RUNNING": ["  k.setState(k.RUNNING);\n  k.remove(wq, e);\n  return 0;", "  k.remove(wq, e);\n  return 0;"],
  "về 0 quên gỡ": ["  k.setState(k.RUNNING);\n  k.remove(wq, e);\n  return 0;", "  k.setState(k.RUNNING);\n  return 0;"],
  "độc quyền vào đầu": ["cheDo.exclusive ? k.addTail(wq, e) : k.addHead(wq, e)", "k.addHead(wq, e)"],
  "mục thường vào cuối": ["cheDo.exclusive ? k.addTail(wq, e) : k.addHead(wq, e)", "k.addTail(wq, e)"],
  "không kiểm queued, thêm lại": ["if (!k.queued(e)) ", ""],
  "đếm cả mục không đánh thức được": ["if (!k.wake(e)) continue;", "if (!k.wake(e)) { if (e.exclusive && --con === 0) break; continue; }"],
  "gỡ cả mục không đánh thức được": ["if (!k.wake(e)) continue;", "if (!k.wake(e)) { k.remove(wq, e); continue; }"],
  "không gỡ mục đã đánh thức": ["    k.remove(wq, e);\n    if (e.exclusive", "    if (e.exclusive"],
  "n = 0 thành không đánh thức": ["    if (!k.wake(e)) continue;", "    if (e.exclusive && n === 0) continue;\n    if (!k.wake(e)) continue;"],
  "--con <= 0": ["--con === 0", "--con <= 0"],
  "n tính cả mục thường": ["if (e.exclusive && --con === 0) break;", "if (--con === 0) break;"],
  "không bao giờ dừng": ["if (e.exclusive && --con === 0) break;", ""],
};
let fail = 0, t0 = Date.now();
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length, "-", metaOf(), Date.now() - t0, "ms"); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);

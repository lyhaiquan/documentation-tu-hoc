import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-1-5.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const cond = "if (pending && !(k.now() < end && !k.needResched() && --restart > 0)) {";
const bad = {
  "xóa pending sau khi chạy": [["    k.pending = 0;                       // xóa TRƯỚC khi chạy\n", ""], ["    pending = k.pending;                 // việc mới tới trong lúc chạy\n", "    k.pending = 0;\n    pending = k.pending;\n"]],
  "xóa từng bit sau handler": [["    k.pending = 0;                       // xóa TRƯỚC khi chạy\n", ""], ["if (pending & (1 << nr)) k.run(nr);", "if (pending & (1 << nr)) { k.run(nr); k.pending &= ~(1 << nr); }"]],
  "không giới hạn": [[cond, "if (false) {"]],
  "chỉ giới hạn số vòng": [[cond, "if (pending && !(!k.needResched() && --restart > 0)) {"]],
  "chỉ giới hạn thời gian": [[cond, "if (pending && !(k.now() < end && !k.needResched())) {"]],
  "quên need_resched": [[cond, "if (pending && !(k.now() < end && --restart > 0)) {"]],
  "<= thay vì <": [["k.now() < end", "k.now() <= end"]],
  "11 vòng": [["--restart > 0", "restart-- > 0"]],
  "9 vòng": [["--restart > 0", "--restart > 1"]],
  "end tính lại mỗi vòng": [["k.now() < end", "k.now() < k.now() + k.MAX_TIME"]],
  "end cố định bằng MAX_TIME": [["const end = k.now() + k.MAX_TIME;", "const end = k.MAX_TIME;"]],
  "chạy theo pending sống": [["if (pending & (1 << nr)) k.run(nr);", "if ((pending | k.pending) & (1 << nr)) { k.pending &= ~(1 << nr); k.run(nr); }"]],
  "bỏ rơi việc dư": [["k.wakeKsoftirqd();                 // để nguyên bit cho thread", "k.pending = 0;"]],
  "quên đánh thức": [["k.wakeKsoftirqd();                 // để nguyên bit cho thread", ""]],
  "xóa bit khi giao cho thread": [["k.wakeKsoftirqd();                 // để nguyên bit cho thread", "k.wakeKsoftirqd(); k.pending = 0;"]],
  "luôn đánh thức": [["      break;\n    }\n  }\n}", "      break;\n    }\n  }\n  k.wakeKsoftirqd();\n}"]],
  "cắt giữa vòng": [["if (pending & (1 << nr)) k.run(nr);", "if (pending & (1 << nr) && !k.needResched()) k.run(nr);"]],
  "ksoftirqd không nhường": [["    k.condResched();\n", ""]],
  "ksoftirqd chỉ một mẻ": [["while (k.pending) {\n    handleSoftirqs", "if (k.pending) {\n    handleSoftirqs"]],
  "ksoftirqd nhường một lần ở cuối": [["    k.condResched();\n  }", "  }\n  k.condResched();"]],
  "bit cao trước": [["for (let nr = 0; nr < 10; nr++) {", "for (let nr = 9; nr >= 0; nr--) {"]],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, pairs] of Object.entries(bad)) {
  let code = sol, okr = true;
  for (const [a, b] of pairs) { if (!code.includes(a)) okr = false; code = code.replace(a, b); }
  if (!okr) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(code); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);

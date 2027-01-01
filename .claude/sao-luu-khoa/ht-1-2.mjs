import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-1-2.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const CHECK = 'if (mem.doc("seq") !== seq) continue;';
const ODD = "if (seq & 1n) continue;";
const MODE = 'if (mem.doc("clock_mode") === 0n) return mem.syscall();';
const bad = {
  "quên kiểm lẻ": [[ODD, ""]],
  "quên đọc lại seq": [[CHECK, ""]],
  "đọc lại seq trước khi đọc dữ liệu": [[CHECK, ""], [ODD, ODD + "\n    " + CHECK]],
  "seq đầu đọc sau dữ liệu": [['const seq = mem.doc("seq");', ""], [ODD, ""], [CHECK, 'const seq = mem.doc("seq");\n    if (seq & 1n) continue;\n    ' + CHECK]],
  "lần hai chỉ kiểm chẵn lẻ": [[CHECK, 'if (mem.doc("seq") & 1n) continue;']],
  "chỉ làm lại một lần": [["for (;;) {", "let lan = 0;\n  for (;;) {"], [CHECK, 'if (mem.doc("seq") !== seq && lan++ < 1) continue;']],
  "đọc TSC ngoài vòng": [["for (;;) {", "const tsc = mem.rdtsc();\n  for (;;) {"], ["const tsc = mem.rdtsc();\n    const last", "const last"]],
  "cycle_last đọc ngoài vòng": [["for (;;) {", 'const last = mem.doc("cycle_last");\n  for (;;) {'], ['const last = mem.doc("cycle_last");\n    const mult', "const mult"]],
  "đọc sec sau khi kiểm": [['let sec = mem.doc("sec");', ""], [CHECK, CHECK + '\n    let sec = mem.doc("sec");']],
  "quên trừ cycle_last": [["tsc > last ? tsc - last : 0n", "tsc"]],
  "không kẹp delta âm": [["tsc > last ? tsc - last : 0n", "tsc - last"]],
  "nhân tràn 64 bit": [["mem.nhan(q, mult) + ((mem.nhan(r, mult) + goc) >> shift)", "(mem.nhan(delta, mult) + goc) >> shift"]],
  "tính bằng Number rồi dịch bit": [["mem.nhan(q, mult) + ((mem.nhan(r, mult) + goc) >> shift)", "BigInt((Number(delta) * Number(mult) + Number(goc)) >>> Number(shift))"]],
  "dịch riêng từng phần": [["((mem.nhan(r, mult) + goc) >> shift)", "(mem.nhan(r, mult) >> shift) + (goc >> shift)"]],
  "không chuyển giây": [["sec += ns / 1000000000n;\n    ns %= 1000000000n;", ""]],
  "chỉ trừ một giây": [["sec += ns / 1000000000n;\n    ns %= 1000000000n;", "if (ns >= 1000000000n) { sec++; ns -= 1000000000n; }"]],
  "không rơi về syscall": [[MODE, ""]],
  "kiểm clock_mode một lần ngoài vòng": [[MODE, ""], ["for (;;) {", MODE + "\n  for (;;) {"]],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, edits] of Object.entries(bad)) {
  let code = sol, miss = false;
  for (const [a, b] of edits) { if (!code.includes(a)) miss = true; code = code.replace(a, () => b); }
  if (miss) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(code); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);

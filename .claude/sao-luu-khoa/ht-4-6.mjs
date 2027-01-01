import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const file = process.argv[2] || S + "/bai/ht-4-6.txt";
const src = fs.readFileSync(file, "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "không chẻ": ["if (s - can >= 32) {", "if (false) {"],
  "chẻ cả khi dư 16": ["if (s - can >= 32) {", "if (s - can >= 16) {"],
  "chẻ chỉ khi dư > 32": ["if (s - can >= 32) {", "if (s - can > 32) {"],
  "chẻ quên footer phần dư": ["tag(h, a + can, s - can, 0);", "h.put(a + can, s - can);"],
  "quên chừa footer (n + 8)": ["(n + 16 + 15)", "(n + 8 + 15)"],
  "malloc(0) vẫn cấp": ["if (!n) return 0;", ""],
  "best fit": ["let a = h.lo, cuoi = -1;\n  while", "let a = h.lo, cuoi = -1, tot = -1;\n  for (let b = h.lo; b < h.brk(); b += co(h, b)) if (!dang(h, b) && co(h, b) >= can && (tot < 0 || co(h, b) < co(h, tot))) tot = b;\n  if (tot >= 0) a = tot;\n  while"],
  "nới đủ cả khối dù đuôi trống": ["if (cuoi >= 0 && !dang(h, cuoi))", "if (false)"],
  "sửa đuôi trước khi biết nới được": ["if (h.sbrk(can - san) < 0) return 0;", "if (san) tag(h, a, can, 1);\n    if (h.sbrk(can - san) < 0) return 0;"],
  "không kiểm sbrk thất bại": ["if (h.sbrk(can - san) < 0) return 0;", "h.sbrk(can - san);"],
  "không gộp sau": ["s += co(h, sau);      // gộp sau", "s += 0;"],
  "không gộp trước": ["a -= t;\n    s += t;", ""],
  "gộp trước nhưng quên dời a": ["a -= t;\n", ""],
  "footer không cập nhật khi free": ["else tag(h, a, s, 0);", "else h.put(a, s);"],
  "không hạ đỉnh": ["h.sbrk(-s);         // hạ đỉnh", "tag(h, a, s, 0);"],
  "trim dùng >": ["s >= h.TRIM", "s > h.TRIM"],
  "trim không xét sát đỉnh": ["a + s === h.brk() && s >= h.TRIM", "s >= h.TRIM"],
  "trim xét cỡ trước khi gộp": ["s >= h.TRIM", "co(h, p - 8) >= h.TRIM"],
  "không bắt double free": ["if (!dang(h, a)) return \"double\";", ""],
  "tin header tại p-8": ["let a = h.lo;                                             // đi từ đầu: chỉ tin ranh giới thật\n  while (a < h.brk() && a + 8 !== p) a += co(h, a);\n  if (a >= h.brk()) return \"bad\";", "let a = p - 8;\n  if (p % 16 || a < h.lo || a >= h.brk() || co(h, a) < 32 || a + co(h, a) > h.brk() || h.get(a) !== h.get(a + co(h, a) - 8)) return \"bad\";"],
  "free(0) không xử lý": ["if (!p) return \"ok\";\n  let a = h.lo;", "let a = h.lo;"],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
console.log(fail ? "CÓ LỖI " + fail : "đạt");
process.exit(fail ? 1 : 0);

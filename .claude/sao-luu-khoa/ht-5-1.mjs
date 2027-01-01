import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-5-1.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, env = {}) => new Function(...Object.keys(env), '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...Object.values(env));
const make = () => new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS, metaOf };")(ok, load);
const run = (code, msgs) => { const W = make(); const t0 = Date.now(); const r = W.TESTS.flatMap((t, i) => { try { t.run(W.makeEnv(code)); return []; } catch (x) { msgs?.push((i + 1) + ": " + (x.fail || x.message)); return [i + 1]; } }); return { r, ms: Date.now() - t0, n: W.TESTS.length, meta: W.metaOf() }; };
const sol = sec.sol;
const L = "const cu = yield m.load(a);\n    if ((yield m.cas(a, cu, cu + 1)) === cu) return cu + 1;   // cas trả giá trị CŨ nó thấy";
const POPCAS = 'if ((yield m.cas("dinh", cu, goi(soTag(cu) + 1, ke))) === cu) return o;   // tag khác thì hỏng';
const PUSH = 'yield m.store("next" + o, chiSo(cu));                      // nối trước, công bố sau\n    if ((yield m.cas("dinh", cu, goi(soTag(cu) + 1, o))) === cu) return;';
const bad = {
  "tang: load rồi store": [[L, "const cu = yield m.load(a);\n    yield m.store(a, cu + 1);\n    return cu + 1;"]],
  "tang: CAS một lần, không lặp": [[L, "const cu = yield m.load(a);\n    yield m.cas(a, cu, cu + 1);\n    return cu + 1;"]],
  "tang: thử lại với giá trị cũ": [[L, "const cu = yield m.load(a);\n    while ((yield m.cas(a, cu, cu + 1)) !== cu) {}\n    return cu + 1;"]],
  "tang: so theo giá trị cas trả nhưng cộng từ giá trị cũ": [[L, "const cu = yield m.load(a);\n    const r = yield m.cas(a, cu, cu + 1);\n    if (r === cu) return cu + 1;\n    if ((yield m.cas(a, r, cu + 1)) === r) return cu + 1;"]],
  "tang: coi cas trả đúng/sai": [[L, "const cu = yield m.load(a);\n    if (yield m.cas(a, cu, cu + 1)) return cu + 1;"]],
  "tang: đọc lại sau CAS": [[L, "const cu = yield m.load(a);\n    if ((yield m.cas(a, cu, cu + 1)) === cu) return yield m.load(a);"]],
  "tran: đọc lại sau khi kiểm": [["if ((yield m.cas(a, cu, cu + k)) === cu) return true;", "const c2 = yield m.load(a);\n    if ((yield m.cas(a, c2, c2 + k)) === c2) return true;"]],
  "tran: >= thay vì >": [["if (cu + k > max) return false;", "if (cu + k >= max) return false;"]],
  "tran: quên k khi kiểm": [["if (cu + k > max) return false;", "if (cu >= max) return false;"]],
  "tran: chỉ kiểm lần đầu": [["  while (true) {\n    const cu = yield m.load(a);\n    if (cu + k > max) return false;                            // kiểm trên đúng giá trị sắp so\n", "  let cu = yield m.load(a);\n  if (cu + k > max) return false;\n  while (true) {\n    cu = yield m.load(a);\n"]],
  "tran: cộng trước, lỡ quá thì trừ lại": [["  while (true) {\n    const cu = yield m.load(a);\n    if (cu + k > max) return false;                            // kiểm trên đúng giá trị sắp so\n    if ((yield m.cas(a, cu, cu + k)) === cu) return true;\n  }", "  let v;\n  while (true) { v = yield m.load(a); if ((yield m.cas(a, v, v + k)) === v) break; }\n  if (v + k <= max) return true;\n  while (true) { const c = yield m.load(a); if ((yield m.cas(a, c, c - k)) === c) return false; }"]],
  "push: công bố trước, nối sau": [[PUSH, 'if ((yield m.cas("dinh", cu, goi(soTag(cu) + 1, o))) === cu) { yield m.store("next" + o, chiSo(cu)); return; }']],
  "push: nối next một lần ngoài vòng lặp": [["function* push(m, o) {\n  while (true) {\n", 'function* push(m, o) {\n  const d = yield m.load("dinh");\n  yield m.store("next" + o, chiSo(d));\n  while (true) {\n'], [PUSH, 'if ((yield m.cas("dinh", cu, goi(soTag(cu) + 1, o))) === cu) return;']],
  "push: store thẳng đỉnh": [[PUSH, 'yield m.store("next" + o, chiSo(cu));\n    yield m.store("dinh", goi(soTag(cu) + 1, o));\n    return;']],
  "không có tag": [["goi(soTag(cu) + 1, o)", "goi(0, o)"], ["goi(soTag(cu) + 1, ke)", "goi(0, ke)"]],
  "giữ nguyên tag": [["goi(soTag(cu) + 1, o)", "goi(soTag(cu), o)"], ["goi(soTag(cu) + 1, ke)", "goi(soTag(cu), ke)"]],
  "pop: chỉ so chỉ số (đọc lại tag)": [[POPCAS, 'const d = yield m.load("dinh");\n    if (chiSo(d) !== o) continue;\n    if ((yield m.cas("dinh", d, goi(soTag(d) + 1, ke))) === d) return o;']],
  "pop: tin là thành công khi chỉ số trùng": [[POPCAS, 'const r = yield m.cas("dinh", cu, goi(soTag(cu) + 1, ke));\n    if (chiSo(r) === o) return o;']],
  "pop: không lặp khi CAS hỏng": [[POPCAS, 'yield m.cas("dinh", cu, goi(soTag(cu) + 1, ke));\n    return o;']],
  "pop: store thay CAS": [[POPCAS, 'yield m.store("dinh", goi(soTag(cu) + 1, ke));\n    return o;']],
  "push: không lặp khi CAS hỏng": [[PUSH, 'yield m.store("next" + o, chiSo(cu));\n    yield m.cas("dinh", cu, goi(soTag(cu) + 1, o));\n    return;']],
  "pop: quên ca rỗng": [["if (o === 0) return 0;", ""]],
  "pop: rỗng trả null": [["if (o === 0) return 0;", "if (o === 0) return null;"]],
  "thiếu yield": [["const cu = yield m.load(a);\n    if ((yield", "const cu = m.load(a);\n    if ((yield"]],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.r.length ? "TRƯỢT " + s.r : "qua " + s.n, s.ms + " ms", s.meta); if (s.r.length) fail++;
const m0 = []; const st = run(sec.start, m0); console.log("ban đầu: trượt", st.r.length + "/" + st.n, st.r.join(",")); if (!st.r.length) fail++;
console.log(m0.join("\n"));
for (const [name, reps] of Object.entries(bad)) {
  let code = sol, miss = false;
  for (const [a, b] of reps) { if (!code.includes(a)) { miss = true; break; } code = code.replace(a, b); }
  if (miss) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const msgs = []; const r = run(code, msgs); console.log(r.r.length ? "bắt " : "LỌT ", name, r.r.join(","), r.ms + " ms"); if (!r.r.length) fail++;
  if (process.argv[2] && name.includes(process.argv[2])) console.log(msgs.join("\n"));
}
/* biến thể ĐÚNG không được bị bắt */
for (const [name, a, b] of [["tag chỉ tăng ở pop", "goi(soTag(cu) + 1, o)", "goi(soTag(cu), o)"], ["tag chỉ tăng ở push", "goi(soTag(cu) + 1, ke)", "goi(soTag(cu), ke)"], ["tang dùng giá trị cas trả về", L, "let cu = yield m.load(a);\n    while (true) { const r = yield m.cas(a, cu, cu + 1); if (r === cu) return cu + 1; cu = r; }"]]) {
  const r = run(sol.replace(a, b)); console.log("đúng-cũng-qua:", name, r.r.length ? "BỊ TRƯỢT " + r.r : "qua"); if (r.r.length) fail++;
}
process.exit(fail ? 1 : 0);

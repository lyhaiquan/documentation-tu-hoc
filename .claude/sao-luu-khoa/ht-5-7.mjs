import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const F = process.argv[2];
let sec;
if (F) { const R = f => fs.readFileSync(F + "/" + f, "utf8").replace(/\r/g, ""); sec = { worker: R("worker.js"), sol: R("sol.js"), start: R("start.js") }; }
else { const src = fs.readFileSync(S + "/bai/ht-5-7.txt", "utf8").replace(/\r/g, ""); sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), [])); }
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, env = {}) => new Function(...Object.keys(env), '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...Object.values(env));
const make = () => new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS, metaOf };")(ok, load);
const run = (code, msgs) => { const W = make(); const t0 = Date.now(); const r = W.TESTS.flatMap((t, i) => { try { t.run(W.makeEnv(code)); return []; } catch (x) { msgs?.push((i + 1) + ": " + (x.fail || x.message).slice(0, 110)); return [i + 1]; } }); return { r, ms: Date.now() - t0, n: W.TESTS.length, meta: W.metaOf() }; };
const sol = sec.sol;
const WAIT = 'yield m.doiDen("doc" + c, v => soLong(v) === 0 || phaCua(v) === moi);';
const FLIP2 = "for (let lan = 0; lan < 2; lan++) {";
const LOCKR = '    yield m.store("doc" + cpu, goi(soLong(v) + 1, phaCua(v)));   // lồng: giữ pha cũ\n';
const UNL = 'yield m.store("doc" + cpu, goi(soLong(v) - 1, phaCua(v)));';
const XL = "const lo = yield m.layHet();                      // chốt lô TRƯỚC khi đợi\n  if (lo.length === 0) return;\n  yield* dongBo(m);\n  for (const n of lo) yield m.giaiPhong(n);";
const THEM = 'yield m.store("val" + n, val);\n  yield m.store("next" + n, yield m.load("next" + truoc));\n  yield* gan(m, "next" + truoc, n);                 // xuất bản SAU CÙNG';
const bad = {
  "đợi cả người đọc mới (chờ ô nghỉ hẳn)": [[WAIT, 'yield m.doiDen("doc" + c, v => soLong(v) === 0);']],
  "chỉ lật pha một lần": [[FLIP2, "for (let lan = 0; lan < 1; lan++) {"]],
  "hai lần lật nhưng chỉ đợi sau lần cuối": [["    for (let c = 0; c < m.soCpu; c++)\n      " + WAIT + "\n  }", "    if (lan === 1) for (let c = 0; c < m.soCpu; c++)\n      " + WAIT + "\n  }"]],
  "chỉ đợi CPU 0": [["c < m.soCpu; c++", "c < 1; c++"]],
  "dongBo không khóa": [["yield m.khoa();", ""], ["yield m.mo();", ""]],
  "dongBo không đợi gì": [[WAIT, 'yield m.load("pha");']],
  "bỏ qua ô có pha mới hay cũ tùy ý (đợi pha cũ xuất hiện)": [["phaCua(v) === moi)", "phaCua(v) !== moi)"]],
  "lồng: đọc lại pha": [[LOCKR, '    yield m.store("doc" + cpu, goi(soLong(v) + 1, yield m.load("pha")));\n']],
  "không đếm lồng: unlock xóa ô": [[UNL, 'yield m.store("doc" + cpu, 0);']],
  "không đếm lồng: lock luôn ghi 1": [[LOCKR, '    yield m.store("doc" + cpu, goi(1, phaCua(v)));\n']],
  "không lưu pha (luôn pha 0)": [['const p = yield m.load("pha");\n    yield m.store("doc" + cpu, goi(1, p));', 'yield m.store("doc" + cpu, goi(1, 0));']],
  "gan bằng store thường": [["yield m.storeRelease(o, n);", "yield m.store(o, n);"]],
  "xuất bản trước khi điền val": [[THEM, 'yield m.store("next" + n, yield m.load("next" + truoc));\n  yield* gan(m, "next" + truoc, n);\n  yield m.store("val" + n, val);']],
  "xuất bản trước khi nối next": [[THEM, 'yield m.store("val" + n, val);\n  const sau = yield m.load("next" + truoc);\n  yield* gan(m, "next" + truoc, n);\n  yield m.store("next" + n, sau);']],
  "go: xóa luôn next": [["// next của n giữ nguyên: người đang đứng ở n còn đi tiếp được", 'yield m.store("next" + n, 0);']],
  "go: ngắt next trước khi nối": [['yield m.store("next" + truoc, yield m.load("next" + n));', 'const k = yield m.load("next" + n);\n  yield m.store("next" + n, 0);\n  yield m.store("next" + truoc, k);']],
  "xuLy: chốt lô SAU grace period": [[XL, "yield* dongBo(m);\n  const lo = yield m.layHet();\n  for (const n of lo) yield m.giaiPhong(n);"]],
  "xuLy: không đợi": [["yield* dongBo(m);\n  for", "for"]],
  "xuLy: chạy ngược": [["for (const n of lo) yield", "for (const n of lo.reverse()) yield"]],
  "xuLy: chỉ chạy cái đầu, bỏ phần còn lại": [["for (const n of lo) yield m.giaiPhong(n);", "yield m.giaiPhong(lo[0]);"]],
  "xuLy: chạy callback đầu lô hai lần": [["for (const n of lo) yield m.giaiPhong(n);", "for (const n of lo) yield m.giaiPhong(n);\n  yield m.giaiPhong(lo[0]);"]],
  "goiSau đợi tại chỗ": [["function* goiSau(m, n) {                            // call_rcu: xếp hàng rồi về ngay\n  yield m.xep(n);", "function* goiSau(m, n) {\n  yield* dongBo(m);\n  yield m.giaiPhong(n);"]],
  "goiSau free ngay": [["yield m.xep(n);", "yield m.giaiPhong(n);"]],
  "unlock không làm gì": [["const v = yield m.load(\"doc\" + cpu);\n  " + UNL, ""]],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.r.length ? "TRƯỢT " + s.r : "qua " + s.n, s.ms + " ms", s.meta); if (s.r.length) fail++;
const st = run(sec.start); console.log("code ban đầu:", "trượt " + st.r.length + "/" + st.n); if (!st.r.length) fail++;
for (const [ten, reps] of Object.entries(bad)) {
  let code = sol;
  for (const [a, b] of reps) { if (!code.includes(a)) { console.log("KHÔNG THẤY đoạn thay:", ten, JSON.stringify(a)); fail++; } code = code.split(a).join(b); }
  const msgs = []; const r = run(code, msgs);
  console.log(r.r.length ? "bắt" : "LỌT", ten, "→", r.r.join(","), r.ms + "ms", msgs[0] || "");
  if (!r.r.length) fail++;
}
console.log(fail ? "CÓ " + fail + " LỖI" : "TẤT CẢ ĐẠT", Object.keys(bad).length, "bản sai");

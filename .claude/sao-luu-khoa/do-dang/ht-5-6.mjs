import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-5-6.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, env = {}) => { const k = Object.keys(env); return new Function(...k, '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...k.map(x => env[x])); };
const moi = () => new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS, lietKe, API };")(ok, load);
const run = code => { const W = moi(), e = W.makeEnv(code); return W.TESTS.flatMap((t, i) => { try { t.run(e); return []; } catch (x) { return [[i + 1, x.fail || x.stack]]; } }); };
let fail = 0;
/* 1. bảng litmus: mô hình phải cho đúng điều nó tuyên bố */
{
  const { lietKe, API: { load: L, loadAcq: A, store: St, storeRel: Sr, mb, rmb, wmb } } = moi();
  const sb = (x, y, f) => function* () { yield St(x, 1); if (f) yield f(); return [yield L(y)]; };
  const ra = (x, y) => function* () { yield Sr(x, 1); return [yield A(y)]; };
  const w = (f, st = St) => function* () { yield St("d", 1); if (f) yield f(); yield st("f", 1); };
  const r = (f, ld = L) => function* () { const a = yield ld("f"); if (f) yield f(); return [a, yield L("d")]; };
  const bang = [   // tên, CPU0, CPU1, kết quả xấu, [TSO cho phép, yếu cho phép]
    ["SB", sb("x", "y"), sb("y", "x"), "00", [1, 1]], ["SB rel/acq", ra("x", "y"), ra("y", "x"), "00", [1, 1]],
    ["SB mb hai bên", sb("x", "y", mb), sb("y", "x", mb), "00", [0, 0]], ["SB mb một bên", sb("x", "y", mb), sb("y", "x"), "00", [1, 1]],
    ["MP", w(), r(), "10", [0, 1]], ["MP chỉ wmb", w(wmb), r(), "10", [0, 1]], ["MP chỉ rmb", w(), r(rmb), "10", [0, 1]],
    ["MP wmb/rmb", w(wmb), r(rmb), "10", [0, 0]], ["MP rel/acq", w(null, Sr), r(null, A), "10", [0, 0]],
    ["đọc cùng ô không lùi", function* () { yield St("x", 1); yield St("x", 2); }, function* () { return [yield L("x"), yield L("x"), yield L("x")]; }, "210", [0, 0]],
  ];
  for (const [ten, a, b, xau, mong] of bang) {
    const co = [false, true].map(yeu => (lietKe([a, b], { yeu, ghiKetQua: v => (v[0] ?? []).concat(v[1] ?? []).join("") }).kq.includes(xau) ? 1 : 0));
    const dung = co.join() === mong.join(); if (!dung) fail++;
    console.log(dung ? "ok  " : "SAI ", "litmus", ten, "TSO=" + co[0], "yếu=" + co[1]);
  }
}
/* 2. lời giải, code ban đầu, bản sai */
const bad = {
  "send: ghi thường": [["yield storeRel(\"co\", 1);", "yield store(\"co\", 1);"]],
  "recv: đọc cờ thường": [["yield loadAcq(\"co\")", "yield load(\"co\")"]],
  "send: wmb đặt sau cả hai lệnh ghi": [["yield storeRel(\"co\", 1);", "yield store(\"co\", 1);\n  yield wmb();"]],
  "recv: rmb trước vòng chờ": [["while ((yield loadAcq(\"co\")) !== 1) { }", "yield rmb();\n  while ((yield load(\"co\")) !== 1) { }"]],
  "ghi seq lẻ bằng storeRel, không wmb": [["yield store(\"seq\", s + 1);\n  yield wmb();", "yield storeRel(\"seq\", s + 1);"]],
  "ghi seq chẵn thường": [["yield storeRel(\"seq\", s + 2);", "yield store(\"seq\", s + 2);"]],
  "đọc: thiếu rmb, loadAcq lần hai": [["yield rmb();", ""], ["const s2 = yield load(\"seq\");", "const s2 = yield loadAcq(\"seq\");"]],
  "đọc: lần đầu load thường": [["const s1 = yield loadAcq(\"seq\")", "const s1 = yield load(\"seq\")"]],
  "đọc: không kiểm số lẻ": [["if (s1 % 2 === 1) continue;", ""]],
  "đọc: không so lại seq": [["if (s1 === s2) return", "if (true) return"]],
  "Peterson: không mb": [["yield mb();                              // hai lệnh ghi ra tới RAM rồi mới đọc (store → load)", ""]],
  "Peterson: thay mb bằng rmb": [["yield mb();", "yield rmb();"]],
  "Peterson: turn ghi thường (không chặn flag)": [["yield storeRel(\"turn\", j);", "yield store(\"turn\", j);"]],
  "Peterson: mb giữa flag và turn, không mb trước vòng": [["yield storeRel(\"turn\", j);", "yield mb();\n  yield store(\"turn\", j);"], ["yield mb();                              // hai lệnh ghi ra tới RAM rồi mới đọc (store → load)", ""]],
  "Peterson: vòng chờ đọc thường": [["(yield loadAcq(\"flag\" + j)) === 1 && (yield loadAcq(\"turn\")) === j", "(yield load(\"flag\" + j)) === 1 && (yield load(\"turn\")) === j"]],
  "Peterson: nhả bằng store thường": [["yield storeRel(\"flag\" + i, 0);", "yield store(\"flag\" + i, 0);"]],
  "Peterson: nhường nhầm (turn = i)": [["yield storeRel(\"turn\", j);", "yield storeRel(\"turn\", i);"]],
  "thừa: mb trong recv": [["return yield load(\"du_lieu\");", "yield mb();\n  return yield load(\"du_lieu\");"]],
  "thừa: unlock mb + store": [["yield storeRel(\"flag\" + i, 0);", "yield mb();\n  yield store(\"flag\" + i, 0);"]],
  "thừa: hai mb trong lock": [["yield storeRel(\"turn\", j);", "yield mb();\n  yield store(\"turn\", j);"]],
  "ĐÚNG: send dùng wmb": [true, ["yield storeRel(\"co\", 1);", "yield wmb();\n  yield store(\"co\", 1);"]],
  "ĐÚNG: recv rmb sau vòng": [true, ["while ((yield loadAcq(\"co\")) !== 1) { }", "while ((yield load(\"co\")) !== 1) { }\n  yield rmb();"]],
  "ĐÚNG: seq chẵn dùng wmb": [true, ["yield storeRel(\"seq\", s + 2);", "yield wmb();\n  yield store(\"seq\", s + 2);"]],
  "ĐÚNG: đọc dùng hai rmb": [true, ["const s1 = yield loadAcq(\"seq\");       // đọc seq rồi mới đọc dữ liệu\n    if (s1 % 2 === 1) continue;", "const s1 = yield load(\"seq\");\n    if (s1 % 2 === 1) continue;\n    yield rmb();"]],
  "ĐÚNG: Peterson wmb giữa flag, turn": [true, ["yield storeRel(\"turn\", j);", "yield wmb();\n  yield store(\"turn\", j);"]],
};
const s = run(sec.sol); console.log("lời giải:", s.length ? "TRƯỢT " + JSON.stringify(s).slice(0, 600) : "qua hết"); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt bài", st.map(x => x[0]).join()); if (!st.length) fail++;
for (const [name, list] of Object.entries(bad)) {
  const dung = list[0] === true; let code = sec.sol, thay = true;
  for (const [a, b] of dung ? list.slice(1) : list) { const m = code.replace(a, b); if (m === code) thay = false; code = m; }
  if (!thay) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(code);
  if (dung) { console.log(r.length ? "OAN " : "qua ", name); if (r.length) fail++; }
  else { console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x[0]).join()); if (!r.length) fail++; }
}
console.log(fail ? "CÓ LỖI " + fail : "đạt");
process.exit(fail ? 1 : 0);

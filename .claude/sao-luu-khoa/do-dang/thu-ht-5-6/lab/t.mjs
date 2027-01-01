import fs from "node:fs";
const d = "D:/Temp/claude/s/808512082245/scratchpad/thu-ht-5-6/lab/";
const R = f => fs.readFileSync(d + f, "utf8");
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, env = {}) => { const k = Object.keys(env); return new Function(...k, '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...k.map(x => env[x])); };
const W = new Function("ok", "load", R("worker.js") + "\nreturn { makeEnv, TESTS, lietKe, API };")(ok, load);
const { load: L, loadAcq: A, store: S, storeRel: Sr, mb, rmb, wmb } = W.API;
/* litmus */
const lit = (name, p0, p1, bad) => {
  for (const yeu of [false, true]) {
    const r = W.lietKe([p0, p1], { yeu, ghiKetQua: v => (v[0] ?? []).concat(v[1] ?? []).join("") });
    console.log(name.padEnd(22), yeu ? "yếu" : "TSO", r.kq.includes(bad) ? "CHO PHÉP" : "cấm     ", r.kq.join(" "), r.soTrangThai);
  }
};
const sb = (x, y, f) => function* () { yield S(x, 1); if (f) yield f(); return [yield L(y)]; };
lit("SB", sb("x", "y"), sb("y", "x"), "00");
lit("SB rel/acq", function* () { yield Sr("x", 1); return [yield A("y")]; }, function* () { yield Sr("y", 1); return [yield A("x")]; }, "00");
lit("SB mb", sb("x", "y", mb), sb("y", "x", mb), "00");
lit("SB mb một bên", sb("x", "y", mb), sb("y", "x"), "00");
const mpw = (f, st = S) => function* () { yield S("data", 1); if (f) yield f(); yield st("flag", 1); };
const mpr = (f, ld = L) => function* () { const a = yield ld("flag"); if (f) yield f(); const b = yield L("data"); return [a, b]; };
lit("MP", mpw(), mpr(), "10");
lit("MP chỉ ghi (wmb)", mpw(wmb), mpr(), "10");
lit("MP chỉ đọc (rmb)", mpw(), mpr(rmb), "10");
lit("MP wmb/rmb", mpw(wmb), mpr(rmb), "10");
lit("MP rel/acq", mpw(null, Sr), mpr(null, A), "10");
lit("CoRR (đọc lùi)", function* () { yield S("x", 1); yield S("x", 2); }, function* () { return [yield L("x"), yield L("x"), yield L("x")]; }, "210");
/* lab */
const sol = R("sol.js"), start = R("start.js");
for (const [n, c] of [["sol", sol], ["start", start]]) {
  const e = W.makeEnv(c);
  for (const T of W.TESTS) { const t0 = Date.now(); let m = "qua"; try { T.run(e); } catch (x) { m = "TRƯỢT " + (x.fail || x.stack).slice(0, 500); } console.log(n, T.name, Date.now() - t0, "ms", m); }
}

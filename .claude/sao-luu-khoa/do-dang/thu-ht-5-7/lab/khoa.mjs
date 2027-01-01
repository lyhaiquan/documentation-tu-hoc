import fs from "node:fs";
const d = "D:/Temp/claude/s/808512082245/scratchpad/thu-ht-5-7/lab/";
const R = f => fs.readFileSync(d + f, "utf8").replace(/\r/g, "");
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, env = {}) => new Function(...Object.keys(env), '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...Object.values(env));
const extra = `
function thu(e, soDoi, lanDoc, lan, hat) {
  const luong = [nguoiDoc(e, 0, { lan: lanDoc }), nguoiGhi(e, "ghi1", xoa(1))];
  for (let i = 2; i < 2 + soDoi; i++) luong.push(nguoiGhi(e, "ghi" + i, [["doi"], ["doi"]]));
  nhieuLich({ luong, kiem: daFree("A"), tran: 500 }, lan, hat);
}`;
const W = new Function("ok", "load", R("worker.js") + extra + "\nreturn { makeEnv, thu };")(ok, load);
const code = R("sol.js").replace("yield m.khoa();", "").replace("yield m.mo();", "");
for (const [n, l] of [[1, 1], [2, 1], [3, 1], [2, 2]]) for (const h of [1, 2]) {
  const t = Date.now();
  try { W.thu(W.makeEnv(code), n, l, 30000, h); console.log(n, l, "lọt", Date.now() - t); }
  catch (x) { console.log(n, l, "bắt", Date.now() - t, (x.fail || x.stack).slice(0, 1500)); process.exit(); }
}

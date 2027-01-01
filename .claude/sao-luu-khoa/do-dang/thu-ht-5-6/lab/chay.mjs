import { bad } from "./m.mjs";
import fs from "node:fs";
const d = "D:/Temp/claude/s/808512082245/scratchpad/thu-ht-5-6/lab/";
const R = f => fs.readFileSync(d + f, "utf8").replace(/\r/g, "");
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, env = {}) => { const k = Object.keys(env); return new Function(...k, '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...k.map(x => env[x])); };
const run = code => { const W = new Function("ok", "load", R("worker.js") + "\nreturn { makeEnv, TESTS };")(ok, load); const e = W.makeEnv(code); return W.TESTS.flatMap((t, i) => { try { t.run(e); return []; } catch (x) { return [[i + 1, x.fail || x.stack]]; } }); };
for (const [n, c] of [["sol", R("sol.js")], ["start", R("start.js")]]) { const t = Date.now(); const r = run(c); console.log(n, "trượt", r.map(x => x[0]).join(), Date.now() - t, "ms"); }
for (const [name, list] of Object.entries(bad)) {
  const dung = list[0] === true; let code = R("sol.js"), thay = true;
  for (const [a, b] of typeof list[0] === "object" ? list : list.slice(1)) { const m = code.replace(a, b); if (m === code) thay = false; code = m; }
  if (!thay) { console.log("KHÔNG THAY ĐƯỢC", name); continue; }
  const t = Date.now(); const r = run(code);
  console.log(dung ? (r.length ? "OAN " : "qua ") : (r.length ? "bắt " : "LỌT "), name, r.map(x => x[0]).join(), Date.now() - t, "ms", dung && r.length ? r[0][1].slice(0, 400) : "");
}

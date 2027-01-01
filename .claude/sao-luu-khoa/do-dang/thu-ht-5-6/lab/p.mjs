import fs from "node:fs";
const R = f => fs.readFileSync(f, "utf8").replace(/\r/g, "");
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, env = {}) => { const k = Object.keys(env); return new Function(...k, '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...k.map(x => env[x])); };
for (let k = 0; k < 3; k++) {
  const W = new Function("ok", "load", R("worker.js") + "\nreturn { makeEnv, TESTS, metaOf };")(ok, load); const e = W.makeEnv(R("sol.js"));
  const l = []; const T = Date.now();
  for (const t of W.TESTS) { const t0 = Date.now(); t.run(e); l.push((Date.now() - t0) + "/" + W.metaOf()); }
  console.log(Date.now() - T, l.join(" | "));
}

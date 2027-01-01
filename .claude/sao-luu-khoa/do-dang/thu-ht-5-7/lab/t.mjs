import fs from "node:fs";
const d = "D:/Temp/claude/s/808512082245/scratchpad/thu-ht-5-7/lab/";
const R = f => fs.readFileSync(d + f, "utf8").replace(/\r/g, "");
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, env = {}) => new Function(...Object.keys(env), '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...Object.values(env));
const make = () => new Function("ok", "load", R("worker.js") + "\nreturn { makeEnv, TESTS, metaOf };")(ok, load);
for (const f of ["sol.js", "start.js"]) {
  const W = make(); let t0 = Date.now();
  W.TESTS.forEach((t, i) => { const a = Date.now(); try { t.run(W.makeEnv(R(f))); console.log(f, i + 1, "qua", Date.now() - a, "ms"); } catch (x) { console.log(f, i + 1, "trượt", (x.fail || x.stack).slice(0, 400)); } });
  console.log(W.metaOf(), Date.now() - t0, "ms");
}

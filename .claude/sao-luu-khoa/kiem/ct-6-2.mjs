import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-6-2.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + (x.fail || x.message); } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
"đếm dồn không liên tiếp": ["Math.min(-1, dem[loai] - 1)", "dem[loai] - 1"],
"đạt dồn không liên tiếp": ["Math.max(1, dem[loai] + 1)", "dem[loai] + 1"],
"readiness giết": ["if (hong) sanSang = false;\n        return { sanSang, giet: false };", "if (hong) sanSang = false;\n        return { sanSang, giet: hong };"],
"readiness hỏng một lần là ra": ["if (hong) sanSang = false;", "if (!dat) sanSang = false;"],
"readiness bỏ qua dat": ["if (xong) sanSang = true;", "if (dat) sanSang = true;"],
"startup không chặn": ['loai === "startup" ? !daKhoiDong : daKhoiDong', 'loai === "startup" ? !daKhoiDong : true'],
"startup thăm mãi": ['loai === "startup" ? !daKhoiDong : daKhoiDong', 'loai === "startup" ? true : daKhoiDong'],
"giết không làm lại": ["if (hong) { lamLai(); return { sanSang, giet: true }; }", "if (hong) { return { sanSang, giet: true }; }"],
"startup không giết": ["if (hong) { lamLai();", 'if (hong && loai !== "startup") { lamLai();'],
"không readiness thì không sẵn sàng": ["sanSang = !spec.readiness && daKhoiDong;", "sanSang = false;"],
"không readiness sẵn sàng quá sớm": ["sanSang = !spec.readiness && daKhoiDong;", "sanSang = !spec.readiness;"],
"startup xong quên sẵn sàng": ["if (!spec.readiness) sanSang = true; }", "}"],
"liveness hỏi db": ['liveness: { duong: "/song"', 'liveness: { duong: "/db"'],
"readiness hỏi db": ['readiness: { duong: "/san-sang"', 'readiness: { duong: "/db"'],
"readiness hỏi /song, không startup": ['startup: { duong: "/san-sang", moi: 5, cho, nguong: Math.ceil(app.khoiDong * 1.5 / 5) + 1, dat: 1 },\n    readiness: { duong: "/san-sang"', 'startup: null,\n    readiness: { duong: "/song"'],
"cho ngắn": ["const cho = app.treTai + 1;", "const cho = 1;"],
"startup ngắn": ["Math.ceil(app.khoiDong * 1.5 / 5) + 1", "6"],
"liveness quá chậm": ["moi: 10, cho, nguong: 3", "moi: 60, cho, nguong: 5"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 130)); } console.log("bỏ sót:", sot);

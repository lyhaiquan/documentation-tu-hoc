import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-3-1.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}};globalThis.mt=(c,i)=>{const e=makeEnv(c);TESTS[i].run(e);return e.meta}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const t0 = Date.now(), L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết", Date.now() - t0 + " ms"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N); ctx.C = sec.sol; console.log(vm.runInContext("[0].map(i=>mt(C,i))", ctx));
const bad = {
"đếm cả máy chết": ["dangCo.may.filter(m => m.song)", "dangCo.may"],
"không xóa pod máy chết": ['if (!dung.has(p.may)) viec.push({ viec: "xoa", ten: p.ten });', 'if (!dung.has(p.may)) continue;'],
"pod cũ tính là đúng": ["else if (p.phienBan !== muon.phienBan) cu.push(p);", "else if (false) cu.push(p);"],
"tạo vào máy đầu": ["dung.get(b).length < dung.get(a).length ? b : a);\n    viec.push({ viec: \"tao\"", "dung.get(b).length < -1 ? b : a);\n    viec.push({ viec: \"tao\""],
"không ghi sổ khi tạo": ["dung.get(may).push(null);", ""],
"bù theo banSao, không trừ đang có": ["let co = [...dung.values()].reduce((s, l) => s + l.length, 0);", "let co = 0;"],
"không bớt thừa": ["while (co > muon.banSao)", "while (false)"],
"bớt ở máy ít nhất": ["dung.get(b).length > dung.get(a).length ? b : a);\n    viec.push({ viec: \"xoa\"", "dung.get(b).length && dung.get(b).length < dung.get(a).length ? b : a);\n    viec.push({ viec: \"xoa\""],
"bỏ cũ trước": ["  return viec;\n}", "  viec.sort((a, b) => (a.viec === \"tao\") - (b.viec === \"tao\"));\n  return viec;\n}"],
"quên bản cũ": ['for (const p of cu) viec.push', 'for (const p of []) viec.push'],
"một việc cũ mỗi lần": ['for (const p of cu) viec.push', 'for (const p of cu.slice(0, 1)) viec.push'],
"san đều pod khỏe": ["  for (const p of cu) viec.push", "  { const l = [...dung.values()]; if (l.length > 1) { const a = l.reduce((x, y) => y.length > x.length ? y : x), b = l.reduce((x, y) => y.length < x.length ? y : x); if (a.length - b.length > 1 && a[0]) viec.push({ viec: \"xoa\", ten: a[0].ten }); } }\n  for (const p of cu) viec.push"],
"tạo khi không còn máy": ["while (song.length && co < muon.banSao)", "while (co < muon.banSao)"],
"sửa đầu vào": ["const viec = [];", "const viec = []; dangCo.may.reverse();"],
"tạo thiếu một": ["co < muon.banSao) {", "co < muon.banSao - (co > 0)) {"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

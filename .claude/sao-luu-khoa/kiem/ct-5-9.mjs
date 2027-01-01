import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-5-9.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}};globalThis.mt=(c,i)=>{const e=makeEnv(c);TESTS[i].run(e);return e.meta}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N); ctx.C = sec.sol; console.log(vm.runInContext("[0,4].map(i=>mt(C,i))", ctx));
const bad = {
  "không sao lưu": ['viec.push({ loai: "saoLuu" })', "0"],
  "chỉ sao lưu một lần": ['Math.max(...c.api) < tang && !c.daSaoLuu', '!viec.some(v => v.loai === "saoLuu") && !c.daSaoLuu'],
  "nhảy cóc": ['while (n.kubelet < toi) viec.push({ loai: "kubelet", node: n.ten, ban: ++n.kubelet });', 'if (n.kubelet < toi) viec.push({ loai: "kubelet", node: n.ten, ban: n.kubelet = toi });'],
  "kcm trước api": ['    c.api.forEach((_, i) => nang(c.api, i, "api", tang));\n    c.daSaoLuu = false;', '    c.kcm.forEach((_, i) => nang(c.kcm, i, "kcm", tang));\n    c.api.forEach((_, i) => nang(c.api, i, "api", tang));\n    c.daSaoLuu = false;'],
  "quên scheduler": ['c.sched.forEach((_, i) => nang(c.sched, i, "sched", tang));', ""],
  "không drain": ['if (!n.drain) viec.push({ loai: "drain", node: n.ten });', ""],
  "quên uncordon": ['viec.push({ loai: "uncordon", node: n.ten })', "0"],
  "drain hết rồi mới nâng": ['[...c.nodes].sort', 'c.nodes.forEach(n => { if (n.kubelet < tang && !n.drain) { viec.push({ loai: "drain", node: n.ten }); n.drain = true; } });\n    [...c.nodes].sort'],
  "không xử node đang drain trước": [".sort((a, b) => !!b.drain - !!a.drain)", ""],
  "bỏ node": ['.forEach(n => nangNode(n, tang));', '.forEach(n => tang === dich && nangNode(n, tang));'],
  "quên proxy": ['while (n.proxy < toi) viec.push({ loai: "proxy", node: n.ten, ban: ++n.proxy });', ""],
  "node trước api": ["[...c.nodes].sort((a, b) => !!b.drain - !!a.drain).forEach(n => nangNode(n, tang));\n  }", "}\n  c.nodes.forEach(n => nangNode(n, dich));"],
  "lấy bản theo API đầu tiên": ["let tang = Math.max(...c.api)", "let tang = c.api[0] + 1"],
  "sửa thẳng đầu vào": ["const c = JSON.parse(JSON.stringify(cum)), viec = [];", "const c = cum, viec = [];"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

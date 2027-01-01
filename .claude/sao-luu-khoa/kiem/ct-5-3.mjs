import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-5-3.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{try{const e=makeEnv(c);TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 5000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết " + ctx.N); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "không kiểm nhóm": [' && yc.groups.includes("system:nodes")', ""],
  "không kiểm tiền tố": ['yc.user.startsWith("system:node:") && ', ""],
  "bỏ namespace": ["p.ns === ns && ", ""],
  "cho ghi secret": ["!DOC.includes(verb) || ", ""],
  "list không tên được": [" || !ns || !ten) return false;", " || !ns) return false; if (!ten) return true;"],
  "mirror mở quyền": ["!p.guong && ", ""],
  "quên secret của pv": ['return res === "secrets" && [', 'return false && ['],
  "pv không xét pod": ["pvs.has(ten) && pvCuaNode(node, pvs.get(ten))", "pvs.has(ten)"],
  "pvc list được": ['return verb === "get" && !!ten && coPod(node, ns, p => (p.pvcs', 'return DOC.includes(verb) && !!ten && coPod(node, ns, p => (p.pvcs'],
  "token mọi SA": ["coPod(node, ns, p => p.sa === ten)", "true"],
  "list pod mọi selector": ['yc.sel?.["spec.nodeName"] === node || cuaMinh', 'yc.sel?.["spec.nodeName"] || cuaMinh'],
  "đọc mọi node": ["return DOC.includes(verb) ? ten === node : GHI.includes(verb);", "return DOC.includes(verb) || GHI.includes(verb);"],
  "không xóa pod": ['else if (sk.loai === "xoaPod") pods.delete(sk.ns + "/" + sk.ten);', 'else if (sk.loai === "xoaPod") {}'],
  "xóa pv không gỡ": ["pvs.delete(sk.ten)", "0"],
  "node không cho thì cấm": ['return rbac(yc) ? "rbac" : "khong";', 'return !laNode && rbac(yc) ? "rbac" : "khong";'],
  "RBAC hỏi trước": ['if (laNode && nodeCho(', 'if (rbac(yc)) return "rbac";\n      if (laNode && nodeCho('],
  "khóa pod thiếu ns": ['const k = sk.pod.ns + "/" + sk.pod.ten;', 'const k = sk.pod.ten;'],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

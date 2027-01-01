import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-1-7.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names,env={})=>new Function(...Object.keys(env),'"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")(...Object.values(env));\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{try{const e=makeEnv(c);TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "không nối khóa cha": ["JSON.stringify([cha, s, them])", "JSON.stringify([s, them])"],
  "tính cả mtime": ["ctx.files[t].mode, ctx.files[t].noiDung", "ctx.files[t].mode, ctx.files[t].noiDung, ctx.files[t].mtime"],
  "bỏ quyền file": ["ctx.files[t].mode, ", ""],
  "bỏ nội dung": [", ctx.files[t].noiDung", ""],
  "COPY băm mọi file": ["filter(t => nguon.some(n => khop(n, t)))", "filter(t => true)"],
  "* khớp cả dấu gạch chéo": ['.join("[^/]*")', '.join(".*")'],
  "không neo đầu": ['new RegExp("^" + ', "new RegExp("],
  "chỉ khớp đúng tên": ['"(/.*)?$"', '"$"'],
  "không tính ENV ARG": ["const bien = { ...arg, ...env };", "const bien = {};"],
  "ARG đè ENV": ["const bien = { ...arg, ...env };", "const bien = { ...env, ...arg };"],
  "ARG bỏ mặc định": ["ctx.args[k] ?? md ?? \"\"", 'ctx.args[k] ?? ""'],
  "biến vào khóa mọi bước": ["JSON.stringify([cha, s, them])", "JSON.stringify([cha, s, them, arg, env])"],
  "chỉ nhớ lần trước": ["const kq = [];\n  for", "const kq = []; const cu = new Set(so); so.clear(); so.has = k => cu.has(k);\n  for"],
  "sapLai bỏ phụ thuộc": ["if (b.can.every(c => da.some(x => x.ten === c)))", "if (true)"],
  "sapLai tính riêng từng bước": ["truot = truot || b.doi", "truot = b.doi"],
  "sapLai lấy thứ tự đầu": ["if (t < min)", "if (!tot)"],
  "sapLai tham theo số lần đổi": ["thu([], cacBuoc);", "{ const n = b => commits.filter(c => b.doi.some(f => c.includes(f))).length; const da = []; let con = [...cacBuoc]; while (con.length) { const x = con.filter(b => b.can.every(c => da.some(y => y.ten === c))).sort((a, b) => n(a) - n(b))[0]; da.push(x); con = con.filter(y => y !== x); } return da.map(b => b.ten); }"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

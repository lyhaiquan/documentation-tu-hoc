import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-5-2.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{try{const e=makeEnv(c);TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 5000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const t0 = Date.now(), L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết " + ctx.N, Date.now() - t0 + " ms"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "bỏ chưa hiệu lực": ['if (luc < to.tu) return { loi: "chua-hieu-luc" };', ""],
  "den là hết": ["if (luc > to.den) return", "if (luc >= to.den) return"],
  "tu chưa dùng được": ["if (luc < to.tu) return", "if (luc <= to.tu) return"],
  "IP so cả DNS": ["return to.ip.includes(ten);", "return to.ip.includes(ten) || to.dns.includes(ten);"],
  "phân biệt hoa thường": ["const t = ten.toLowerCase()", "const t = ten"],
  "CN là tên máy": ["if (dung === \"server\" && !khopTen(to, ten))", "if (dung === \"server\" && !khopTen(to, ten) && to.cn !== ten)"],
  "* nhiều nhãn": ["return m.length === t.length && m.every", "if (m[0] === \"*\") return ten.endsWith(mau.slice(1));\n    return m.length === t.length && m.every"],
  "* ở mọi vị trí": ["(i === 0 && p === \"*\")", "p === \"*\""],
  "không kiểm chữ ký": ["c.khoa === to.kyBang && ", ""],
  "chỉ CA cùng tên đầu tiên": ["const coCA = kho.some(c => c.cn === to.capBoi && c.khoa", "const c0 = kho.find(c => c.cn === to.capBoi);\n  const coCA = [c0].some(c => c && c.khoa"],
  "không kiểm laCA": ["c.laCA && ", ""],
  "không kiểm hạn CA": [" && luc >= c.tu && luc <= c.den", ""],
  "eku rỗng là cấm": ["to.eku.length && !to.eku.includes(dung)", "!to.eku.includes(dung)"],
  "bỏ eku": ['if (to.eku.length && !to.eku.includes(dung)) return { loi: "sai-muc-dich" };', ""],
  "tên trước hạn": ['if (luc < to.tu) return', 'if (dung === "server" && !khopTen(to, ten)) return { loi: "sai-ten" };\n  if (luc < to.tu) return'],
  "quên authenticated": ['[...to.o, "system:authenticated"]', "to.o"],
  "chỉ O đầu": ['[...to.o, "system:authenticated"]', '[...to.o.slice(0, 1), "system:authenticated"]'],
  "nhận CN rỗng": ['if (!to.cn) return { loi: "thieu-cn" };', ""],
  "không tờ là lỗi": ['return { user: "system:anonymous", groups: ["system:unauthenticated"] };', 'return { loi: "ca-la" };'],
  "thieuSan bỏ qua wildcard": ["return cacTen.filter(t => !khopTen(to, t));", "return cacTen.filter(t => !to.dns.includes(t) && !to.ip.includes(t));"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 120)); } console.log("bỏ sót:", sot);

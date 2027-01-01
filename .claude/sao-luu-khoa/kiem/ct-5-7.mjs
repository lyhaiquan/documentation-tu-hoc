import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-5-7.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{try{const e=makeEnv(c);TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 5000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const s = run(sec.sol), d = run(sec.start);
console.log("số bài", ctx.N, "| lời giải trượt", s.length, s, "| ban đầu trượt", d.length);
const bad = {
  "lấy dòng khớp đầu tiên": ["if (n > dai && khop", "if (!tot && khop"],
  "tiền tố ngắn nhất": ["if (n > dai && khop", "if ((dai < 0 || n < dai) && khop"],
  "so chuỗi thay vì bit": ["return (so(dich) & mn) >>> 0 === (goc & mn) >>> 0;", "return n === 0 || dich.startsWith(dst.split('/')[0].split('.').slice(0, n / 8).join('.'));"],
  "IP trần coi là /24": ["n === undefined ? 32 : +n", "n === undefined ? 24 : +n"],
  "thêm cả node mình": ["n.ten !== toi && n.podCIDR", "n.podCIDR"],
  "không bỏ node chưa có dải": ["n.ten !== toi && n.podCIDR", "n.ten !== toi"],
  "đè route người khác": ["if (cu.some(r => r.proto !== 200)) continue;", ""],
  "không sửa via": ['else if (cu[0].via !== via) viec.push({ viec: "sua", dst, via });', ""],
  "luôn thêm lại": ["if (!cu.length) viec.push", "if (true) viec.push"],
  "không xóa": ["if (r.proto === 200 && !muon.has(r.dst))", "if (false)"],
  "xóa cả route người khác": ["if (r.proto === 200 && !muon.has(r.dst))", "if (r.via && r.dst !== 'default' && !muon.has(r.dst))"],
  "cùng node vẫn đòi route": ['if (a === b) return "thong";', ""],
  "bỏ qua chiều về": ['return traRoute(b.bang, tu)?.via === a.ip ? "thong" : "mat-ve";', 'return "thong";'],
  "bỏ qua masquerade": ['if (a.ipMasq) return "thong";', ""],
  "masquerade nhầm node": ["if (a.ipMasq)", "if (b.ipMasq)"],
  "chỉ cần có route, không xét via": ["if (traRoute(a.bang, den)?.via !== b.ip)", "if (!traRoute(a.bang, den)?.via)"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

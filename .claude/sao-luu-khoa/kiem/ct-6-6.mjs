import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-6-6.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + (x.fail || x.message); } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
"lấy cái đầu": ["if (!nho || v.gb < nho.gb) nho = v;", "if (!nho) nho = v;"],
"lấy cái to nhất": ["v.gb < nho.gb) nho", "v.gb > nho.gb) nho"],
"vừa khít thì loại": ["if (v.gb < don.gb ||", "if (v.gb <= don.gb ||"],
"quên lớp": ["v.lop !== don.lop || ", ""],
"quên kiểu truy cập": [" || !v.che.includes(don.che)", ""],
"quên vùng": ["if (v.gb < don.gb || !hopVung(v)) continue;", "if (v.gb < don.gb) continue;"],
"đĩa không vùng bị loại": ["!v.vung || vung === undefined", "vung === undefined"],
"lấy cả đĩa bận": ['if (v.danhCho || v.trangThai !== "Available") continue;', ''],
"chỉ xét danhCho": ['v.danhCho || v.trangThai !== "Available"', 'v.danhCho'],
"chỉ xét trạng thái": ['v.danhCho || v.trangThai !== "Available"', 'v.trangThai !== "Available"'],
"không ưu tiên đĩa riêng": ["if (rieng) return hopVung(rieng) ? rieng.ten : null;", ""],
"đĩa riêng bỏ qua vùng": ["return hopVung(rieng) ? rieng.ten : null;", "return rieng.ten;"],
"không đợi pod": ["if (don.cho && vung === undefined) return null;", ""],
"luôn đợi pod": ["if (don.cho && vung === undefined) return null;", "if (vung === undefined) return null;"],
"node bỏ qua cấp phát": [" || (!daDat && lop.capPhat.includes(n.vung))", ""],
"node quên đĩa đã ghép": ["(!daDat && lop", "(lop"],
"Retain trả về kho": ['trangThai: "Released" }', 'trangThai: "Available", danhCho: null }'],
"Retain quên khóa": ['trangThai: "Released" }', 'trangThai: "Released", danhCho: null }'],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 130)); } console.log("bỏ sót:", sot);

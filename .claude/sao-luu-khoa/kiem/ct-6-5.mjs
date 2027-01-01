import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-6-5.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + (x.fail || x.message); } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
"xóa bản cũ quá sớm": ['fs.doiTen("..data_tmp", "..data");', 'if (cu) { fs.xoa(cu); } fs.doiTen("..data_tmp", "..data"); if (cu) return;'],
"xóa liên kết rồi tạo lại": ['fs.lienKet(ban, "..data_tmp");', 'if (cu) fs.xoa("..data"); fs.lienKet(ban, "..data_tmp");'],
"viết sau khi đổi": ['for (const k of ten) fs.ghi(ban + "/" + k, cauHinh[k]);', ''],
"không so nội dung": ["if (cu) {\n    const dangCo", "if (false) {\n    const dangCo"],
"so thiếu tên": ["dangCo.length === ten.length && ", ""],
"so mỗi tên": [' && fs.doc(cu + "/" + k) === cauHinh[k]', ''],
"không dọn tmp": ['if (fs.docLienKet("..data_tmp")) fs.xoa("..data_tmp");', ''],
"không thêm tên mới": ['for (const k of ten) if (!fs.docLienKet(k)) fs.lienKet("..data/" + k, k);', 'if (!cu) for (const k of ten) fs.lienKet("..data/" + k, k);'],
"không bớt tên cũ": ['if (!k.startsWith("..") && !(k in cauHinh)) fs.xoa(k);', ';'],
"liên kết thẳng vào bản": ['"..data/" + k, k)', 'ban + "/" + k, k)'],
"không dọn bản cũ": ["if (cu) fs.xoa(cu);", ""],
"băm theo thứ tự": ["Object.keys(cauHinh).sort()", "Object.keys(cauHinh)"],
"băm nối chuỗi": ["JSON.stringify(Object.keys(cauHinh).sort().map(k => [k, cauHinh[k]]))", 'Object.keys(cauHinh).sort().map(k => k + "=" + cauHinh[k]).join(",")'],
"băm mỗi giá trị": ["[k, cauHinh[k]]", "cauHinh[k]"],
"băm mỗi tên": ["[k, cauHinh[k]]", "k"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 130)); } console.log("bỏ sót:", sot);

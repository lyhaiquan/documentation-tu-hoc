import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-1-4.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "không bỏ qua lớp đã có": ["if (kho.lop.has(l.digest)) { boQua++; continue; }", ""],
  "tải rồi mới bỏ qua": ["if (kho.lop.has(l.digest)) { boQua++; continue; }\n    const data = reg.blob(l.digest);", "const data = reg.blob(l.digest);\n    if (kho.lop.has(l.digest)) { boQua++; continue; }"],
  "không kiểm băm": ["if (reg.bam(data) !== l.digest) throw", "if (false) throw"],
  "lớp hỏng thì bỏ qua lặng lẽ": ['throw new Error("digest không khớp: " + l.digest);', "continue;"],
  "ghi kho trước khi kiểm": ["    if (reg.bam(data)", "    kho.lop.set(l.digest, { size: l.size, raw: l.raw });\n    if (reg.bam(data)"],
  "ghi image trước khi tải": ["let taiVe = 0, boQua = 0;", "let taiVe = 0, boQua = 0;\n  kho.anh.set(ref, m.layers.map(l => l.digest));"],
  "hỏng thì xóa lớp tốt": ["for (const l of m.layers) {", "const truoc = new Map(kho.lop);\n  for (const l of m.layers) { if (l !== m.layers[0]) {} try { reg.bam; } finally {}"],
  "tính tải bằng raw": ["taiVe += l.size;", "taiVe += l.raw;"],
  "không đếm boQua": ["boQua++; continue;", "continue;"],
  "đĩa đếm theo image": ["for (const l of kho.lop.values()) tong += l.raw;", "for (const ds of kho.anh.values()) for (const d of ds) tong += kho.lop.get(d).raw;"],
  "đĩa dùng size nén": ["tong += l.raw;", "tong += l.size;"],
  "rmi xóa hết": ["if (conDung.has(d) || !kho.lop.has(d)) continue;", "if (!kho.lop.has(d)) continue;"],
  "rmi ref lạ im lặng": ['if (!ds) throw new Error("không có image " + ref);', "if (!ds) return 0;"],
  "rmi đếm lớp trùng": ["for (const d of new Set(digests)) {", "for (const d of digests) {\n    if (!conDung.has(d) && kho.lop.has(d)) tong += 0;"],
  "rmi trả cả lớp giữ lại": ["if (conDung.has(d) || !kho.lop.has(d)) continue;", "if (!kho.lop.has(d)) continue;\n    if (conDung.has(d)) { tong += kho.lop.get(d).raw; continue; }"],
  "rmi dọn luôn cả kho": ["return xoaNeuMoCoi(kho, ds);", "return xoaNeuMoCoi(kho, [...kho.lop.keys()]);"],
  "dọn không làm gì": ["return xoaNeuMoCoi(kho, [...kho.lop.keys()]);", "return 0;"],
  "dọn xóa sạch": ["return xoaNeuMoCoi(kho, [...kho.lop.keys()]);", "let t = 0; for (const l of kho.lop.values()) t += l.raw; kho.lop.clear(); return t;"],
};
delete bad["hỏng thì xóa lớp tốt"]; bad["hỏng thì xóa lớp tốt"] = ['throw new Error("digest không khớp: " + l.digest);', '{ kho.lop.clear(); throw new Error("hỏng"); }'];
delete bad["rmi đếm lớp trùng"];
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 100)); } console.log("bỏ sót:", sot);

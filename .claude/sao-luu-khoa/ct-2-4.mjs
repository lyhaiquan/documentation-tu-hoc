import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-2-4.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{try{const e=makeEnv(c);TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.__c = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(__c,${i})`, ctx, { timeout: 2000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "36 byte": ["khung.dai + 50", "khung.dai + 36"],
  "54 byte": ["khung.dai + 50", "khung.dai + 54"],
  "không cộng": ["khung.dai + 50", "khung.dai"],
  "đổ chỉ máy đầu": ["biet ? [biet] : vtep.khac", "biet ? [biet] : vtep.khac.slice(0, 1)"],
  "lạ thì bỏ": ["biet ? [biet] : vtep.khac", "biet ? [biet] : []"],
  "nhóm vẫn tra bảng": ["laNhom(khung.dich) ? undefined : ", ""],
  "nhóm chỉ là ff": ["(parseInt(mac.slice(0, 2), 16) & 1) === 1", 'mac === "ff:ff:ff:ff:ff:ff"'],
  "không kiểm cổng": ["goi.cong !== 4789 || ", ""],
  "không kiểm đích": [" || goi.dichIP !== vtep.ip", ""],
  "không kiểm cờ": ["(goi.co & 0x08) === 0 || ", ""],
  "cờ phải bằng 8": ["(goi.co & 0x08) === 0", "goi.co !== 0x08"],
  "không kiểm VNI": [" || goi.vni !== vtep.vni", ""],
  "học trước khi kiểm": ["  if (goi.cong !== 4789", "  vtep.fdb.set(goi.khung.nguon, goi.nguonIP);\n  if (goi.cong !== 4789"],
  "không học": ["vtep.fdb.set(goi.khung.nguon, goi.nguonIP);", ""],
  "chỉ học lần đầu": ["if (!laNhom(goi.khung.nguon)) ", "if (!laNhom(goi.khung.nguon) && !vtep.fdb.has(goi.khung.nguon)) "],
  "học cả nguồn nhóm": ["if (!laNhom(goi.khung.nguon)) ", ""],
  "không kiểm thap": ["if (!gui(thap)) return null;", ""],
  "floor lặp vô hạn": ["Math.ceil", "Math.floor"],
  "trả hỏng một byte": ["if (gui(giua)) lo = giua; else hi = giua - 1;", "if (gui(giua)) lo = giua; else hi = giua;\n    if (hi - lo === 1) return hi;"],
  "quên cao": ["while (lo < hi) {", "while (lo < hi - 1) {"],
  "quét tuyến tính": ["const giua = Math.ceil((lo + hi) / 2);", "const giua = lo + 1;"],
  "cứng khoảng": ["let lo = thap, hi = cao;", "let lo = thap, hi = 9000;"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 100)); } console.log("bỏ sót:", sot);

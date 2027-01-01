import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-5-8.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{try{const e=makeEnv(c);TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 5000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết " + ctx.N); const T = run(sec.start); console.log("ban đầu trượt:", T.length, "/", ctx.N);
const bad = {
  "phép đầu tiên tách được": ["if (nhanhTo < toNhat)", "if (nhanhTo < con.length && !chon)"],
  "chọn phép lệch nhất": ["const nhanhTo = Math.max(dat, con.length - dat);", "const nhanhTo = dat && dat < con.length ? Math.min(dat, con.length - dat) : con.length;"],
  "quên sort": ["return con.sort();", "return con;"],
  "trả một lỗi khi trùng": ["return con.sort();", "return con.slice(0, 1);"],
  "dừng khi còn 2": ["if (!chon) return con.sort();", "if (!chon || con.length <= 2) return con.sort();"],
  "lọc ngược": ["bang[l][chon] === kq", "bang[l][chon] !== kq"],
  "không lọc theo FAIL": ["con = con.filter(l => bang[l][chon] === kq);", "con = kq ? con.filter(l => bang[l][chon]) : con.filter(l => !bang[l][chon] || con.length < 3);"],
  "xóa dòng khỏi bảng": ["con = con.filter(l => bang[l][chon] === kq);", "con = con.filter(l => bang[l][chon] === kq || (delete bang[l], false));"],
  "không nhớ lành": ["let con = Object.keys(bang); ", "let con = Object.keys(bang).filter(l => l !== \"lành\"); "],
  "thử hết rồi mới lọc": ["for (;;) {", "for (const p of phep) thu(p);\n  for (;;) {"],
  "xác nhận thừa": ["if (!chon) return con.sort();", "if (!chon) { if (phep.length) thu(phep[0]); return con.sort(); }"],
  "tên phép cố định": ["const phep = Object.keys(bang[con[0]]);", "const phep = [\"secret\",\"deploy\",\"pf0\",\"logs0\",\"np0\",\"np1\",\"exec0\",\"pf1\"];"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

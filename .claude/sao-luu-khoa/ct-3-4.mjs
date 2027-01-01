import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-3-4.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}};globalThis.mt=(c,i)=>{const e=makeEnv(c);TESTS[i].run(e);return e.meta}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const t0 = Date.now(), L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết", Date.now() - t0 + " ms"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N); ctx.C = sec.sol; console.log(vm.runInContext("[6].map(i=>mt(C,i))", ctx));
const bad = {
  "tách phẩy trong ngoặc": ["sel.split(/,(?![^(]*\\))/)", "sel.split(\",\")"],
  "HOẶC": ["return phanTich(sel).every(", "return !sel || phanTich(sel).some("],
  "!= đòi có khóa": [": !trung;", ": co && !trung;"],
  "= khi thiếu khóa": ["const trung = co && giaTri.includes(nhan[khoa]);", "const trung = !co || giaTri.includes(nhan[khoa]);"],
  "rỗng là không có": ["const co = Object.prototype.hasOwnProperty.call(nhan, khoa);", "const co = !!nhan[khoa];"],
  "== thành !=": ["m[2] === \"!=\" ? \"!=\" : \"=\"", "m[2] === \"=\" ? \"=\" : \"!=\""],
  "không trim giá trị in": ["m[3].split(\",\").map(v => v.trim())", "m[3].split(\",\")"],
  "so tên thay uid": ["p.chu.uid !== rs.uid", "p.chu.ten !== rs.ten"],
  "giành pod có chủ": ["if (p.chu.uid !== rs.uid) continue;", "if (p.chu.uid !== rs.uid) { if (dung) { ra.nhan.push(p.ten); cua.push(p); } continue; }"],
  "nhận pod đang xóa": ["if (p.dangXoa) continue;", "if (p.dangXoa && p.chu) continue;"],
  "đếm pod đang xóa": ["if (p.dangXoa) continue;", "if (p.dangXoa && !p.chu) continue;"],
  "quên buông": ["else ra.buong.push(p.ten);", "else {}"],
  "rs đang xóa vẫn làm": ["if (rs.dangXoa) return ra;", ""],
  "không đếm pod nhận": ["ra.nhan.push(p.ten); cua.push(p);", "ra.nhan.push(p.ten);"],
  "xóa pod già trước": ["a.tuoi - b.tuoi", "b.tuoi - a.tuoi"],
  "xóa Ready trước": ["a.ready - b.ready", "b.ready - a.ready"],
  "bỏ qua ready": ["a.ready - b.ready || ", ""],
  "xếp tại chỗ": ["else ra.xoa = cua.sort(", "else ra.xoa = pods.sort("],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

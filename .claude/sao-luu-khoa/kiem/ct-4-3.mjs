import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-4-3.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
"rev bắt đầu từ 0": ["let rev = 1,", "let rev = 0,"],
"del khóa không có vẫn tăng": ["if (doi) rev = moi;", "rev = moi;"],
"version không đếm lại": ["const cu = tim(o.key, moi);", "const cu = tim(o.key, moi) || ds.findLast(b => b.key === o.key && b.value !== null);"],
"create đổi mỗi lần ghi": ["create: cu ? cu.create : moi", "create: moi"],
"mỗi op một revision": ["if (doi) rev = moi;\n", "if (doi) rev = moi + ops.length - 1;\n"],
"txn không xét điều kiện": ["ghi(ok ? thanh : bai);", "ghi(thanh);"],
"txn chỉ cần một điều kiện": ["dk.every(", "dk.some("],
"txn bỏ nhánh bai": ["ghi(ok ? thanh : bai);", "ghi(ok ? thanh : []);"],
"watch bỏ DELETE": ["ds.filter(b => b.rev >= tuRev)", "ds.filter(b => b.rev >= tuRev && b.value !== null)"],
"watch lớn hơn hẳn": ["b.rev >= tuRev", "b.rev > tuRev"],
"đọc tại mốc bị lỗi": ["if (r < daNen)", "if (r <= daNen)"],
"compact bỏ mọi bản cũ": ["ds = ds.filter(b => b.rev >= r || (cuoi.get(b.key) === b && b.value !== null));", "ds = ds.filter(b => b.rev >= r);"],
"compact giữ bia mộ": ["cuoi.get(b.key) === b && b.value !== null", "cuoi.get(b.key) === b"],
"watch quá cũ không lỗi": ['if (tuRev < daNen) throw', 'if (false) throw'],
"compact tự defrag": ["daNen = r;", "daNen = r; size = dung();"],
"put không dùng lại chỗ trống": ["size = Math.max(size, dung());", "size += ops.reduce((s, o) => s + (o.type === 'put' ? co(o.key, o.value) : 0), 0);"],
"quota tính theo inUse": ["if (size + puts", "if (dung() + puts"],
"không chốt báo động": ["alarm = true;\n      if (alarm)", "alarm = true; else alarm = false;\n      if (alarm)"],
"xóa cũng bị chặn": ["if (puts.length) {", "if (ops.length) {"],
"defrag tắt luôn báo động": ["defrag() { size = dung(); }", "defrag() { size = dung(); alarm = false; }"],
"bị từ chối vẫn tăng rev": ["if (alarm) throw", "if (alarm) rev++; if (alarm) throw"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

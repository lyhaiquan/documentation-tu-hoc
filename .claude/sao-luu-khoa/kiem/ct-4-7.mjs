import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-4-7.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}};globalThis.mt=(c,i)=>{const e=makeEnv(c);TESTS[i].run(e);return e.meta}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N); ctx.C = sec.sol; console.log(vm.runInContext("mt(C,2)", ctx));
const bad = {
  "tính từ lúc cho chạy": ["now - chet < e.cho", "now - e.luc < e.cho"],
  "<=": ["now - chet < e.cho", "now - chet <= e.cho"],
  "khóa thiếu uid": ['const khoa = m.uid + "/" + m.name', 'const khoa = m.name'],
  "khóa thiếu image": [' + "/" + m.image;', ";"],
  "khóa theo cả spec": [' + "/" + m.image;', ' + "/" + JSON.stringify(m);'],
  "khóa theo pod": [' + "/" + m.name + "/" + m.image;', ";"],
  "không trần": ["Math.min(e.cho * 2, 300)", "e.cho * 2"],
  "trần sai": ["Math.min(e.cho * 2, 300)", "Math.min(e.cho * 2, 320)"],
  "không đặt lại": ["const hetHan = e && chet - e.luc > 600;", "const hetHan = false;"],
  ">= 600": ["chet - e.luc > 600", "chet - e.luc >= 600"],
  "đặt lại theo now": ["chet - e.luc > 600", "now - e.luc > 600"],
  "lần đầu cũng chờ": ["if (e && !hetHan && now - chet < e.cho) continue;", "if (now - chet < (e && !hetHan ? e.cho : 10)) continue;"],
  "đặt lại vẫn chờ 20": ["!e || hetHan ? 10", "!e ? 10"],
  "không dừng mồ côi": ['if (!m) { if (x.state === "running") rt.dung(x.id); rt.xoa(x.id); }', "if (!m) { }"],
  "không xóa xác": ["rt.xoa(x.id); }", "}"],
  "không thay image": ['x.image !== m.image) rt.dung', 'false) rt.dung'],
  "chạy bất kể trạng thái": ['if (cu.some(x => x.state === "running")) continue;', ""],
  "quên bỏ qua image": [" && x.image === m.image);", ");"],
  "lấy lần chết cũ nhất": ["Math.max(...cu", "Math.min(...cu"],
  "đồng hồ sống qua khởi động lại": ["const lui = new Map();", "const lui = (globalThis.__lui ||= new Map());"]
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 120)); } console.log("bỏ sót:", sot);

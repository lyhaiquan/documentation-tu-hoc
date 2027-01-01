import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-2-2.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{try{const e=makeEnv(c);TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "không kiểm trùng": ["if (luat.some(", "if (false && luat.some("], "trùng chỉ so IP bằng nhau": ["const chong = (a, b) => a === \"0.0.0.0\" || b === \"0.0.0.0\" || a === b;", "const chong = (a, b) => a === b || a === \"0.0.0.0\";"],
  "DNAT mọi đích": ["p.vao !== \"br0\" && may.ips.includes(ip)", "true"], "DNAT cả gói từ br0": ["p.vao !== \"br0\" && ", ""], "bỏ qua hostIp": [" && chong(x.hostIp, ip)", ""],
  "không tra sổ": ["let moi = so.get(khoa)", "let moi = undefined"], "quên chiều về": ["so.set(moi.dst", "if (0) so.set(moi.dst"], "chiều về sai nguồn": ["{ src: p.dst, dst: p.src }", "{ src: moi.dst, dst: p.src }"],
  "unpublish xóa sổ": ["luat.splice(i, 1);            // không đụng vào sổ", "luat.splice(i, 1); so.clear();"],
  "lọc theo cổng trước DNAT": ["cong = congCua(moi.dst);\n      if", "cong = congCua(p.dst);\n      if"], "INPUT lọc mọi gói": ["ra === \"input\" && may", "may"],
  "chỉ lọc gói đầu": ["if (ra === \"input\" && may", "if (ghi && ra === \"input\" && may"], "lọc forward chỉ gói đầu": ["if (may.chanForward.has", "if (ghi && may.chanForward.has"],
  "ghi sổ trước khi lọc": ["moi = { src, dst };", "moi = { src, dst }; so.set(khoa, moi); so.set(moi.dst + \">\" + moi.src, { src: p.dst, dst: p.src });"],
  "masquerade cả trong mạng": ["cua(ipCua(dst)) === \"eth0\"", "cua(ipCua(dst)) !== \"input\""], "masquerade mọi nguồn": ["trongMang(ipCua(src)) && ", ""],
  "luôn đổi cổng": ["let cong = congCua(src);\n          if (so.has(dst + \">\" + moiIp + \":\" + cong))", "let cong = 1023;\n          if (true)"], "không tránh trùng": ["if (so.has(dst", "if (false && so.has(dst"],
  "tránh trùng bỏ qua đích": ["if (so.has(dst + \">\" + moiIp + \":\" + cong))\n            for (cong = 1024; so.has(dst + \">\" + moiIp + \":\" + cong); cong++);", "const d = () => [...so.values()].some(v => v.src === moiIp + \":\" + cong);\n          if (d()) for (cong = 1024; d(); cong++);"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

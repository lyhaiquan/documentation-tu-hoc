import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-6-1.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + (x.fail || x.message); } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
"surge làm tròn xuống": ["doi(maxSurge, Math.ceil)", "doi(maxSurge, Math.floor)"],
"thieu làm tròn lên": ["doi(maxUnavailable, Math.floor)", "doi(maxUnavailable, Math.ceil)"],
"cả hai 0": ["if (surge === 0 && thieu === 0) thieu = 1;", ""],
"vượt trần": ["d.n + surge - tong", "d.n + surge"],
"vượt n": ["Math.min(d.n + surge - tong, d.n - moi.muon)", "d.n + surge - tong"],
"không scale xuống": ["if (moi.muon > d.n) return { [moi.bam]: d.n };", ""],
"không tính pod mới chưa sẵn sàng": [" - (moi.muon - moi.sanSang);", ";"],
"không dọn pod hỏng": ["Math.min(duocBot, r.muon - r.sanSang)", "0"],
"quên thieu": ["const canGiu = d.n - thieu;", "const canGiu = d.n;"],
"sàn thấp hơn 1": ["const canGiu = d.n - thieu;", "const canGiu = d.n - thieu - 1;"],
"đếm muốn thay vì sẵn sàng": ["cu.reduce((t, r) => t + r.sanSang, 0) + moi.sanSang - canGiu", "cu.reduce((t, r) => t + r.muon, 0) + moi.sanSang - canGiu"],
"bỏ sẵn sàng của mới": [" + moi.sanSang - canGiu", " - canGiu"],
"du không trừ dần": ["du -= bo; }", "}"],
"dọn hỏng nhưng không giới hạn": ["Math.min(duocBot, r.muon - r.sanSang)", "r.muon - r.sanSang + 1"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 130)); } console.log("bỏ sót:", sot);

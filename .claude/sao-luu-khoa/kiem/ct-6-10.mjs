import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-6-10.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + (x.fail || x.message); } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
"làm tròn thường": ["Math.ceil(r * du.length)", "Math.round(r * du.length)"],
"không vùng đệm": ["return trongDem(r) ? hienTai : Math.ceil", "return Math.ceil"],
"đệm quá rộng": ["<= cfg.dem + 1e-9", "<= cfg.dem * 2.1"],
"không hạn tăng": ["n = Math.min(n, Math.max(hienTai * 2, hienTai + 4));", ""],
"hạn chỉ gấp đôi": ["Math.max(hienTai * 2, hienTai + 4)", "hienTai * 2"],
"hạn chỉ thêm 4": ["Math.max(hienTai * 2, hienTai + 4)", "hienTai + 4"],
"không cửa sổ": ["if (n < hienTai) n =", "if (false) n ="],
"cửa sổ không quên": ["nho = nho.filter(x => x.t > t - cfg.cuaSo);", ""],
"cửa sổ lấy đề nghị nhỏ": ["Math.max(...nho.map(x => x.n))", "Math.min(...nho.map(x => x.n))"],
"cửa sổ kéo lên": ["if (n < hienTai) n = Math.min(hienTai, Math.max(...nho.map(x => x.n)));", "n = Math.max(...nho.map(x => x.n));"],
"không max": ["Math.min(cfg.max, n)", "n"],
"không min": ["Math.max(cfg.min, Math.min(cfg.max, n))", "Math.min(cfg.max, n)"],
"tin pod chưa Ready": ["pods.filter(p => p.sanSang && p.cpu !== undefined)", "pods.filter(p => p.cpu !== undefined)"],
"bỏ quên pod chưa Ready": ["if (r > 1) ds.push(...chua.map(p => ({ cpu: 0, request: p.request })));", ""],
"thiếu số thì coi là 0": ["const doan = r > 1 ? 0 : 1;", "const doan = 0;"],
"không số đo thì về min": ["if (!du.length) return hienTai;", "if (!du.length) return cfg.min;"],
"cho đổi chiều": ["(r > 1) !== (r2 > 1)", "false"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 130)); } console.log("bỏ sót:", sot);

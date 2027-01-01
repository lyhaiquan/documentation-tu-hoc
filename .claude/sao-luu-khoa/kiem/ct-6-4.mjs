import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-6-4.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + (x.fail || x.message); } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
"request không lấy theo limit": ["c.req[k] ?? c.lim[k];", "c.req[k];"],
"chỉ cần một container đủ": ["pod.containers.every(c", "pod.containers.some(c"],
"chỉ cần một loại": ['["cpu", "ram"].every(k', '["cpu", "ram"].some(k'],
"không so bằng": ["c.lim[k] && xin(c, k) === c.lim[k]", "c.lim[k]"],
"xét mỗi cpu": ['["cpu", "ram"].some(k => xin', '["cpu"].some(k => xin'],
"điểm quên limit": ["c.req.ram ?? c.lim.ram ?? 0", "c.req.ram ?? 0"],
"không làm tròn": ["Math.floor(1000 * xin / ramNode)", "(1000 * xin / ramNode)"],
"không chặn trên": ["Math.min(999, Math.max(3, diem))", "Math.max(3, diem)"],
"không chặn dưới": ["Math.min(999, Math.max(3, diem))", "Math.min(999, diem)"],
"Guaranteed như thường": ['if (hangPod === "Guaranteed") diem = -997;', ""],
"BestEffort 999": ['if (hangPod === "BestEffort") diem = 1000;', ""],
"quota thiếu trần dưới": ["Math.max(1000, c.lim.cpu * 100)", "c.lim.cpu * 100"],
"quota lấy request": ["(c.lim.cpu ? Math.max(1000, c.lim.cpu * 100)", "(c.req.cpu ? Math.max(1000, c.req.cpu * 100)"],
"RAM theo MB": ["c.lim.ram * 1024 * 1024", "c.lim.ram * 1000 * 1000"],
"bỏ luật quá phần xin": ["vuot(b) - vuot(a) ||", ""],
"bỏ ưu tiên": ["a.uuTien - b.uuTien ||", ""],
"ưu tiên ngược": ["a.uuTien - b.uuTien", "b.uuTien - a.uuTien"],
"đo tổng": ["(b.dungRam - b.xinRam) - (a.dungRam - a.xinRam)", "b.dungRam - a.dungRam"],
"bằng ngưỡng vẫn đuổi": ["if (con >= nguong) break;", "if (con > nguong) break;"],
"đuổi hết": ["if (con >= nguong) break;", ""],
"đuổi đúng một": ["ra.push(p.ten); con += p.dungRam;", "ra.push(p.ten); break;"],
"sửa mảng gốc": ["[...pods].sort(", "pods.sort("],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 130)); } console.log("bỏ sót:", sot);

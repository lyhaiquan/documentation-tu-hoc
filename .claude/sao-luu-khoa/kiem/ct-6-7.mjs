import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-6-7.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + (x.fail || x.message); } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
"không chờ Ready": ["if (p.dangXoa || !p.sanSang) return null;", "if (p.dangXoa) return null;"],
"coi đang xóa là đã mất": ["if (!p) return { tao", "if (!p || p.dangXoa) return { tao"],
"coi node mất là đã mất": ["if (!p) return { tao", "if (!p || p.nodeMat) return { tao"],
"nhảy cóc khi chưa Ready": ["if (p.dangXoa || !p.sanSang) return null;", "if (p.dangXoa || !p.sanSang) continue;"],
"quên partition khi tạo": ["i >= sts.partition ? sts.ban : sts.banCu", "sts.ban"],
"partition lệch một": ["i >= sts.partition ? sts.ban", "i > sts.partition ? sts.ban"],
"đĩa sai tên": ['dia: "data-" + ten', 'dia: "data-" + i'],
"bớt từ số nhỏ": ["so(b) - so(a)", "so(a) - so(b)"],
"so tên như chữ": ["sort((a, b) => so(b) - so(a))", "sort((a, b) => a.ten < b.ten ? 1 : -1)"],
"bớt nhiều cùng lúc": ["thua.some(p => p.dangXoa) ? null : { xoa: thua[0].ten }", "(x => x ? { xoa: x.ten } : null)(thua.find(p => !p.dangXoa))"],
"đổi bản từ số nhỏ": ["for (let i = sts.n - 1; i >= sts.partition; i--)", "for (let i = sts.partition; i < sts.n; i++)"],
"đổi bản bỏ qua partition": ["i >= sts.partition; i--", "i >= 0; i--"],
"không thu nhỏ": ["if (thua.length) return", "if (false) return"],
"thừa lệch một": ["so(p) >= sts.n", "so(p) > sts.n"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 130)); } console.log("bỏ sót:", sot);

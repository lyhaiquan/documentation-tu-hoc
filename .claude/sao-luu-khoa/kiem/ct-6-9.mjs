import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-6-9.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + (x.fail || x.message); } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
"làm tròn xuống": ["Math.ceil(", "Math.floor("],
"maxUnavailable theo pod đang có": ["Math.max(0, muon - doi(pdb.maxUnavailable))", "Math.max(0, pods.length - doi(pdb.maxUnavailable))"],
"canKhoe âm": ["Math.max(0, muon - doi(pdb.maxUnavailable))", "muon - doi(pdb.maxUnavailable)"],
"tính cả pod đang xóa": ["p.sanSang && !p.dangXoa).length", "p.sanSang).length"],
"tính cả pod hỏng": ["p.sanSang && !p.dangXoa).length", "!p.dangXoa).length"],
"choPhep âm": ["Math.max(0, khoe - canKhoe)", "khoe - canKhoe"],
"không bỏ qua Pending": ['if (p.pha !== "Running" || p.dangXoa) return 201;', 'if (p.dangXoa) return 201;'],
"không bỏ qua đang xóa": [' || p.dangXoa) return 201;', ') return 201;'],
"hai PDB lấy cái đầu": ["if (cacPdb.length > 1) return 500;", ""],
"xét hai PDB trước Pending": ['if (p.pha !== "Running" || p.dangXoa) return 201;', 'if (cacPdb.length > 1) return 500; if (p.pha !== "Running" || p.dangXoa) return 201;'],
"bỏ AlwaysAllow": ['if (pdb.hongThiSao === "AlwaysAllow") return 201;', ''],
"AlwaysAllow cho mọi pod": ["if (!p.sanSang) {", 'if (pdb.hongThiSao === "AlwaysAllow") return 201; if (!p.sanSang) {'],
"pod hỏng luôn qua": ["if (canKhoe > 0 && khoe >= canKhoe) return 201;", "return 201;"],
"pod hỏng như pod khỏe": ["if (canKhoe > 0 && khoe >= canKhoe) return 201;", ""],
"ketMai chỉ xem minAvailable": ["tinhPdb(pdb, muon, pods).choPhep === 0", "pdb.minAvailable >= muon"],
"cho khi đúng ngưỡng": ["choPhep > 0 ? 201", "choPhep >= 0 ? 201"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 130)); } console.log("bỏ sót:", sot);

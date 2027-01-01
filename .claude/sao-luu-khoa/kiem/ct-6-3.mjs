import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-6-3.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=async(c,i)=>{const e=makeEnv(c);try{await TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = async c => { ctx.C = c; const r = []; for (let i = 0; i < ctx.N; i++) { try { r.push(await vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 })); } catch (x) { r.push(i + 1 + ". " + (x.fail || x.message)); } } return r.filter(Boolean); };
const L = await run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", (await run(sec.start)).length, "/", ctx.N);
const bad = {
"không chờ gỡ": ["await ngu(Math.min(cfg.treGo, han));", ""],
"chờ nửa vời": ["Math.min(cfg.treGo, han)", "Math.min(1000, han)"],
"đóng cổng trước rồi chờ": ["await ngu(Math.min(cfg.treGo, han));               // 1", "await moi.dungNghe(); await ngu(Math.min(cfg.treGo, han)); // 1"],
"không xả": ["while (qua < han) {", "while (false) {"],
"không đóng kết nối rảnh": ["moi.dongRanh();", ""],
"xả không hạn": ["while (qua < han) {", "while (true) {"],
"ngủ quá ân hạn": ["Math.min(cfg.treGo, han)", "cfg.treGo"],
"luôn đợi hết ân hạn": ["if (moi.dangXuLy() === 0) break;", ""],
"không thoát": ["moi.thoat(); ", ""],
"readiness vẫn đúng": ["return !dangTat;", "return true;"],
"TERM hai lần làm lại": ["return dangTat || (dangTat = tat());", "return dangTat = tat();"],
"bỏ cuộc sớm": ["const han = cfg.anHan - 500;", "const han = cfg.anHan / 2;"],
"han đúng bằng ân hạn": ["cfg.anHan - 500", "cfg.anHan + 100"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = await run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 130)); } console.log("bỏ sót:", sot);

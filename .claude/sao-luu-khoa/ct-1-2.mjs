import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-1-2.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
 "start từ mọi trạng thái": ['if (s !== "created" && s !== "exited") return false;\n    chayMoi', "chayMoi"],
 "rm lúc đang chạy": ['if (ten === "rm") { if (s !== "created" && s !== "exited") return false;', 'if (ten === "rm") { if (s === "removed") return false;'],
 "rm lúc restarting": ['if (ten === "rm") { if (s !== "created" && s !== "exited") return false;', 'if (ten === "rm") { if (s === "running" || s === "paused") return false;'],
 "quên 128": ["128 + kq.signal", "kq.signal"], "bỏ dungTay": ["if (c.dungTay) return false;\n", ""], "kill không tính tay": ['c.dungTay = true; c.trangThai', 'c.dungTay = ten === "stop"; c.trangThai'],
 "on-failure mã 0": ["c.maThoat !== 0 && ", ""], "<= N": ["c.soLan < Number(n)", "c.soLan <= Number(n)"], "bỏ N": ["(!n || c.soLan < Number(n))", "true"],
 "không trần": ["Math.min(c.tre * 2, 60000)", "c.tre * 2"], "> 10000": ["c.batDau >= 10000", "c.batDau > 10000"], "đặt lại cả soLan": ["c.tre = 0;    //", "c.tre = 0, c.soLan = 0;    //"], "không đặt lại": ["if (luc - c.batDau >= 10000) c.tre = 0;", ""],
 "tick sớm": [' || luc < c.hen', ""], "tick không ghi batDau": ['trangThai: "running", batDau: luc, maThoat: 0, hen: null });\n  return', 'trangThai: "running", maThoat: 0, hen: null });\n  return'],
 "thoát khi không chạy": ['if (c.trangThai !== "running") return null;\n', ""], "start không đếm lại": ["soLan: 0, tre: 0, hen: null, dungTay", "hen: null, dungTay"],
 "stop restarting quên cờ": ['hen: null, dungTay: true });', 'hen: null });'], "daemon: unless như always": ['(c.chinhSach === "unless-stopped" && !c.dungTay)', 'c.chinhSach === "unless-stopped"'], "daemon: always xét cờ": ['c.chinhSach === "always" || (', '(c.chinhSach === "always" && !c.dungTay) || ('],
 "daemon: bật cả created": ['c.trangThai === "created" || ', ""], "daemon: bật on-failure": ['!c.dungTay)) { chayMoi', '!c.dungTay) || c.chinhSach === "on-failure") { chayMoi'] };
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 100)); } console.log("bỏ sót:", sot);

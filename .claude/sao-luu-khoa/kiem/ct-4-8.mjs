import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-4-8.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{try{const e=makeEnv(c);TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 5000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const t0 = Date.now(), L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết " + ctx.N, Date.now() - t0 + " ms"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "lấy renewTime làm giờ": ["const mat = now - s.luc > cum.grace", "const mat = now - n.renewTime > cum.grace"],
  "renew khác là nhịp": ["n.renewTime > s.renew", "n.renewTime !== s.renew"],
  "không coi lần đầu là nhịp": ["s = nho.thay[n.ten] = { renew: n.renewTime, luc: now }", "s = nho.thay[n.ten] = { renew: n.renewTime, luc: n.renewTime }"],
  ">= grace sớm 3 s": ["now - s.luc > cum.grace", "now - s.luc > cum.grace - 3"],
  "không ready lại": ['if (!mat && n.unknown) viec.push({ viec: "ready", node: n.ten });', ""],
  "không giới hạn tốc độ": ["now - nho.lanTaint >= cach", "true"],
  "gắn hết một lượt": ['if (cho.length && cach < Infinity && (nho.lanTaint === undefined || now - nho.lanTaint >= cach)) {\n    viec.push({ viec: "noExecute", node: cho[0].ten });', 'if (cach < Infinity) for (const c of cho) viec.push({ viec: "noExecute", node: c.ten });\n  if (0) {'],
  ">= 2 node": ["chet.length > 2", "chet.length >= 2"],
  "bỏ điều kiện số node": ["chet.length > 2 && ", ""],
  "> 0,55": [">= 0.55", "> 0.55"],
  "quên cụm lớn": ["tong > 50 ? 100 : Infinity", "Infinity"],
  "cụm nhỏ đuổi chậm": ["tong > 50 ? 100 : Infinity", "100"],
  "không có full disruption": ["song === 0", "false"],
  "full mà không gỡ taint": ['viec.push({ viec: "goTaint", node: n.ten });', ";"],
  "null là 0": ["p.toleration === null || ", ""],
  "đếm toleration từ Unknown": ["now - n.noExecute >= p.toleration", "now - nho.thay[n.ten].tu >= p.toleration"],
  "xóa không chờ NoExecute": ["|| n.noExecute === null || !chet.includes(n)", "|| !chet.includes(n)"],
  "xóa lại pod đang xóa": ["p.dangXoa || ", ""],
  "cấu hình quá nhạy": ["grace: 50, toleration: 30", "grace: 20, toleration: 0"],
  "cấu hình quá chậm": ["grace: 50, toleration: 30", "grace: 50, toleration: 300"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 120)); } console.log("bỏ sót:", sot);

import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-2-1.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.__c = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(__c,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "đổ cả cổng vào": ["c !== vao && !daTat.has(c)", "!daTat.has(c)"],
  "không học": ["so.set(khung.nguon", "if (0) so.set(khung.nguon"],
  "chỉ học lần đầu": ["so.set(khung.nguon", "if (!so.has(khung.nguon)) so.set(khung.nguon"],
  "không hết hạn": ["luc - m.luc >= tuoiTho", "false"],
  "biên >": ["luc - m.luc >= tuoiTho", "luc - m.luc > tuoiTho"],
  "cứng 300": ["luc - m.luc >= tuoiTho", "luc - m.luc >= 300"],
  "làm mới khi tra": ["return m.cong;\n  }", "m.luc = luc; return m.cong;\n  }"],
  "không làm mới": ["so.set(khung.nguon, { cong: vao, luc });", "so.set(khung.nguon, { cong: vao, luc: so.has(khung.nguon) && so.get(khung.nguon).cong === vao ? so.get(khung.nguon).luc : luc });"],
  "gửi ngược": ["ra === vao ? [] : [ra]", "[ra]"],
  "học cả nguồn nhóm": ["if (laNhom(khung.nguon)) return [];", ""],
  "nhóm chỉ là ff": ["(parseInt(mac.slice(0, 2), 16) & 1) === 1", 'mac === "ff:ff:ff:ff:ff:ff"'],
  "nhận từ cổng tắt": [" || daTat.has(vao)", ""],
  "nhận cổng lạ": ["!cong.includes(vao) || ", ""],
  "tắt không xóa sổ": ["for (const [mac, m] of so) if", "for (const [mac, m] of so) if (0) if"],
  "tắt xóa hết sổ": ["if (m.cong === c) so.delete(mac)", "so.delete(mac)"],
  "đổ cả cổng tắt": ["c !== vao && !daTat.has(c)", "c !== vao"],
  "bật không làm gì": ["daTat.delete(c);", ""],
  "sổ dùng chung": ["  const so = new Map();                     // MAC -> { cong, luc }", "  const so = globalThis.__so || (globalThis.__so = new Map());"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } ctx.__so = undefined; const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

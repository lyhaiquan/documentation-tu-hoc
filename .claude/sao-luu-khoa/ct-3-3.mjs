import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-3-3.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}};globalThis.mt=(c,i)=>{const e=makeEnv(c);TESTS[i].run(e);return e.meta}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const t0 = Date.now(), L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết", Date.now() - t0 + " ms"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N); ctx.C = sec.sol; console.log(vm.runInContext("[4].map(i=>mt(C,i))", ctx));
const bad = {
  "đè nông": ["function gop(cu, moi, dang) {\n", "function gop(cu, moi, dang) {\n  return { ...chep(dang), ...chep(moi) };\n"],
  "không xóa": ["else if (!co(cu, k)) ra[k]", "else ra[k]"],
  "xóa thứ lạ": ["else if (!co(cu, k)) ra[k] = chep(dang[k]);", ""],
  "tệp không đổi thì giữ sửa tay": ["if (co(moi, k)) ra[k] =", "if (co(moi, k) && co(cu, k) && JSON.stringify(cu[k]) === JSON.stringify(moi[k]) && co(dang, k) && typeof moi[k] !== 'object') ra[k] = dang[k]; else if (co(moi, k)) ra[k] ="],
  "list nguyên khối hết": ["if (theoTen(moi) && theoTen(dang))", "if (false)"],
  "list giữ phần thêm kể cả đã bỏ": ["if (!tim(moi, d.name) && !tim(cu, d.name))", "if (!tim(moi, d.name))"],
  "thêm tay xếp trước": ["ra.push(chep(d))", "ra.unshift(chep(d))"],
  "list theo vị trí": ["tim(dang, m.name)));", "(dang || [])[moi.indexOf(m)]));"],
  "args trộn": ["return chep(moi);                                        //", "if (Array.isArray(moi) && Array.isArray(dang)) return [...new Set([...moi, ...dang.filter(x => !(cu || []).includes(x))])];\n  return chep(moi); //"],
  "sửa đầu vào": ["const ra = {};", "const ra = dang;\n    for (const k in cu || {}) if (!co(moi, k)) delete dang[k];"],
  "dùng chung object": ["ra[k] = chep(dang[k]);", "ra[k] = dang[k];"],
  "xung đột cả khi cùng giá trị": ["live[k] !== tep[k] && khac(k)", "khac(k)"],
  "mình giữ cũng xung đột": ["(chu[k] || []).filter(n => n !== o.ten)", "(chu[k] || [])"],
  "dừng ở xung đột đầu": ["khac(k).length);", "khac(k).length).slice(0, 1);"],
  "xung đột vẫn ghi phần khác": ["return { live, chu, xungDot };", "return { live: { ...tep, ...live }, chu, xungDot };"],
  "quên ep": ["xungDot.length && !o.ep", "xungDot.length"],
  "ép mà giữ chủ cũ": [": [o.ten];\n  }", ": [...new Set([...(c[k] || []), o.ten])];\n  }"],
  "không cùng giữ": ["cung ? [...new Set([...(c[k] || []), o.ten])] : [o.ten]", "[o.ten]"],
  "trùng tên": ["[...new Set([...(c[k] || []), o.ten])] : [o.ten]", "[...(c[k] || []), o.ten] : [o.ten]"],
  "bỏ trường luôn xóa": ["if (!c[k].length) { delete c[k]; delete l[k]; }", "{ delete c[k]; delete l[k]; }"],
  "bỏ trường không xóa": ["delete c[k]; delete l[k];", "delete c[k];"],
  "sửa chu đầu vào": ["c = chep(chu);", "c = chu;"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

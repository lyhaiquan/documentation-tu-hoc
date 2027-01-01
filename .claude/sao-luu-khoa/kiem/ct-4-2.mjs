import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-4-2.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}};`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "không xác thực": ['if (!Object.hasOwn(cum.tokens, req.token)) return', 'if (false) return'],
  "tra token bằng dấu chấm": ['!Object.hasOwn(cum.tokens, req.token)', '!cum.tokens[req.token]'],
  "quên so ns": ['&& khop(l.ns, req.ns));', ');'],
  "quên so verb": ['khop(l.verb, req.verb)\n    && ', ''],
  "không chạy lại mutator": ['if (JSON.stringify(obj) !== truoc)', 'if (false)'],
  "luôn chạy lại": ['if (JSON.stringify(obj) !== truoc)', 'if (true)'],
  "chạy tới khi ổn định": ['if (JSON.stringify(obj) !== truoc)\n    for (const sua of cum.mutators) obj = sua(obj);', 'for (let k = 0, t = truoc; k < 20 && JSON.stringify(obj) !== t; k++) { t = JSON.stringify(obj); for (const sua of cum.mutators) obj = sua(obj); }'],
  "sửa thẳng req.obj": ['let obj = sao(req.obj);', 'let obj = req.obj;'],
  "chỉ báo lỗi schema đầu": ['sai.join("; ")', 'sai[0]'],
  "validator nhận bản thật": ['v.goi(sao(obj))', 'v.goi(obj)'],
  "Ignore bỏ luôn từ chối": ['if (lyDo) return', 'if (lyDo && v.failurePolicy !== "Ignore") return'],
  "Ignore dừng cả chuỗi": ['=== "Ignore") continue;', '=== "Ignore") break;'],
  "hỏng là cho qua": ['if (v.failurePolicy === "Ignore") continue;', 'continue;'],
  "quota tính cả update": ['const q = tao && req.resource', 'const q = req.resource'],
  "quota sai dấu": ['q.used + 1 > q.hard', 'q.used > q.hard'],
  "quota trừ trước khi ghi": ['if (q && q.used + 1 > q.hard) return loi(403, "Forbidden", `exceeded quota: pods=${q.used}/${q.hard}`);', 'if (q && q.used + 1 > q.hard) return loi(403, "Forbidden", `exceeded quota: pods=${q.used}/${q.hard}`); if (q) { q.used++; if (cum.kho[`${req.resource}/${req.ns}/${obj.ten}`]) return loi(409, "AlreadyExists", "x"); q.used--; }'],
  "không so rv": ['obj.rv !== undefined && obj.rv !== cu.rv', 'false'],
  "đòi rv bắt buộc": ['obj.rv !== undefined && obj.rv !== cu.rv', 'obj.rv !== cu.rv'],
  "đè khi đã có": ['if (tao && cu) return', 'if (false) return'],
  "gộp 409": ['loi(409, "AlreadyExists"', 'loi(409, "Conflict"'],
  "xét validator trước schema": ['  const sai = cum.schema', '  for (const v of cum.validators) { try { if (v.goi(sao(obj))) return loi(422, "Invalid", v.ten + ": x"); } catch (e) {} }\n  const sai = cum.schema'],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

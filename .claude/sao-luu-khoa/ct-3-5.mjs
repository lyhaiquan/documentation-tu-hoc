import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-3-5.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{try{const e=makeEnv(c);TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết", "/", ctx.N); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "1G như 1Gi": ["G: 1e9,", "G: 1024 ** 3,"], "quên đuôi m": ["m: 0.001,", "m: 1,"],
  "request = defaultRequest dù có limit": ["{ ...limits, ...c.resources?.requests }", "{ ...c.resources?.requests }"],
  "mặc định đè lên giá trị khai": ["requests[k] ??= v;", "requests[k] = v;"],
  "sửa pod gốc": ["const limits = { ...c.resources?.limits };", "const limits = (c.resources ||= {}).limits ||= {};"],
  "chỉ điền container đầu": ["pod.containers.map(c => {", "pod.containers.slice(0, 1).map(c => {"],
  "không kiểm request > limit": ["doi(requests[k]) > doi(limits[k])", "false"],
  "request = limit cũng bị chặn": ["doi(requests[k]) > doi(limits[k])", "doi(requests[k]) >= doi(limits[k])"],
  "đúng bằng max bị chặn": ["doi(limits[k]) > doi(v)", "doi(limits[k]) >= doi(v)"],
  "bỏ min": ["doi(requests[k]) < doi(v)", "false"],
  "không đòi khai báo": ["if (thieu.length) return", "if (false) return"],
  "chỉ cộng container đầu": ["return pod.containers.reduce(", "return pod.containers.slice(0, 1).reduce("],
  "chạm trần bị chặn": ["moi[k] > doi(hard[k])", "moi[k] >= doi(hard[k])"],
  "từ chối vẫn tính": ["used, loi: \"exceeded quota: \"", "used: moi, loi: \"exceeded quota: \""],
  "trả lại chỉ pods": ["moi[k] = (used[k] || 0) - luong(pod, k);", "moi[k] = (used[k] || 0) - (k === \"pods\" ? 1000 : 0);"],
  "không điền trước khi xét": ["const day = dien(pod, lr);", "const day = pod;"],
  "không kiểm LimitRange": ["if (sai) return", "if (false) return"],
  "đọc một lần rồi ghi đè": ["if (kho.ghi(q.version, r.used)) return", "if (kho.ghi(q.version, r.used) || kho.ghi(kho.doc().version, r.used)) return"],
  "không thử lại": ["lan < soLan", "lan < 1"],
  "bỏ qua kết quả ghi": ["if (kho.ghi(q.version, r.used)) return", "kho.ghi(q.version, r.used); return"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 100)); } console.log("số bản sai:", Object.keys(bad).length, "bỏ sót:", sot);

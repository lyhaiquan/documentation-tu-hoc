import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-4-1.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const t0 = Date.now(), L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết", Date.now() - t0 + " ms"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "luôn tạo RS": ["if (!rs) ghi.push", "if (true) ghi.push"],
  "không sửa số bản": ["else if (rs.banSao !== d.banSao)", "else if (false)"],
  "không hạ RS cũ": ["cu.ten !== tenRS && cu.banSao !== 0", "false"],
  "hạ RS cũ mãi": ["cu.ten !== tenRS && cu.banSao !== 0", "cu.ten !== tenRS"],
  "quên quanSat": ['if (d.quanSat !== d.gen) ghi.push', 'if (false) ghi.push'],
  "quanSat mãi": ['if (d.quanSat !== d.gen) ghi.push', 'if (true) ghi.push'],
  "tạo pod không đếm": ["for (let i = cua.length; i < rs.banSao; i++)", "for (let i = 0; i < rs.banSao; i++)"],
  "không xóa pod thừa": ["if (cua.length > rs.banSao) {", "if (false) {"],
  "xóa pod đang chạy trước": ["diem(a) - diem(b)", "diem(b) - diem(a)"],
  "scheduler không cộng sổ": ["dem.set(node, dem.get(node) + 1);", ""],
  "dồn node đầu": ["dem.get(b) < dem.get(a) ? b : a", "a"],
  "quên sức chứa": ["dem.get(n) < toiDa.get(n)", "true"],
  "quên sanSang": ["kho.nodes.filter(n => n.sanSang)", "kho.nodes"],
  "tuChoi lặp": ["if (!p.lyDo) ghi.push", "if (true) ghi.push"],
  "không tuChoi": ['if (!p.lyDo) ghi.push', 'if (false) ghi.push'],
  "bind lại pod đã có node": ["for (const p of kho.pods.filter(p => !p.node)) {", "for (const p of kho.pods) {"],
  "kubelet chạy lại": ["p.node === node && !p.chay", "p.node === node"],
  "ketO bỏ qua generation": ["d.quanSat !== d.gen || !rs", "!rs"],
  "ketO không tách tu-choi": ['return "tu-choi"', 'return "scheduler"'],
  "ketO sai thứ tự": ['if (kho.pods.some(p => !p.node && !p.lyDo)) return "scheduler";', 'const q = kho.pods.find(p => p.node && !p.chay); if (q) return "kubelet:" + q.node;\n  if (kho.pods.some(p => !p.node && !p.lyDo)) return "scheduler";'],
  "nhớ việc đã làm": ["function deployment(kho) {\n  const ghi = [];\n  for (const d of kho.deployments) {", "const xong = new Set();\nfunction deployment(kho) {\n  const ghi = [];\n  for (const d of kho.deployments) {\n    if (xong.has(d.ten + d.gen)) continue; xong.add(d.ten + d.gen);"],
  "sửa ảnh chụp": ["for (const p of cua.slice", "kho.pods.reverse(); for (const p of cua.slice"],
};
bad["hạ RS của Deployment khác"] = ["cu.chu === d.ten && ", ""];
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

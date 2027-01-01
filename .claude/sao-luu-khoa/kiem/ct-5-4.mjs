import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-5-4.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{try{TESTS[i].run(makeEnv(c));return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết " + ctx.N); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "cổng etcd cố định": ['doc(etcd, "--listen-client-urls")', '"http://127.0.0.1:2379"'],
  "CA cố định": ['cum.tep[tim(t => t.chu === "admin")].kyBoi', '"/var/lib/kubernetes/ca.crt"'],
  "CA lấy cái đầu tiên": ['cum.tep[tim(t => t.chu === "admin")].kyBoi', 'tim(t => t.loai === "ca")'],
  "khóa ký theo tên": ['tim(t => t.loai === "khoa" && t.cap === cap)', 'doc(api, "--service-account-key-file").replace(".crt", ".key")'.replace(".crt", ".crt")],
  "khóa ký cố định": ['tim(t => t.loai === "khoa" && t.cap === cap)', '"/var/lib/kubernetes/service-accounts.key"'],
  "Node thay hẳn mục cũ": ['"Node," + doc(api, "--authorization-mode")', '"Node,RBAC"'],
  "thấy Forbidden là thêm Node": [' && !(doc(api, "--authorization-mode") || "").split(",").includes("Node")', ""],
  "dải cố định": ['doc(kcm, "--service-cluster-ip-range")', '"10.32.0.0/24"'],
  "enc chỉ so tên khóa": ["t.khoa[k.ten] === k.ma", "k.ten in t.khoa"],
  "enc chỉ bắt invalid padding": ['log.includes("data from the storage is not transformable")', 'log.includes("invalid padding")'],
  "thấy dòng E là sửa etcd": ['log.includes("error creating storage factory")', '/^E/m.test(log)'],
  "không trả null": ["  return null;\n}", '  return ra("--authorization-mode", "Node,RBAC,AlwaysAllow");\n}'],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length < 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

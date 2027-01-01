import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-3-6.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}};globalThis.mt=(c,i)=>{const e=makeEnv(c);TESTS[i].run(e);return e.meta}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const t0 = Date.now(), L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết", Date.now() - t0 + " ms"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N); ctx.C = sec.sol; console.log(vm.runInContext("[0].map(i=>mt(C,i))", ctx));
const bad = {
"init thường cũng giành cổng": ["(pod.initContainers || []).filter(laSidecar)", "(pod.initContainers || [])"],
"bỏ sidecar khỏi cổng": ["(pod.initContainers || []).filter(laSidecar)", "[]"],
"đếm cổng lặp": ["new Set(c.cong || [])", "(c.cong || [])"],
"gộp cổng giữa các pod": ["  const loi = [];\n  for (const pod of cacPod) {\n", "  const loi = [];\n  for (const pod of [{ ten: cacPod[0].ten, containers: cacPod.flatMap(p => p.containers), initContainers: cacPod.flatMap(p => p.initContainers || []) }]) {\n"],
"cộng mọi init": ["else lucInit = Math.max(lucInit, sidecar + xin(c));", "else lucInit += sidecar + xin(c);"],
"init không cộng sidecar": ["sidecar + xin(c));", "xin(c));"],
"quên sidecar lúc chạy": ["const lucChay = sidecar +", "const lucChay ="],
"bỏ qua resources của pod": ["pod.resources?.[k] ?? ", ""],
"không đợi sidecar": ["t += giay;\n      ghi(\"san\"", "ghi(\"san\""],
"thử lại lần đầu cũng chờ": ["if (lan > 1) t += Math.min(300, 10 * 2 ** (lan - 2));", "t += Math.min(300, 10 * 2 ** (lan - 1));"],
"không có trần": ["Math.min(300, 10 * 2 ** (lan - 2))", "10 * 2 ** (lan - 2)"],
"chờ cố định": ["10 * 2 ** (lan - 2)", "10"],
"Never vẫn thử lại": ['if (pod.restartPolicy === "Never") {', "if (false) {"],
"OnFailure cũng hỏng": ['pod.restartPolicy === "Never"', 'pod.restartPolicy !== "Always"'],
"sidecar tắt xuôi": ["[...sidecar].reverse()", "[...sidecar]"],
"sidecar tắt song song": ["t += sk[c.name]?.tat || 0;\n      ghi(\"thoat\"", "ghi(\"thoat\""],
"không đợi app cuối": ["t = Math.max(t, ...ra1.map(x => x.luc));", "t = Math.min(...ra1.map(x => x.luc));"],
"app chạy nối tiếp": ['for (const c of pod.containers) ghi("chay", c.name);      //', 'for (const c of pod.containers) { ghi("chay", c.name); t += sk[c.name]?.giay || 1; }      //'],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

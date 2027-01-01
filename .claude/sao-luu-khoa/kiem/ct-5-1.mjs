import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-5-1.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{try{const e=makeEnv(c);TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "so chuỗi CIDR": ["return a1 <= b2 && b1 <= a2;", "return a === b;"],
  "chỉ thử một chiều": ["return a1 <= b2 && b1 <= a2;", "return b1 >= a1 && b1 <= a2;"],
  "mép hở": ["return a1 <= b2 && b1 <= a2;", "return a1 < b2 && b1 < a2;"],
  "toán tử bit": ["return [dau, dau + co - 1];", "return [dau | 0, (dau + co - 1) | 0];"],
  "không chuẩn hóa đầu dải": ["const dau = Math.floor(so / co) * co;", "const dau = so;"],
  "quên so dải node": ['const dai = [["node", cum.dai.node], ["service", cum.dai.service],', 'const dai = [["service", cum.dai.service],'],
  "quên kiểm thừa": ['for (const ct of m.chay) if (!can.includes(ct)) loi.push("thua:" + may + ":" + ct);', ""],
  "chỉ kiểm server": ["for (const [may, m] of Object.entries(cum.may)) {", 'for (const [may, m] of Object.entries(cum.may).filter(x => x[0] === "server")) {'],
  "đảo chiều luật": ['chan("server", t, 10250)', 'chan(t, "server", 10250)'],
  "không xét cổng": ["l.toi === toi && l.cong === cong", "l.toi === toi"],
  "10250 làm NotReady": ['api && !chan(t, "server", 6443));', 'api && !chan(t, "server", 6443) && !chan("server", t, 10250));'],
  "nodeport cần API": ['if (!co(t, "kube-proxy")) hong.push', 'if (!api || !co(t, "kube-proxy")) hong.push'],
  "logs không cần kubectl": ['!kubectl || !co(t, "kubelet")', '!co(t, "kubelet")'],
  "quên containerd": ['co(t, "kubelet") && co(t, "containerd") && api', 'co(t, "kubelet") && api'],
  "quên etcd": ['co("server", "etcd") && co("server", "kube-apiserver")', 'co("server", "kube-apiserver")'],
  "pod mới không cần node": [" || !song.length) hong.push", ") hong.push"],
  "quên jumpbox": ['api && !chan("jumpbox", "server", 6443)', "api"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 100)); } console.log("bỏ sót:", sot);

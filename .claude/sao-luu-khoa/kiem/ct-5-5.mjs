import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-5-5.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{try{const e=makeEnv(c);TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 5000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const t0 = Date.now(), L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết " + ctx.N, Date.now() - t0 + " ms"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "bỏ kiểm endpoint": ["!node.containerd || node.endpoint !== SOCK", "!node.containerd"],
  "swap trước cri": ['if (!node.containerd || node.endpoint !== SOCK) kubelet = "cri";\n  else if (node.swap && node.failSwapOn) kubelet = "swap";', 'if (node.swap && node.failSwapOn) kubelet = "swap";\n  else if (!node.containerd || node.endpoint !== SOCK) kubelet = "cri";'],
  "quên failSwapOn": ["node.swap && node.failSwapOn", "node.swap"],
  "quên máy có systemd": ["node.systemdCgroup && !node.systemd", "node.systemdCgroup"],
  "không sắp file": ["return [...node.cniConf].sort((a, b) => (a.ten < b.ten ? -1 : a.ten > b.ten ? 1 : 0))[0];", "return node.cniConf[0];"],
  "sắp ngay trên mảng gốc": ["return [...node.cniConf].sort", "return node.cniConf.sort"],
  "quên pause": [" && node.pause ?", " ?"],
  "Ready đòi có plugin": ["k.ready = true;", "k.ready = node.cniBin.includes(f.plugin);"],
  "ClusterIP không cần br_netfilter": ["node.kubeProxy && node.brNetfilter;", "node.kubeProxy;"],
  "quên ip_forward": ["node.ipForward && f.dai", "f.dai"],
  "quên dải": [" && f.dai === node.podCIDR", ""],
  "luôn bật containerd": ['node.containerd ? "suaEndpoint" : "batContainerd"', '"batContainerd"'],
  "br_netfilter trước kube-proxy": ['if (!node.kubeProxy) return "batKubeProxy";\n  if (!node.brNetfilter) return "napBrNetfilter";', 'if (!node.brNetfilter) return "napBrNetfilter";\n  if (!node.kubeProxy) return "batKubeProxy";'],
  "không xóa file cũ": ['if (f.dai !== node.podCIDR) return "xoaFile:" + f.ten;', ""],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 120)); } console.log("bỏ sót:", sot);

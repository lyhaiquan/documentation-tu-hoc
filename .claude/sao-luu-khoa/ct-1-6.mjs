import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-1-6.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "tai không kiểm băm": ['if (bam(data) !== digest) throw', "if (false) throw"],
  "tai trả undefined": ['if (data === undefined) throw new Error("manifest unknown: " + digest);\n  if (bam(data) !== digest)', "if (data !== undefined && bam(data) !== digest)"],
  "putBlob khóa theo độ dài": ["const d = bam(data);\n  kho.blob.set(d, data);", "const d = bam(String(data.length));\n  kho.blob.set(d, data);"],
  "không kiểm blob thiếu": ["if (!kho.blob.has(x)) throw", "if (false) throw"],
  "chỉ kiểm lớp, quên config": ["[doc.config, ...doc.layers]", "doc.layers"],
  "không kiểm index": ["doc.manifests ? doc.manifests.map(m => m.digest) :", "doc.manifests ? [] :"],
  "dán tag trước khi kiểm": ['  for (const x of can)', '  if (tag) kho.tag.set(repo + ":" + tag, bam(JSON.stringify(doc)));\n  for (const x of can)'],
  "dán cả tag null": ['if (tag) kho.tag.set', "kho.tag.set"],
  "tag thắng digest": ["r.digest || kho.tag.get(r.repo + \":\" + r.tag)", "kho.tag.get(r.repo + \":\" + r.tag) || r.digest"],
  "cắt ở dấu hai chấm đầu": ['ten.indexOf(":", ten.lastIndexOf("/") + 1)', 'ten.indexOf(":")'],
  "không mặc định latest": ['tag: "latest", digest }', 'tag: "", digest }'],
  "luôn lấy mục đầu": ["doc.manifests.find(x => x.platform === platform)", "doc.manifests[0]"],
  "thiếu kiến trúc thì lấy đại": ["doc.manifests.find(x => x.platform === platform);", "doc.manifests.find(x => x.platform === platform) || doc.manifests[0];"],
  "trả digest của index": ["d = m.digest;\n    doc = JSON.parse(tai(kho, d, bam));", "doc = JSON.parse(tai(kho, m.digest, bam));"],
  "không kiểm băm manifest con": ["doc = JSON.parse(tai(kho, d, bam));\n  }\n  return", "doc = JSON.parse(kho.blob.get(d));\n  }\n  return"],
  "không kiểm băm tầng đầu": ["let doc = JSON.parse(tai(kho, d, bam));", "let doc = JSON.parse(kho.blob.get(d));"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 100)); } console.log("bỏ sót:", sot);

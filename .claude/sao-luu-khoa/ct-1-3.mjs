import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-1-3.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{try{const e=makeEnv(c);TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "WORKDIR không cộng dồn": ["config.WorkingDir = noi(wd, phan);", "config.WorkingDir = noi('/', phan);"],
  "WORKDIR / cũng sinh lớp": ['if (config.WorkingDir !== "/") lop', "if (true) lop"],
  "WORKDIR không sinh lớp": ['lop = "WORKDIR " + config.WorkingDir;', "lop = null;"],
  "ENV luôn thêm": ["if (i < 0) env.push", "if (true) env.push"],
  "ENV so tiền tố không có =": ['phan.indexOf("=") + 1', 'phan.indexOf("=")'],
  "COPY không nối WORKDIR": ["let den = noi(wd, d);", "let den = d;"],
  "COPY mất dấu /": ['den !== "/") den += "/"', 'den !== "/") den += ""'],
  "EXPOSE luôn thêm tcp": ['p.includes("/") ? p : p + "/tcp"', 'p + "/tcp"'],
  "không bọc shell": ['return ["/bin/sh", "-c", phan];', "return phan.split(/\\s+/);"],
  "nhận nháy đơn": ["JSON.parse(phan)", "JSON.parse(phan.replace(/'/g, '\"'))"],
  "ENTRYPOINT luôn xóa CMD": ["if (!daKhaiCmd) config.Cmd = null;", "config.Cmd = null;"],
  "ENTRYPOINT không xóa CMD": ["if (!daKhaiCmd) config.Cmd = null;", ""],
  "sửa cấu hình ảnh nền": ["JSON.parse(JSON.stringify(anhNen[phan].config))", "anhNen[phan].config"],
  "sửa lớp ảnh nền": ["[...anhNen[phan].layers]", "anhNen[phan].layers"],
  "tham số thay cả ENTRYPOINT": ["const argv = [", "if (thamSo && thamSo.length) return thamSo; const argv = ["],
  "bỏ đuôi khi ep dạng shell": ["const argv = [", 'if ((config.Entrypoint || [])[0] === "/bin/sh") return config.Entrypoint; const argv = ['],
  "không bỏ chú thích": [' || s.startsWith("#")', ""],
  "phân biệt hoa thường": ["ten.toUpperCase()", "ten"],
  "mảng rỗng không null": ["argv.length ? argv : null", "argv"],
  "history chỉ ghi lớp": ["history.push({", "if (lop) history.push({"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-5-6.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{try{const e=makeEnv(c);TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 5000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const bad = {
  "ADD trùng vẫn cấp": ['if (cua().length) return', 'if (false) return'],
  "khóa thiếu ifname": [' && c.ifname === ifname).map', ').map'],
  "không xoay vòng": ['ds.indexOf(kho.cuoi) + 1', '0'],
  "không quay vòng": ['ds[(bd + i) % ds.length]', 'ds[bd + i]'],
  "không ghi địa chỉ gần nhất": ['kho.cuoi = ip;', ''],
  "lỗi không trả IP": ['if (ip) kho.thue.delete(ip);', ''],
  "lỗi không gỡ card": ['mang.xoaIf(ns, ifname);\n    return loi', 'return loi'],
  "thiếu env vẫn chạy": ['if (!id || !ifname || (!ns && lenh !== "DEL"))', 'if (false)'],
  "DEL đòi netns": ['(!ns && lenh !== "DEL")', '!ns'],
  "DEL netns mất thì ném": ['if (ns && mang.coNetns(ns)) mang', 'mang'],
  "DEL netns mất thì bỏ qua": ['if (ns && mang.coNetns(ns)) mang.xoaIf(ns, ifname);', 'if (ns && !mang.coNetns(ns)) return loi(999, "mất netns");\n    if (ns) mang.xoaIf(ns, ifname);'],
  "DEL không gỡ card": ['if (ns && mang.coNetns(ns)) mang.xoaIf(ns, ifname);', ''],
  "CHECK không xem địa chỉ": [' && mang.diaChi(ns, ifname) === ip ?', ' ?'],
  "CHECK chỉ xem sổ": ['mang.coNetns(ns) && mang.diaChi(ns, ifname) === ip ?', 'true ?'],
  "GC xóa sạch": ['if (!conf.conDung.some', 'if (true || !conf.conDung.some'],
  "GC không xét ifname": [' && v.ifname === c.ifname))', '))'],
  "nối veth lỗi bị ném": ['try { mang.taoVeth(ns, ifname); } catch (e) { return loi(999, e.message); }', 'mang.taoVeth(ns, ifname);'],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

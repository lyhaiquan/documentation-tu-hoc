import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-4-5.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
"không sổ chờ": ["if (!cho.tao.size && !cho.xoa.size) {", "if (true) {"],
"sổ chờ chỉ nhớ tạo": ["if (!cho.tao.size && !cho.xoa.size) {", "if (!cho.tao.size) {"],
"sổ không hết hạn": ["> 300000", "> 3e12"],
"hết hạn quá sớm": ["> 300000", "> 500"],
"một sổ chung": ["let cho = so.get(key);", "let cho = so.get('chung'); key === '' && cho;"],
"đếm cả pod đang xóa": ["pods.filter(p => !p.dangXoa)", "pods"],
"lỗi không dừng": ["for (let i = 0; i < thieu; i++) cho.tao.add(api.tao(key));", "let l; for (let i = 0; i < thieu; i++) { try { cho.tao.add(api.tao(key)); } catch (e) { l = e; } } if (l) throw l;"],
"lỗi bị nuốt": ["if (loi) throw loi;", ""],
"lỗi vẫn trừ đủ sổ": ["catch (e) { loi = e; }", "catch (e) { loi = e; for (let i = cho.tao.size; i < thieu; i++) cho.tao.add('?' + i); }"],
"lỗi thì quên sổ": ["catch (e) { loi = e; }", "catch (e) { loi = e; cho.tao.clear(); }"],
"lỗi thì không ghi status": ["if (!rs.status ||", "if (loi) throw loi; if (!rs.status ||"],
"observedGeneration đọc lại cuối": ["observedGeneration: rs.generation", "observedGeneration: api.rs(key).generation"],
"luôn ghi status": ["if (!rs.status || rs.status.replicas !== st.replicas || rs.status.observedGeneration !== st.observedGeneration)", ""],
"chỉ ghi khi replicas đổi": [" || rs.status.observedGeneration !== st.observedGeneration", ""],
"hàng không khử trùng": ["if (ban.has(key)) return;      // đã nằm trong sổ: gộp lại", ""],
"chạy song song cùng key": ["if (!dangLam.has(key)) hang.push(key);", "hang.push(key);"],
"xong không đưa lại": ["if (ban.has(key)) hang.push(key);      // có tin mới trong lúc làm", ""],
"không gấp đôi": ["5 * 2 ** n", "5 * (n + 1)"],
"không trần": ["Math.min(5 * 2 ** n, 1000000)", "5 * 2 ** n"],
"quen không xóa": ["quen(key) { soLoi.delete(key); }", "quen(key) {}"],
"đếm lỗi chung": ["soLoi.get(key) || 0", "soLoi.get('x') || 0"],
"themSau đưa ngay": ["themSau(key, ms);\n      return ms;", "them(key);\n      return ms;"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

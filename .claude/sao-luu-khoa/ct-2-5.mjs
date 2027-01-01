import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-2-5.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{try{TESTS[i].run(makeEnv(c));return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); const S = run(sec.start); console.log("ban đầu trượt:", S.length, "/", ctx.N);
const bad = {
  "khớp tiền tố chuỗi": ['p === dich || p.startsWith(dich + "/")', "p.startsWith(dich)"],
  "lấy mount đầu tiên": ["(!m || x.dich.length >= m.dich.length)", "!m"],
  "gắn trước thắng": ["x.dich.length >= m.dich.length", "x.dich.length > m.dich.length"],
  "mount sau cùng thắng": ["(!m || x.dich.length >= m.dich.length)", "true"],
  "tháo hết cùng đích": ["ct.mounts.splice(i, 1);", "ct.mounts = ct.mounts.filter(m => m.dich !== dich);"],
  "tháo cái đầu": ["lastIndexOf(dich)", "indexOf(dich)"],
  "luôn chép": ['kieu === "volume" && trong &&', 'kieu === "volume" &&'],
  "bind cũng chép": ['kieu === "volume" && trong', 'kieu !== "tmpfs" && trong'],
  "chỉ chép con trực tiếp": ["if (duoi(p, dich)) cay", "if (p === dich || cha(p) === dich) cay"],
  "tháo im lặng": ['if (i < 0) loi("EINVAL");', "if (i < 0) return;"],
  "quên gốc khi chép": ["if (duoi(p, dich)) cay", "if (duoi(p, dich) && p !== dich) cay"],
  "tmpfs lưu lại": ['kieu === "tmpfs" ? goc(0o1777) :', 'kieu === "tmpfs" ? (may.host["t" + dich] ||= goc(0o1777)) :'],
  "OR ba nhóm": ["return (nut.mode >> dich & bit) !== 0;", "return ((nut.mode & bit) | (ai.gid === nut.gid ? nut.mode >> 3 & bit : 0) | (ai.uid === nut.uid ? nut.mode >> 6 & bit : 0)) !== 0;"],
  "bỏ nhóm": ["ai.gid === nut.gid ? 3 : 0", "0"],
  "root không đặc biệt": ["if (ai.uid === 0) return true;", ""],
  "tạo mới không xét quyền": ['if (!duocPhep(thuMuc, ai, 2)) loi("EACCES");', ""],
  "ghi đè xét thư mục": ['if (!duocPhep(nut, ai, 2)) loi("EACCES");', 'if (!duocPhep(tim(ct, cha(path)).tra(cha(path)), ai, 2)) loi("EACCES");'],
  "ghi đè đổi chủ": ["cho.dat(path, { ...nut, data });", 'cho.dat(path, { type: "file", data, uid: ai.uid, gid: ai.gid, mode: 0o644 });'],
  "root ghi được ro": ['if (cho.ro) loi("EROFS");\n    if (!duocPhep(nut', 'if (cho.ro && ai.uid) loi("EROFS");\n    if (!duocPhep(nut'],
  "tạo mới quên ro": ['if (cho.ro) loi("EROFS");\n    if (!duocPhep(thuMuc', 'if (!duocPhep(thuMuc'],
  "đọc không xét quyền": ['if (!duocPhep(nut, ai, 4)) loi("EACCES");', ""],
  "đọc lớp image trước": ["ct.upper[p] || ct.image[p]", "ct.image[p] || ct.upper[p]"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("bỏ sót:", sot);

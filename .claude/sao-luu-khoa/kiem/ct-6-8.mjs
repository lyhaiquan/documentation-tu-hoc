import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-6-8.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{const e=makeEnv(c);try{TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + (x.fail || x.message); } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
"đếm cả pod đã gỡ khóa": ['p.pha !== "Running" && p.khoa)', 'p.pha !== "Running")'],
"không gỡ khóa": ["const goKhoa = moi.map(p => p.ten);", "const goKhoa = [];"],
"không sắp theo giờ": [".sort((a, b) => a.ketThuc - b.ketThuc)", ""],
"thành công không xóa đếm": ["status.xong++; status.lienTiep = 0;", "status.xong++;"],
"backoff lệch một": ["status.hong > job.backoffLimit", "status.hong >= job.backoffLimit"],
"kết thúc không xóa pod": ["tao: 0, xoa: chay };", "tao: 0, xoa: [] };"],
"kết quả bị đổi": ["if (!status.ket) {", "if (true) { status.ket = null;"],
"mở thừa cuối đợt": ["Math.min(job.parallelism, job.completions - status.xong)", "job.parallelism"],
"không bớt khi thừa": ["if (chay.length > job.parallelism) return", "if (false) return"],
"không giãn cách": ["if (gio < status.hongCuoi + cho) tao = 0;", ""],
"giãn cách theo tổng số hỏng": ["2 ** (status.lienTiep - 1)", "2 ** (status.hong - 1)"],
"không trần": ["Math.min(10000 * 2 ** (status.lienTiep - 1), 600000)", "10000 * 2 ** (status.lienTiep - 1)"],
"giãn cách lệch mũ": ["2 ** (status.lienTiep - 1)", "2 ** status.lienTiep"],
"tao âm": ["tao: Math.max(0, tao)", "tao"],
"cron tính từ lần cuối": ["Math.floor(gio / cj.chuKy) * cj.chuKy;", "cj.lanCuoi + cj.chuKy; if (gio < moc) return 'chua';"],
"cron không hạn": ['if (cj.han !== undefined && gio - moc > cj.han) return "lo";', ""],
"cron Forbid luôn bỏ": ['dangChay > 0 && cj.chinhSach === "Forbid"', 'cj.chinhSach === "Forbid"'],
"cron Replace như Allow": ['if (dangChay > 0 && cj.chinhSach === "Replace") return "thay";', ''],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 130)); } console.log("bỏ sót:", sot);

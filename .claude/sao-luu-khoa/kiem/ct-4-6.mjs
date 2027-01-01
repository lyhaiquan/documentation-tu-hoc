import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-4-6.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const PRE = `const ok=(c,m)=>{if(!c)throw{fail:m}};const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();\n`;
const ctx = vm.createContext({}); vm.runInContext(PRE + sec.worker + `;globalThis.N=TESTS.length;globalThis.mot=(c,i)=>{try{const e=makeEnv(c);TESTS[i].run(e);return null}catch(x){return (i+1)+". "+(x.fail||x.message)}}`, ctx);
const run = c => { ctx.C = c; return Array.from({ length: ctx.N }, (_, i) => { try { return vm.runInContext(`mot(C,${i})`, ctx, { timeout: 3000 }); } catch (x) { return i + 1 + ". " + x.message; } }).filter(Boolean); };
const L = run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", run(sec.start).length, "/", ctx.N);
const bad = {
  "cộng chỗ trống cả cụm": ["b ? [b] : thieu(pod, n, n.pods)", "b ? [b] : thieu(pod, { cpu: n.cpu * nodes.length, mem: n.mem * nodes.length }, nodes.flatMap(x => x.pods))"],
  "bằng đúng thì loại": ['tong(pods, "cpu") + pod.cpu > n.cpu', 'tong(pods, "cpu") + pod.cpu >= n.cpu'],
  "quên RAM": ['r.push("Insufficient memory")', "0"],
  "chỉ kể một tài nguyên": ["b ? [b] : thieu(pod, n, n.pods)", "b ? [b] : thieu(pod, n, n.pods).slice(0, 1)"],
  "kể mọi bộ lọc": ["b ? [b] : thieu(pod, n, n.pods)", "[...(b ? [b] : []), ...thieu(pod, n, n.pods)]"],
  "PreferNoSchedule chặn": ['t.effect !== "PreferNoSchedule" && ', ""],
  "NoExecute không chặn": ['t.effect !== "PreferNoSchedule"', 't.effect === "NoSchedule"'],
  "không sắp chuỗi": [".sort();\n  return { hop", ";\n  return { hop"],
  "thongBao luôn có": ["thongBao: hop.length ? null :", "thongBao:"],
  "quên pod mới khi tính fit": ["trong(cpu + pod.cpu, n.cpu)", "trong(cpu, n.cpu)"],
  "không bỏ phần lẻ fit": ["Math.floor((co - xin) * 100 / co)", "((co - xin) * 100 / co)"],
  "cân chỉ tính sau": ["50 + Math.floor((50 + can(cpu + pod.cpu, mem + pod.mem) - can(cpu, mem)) / 2)", "can(cpu + pod.cpu, mem + pod.mem)"],
  "không bỏ lẻ độ cân": ["Math.floor((1 - Math.abs(Math.min(1, c / n.cpu) - Math.min(1, r / n.mem)) / 2) * 100)", "((1 - Math.abs(Math.min(1, c / n.cpu) - Math.min(1, r / n.mem)) / 2) * 100)"],
  "quên trọng số taint": ["3 * taint", "taint"],
  "taint không chuẩn hóa": ["100 - Math.floor(100 * dem[i] / m)", "100 - 100 * Math.min(1, dem[i])"],
  "hòa lấy node sau": ["diem[b] > diem[a] ? b : a", "diem[b] >= diem[a] ? b : a"],
  "quên never": ["if (pod.never) return null;", ""],
  "đuổi cả bằng ưu tiên": ["p.uuTien < pod.uuTien);\n    const giu = n.pods.filter(p => p.uuTien >= pod.uuTien)", "p.uuTien <= pod.uuTien);\n    const giu = n.pods.filter(p => p.uuTien > pod.uuTien)"],
  "không tha": ["if (thieu(pod, n, [...giu, p]).length) nan.push(p);", "if (true) nan.push(p);"],
  "trả lại thấp trước": ["b.uuTien - a.uuTien", "a.uuTien - b.uuTien"],
  "ít nạn nhân trước": ["a.khoa[0] - b.khoa[0] || a.khoa[1] - b.khoa[1] || a.khoa[2] - b.khoa[2]", "a.khoa[2] - b.khoa[2] || a.khoa[0] - b.khoa[0]"],
  "quên cộng 2^31": ["p.uuTien + 2147483648", "p.uuTien"],
  "bỏ tiêu chí tổng": ["a.khoa[1] - b.khoa[1] || ", ""],
  "bỏ qua taint khi chiếm": ["if (bam(pod, n)) continue;", ""],
  "quên kiểm vẫn không đủ": ["|| thieu(pod, n, giu).length) continue;", ") continue;"],
  "sửa đầu vào": ["const thap = n.pods.filter", "n.pods.reverse(); const thap = n.pods.filter"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 90)); } console.log("bỏ sót:", sot);

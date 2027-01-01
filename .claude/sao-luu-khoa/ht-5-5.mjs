import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-5-5.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const make = () => new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = (code, msgs) => { const W = make(); return W.TESTS.flatMap((t, i) => { try { t.run(W.makeEnv(code)); return []; } catch (x) { msgs?.push("   " + (i + 1) + ": " + (x.fail || x.message)); return [i + 1]; } }); };
const sol = sec.sol;
const ADD = "  for (const x of dang) {\n    if (!d.sau.has(x))";
const FIND = "  const duong = timDuong(d, ten, dang);\n";
const bad = {
  "chỉ nối với khóa giữ gần nhất": [["for (const x of dang) {", "for (const x of [...dang].slice(-1)) {"]],
  "một biến 'khóa vừa lấy', nhả lệch là quên": [["for (const x of dang) {", "for (const x of [d.cuoi?.get(held)].filter(Boolean)) {"], ["  held.push({ id: lock.id, ten });", "  (d.cuoi ??= new Map()).set(held, ten);\n  held.push({ id: lock.id, ten });"], ["  held.splice(i, 1);", "  if (d.cuoi?.get(held) === held[i].ten) d.cuoi.delete(held);\n  held.splice(i, 1);"]],
  "dùng từng khóa thay vì lớp": [["const ten = opt.sub ? lock.lop + \"/\" + opt.sub : lock.lop;", "const ten = lock.lop + \"#\" + lock.id;"]],
  "chỉ tìm vòng dài 2": [[FIND, "  const nguoc = [...dang].find(x => d.sau.get(ten)?.has(x));\n  const duong = nguoc ? [ten, nguoc] : null;\n"]],
  "chỉ đi nhánh đầu": [["for (const y of d.sau.get(x) || [])", "for (const y of [...(d.sau.get(x) || [])].slice(0, 1))"]],
  "tìm đường ngược chiều": [["for (const y of d.sau.get(x) || [])", "for (const y of [...d.sau.keys()].filter(k => d.sau.get(k).has(x)))"]],
  "giữ chung một danh sách": [["if (!d.giu.has(task)) d.giu.set(task, []);\n  const held = d.giu.get(task);", "task = \"*\";\n  if (!d.giu.has(task)) d.giu.set(task, []);\n  const held = d.giu.get(task);"], ["const held = d.giu.get(task) || [];", "const held = d.giu.get(\"*\") || [];"]],
  "mảng 'vừa lấy': nhả cái sau là quên cái trước": [["for (const x of dang) {", "for (const x of (d.moi?.get(held) || [])) {"], ["  held.push({ id: lock.id, ten });", "  (d.moi ??= new Map()).set(held, opt.trylock ? [...(d.moi.get(held) || []), ten] : [ten]);\n  held.push({ id: lock.id, ten });"], ["  held.splice(i, 1);", "  if (d.moi) d.moi.set(held, (d.moi.get(held) || []).filter(x => x !== held[i].ten));\n  held.splice(i, 1);"]],
  "nhả là pop": [["held.splice(i, 1);", "held.pop();"]],
  "nhả xóa luôn cạnh": [["  held.splice(i, 1);", "  d.sau.delete(held[i].ten);\n  held.splice(i, 1);"]],
  "nhả luôn trả true": [["if (i < 0) return false;", "if (i < 0) return true;"]],
  "trylock tạo cạnh đi vào": [["if (opt.trylock) return null;", "if (false) return null;"]],
  "trylock không được ghi là đang giữ": [["held.push({ id: lock.id, ten });", "if (!opt.trylock) held.push({ id: lock.id, ten });"]],
  "trylock vẫn kiểm đệ quy": [["  if (opt.trylock) return null;                // không chờ: không cạnh đi vào\n  const dang = new Set(held.map(h => h.ten));\n  if (dang.has(ten)) return { loai: \"de-quy\", lop: ten };", "  const dang = new Set(held.map(h => h.ten));\n  if (dang.has(ten)) return { loai: \"de-quy\", lop: ten };\n  if (opt.trylock) return null;"]],
  "bỏ qua sub": [["const ten = opt.sub ? lock.lop + \"/\" + opt.sub : lock.lop;", "const ten = lock.lop;"]],
  "đệ quy chỉ khi cùng instance": [["if (dang.has(ten)) return", "if (held.some(h => h.id === lock.id)) return"], [FIND, "  dang.delete(ten);\n" + FIND]],
  "trylock trong handler cũng đánh dấu safe": [["if (opt.trongNgat && !opt.trylock)", "if (opt.trongNgat)"]],
  "trylock bỏ qua luôn cờ ngắt": [["  if (opt.trongNgat && !opt.trylock) d.safe.add(ten);", "  if (opt.trylock) return null;\n  if (opt.trongNgat) d.safe.add(ten);"]],
  "ngắt chỉ xét một chiều": [["if (d.safe.has(ten) && d.unsafe.has(ten))", "if (opt.ngatBat && d.safe.has(ten))"]],
  "không tắt sau báo cáo": [["if (bao) d.tat = true;", ""]],
  "báo xong thì không ghi là đang giữ": [["if (bao) d.tat = true;", "if (bao) { d.tat = true; return bao; }"]],
  "đường đi thiếu đầu": [["return { loai: \"vong\", duong };", "return { loai: \"vong\", duong: duong.slice(1) };"]],
  "thêm cạnh trước rồi mới tìm": [[FIND, ""], ["  return null;\n}\n\nfunction acquire", "  const duong = timDuong(d, ten, dang);\n  if (duong) return { loai: \"vong\", duong };\n  return null;\n}\n\nfunction acquire"]],
  "báo mọi cạnh đã có là lỗi": [[FIND, "  if ([...dang].some(x => d.sau.get(x)?.has(ten))) return { loai: \"vong\", duong: [ten, [...dang][0]] };\n" + FIND]],
  "chuyen: theo tham số": [["const [x, y] = a.id < b.id ? [a, b] : [b, a];", "const [x, y] = [a, b];"]],
  "chuyen: quên a === b": [["if (a.id === b.id) return;", ""]],
  "chuyen: chỉ khóa một": [["  m.lock(y);\n", ""], ["  m.unlock(y);\n", ""]],
  "chuyen: quên nhả": [["  m.unlock(x);\n", ""]],
  "chuyen: nhả trước khi sửa đích": [["  b.so_du += tien;\n  m.unlock(y);\n  m.unlock(x);", "  m.unlock(y);\n  m.unlock(x);\n  b.so_du += tien;"]],
  "chuyen: đảo chiều tiền khi đổi chỗ": [["a.so_du -= tien;\n  b.so_du += tien;", "x.so_du -= tien;\n  y.so_du += tien;"]],
};
let fail = 0;
const m = []; const s = run(sol, m); console.log("lời giải:", s.length ? "TRƯỢT " + s + "\n" + m.join("\n") : "qua " + make().TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length, st.join(",")); if (!st.length) fail++;
for (const [name, reps] of Object.entries(bad)) {
  let code = sol, miss = false;
  for (const [a, b] of reps) { if (!code.includes(a)) { miss = a; break; } code = code.replace(a, b); }
  if (miss) { console.log("KHÔNG THAY ĐƯỢC:", name, miss); fail++; continue; }
  const r = run(code); console.log(r.length ? "bắt " : "LỌT ", name, r.join(",")); if (!r.length) fail++;
}
/* biến thể ĐÚNG: nối cạnh kiểu kernel (khóa gần nhất không trylock và các trylock nằm trên nó), DFS, chuyen theo id giảm dần */
const tot = {
  "cạnh kiểu kernel": [["for (const x of dang) {", "const gan = [];\n  for (let i = held.length - 1; i >= 0; i--) { gan.push(held[i].ten); if (!held[i].tl) break; }\n  for (const x of gan) {"], ["held.push({ id: lock.id, ten });", "held.push({ id: lock.id, ten, tl: opt.trylock });"]],
  "DFS": [["const p = hang.shift();", "const p = hang.pop();"]],
  "chuyen id giảm dần": [["a.id < b.id ?", "a.id > b.id ?"]],
};
for (const [name, reps] of Object.entries(tot)) {
  let code = sol; for (const [a, b] of reps) { if (!code.includes(a)) console.log("KHÔNG THAY:", a); code = code.replace(a, b); }
  const msgs = []; const r = run(code, msgs); console.log(r.length ? "BẮT OAN " : "đúng ", name, r.join(","), msgs.join("\n")); if (r.length) fail++;
}
console.log(fail ? "CÓ " + fail + " VẤN ĐỀ" : "XONG");

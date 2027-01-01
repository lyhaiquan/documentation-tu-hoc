// Chạy bài kiểm của 16.4 trên lời giải, code ban đầu và các bản sai cài sẵn
import fs from "fs";
const src = fs.readFileSync(new URL("../bai/16-4.txt", import.meta.url), "utf8").replace(/\r/g, "");
const sec = {}; const parts = src.split(/^===(\w+)\n/m); for (let i = 1; i < parts.length; i += 2) sec[parts[i]] = parts[i + 1];
const ok = (c, m) => { if (!c) throw new Error(m); };
function load(code, names, env = {}) {
  const k = Object.keys(env);
  const got = new Function(...k, '"use strict";\n' + code + "\n;return {" + names.map(n => `${n}: typeof ${n} === "function" ? ${n} : null`).join(",") + "};")(...k.map(x => env[x]));
  names.forEach(n => { if (!got[n]) throw new Error("thiếu " + n); });
  return got;
}
const run = code => {
  const { makeEnv, TESTS } = new Function("load", "ok", sec.worker + "\nreturn { makeEnv, TESTS };")(load, ok);
  return TESTS.filter(t => { try { t.run(makeEnv(code)); return false; } catch (e) { return true; } }).map(t => t.name);
};
const total = (sec.worker.match(/\{ name: "[^"]*", desc:/g) || []).length;
let bad = 0;
const report = (name, fails, wantPass) => { const fine = wantPass ? !fails.length : fails.length > 0; if (!fine) bad++; console.log((fine ? "ĐÚNG " : "HỎNG ") + name + " → trượt " + fails.length + "/" + total + (fails.length ? ": " + fails.join("; ") : "")); };
report("lời giải", run(sec.sol), true);
report("code ban đầu", run(sec.start), false);
const MUT = [
  ["tích trong thay cosine", "diem: cham(q, d.v) / mau", "diem: cham(q, d.v)"],
  ["lọc sau top-k", "if (!mau || !hopLe(d)) continue;", "if (!mau) continue;", "return kq.slice(0, k).map(x => x.id);", "return kq.slice(0, k).filter(x => hopLe(docs.find(d => d.id === x.id))).map(x => x.id);"],
  ["sắp luôn mảng docs", "const kq = [];\n  for", "docs.sort((a, b) => a.id - b.id);\n  const kq = [];\n  for"],
  ["dừng ngay khi vừa đủ ef", "if (giu.length >= ef && c.d > giu[giu.length - 1].d) break;", "if (giu.length >= ef && c !== dau) break;"],
  ["đồng điểm id lớn trước", "|| a.id - b.id);\n  return kq", "|| b.id - a.id);\n  return kq"],
  ["timDoThi trả theo id", "return giu.map(x => x.id);", "return giu.map(x => x.id).sort((a, b) => a - b);"],
  ["timDoThi giữ quá ef", "if (giu.length > ef) giu.pop();", ""],
  ["timCoLoc không cắt k", "return hop.slice(0, k);", "return hop;"],
  ["recall rỗng trả 0", "if (!chuan.length) return 1;", "if (!chuan.length) return 0;"],
  ["tra mã hiện cả hàng hết", "const dung = xem.filter", "const dung = sanPham.filter(sp => sp.shop === shop).filter"],
  ["dừng ngay khi ứng viên xa hơn điểm TỐT nhất", "c.d > giu[giu.length - 1].d) break;", "c.d > giu[0].d) break;", "if (giu.length >= ef && ", "if ("],
  ["không bao giờ dừng sớm", "if (giu.length >= ef && c.d > giu[giu.length - 1].d) break;", ""],
  ["không nhớ nút đã thấy", "if (daXet.has(id)) continue;", "if (giu.some(x => x.id === id)) continue;"],
  ["quét một lượt lọc sau", "if (hop.length >= k || tatCa.length < ef) return", "return"],
  ["không nhớ khoảng cách khi quét lặp", "const d = id => { if (!nho.has(id)) nho.set(id, kc(id)); return nho.get(id); };", "const d = kc;"],
  ["recall chia cho k", "/ chuan.length", "/ k"],
  ["recall đếm trùng trong kết quả", "return chuan.filter(id => co.has(id)).length / chuan.length;", "return duoc.slice(0, k).filter(id => chuan.includes(id)).length / chuan.length;"],
  ["recall không cắt k", "duoc.slice(0, k));", "duoc);"],
  ["hạng đếm từ 0", "(K + i + 1)", "(K + i)"],
  ["id lặp cộng hai lần", "[...new Set(ds)].forEach", "ds.forEach"],
  ["id lặp chiếm hạng", "[...new Set(ds)].forEach((id, i) => diem", "ds.forEach((id, i) => ds.indexOf(id) === i && diem"],
  ["so điểm không có epsilon", "Math.abs(a.diem - b.diem) < 1e-12 ? 0 : b.diem - a.diem", "b.diem - a.diem"],
  ["đồng hạng xếp theo id", "? 0 : b.diem - a.diem", "? a.id - b.id : b.diem - a.diem"],
  ["không tra mã chính xác", "[...new Set([...dung, ...gop])]", "gop"],
  ["mã không chuẩn hóa", "cau.trim().toUpperCase()", "cau"],
  ["nhánh từ khóa không lọc", "timTuKhoa(cau, xem)", "timTuKhoa(cau, sanPham)"],
  ["nhánh vector không lọc", "timChinhXac(qv, sanPham, sau, duocXem)", "timChinhXac(qv, sanPham, sau)"],
  ["quên tham số sau", "timChinhXac(qv, sanPham, sau, duocXem)", "timChinhXac(qv, sanPham, 20, duocXem)", ".slice(0, sau)", ".slice(0, 20)"],
  ["nhánh vector đứng trước nhánh từ khóa", "rrf([tu, nghia])", "rrf([nghia, tu])"],
  ["tra mã quên lọc shop", "const dung = xem.filter", "const dung = sanPham.filter"],
];
for (const [name, ...r] of MUT) {
  if (r[0] === r[1]) continue;
  let code = sec.sol;
  for (let i = 0; i < r.length; i += 2) { ok(code.includes(r[i]), "không tìm thấy đoạn để cài lỗi: " + name); code = code.replace(r[i], () => r[i + 1]); }
  report(name, run(code), false);
}
console.log(bad ? bad + " trường hợp HỎNG" : "tất cả đúng như mong đợi", "| tổng bài kiểm", total);
process.exit(bad ? 1 : 0);

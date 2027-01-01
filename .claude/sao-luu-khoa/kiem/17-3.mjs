// Chạy bài kiểm của lab 17.3 trong Node: lời giải, code ban đầu và các bản cài lỗi.
import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad/";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/";
const src = fs.readFileSync(S + "bai/17-3.txt", "utf8").replace(/\r/g, "");
const sec = n => src.split(new RegExp("^===" + n + "\\n", "m"))[1].split(/^===\w+\n/m)[0];
const lab = fs.readFileSync(KH + "assets/tc-lab.js", "utf8").replace(/\r/g, "");
let h = lab.slice(lab.indexOf("function HARNESS() {"), lab.indexOf("const bodyOf"));
h = h.slice(h.indexOf("{") + 1, h.lastIndexOf("}"));
process.on("unhandledRejection", () => {});
const run = code => new Promise(res => {
  const on = new Function("postMessage", "let onmessage;\n" + h + "\n" + sec("worker") + "\nreturn onmessage;")(res);
  on({ data: code });
});
const sol = sec("sol"), start = sec("start");
const sub = (...pairs) => pairs.reduce((c, [a, b]) => { if (!c.includes(a)) throw new Error("không thấy đoạn: " + a); return c.replace(a, b); }, sol);
const bad = {
  "1 không gọi huy()": sub(["Promise.all([c.huy(), xong])", "Promise.all([xong])"]),
  "2 trả kết nối ngay khi hết hạn": sub(["donDep(c, xong, nhanh);\n    throw", "tra(c, nhanh, true);\n    throw"]),
  "3 trả sau khi huy() xong, không đợi truy vấn": sub(["Promise.all([c.huy(), xong])", "c.huy()"]),
  "4 truy vấn dừng là trả, không đợi huy gửi xong": sub(["Promise.all([c.huy(), xong])", "(c.huy().catch(() => {}), xong)"]),
  "5 hết hạn là đóng kết nối, không hủy": sub(["donDep(c, xong, nhanh);\n    throw", "tra(c, nhanh, false);\n    throw"]),
  "6 hủy lỗi vẫn trả về pool": sub(["() => true, () => false),", "() => true, () => true),"]),
  "7 không có choHuyMs": sub(["sleep(choHuyMs).then(() => false),", ""]),
  "8 không có hạn chờ pool": sub(["sleep(toiDaMs).then(", "new Promise(() => {}).then("]),
  "9 người hết giờ chờ vẫn nằm trong hàng": sub(["hang.splice(i, 1);\n        tuChoi", "tuChoi"]),
  "10 không có trần cho truy vấn chậm": sub(["(nhanh || chamDangGiu < tranCham)", "true"]),
  "11 nhả suất chậm ngay khi hết hạn": sub(["donDep(c, xong, nhanh);\n    throw", "if (!nhanh) chamDangGiu--;\n    donDep(c, xong, true);\n    throw"]),
  "12 chỉ xét người đầu hàng": sub(["if (!duocLay(w.nhanh)) continue;", "if (!duocLay(w.nhanh)) break;"]),
  "13 hàng đợi LIFO": sub(["for (let i = 0; i < hang.length; i++) {", "for (let i = hang.length - 1; i >= 0; i--) {"], ["hang.splice(i--, 1);", "hang.splice(i, 1);"]),
  "14 hạn không tính thời gian chờ": sub(["const conLai = hanMs - (now() - batDau);", "const conLai = hanMs;"]),
  "15 đóng kết nối mà không giảm số đã mở": sub(["else { daMo--; c.dong(); }", "else c.dong();"]),
  "16 lỗi truy vấn thì đóng kết nối": sub(["tra(c, nhanh, true);                 //", "tra(c, nhanh, !kq.e);                 //"]),
  "17 choMs không bị cắt theo hanMs": sub(["Math.min(choMs, hanMs)", "choMs"]),
  "18 đợi hủy xong mới báo lỗi": sub(["donDep(c, xong, nhanh);\n    throw", "await c.huy().catch(() => {});\n    donDep(c, xong, nhanh);\n    throw"]),
  "19 báo lỗi hết hạn không kèm mã": sub(['throw loi("HET_HAN");\n  }\n\n  return', 'throw new Error("hết hạn");\n  }\n\n  return']),
  "20 trả kết nối hai lần khi truy vấn xong muộn": sub(["donDep(c, xong, nhanh);\n    throw", "xong.then(() => tra(c, nhanh, true));\n    donDep(c, xong, nhanh);\n    throw"]),
};
let fail = 0;
for (const [name, code] of [["LỜI GIẢI", sol], ["CODE BAN ĐẦU", start], ...Object.entries(bad)]) {
  const d = await run(code);
  if (d.fatal) { console.log(name, d.fatal); fail++; continue; }
  const rớt = d.results.map((r, i) => r.ok ? null : i + 1).filter(Boolean);
  console.log(name.padEnd(48), `qua ${d.results.length - rớt.length}/${d.results.length}`, "trượt:", rớt.join(",") || "-");
  if (name === "LỜI GIẢI" ? rớt.length : !rớt.length) fail++;
  if (name === "LỜI GIẢI") d.results.filter(r => !r.ok).forEach(r => console.log("   ", r.name, r.msg));
}
console.log(fail ? "CÓ " + fail + " VẤN ĐỀ" : "ĐẠT");
process.exit(fail ? 1 : 0);

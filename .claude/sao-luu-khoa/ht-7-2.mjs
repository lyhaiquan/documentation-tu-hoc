import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
let sec;
if (process.argv[2] === "lab") {                 // thử trên bản nháp trong thu-ht-7-2/lab
  const r = f => fs.readFileSync(S + "/thu-ht-7-2/lab/" + f, "utf8").replace(/\r/g, "");
  sec = { worker: r("worker.js"), sol: r("sol.js"), start: r("start.js") };
} else {
  const src = fs.readFileSync(S + "/bai/ht-7-2.txt", "utf8").replace(/\r/g, "");
  sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
}
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, env = {}) => {
  const k = Object.keys(env);
  return new Function(...k, '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...k.map(x => env[x]));
};
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = (code) => TESTS.flatMap((t, i) => {
  try { t.run(makeEnv(code)); return []; } catch (x) { return [{ i: i + 1, m: x.fail || x.stack }]; }
});
const sol = sec.sol;
const doi = (...cap) => { let s = sol; for (let i = 0; i < cap.length; i += 2) { if (!s.includes(cap[i])) throw new Error("KHÔNG THAY ĐƯỢC: " + cap[i]); s = s.replace(cap[i], cap[i + 1]); } return s; };
const WAKE = "  if (yield load(m.ngu)) yield futexWake(m.tail, 1);     // đọc cờ SAU khi công bố\n";
const RWAKE = "    if (yield load(m.ngu)) yield futexWake(m.tail, 1);   // người chết có thể chưa kịp gọi\n";

/* lời giải đúng khác cũng phải qua */
const dung = {
  "bên đọc đặt cờ rồi nạp lại tail trước khi ngủ": doi("yield futexWait(m.tail, h);                    // chỉ ngủ nếu tail vẫn bằng h", "if ((yield load(m.tail)) === h) yield futexWait(m.tail, h);"),
  "phục hồi luôn gọi, không xem cờ": doi(RWAKE, "    yield futexWake(m.tail, 1);\n"),
  "gọi sau khi mở khóa, gọi cả khi đầy": doi(WAKE, "", RWAKE, "", "  yield* unlock(m);\n  return true;", "  yield* unlock(m);\n" + WAKE + "  return true;",
    "    yield* unlock(m);\n    return false;", "    yield* unlock(m);\n    if (yield load(m.ngu)) yield futexWake(m.tail, 1);\n    return false;"),
  "chép hết payload rồi mới ghi độ dài": doi("  yield store(m.o[t % CAP], ghi.length);\n", "", "  yield store(m.tail, t + 1 + ghi.length);", "  yield store(m.o[t % CAP], ghi.length);\n  yield store(m.tail, t + 1 + ghi.length);"),
};
const sai = {
  "lúc nào cũng đặt CHO (mở khóa nào cũng gọi kernel)": doi("tid | (v & CHO) | daNgu", "tid | CHO"),
  "ngủ dậy rồi giành khóa mà quên bit CHO": doi("daNgu = CHO;", "daNgu = 0;"),
  "giành khóa làm mất bit CHO đang có": doi("tid | (v & CHO) | daNgu", "tid | daNgu"),
  "lock không báo EOWNERDEAD": doi('return v & CHET ? "EOWNERDEAD" : 0;', "return 0;"),
  "coi khoa khác 0 là bận (quên chủ đã chết)": doi("if ((v & TID) === 0) {", "if (v === 0) {"),
  "unlock không gọi ai": doi("if ((yield xchg(m.khoa, 0)) & CHO) yield futexWake(m.khoa, 1);", "yield store(m.khoa, 0);"),
  "không sửa sổ gui khi phục hồi": doi("    yield store(m.gui, yield load(m.tail));        // phục hồi: làm lại sổ cho khớp tail\n", ""),
  "phục hồi quên đánh thức bên đọc": doi(RWAKE, ""),
  "gọi bên đọc sau unlock": doi(WAKE, "", RWAKE, "", "  yield* unlock(m);\n  return true;", "  yield* unlock(m);\n" + WAKE + "  return true;"),
  "đọc cờ ngủ trước khi công bố": doi("  yield store(m.tail, t + 1 + ghi.length);", "  const dangNgu = yield load(m.ngu);\n  yield store(m.tail, t + 1 + ghi.length);", WAKE, "  if (dangNgu) yield futexWake(m.tail, 1);\n"),
  "công bố tail trước khi chép xong": doi("  yield store(m.tail, t + 1 + ghi.length);         // công bố: SAU khi chép xong\n", "", "  yield store(m.o[t % CAP], ghi.length);\n", "  yield store(m.o[t % CAP], ghi.length);\n  yield store(m.tail, t + 1 + ghi.length);\n"),
  "kiểm đầy quên ô độ dài": doi("< 1 + ghi.length", "< ghi.length"),
  "trả chỗ (head) trước khi chép ra": doi("  const ghi = [];\n", "  yield store(m.head, h + 1 + n);\n  const ghi = [];\n", "  yield store(m.head, h + 1 + n);                  // trả chỗ: SAU khi chép xong\n", ""),
  "đọc độ dài hai lần": doi("for (let i = 0; i < n; i++) ghi.push", "for (let i = 0; i < (yield load(m.o[h % CAP])); i++) ghi.push"),
  "không kiểm độ dài với phần đã công bố": doi(" || 1 + n > t - h", ""),
  "không kiểm độ dài âm, lẻ": doi("!Number.isInteger(n) || n < 0 || ", ""),
  "độ dài hỏng thì không tiến head": doi("    yield store(m.head, t);                        // mất ranh giới bản ghi: bỏ hết\n", ""),
  "ngủ với giá trị vừa nạp lại (mất đánh thức)": doi("yield futexWait(m.tail, h);", "yield futexWait(m.tail, yield load(m.tail));"),
  "dậy không kiểm lại (if thay while)": doi("while (t === h) {", "if (t === h) {"),
  "không đặt cờ ngủ": doi("    yield store(m.ngu, 1);\n", ""),
};
let loi = 0, t0 = Date.now();
const r = run(sol); const ms = Date.now() - t0;
console.log("lời giải:", r.length ? "TRƯỢT " + JSON.stringify(r) : "qua " + TESTS.length + "/" + TESTS.length, ms + " ms"); loi += r.length;
const b = run(sec.start);
console.log("code ban đầu: trượt", b.map(x => x.i).join(",")); loi += b.length ? 0 : 1;
for (const [ten, c] of Object.entries(dung)) { const k = run(c); console.log("ĐÚNG khác |", ten, "|", k.length ? "BỊ TRƯỢT OAN " + k[0].i + " " + k[0].m.split("\n")[0] : "qua"); loi += k.length; }
for (const [ten, c] of Object.entries(sai)) { const k = run(c); console.log("SAI |", ten, "|", k.length ? "bắt bởi " + k.map(x => x.i).join(",") : "LỌT"); if (!k.length) loi++; }
console.log(loi ? "CÓ " + loi + " VẤN ĐỀ" : "TẤT CẢ ĐẠT");
if (process.argv[3]) console.log((r[0] || b[0]).m);

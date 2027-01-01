import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-5-2.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, env = {}) => new Function(...Object.keys(env), '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...Object.values(env));
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const meta = [];
const run = code => TESTS.flatMap((t, i) => { const e = makeEnv(code); try { t.run(e); if (e.so) meta.push(e.so); return []; } catch (x) { return [(i + 1) + ". " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "ticket: đọc rồi ghi thay fetchAdd": [['const so = yield fetchAdd(lock, "next", 1);        // lấy số: một thao tác nguyên tử', 'const so = yield read(lock, "next"); yield write(lock, "next", (so + 1) & 0xffff);']],
  "ticket: chờ bằng < (hỏng khi quay vòng)": [['(yield read(lock, "owner")) !== so) {', '(yield read(lock, "owner")) < so) {']],
  "ticket: nhả không quay vòng": [['(o + 1) & 0xffff);\n}\n\nfunction* ticketTryLock', 'o + 1);\n}\n\nfunction* ticketTryLock']],
  "ticket: nhả bằng cách tăng next": [['yield write(lock, "owner", (o + 1) & 0xffff);', 'yield fetchAdd(lock, "next", 1);']],
  "ticket: nhả bằng owner = next": [['yield write(lock, "owner", (o + 1) & 0xffff);', 'yield write(lock, "owner", yield read(lock, "next"));']],
  "ticket: chờ bằng cas (ghi liên tục)": [['while ((yield read(lock, "owner")) !== so) {', 'while (!(yield cas(lock, "owner", so, so))) {']],
  "trylock: lấy số rồi mới xem": [['  const o = yield read(lock, "owner");\n  // next', '  const s = yield fetchAdd(lock, "next", 1);\n  return (yield read(lock, "owner")) === s;\n  // next'], ['return yield cas(lock, "next", o, (o + 1) & 0xffff);', '']],
  "trylock: kiểm rồi mới fetchAdd": [['return yield cas(lock, "next", o, (o + 1) & 0xffff);', 'if ((yield read(lock, "next")) !== o) return false;\n  yield fetchAdd(lock, "next", 1);\n  return true;']],
  "trylock: bỏ qua kết quả cas": [['return yield cas(lock, "next", o, (o + 1) & 0xffff);', 'yield cas(lock, "next", o, (o + 1) & 0xffff);\n  return true;']],
  "mcs: đặt locked sau khi nối": [['  yield write(me, "locked", 1);\n', ''], ['yield write(truoc, "next", me);', 'yield write(truoc, "next", me);\n  yield write(me, "locked", 1);']],
  "mcs: đặt next = null sau xchg": [['  yield write(me, "next", null);                     // dọn nút TRƯỚC khi ai thấy nó\n', ''], ['if (truoc === null) return;                        // hàng trống', 'yield write(me, "next", null);\n  if (truoc === null) return;']],
  "mcs: quên đặt next = null": [['  yield write(me, "next", null);                     // dọn nút TRƯỚC khi ai thấy nó\n', '']],
  "mcs: ghi thẳng tail = null": [['if (yield cas(lock, "tail", me, null)) return;', 'yield write(lock, "tail", null); return;']],
  "mcs: xchg tail null": [['if (yield cas(lock, "tail", me, null)) return;', 'if ((yield xchg(lock, "tail", null)) === me) return;']],
  "mcs: cas trượt thì đi luôn": [['if (yield cas(lock, "tail", me, null)) return;', 'yield cas(lock, "tail", me, null); return;']],
  "mcs: cas trượt, dùng next cũ": [['    while ((sau = yield read(me, "next")) === null) {  // có người, chưa kịp nối\n      yield pause();\n    }\n', ''], ['yield write(sau, "locked", 0);', 'if (sau) yield write(sau, "locked", 0);']],
  "mcs: quay trên nút người trước": [['while ((yield read(me, "locked")) === 1) {', 'while ((yield read(truoc, "next")) !== me || (yield read(me, "locked")) === 1) {']],
  "mcs: quay trên lock.tail": [['while ((yield read(me, "locked")) === 1) {', 'while ((yield read(me, "locked")) === 1) {\n    yield read(lock, "tail");']],
  "mcs: quên yield khi ghi locked": [['yield write(sau, "locked", 0);', 'write(sau, "locked", 0);']],
};
let fail = 0;
let t0 = Date.now();
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length, "(" + (Date.now() - t0) + " ms)", meta.join(" ; ")); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, ds] of Object.entries(bad)) {
  let code = sol, thieu = false;
  for (const [a, b] of ds) { if (!code.includes(a)) thieu = true; code = code.replace(a, b); }
  if (thieu) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(code); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
console.log(fail ? "CÓ LỖI " + fail : "đạt");
process.exit(fail ? 1 : 0);

import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const file = process.argv[2] || S + "/bai/ht-7-1.txt";
const src = fs.readFileSync(file, "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => { const g = new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(); names.forEach(n => { if (!g[n]) throw new Error("thiếu " + n); }); return g; };
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const chay = (code, ct) => TESTS.flatMap((t, i) => { const t0 = Date.now(); try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + " " + (x.fail || x.message)]; } finally { if (ct) ct.push(Date.now() - t0); } });
let hong = 0;
const ct = []; let t0 = Date.now(); const s = chay(sec.sol, ct); console.log("lời giải:", s.length ? "TRƯỢT " + s.join("\n") : "qua " + TESTS.length, Date.now() - t0, "ms", ct.join(",")); if (s.length) hong++;
const st = chay(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) hong++;
const bad = {
  "không gộp": ["if (le && !wasEmpty) {", "if (false) {"],
  "gộp một phần cho đầy trang": ["if (buf.page.length + le <= pipe.page) {\n      buf.page += data.slice(0, le);\n      done = le;\n    }", "const vua = Math.min(le, pipe.page - buf.page.length);\n    buf.page += data.slice(0, vua);\n    done = vua;"],
  "gộp cả khi không vừa trang": ["if (buf.page.length + le <= pipe.page) {", "if (buf.page.length < pipe.page) {"],
  "gộp cả bản ghi thay vì phần lẻ": ["const le = data.length % pipe.page;", "const le = data.length <= pipe.page ? data.length : 0;"],
  "if thay vì xét lại (ghi)": ["wasEmpty = pipe.head === pipe.tail;\n    wakeNextWriter = true;\n  }", "wasEmpty = pipe.head === pipe.tail;\n    wakeNextWriter = true;\n    { const part = data.slice(done, done + pipe.page); pipe.bufs[pipe.head % pipe.ringSize] = { page: part, off: 0 }; pipe.head++; done += part.length; }\n  }"],
  "if thay vì xét lại (đọc)": ["wasFull = day();\n    wakeNextReader = true;\n", "wasFull = day();\n    wakeNextReader = true;\n    if (pipe.head === pipe.tail) break;\n"],
  "nhả khóa rồi mới vào hàng (ghi)": ["k.prepare(pipe.wr);                    // vào hàng chờ khi còn giữ mutex\n    yield k.unlock(pipe);", "yield k.unlock(pipe);\n    k.prepare(pipe.wr);"],
  "nhả khóa rồi mới vào hàng (đọc)": ["k.prepare(pipe.rd);\n    yield k.unlock(pipe);", "yield k.unlock(pipe);\n    k.prepare(pipe.rd);"],
  "không báo người đọc trước khi ngủ": ["if (wasEmpty) k.wakeOne(pipe.rd);      // người đọc phải biết TRƯỚC khi mình ngủ\n", ""],
  "không tính lại wasEmpty sau khi thức": ["wasEmpty = pipe.head === pipe.tail;\n    wakeNextWriter = true;", "wakeNextWriter = true;"],
  "không tính lại wasFull sau khi thức": ["wasFull = day();\n    wakeNextReader = true;", "wakeNextReader = true;"],
  "quên gọi người ghi kế": ["if (wakeNextWriter) k.wakeOne(pipe.wr);", ""],
  "quên gọi người đọc kế": ["if (wakeNextReader) k.wakeOne(pipe.rd);", ""],
  "đóng chỉ gọi một người": ["k.wakeAll(pipe.rd);\n    k.wakeAll(pipe.wr);", "k.wakeOne(pipe.rd);\n    k.wakeOne(pipe.wr);"],
  "đóng không gọi ai": ["k.wakeAll(pipe.rd);\n    k.wakeAll(pipe.wr);", ""],
  "EOF khi còn dữ liệu": ["yield k.lock(pipe);\n  let wasFull = day();\n", "yield k.lock(pipe);\n  let wasFull = day();\n  if (!pipe.writers) { yield k.unlock(pipe); return \"\"; }\n"],
  "EPIPE đè số byte đã ghi": ["return done || loi;", "return loi || done;"],
  "nonblock ≤ PIPE_BUF trả một phần": ["const le = data.length % pipe.page;", "const le = data.length % pipe.page;\n  if (nonblock && !wasEmpty && data.length <= pipe.page && day()) { const b = pipe.bufs[(pipe.head - 1) % pipe.ringSize], v = Math.min(data.length, pipe.page - b.page.length); if (v > 0) { b.page += data.slice(0, v); yield k.unlock(pipe); return v; } }"],
  "trả slot khi chưa đọc hết": ["if (buf.off === buf.page.length) pipe.tail++;", "pipe.tail++;"],
  "read đợi đủ n byte": ["if (out.length) break;                 // có gì trả nấy, không đợi đủ n\n", ""],
  "quên SIGPIPE": ["if (!pipe.readers) { k.sigpipe(); loi", "if (!pipe.readers) { loi"],
  "chỉ kiểm readers lúc vào": ["if (!pipe.readers) { k.sigpipe(); loi = \"EPIPE\"; break; }", ""],
  "wakeup rd chỉ khi có ngủ (sai biến)": ["if (wasEmpty) k.wakeOne(pipe.rd);\n  if (wakeNextWriter)", "if (wasEmpty && !wakeNextWriter) k.wakeOne(pipe.rd);\n  if (wakeNextWriter)"],
  "đầy thì tính dư một slot": ["if (!day()) {", "if (pipe.head - pipe.tail <= pipe.ringSize - 1 && !(nonblock && pipe.head - pipe.tail >= 1 && data.length > pipe.page)) {"],
  "không dùng mutex khi đóng": ["function* pipeClose(k, pipe, end) {\n  yield k.lock(pipe);", "function* pipeClose(k, pipe, end) {\n  if (false) yield k.lock(pipe);"],
};
for (const [ten, [a, b]] of Object.entries(bad)) {
  if (!sec.sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", ten); hong++; continue; }
  const r = chay(sec.sol.replace(a, () => b)).map(x => x.split(" ")[0]);
  console.log(r.length ? "bắt " : "LỌT ", ten, r.join(",")); if (!r.length) hong++;
}
if (process.argv[3]) { const [a, b] = bad[process.argv[3]]; console.log(chay(sec.sol.replace(a, () => b)).join("\n\n")); }
console.log(hong ? "CÒN LỖI " + hong : "tất cả bản sai đều bị bắt (" + Object.keys(bad).length + ")");
process.exit(hong ? 1 : 0);

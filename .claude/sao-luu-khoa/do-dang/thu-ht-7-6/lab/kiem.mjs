import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(process.argv[2] || S + "/bai/ht-7-6.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const { makeEnv, TESTS } = new Function("ok", sec.worker + "\nreturn { makeEnv, TESTS };")(ok);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "đọc: chép sang trang mới": ["    k.get(page);                                     // ống giữ thêm một tham chiếu, không chép\n    const s = pipe.ring[pipe.head % pipe.size];\n    s.page = page;", "    const moi = k.allocPage(); moi.data.set(page.data);\n    const s = pipe.ring[pipe.head % pipe.size];\n    s.page = moi;"],
  "đọc: quên get": ["    k.get(page);                                     // ống giữ thêm một tham chiếu, không chép\n", ""],
  "đọc: quên gán merge (Dirty Pipe)": ["    s.merge = false;                                 // slot dùng lại: gán đủ MỌI trường\n", ""],
  "đọc: off luôn 0": ["s.off = off; s.len = n;", "s.off = 0; s.len = n;"],
  "đọc: n không trừ off": ["Math.min(k.PS - off, len - done, file.size - pos)", "Math.min(k.PS, len - done, file.size - pos)"],
  "đọc: n không cắt theo cuối file": ["Math.min(k.PS - off, len - done, file.size - pos)", "Math.min(k.PS - off, len - done)"],
  "đọc: không kiểm ống đầy": [" && pipe.head - pipe.tail < pipe.size) {\n    const off", ") {\n    const off"],
  "đọc: chừa một slot": ["pos < file.size && pipe.head - pipe.tail < pipe.size", "pos < file.size && pipe.head - pipe.tail < pipe.size - 1"],
  "ghi: trả ref cả khi slot còn dở": ["    s.off += n; s.len -= n; done += n;\n    if (s.len === 0) {                               // hết slot mới trả tham chiếu của ống\n      k.put(s.page);", "    s.off += n; s.len -= n; done += n;\n    if (n) k.put(s.page);\n    if (s.len === 0) {"],
  "ghi: quên put": ["      k.put(s.page);\n      s.page = null;\n      pipe.tail++;\n    }\n    if (n < want)", "      s.page = null;\n      pipe.tail++;\n    }\n    if (n < want)"],
  "ghi: không dời off": ["s.off += n; s.len -= n;", "s.len -= n;"],
  "ghi: bỏ cả slot khi ghi thiếu": ["    if (s.len === 0) {                               // hết slot mới trả tham chiếu của ống", "    if (n > 0) {"],
  "ghi: không để ý len": ["Math.min(s.len, len - done)", "s.len"],
  "ghi: đầy thì trả 0": ["  if (done === 0 && len > 0 && pipe.head !== pipe.tail) return k.EAGAIN;\n", ""],
  "tee: tiêu thụ nguồn": ["    dst.head++;\n    done += b.len;", "    dst.head++;\n    done += b.len;\n    if (b.len === a.len) { k.put(a.page); src.tail++; }"],
  "tee: quên get": ["    k.get(a.page);\n", ""],
  "tee: chép cả slot kể cả cờ gộp": ["    b.merge = false;                                 // trang đang dùng chung: cấm nối thêm", "    b.merge = a.merge;"],
  "tee: quên gán merge": ["    b.merge = false;                                 // trang đang dùng chung: cấm nối thêm\n", ""],
  "tee: không cắt len": ["b.len = Math.min(a.len, len - done);", "b.len = a.len;"],
  "tee: không kiểm đích đầy": [" && dst.head - dst.tail < dst.size; i++)", "; i++)"],
  "sendfile: vị trí tiến theo số đã đọc": ["    if (w > 0) { pos += w; total += w; }             // vị trí chỉ tiến theo số ĐÃ GỬI", "    pos += n; if (w > 0) total += w;"],
  "sendfile: giữ phần dư trong ống ẩn": ["  while (pipe.head !== pipe.tail) {                  // bỏ phần còn trong ống ẩn", "  while (false) {"],
  "sendfile: bỏ slot dư mà quên put": ["    k.put(s.page);\n    s.page = null;\n    pipe.tail++;\n  }\n  return [", "    s.page = null;\n    pipe.tail++;\n  }\n  return ["],
  "sendfile: không dừng khi file hết": ["    if (n === 0) break;                              // hết file (hoặc file vừa bị cắt)\n", ""],
  "sendfile: đầy thì trả 0": ["total === 0 && full ? k.EAGAIN : total", "total"],
  "sendfile: chỉ một vòng": ["while (total < count && !full) {", "while (total === 0 && !full) {"],
  "proxy: xong khi nguồn đóng": ["return n === 0 && pipe.head === pipe.tail;", "return n === 0;"],
  "proxy: EAGAIN coi là xong": ["return n === 0 && pipe.head === pipe.tail;", "return n <= 0 && pipe.head === pipe.tail;"],
  "proxy: chỉ ghi khi vừa đọc được": ["if (pipe.head !== pipe.tail) spliceWrite", "if (n > 0) spliceWrite"],
  "proxy: đích đầy thì xả bỏ ống": ["if (pipe.head !== pipe.tail) spliceWrite(k, pipe, dst, 1e9);", "if (pipe.head !== pipe.tail) spliceWrite(k, pipe, dst, 1e9);\n  while (pipe.head !== pipe.tail) { const s = pipe.ring[pipe.tail++ % pipe.size]; k.put(s.page); }"],
};
let fail = 0;
const t0 = Date.now(), s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length, (Date.now() - t0) + " ms"); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) fail++;
let bat = 0;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); if (r.length) bat++; console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
console.log("bắt", bat, "/", Object.keys(bad).length);
if (process.env.XEM) console.log(run(sol.replace(...bad[process.env.XEM])).join("\n"));
process.exit(fail ? 1 : 0);

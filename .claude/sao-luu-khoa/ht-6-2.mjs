import fs from "node:fs";
const D = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(D + "/bai/ht-6-2.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [[i + 1, x.fail || x.message]]; } });
const sol = sec.sol;
const bad = {
  "fd mới = độ dài bảng": ["if (!p.fds[fd]) return fd;", "if (fd >= p.fds.length) return fd;"],
  "fd không giới hạn": ["fd < k.limit;", "fd < 1000;"],
  "open xin số sau khi cắt file": ["  const fd = soTrong(k, p);              // xin số TRƯỚC khi đụng vào file\n  if (fd < 0) return \"EMFILE\";\n  let ino", "  let ino", "  const file = { ino,", "  const fd = soTrong(k, p);\n  if (fd < 0) return \"EMFILE\";\n  const file = { ino,"],
  "fork chép struct file": ["    e.file.ref++;                                      // file CŨ, thêm một người trỏ\n    con.fds[fd] = { file: e.file,", "    con.fds[fd] = { file: { ...e.file },"],
  "fork quên tăng ref": ["e.file.ref++;                                      // file CŨ", "// file CŨ"],
  "fork dùng chung bảng": ["const con = { fds: [] };                             // bảng MỚI", "return { fds: p.fds };"],
  "fork dùng chung ô fd": ["con.fds[fd] = { file: e.file, cloexec: e.cloexec };", "con.fds[fd] = e;"],
  "fork bỏ cloexec": ["con.fds[fd] = { file: e.file, cloexec: e.cloexec };", "con.fds[fd] = { file: e.file, cloexec: false };"],
  "dup chép cloexec": ["p.fds[moi] = { file: e.file, cloexec: false };       // cờ", "p.fds[moi] = { file: e.file, cloexec: e.cloexec };  // cờ"],
  "dup2 chép cloexec": ["p.fds[moi] = { file: e.file, cloexec: false };\n  if (bo)", "p.fds[moi] = { file: e.file, cloexec: e.cloexec };\n  if (bo)"],
  "dup2 cùng số xóa cloexec": ["if (cu === moi) return moi;", "if (cu === moi) { e.cloexec = false; return moi; }"],
  "dup2 đóng đích trước khi kiểm cu": ["  const e = p.fds[cu];\n  if (!e) return \"EBADF\";                              // cu", "  if (cu !== moi && p.fds[moi]) close(k, p, moi);\n  const e = p.fds[cu];\n  if (!e) return \"EBADF\";                              // cu"],
  "dup2 quên thả file cũ": ["if (bo) tha(k, bo.file);", ""],
  "dup2 không xét limit": ["if (moi < 0 || moi >= k.limit) return \"EBADF\";", ""],
  "dup2 cùng số không kiểm mở": ["function dup2(k, p, cu, moi) {\n", "function dup2(k, p, cu, moi) {\n  if (cu === moi) return moi;\n"],
  "close không đếm, giải phóng ngay": ["delete p.fds[fd];\n  tha(k, e.file);", "delete p.fds[fd];\n  e.file.ref--; k.giaiPhong(e.file);"],
  "exec chỉ xóa ô": ["if (e && e.cloexec) close(k, p, fd);", "if (e && e.cloexec) delete p.fds[fd];"],
  "exec đóng hết từ fd 1": ["if (e && e.cloexec) close(k, p, fd);", "if (e && (e.cloexec || fd > 2)) close(k, p, fd);"],
  "append chỉ lúc open": ["  if (f.append) f.pos = f.ino.data.length;             // mỗi lần ghi, không chỉ lúc open\n", "", "const file = { ino, pos: 0,", "const file = { ino, pos: co.append ? ino.data.length : 0,"],
  "append không cập nhật pos": ["if (f.append) f.pos = f.ino.data.length;             // mỗi lần ghi, không chỉ lúc open", "if (f.append) { f.ino.data += s; return s.length; }"],
  "ghi rỗng vẫn dời": ["if (!s.length) return 0;", ""],
  "không lấp lỗ": ["if (f.pos > d.length) d += \"\\0\".repeat(f.pos - d.length);", ""],
  "lseek end tính từ pos": [": f.ino.data.length;\n  if (goc", ": f.pos;\n  if (goc"],
  "lseek âm bị kẹp 0": ["if (goc + off < 0) return \"EINVAL\";", "if (goc + off < 0) off = -goc;"],
  "read dời vị trí quá cuối": ["e.file.pos += s.length;", "e.file.pos += n;"],
  "setfl là cờ của fd": ["e.file.append = append;", "e.file = { ...e.file, append };"],
  "open dùng lại struct file": ["const file = { ino, pos: 0, append: !!co.append, ref: 1 };", "const file = (ino.f && ino.f.ref && !co.append === !ino.f.append) ? (ino.f.ref++, ino.f) : (ino.f = { ino, pos: 0, append: !!co.append, ref: 1 });"],
};
let fail = 0, t0 = Date.now();
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + JSON.stringify(s) : "qua " + TESTS.length, Date.now() - t0, "ms"); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x[0]).join(",")); if (!st.length) fail++;
for (const [name, a] of Object.entries(bad)) {
  let c = sol, miss = false;
  for (let i = 0; i < a.length; i += 2) { if (!c.includes(a[i])) miss = true; c = c.replace(a[i], a[i + 1]); }
  if (miss) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(c); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x[0]).join(",")); if (!r.length) fail++;
}
const demo = run(sec.start).find(x => x[0] === TESTS.length); console.log("mẫu lỗi ngẫu nhiên:", demo && demo[1].slice(0, 500));
process.exit(fail ? 1 : 0);

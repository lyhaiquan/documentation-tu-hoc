import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const file = process.argv[2] || S + "/bai/ht-6-1.txt";
const src = fs.readFileSync(file, "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [[i + 1, t.name + " — " + (x.fail || x.message)]]; } });
const sol = sec.sol;
const bad = {
  "startsWith thay vì khớp thành phần": ["const nam = (goc, p) => goc.every((c, i) => c === p[i]);", 'const nam = (goc, p) => ("/" + p.join("/")).startsWith("/" + goc.join("/"));'],
  "lấy mount khớp đầu tiên": ["(!mnt || m.diem.length > mnt.diem.length)", "!mnt"],
  "lấy mount mount sau cùng": ["(!mnt || m.diem.length > mnt.diem.length)", "true"],
  "dùng inode.fop sau open": ["const loi = f.fop.open(f);                                 // open có thể thay f.fop\n        if (loi < 0) return loi;", "const loi = f.fop.open(f);\n        if (loi < 0) return loi;\n        f.fop = inode.fop;"],
  "quên gọi fop.open": ["if (f.fop.open) {", "if (false) {"],
  "tăng refs trước khi open": ["if (f.fop.open) {", "mnt.refs++; mnt.refs--; mnt.refs++;\n      if (f.fop.open) {"],
  "không trả EISDIR khi mở thư mục để ghi": ['if (inode.kind === "dir" && co.includes("w")) return E.EISDIR;', ""],
  "xét ô trống trước quyền (read)": ["if (!f || !f.r) return E.EBADF;\n      if (!f.fop.read) return E.EINVAL;", "if (!f) return E.EBADF;\n      if (!f.fop.read) return E.EINVAL;\n      if (!f.r) return E.EBADF;"],
  "xét ô trống trước quyền (write)": ["if (!f || !f.w) return E.EBADF;\n      if (!f.fop.write) return E.EINVAL;", "if (!f) return E.EBADF;\n      if (!f.fop.write) return E.EINVAL;\n      if (!f.w) return E.EBADF;"],
  "thiếu quyền trả EINVAL": ["if (!f || !f.r) return E.EBADF;", "if (!f) return E.EBADF;\n      if (!f.r) return E.EINVAL;"],
  "ô llseek trống trả EINVAL": ["if (!f.fop.llseek) return E.ESPIPE;", "if (!f.fop.llseek) return E.EINVAL;"],
  "pos cộng n đã xin": ['if (typeof kq === "string" && !f.fop.stream) f.pos += kq.length;', 'if (typeof kq === "string") f.pos += n;'],
  "pos cộng cả khi lỗi đọc": ['if (typeof kq === "string" && !f.fop.stream) f.pos += kq.length;', 'f.pos += typeof kq === "string" ? kq.length : kq;'],
  "pos cộng độ dài chuỗi ghi": ["if (kq >= 0 && !f.fop.stream) f.pos += kq;", "if (kq >= 0) f.pos += s.length;"],
  "lỗi ghi vẫn cộng pos": ["if (kq >= 0 && !f.fop.stream) f.pos += kq;", "f.pos += kq;"],
  "lseek lỗi vẫn đặt pos": ["if (kq >= 0) f.pos = kq;", "f.pos = kq;"],
  "lseek quên đặt pos": ["if (kq >= 0) f.pos = kq;", ""],
  "dup chép object file": ["fds[moi] = f;                                                // cùng một object file", "fds[moi] = { ...f };"],
  "dup không tăng count": ["f.count++;", ""],
  "release mỗi lần close": ["if (--f.count === 0) {", "if (--f.count >= 0) {"],
  "refs giảm mỗi lần close": ["if (f.mnt) f.mnt.refs--;\n      }", "}\n      if (f.mnt) f.mnt.refs--;"],
  "quên giảm refs": ["if (f.mnt) f.mnt.refs--;", ""],
  "refs tính theo fd (dup không giữ)": ["if (--f.count === 0) {\n        if (f.fop.release) f.fop.release(f);\n        if (f.mnt) f.mnt.refs--;\n      }", "--f.count;\n      if (f.mnt) f.mnt.refs = 0;\n      if (f.count === 0 && f.fop.release) f.fop.release(f);"],
  "close fd sai trả 0": ["if (!f) return E.EBADF;\n      fds[fd] = null;", "if (!f) return 0;\n      fds[fd] = null;"],
  "fd luôn tăng": ["while (fds[fd]) fd++;", "fd = fds.length;"],
  "pipe cấp hai fd trùng": ['const r = fdTrong(); fds[r] = file(inode, "r", null);\n      const w = fdTrong(); fds[w] = file(inode, "w", null);', 'const r = fdTrong(), w = r + 1; fds[r] = file(inode, "r", null); fds[w] = file(inode, "w", null);'],
  "dangKy trùng tên trả 0": ["if (loai.has(t.name)) return E.EBUSY;", ""],
  "mount trùng điểm được": ["if (mounts.some(m => m.diem.length === p.length && nam(m.diem, p))) return E.EBUSY;", ""],
  "mỗi loại chỉ một super_block": ["mounts.push({ diem: p, sb: t.mount(), refs: 0 });", "mounts.push({ diem: p, sb: (t.sb ||= t.mount()), refs: 0 });"],
  "umount quên mount con": [" || mounts.some(m => m.diem.length > p.length && nam(p, m.diem))", ""],
  "umount quên xét bận": ["mounts[i].refs > 0 || ", ""],
  "umount chưa mount trả 0": ["if (i < 0) return E.EINVAL;", "if (i < 0) return 0;"],
  "lỗi mount con xét bằng startsWith": ["mounts.some(m => m.diem.length > p.length && nam(p, m.diem))", "mounts.length > 1 && p.length === 0 ? true : false"],
};
let fail = 0;
const t0 = Date.now(), s = run(sol);
console.log("lời giải:", s.length ? "TRƯỢT " + s.map(x => x.join(". ")).join(" | ") : "qua " + TESTS.length, (Date.now() - t0) + "ms"); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x[0]).join(",")); if (!r.length) fail++;
}
if (process.argv[3]) console.log(st.slice(0, 3).map(x => x.join(". ")).join("\n"));
process.exit(fail ? 1 : 0);

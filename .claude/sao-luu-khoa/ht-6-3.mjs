import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-6-3.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS, ngauNhien, so } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS, ngauNhien, so };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [{ i: i + 1, m: x.fail || x.stack }]; } });
const sol = sec.sol;
const thay = (a, b) => { if (!sol.includes(a)) throw new Error("KHÔNG THAY ĐƯỢC: " + a); return sol.replace(a, b); };
const sai = {
  "unlink trả block ngay, không xét opens": thay("node.nlink === 0 && node.opens === 0", "node.nlink === 0"),
  "close không bao giờ trả": thay("node.opens--;\n  tha(d, node);", "node.opens--;"),
  "close trả dù còn tên": thay("node.opens === 0) {", "node.opens === 0 || node.opens === 0) {"),
  "tha chỉ xét opens": thay("node.nlink === 0 && node.opens === 0", "node.opens === 0"),
  "ENOSPC block làm rò inode": thay("{ d.ifree(node.ino); return \"ENOSPC\"; }", "return \"ENOSPC\";"),
  "symlink tương đối tính từ gốc": thay("if (node.target.startsWith(\"/\")) cur = d.get(d.root);", "cur = d.get(d.root);"),
  "ELOOP lệch một (>= 40)": thay("++lan > 40", "++lan >= 40"),
  "ELOOP chỉ đếm symlink ở cuối": thay("if (++lan > 40)", "if (!phan.length && ++lan > 40 || lan > 200 || (phan.length && ++lan > 200))"),
  "cha không đi theo symlink": thay("resolve(d, \"/\" + p.join(\"/\"), true)", "resolve(d, \"/\" + p.join(\"/\"), false)"),
  "link đi theo symlink": thay("resolve(d, cu, false)", "resolve(d, cu, true)"),
  "link kiểm EPERM trước EEXIST": thay("if (c.ino !== undefined) return \"EEXIST\";\n  if (src.type === \"dir\") return \"EPERM\";", "if (src.type === \"dir\") return \"EPERM\";\n  if (c.ino !== undefined) return \"EEXIST\";"),
  "mkdir quên tăng nlink cha": thay("r.dir.nlink++;", ""),
  "rmdir quên giảm nlink cha": thay("c.dir.nlink--;\n  node.nlink = 0;", "node.nlink = 0;"),
  "rename thư mục quên đổi nlink": thay("a.dir.nlink--; b.dir.nlink++; ", ""),
  "rename thư mục quên đổi parent": thay("src.parent = b.dir.ino;", ""),
  "rename đè thư mục quên giảm nlink cha": thay("b.dir.nlink--; dich.nlink = 0;", "dich.nlink = 0;"),
  "rename cùng inode vẫn xóa tên cũ": thay("if (a.ino === b.ino) return \"ok\";", "if (a.ino === b.ino) { a.dir.entries.delete(a.ten); return \"ok\"; }"),
  "rename đè không giảm nlink đích": thay("else dich.nlink--;", "else {}"),
  "rename đè đặt nlink = 0": thay("else dich.nlink--;", "else dich.nlink = 0;"),
  "rename chỉ cấm vào con trực tiếp": thay("if (laDir && toTien(d, src, b.dir)) return \"EINVAL\";", "if (laDir && (b.dir === src || b.dir.parent === src.ino)) return \"EINVAL\";"),
  "rename cấm cây con cả với file": thay("laDir && toTien(d, src, b.dir)", "toTien(d, src, b.dir)") .replace("if (y === x) return true;", "if (y === x || (x.type !== \"dir\" && y.entries.has(\"a\"))) return true;"),
  "rename đè thư mục không rỗng": thay("if (dd && dich.entries.size) return \"ENOTEMPTY\";", ""),
  "rename lẫn ENOTDIR với EISDIR": thay("return \"ENOTDIR\";\n    if (!laDir && dd) return \"EISDIR\";", "return \"EISDIR\";\n    if (!laDir && dd) return \"ENOTDIR\";"),
  "rmdir cho xóa symlink": thay("if (node.type !== \"dir\") return \"ENOTDIR\";\n  if (node.entries.size)", "if (node.type === \"reg\") return \"ENOTDIR\";\n  if (node.entries && node.entries.size)"),
  "open dùng fd tăng mãi": thay("let fd = 3;\n  while (d.fds.has(fd)) fd++;", "d.ke = d.ke || 3;\n  const fd = d.ke++;"),
  "symlink dài không tốn block": thay("target.length >= 60 ? 1 : 0", "0"),
  "ngưỡng symlink 61": thay("target.length >= 60", "target.length > 60"),
  "open cộng opens cả khi EISDIR": thay("if (node.type === \"dir\") return \"EISDIR\";\n  let fd", "node.opens++;\n  if (node.type === \"dir\") return \"EISDIR\";\n  node.opens--;\n  let fd").replace("node.opens--;\n  let fd", "let fd"),
};
let fail = 0;
let t0 = Date.now(); const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.map(x => x.i + " " + x.m).join(" | ") : "qua " + TESTS.length, Date.now() - t0, "ms"); if (s.length) fail++;
t0 = Date.now(); const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.i).join(","), Date.now() - t0, "ms"); if (!st.length) fail++;
console.log("  ví dụ:", st[1]?.m.slice(0, 260));
const hats = [1, 7, 42, 99, 2024, 31337, 5, 123456];
for (const [ten, code] of Object.entries(sai)) {
  t0 = Date.now(); const r = run(code);
  const f = load(code, ["resolve", "create", "mkdir", "symlink", "link", "unlink", "rmdir", "open", "close", "rename"]);
  const nn = hats.filter(h => so(f, ngauNhien(h), h % 2 ? [8, 10] : [14, 20])).length;
  console.log(r.length ? "bắt " : "LỌT ", ten.padEnd(40), "bài", r.map(x => x.i).join(","), "| ngẫu nhiên", nn + "/8", "|", Date.now() - t0, "ms"); if (!r.length) fail++;
}
/* thống kê: dãy ngẫu nhiên có chạm đủ kết quả không */
{ const f = load(sol, ["resolve", "create", "mkdir", "symlink", "link", "unlink", "rmdir", "open", "close", "rename"]); const dem = {};
  const g = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, (...a) => { const r = v(...a); const key = k + ":" + (typeof r === "number" ? "fd" : typeof r === "object" ? "node" : r); dem[key] = (dem[key] || 0) + 1; return r; }]));
  for (const h of hats) so(g, ngauNhien(h), h % 2 ? [8, 10] : [14, 20]);
  console.log(Object.entries(dem).filter(([k]) => k.startsWith("rename") || k.includes("ENOSPC") || k.includes("ELOOP")).map(([k, v]) => k + "=" + v).join(" ")); }
process.exit(fail ? 1 : 0);

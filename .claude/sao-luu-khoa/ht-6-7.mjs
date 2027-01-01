import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-6-7.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, env = {}) => new Function(...Object.keys(env), '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...Object.values(env));
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const chay = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + " " + (x.fail || x.message)]; } });
let hong = 0;
let t0 = Date.now(); const s = chay(sec.sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length, Date.now() - t0, "ms"); if (s.length) hong++;
const st = chay(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (st.length < TESTS.length) hong++;
const bad = {
  "balloc không xóa trắng block": ["    dev.write(b, new Uint8Array(BS));            // không để lộ dữ liệu của chủ cũ\n", ""],
  "unlink quên block gián tiếp": ["const ds = ip.ptr.filter(b => b);", "const ds = ip.ptr.slice(0, NDIR).filter(b => b);"],
  "rò block gián tiếp khi hết đĩa": ["if (vuaCap) bfree(dev, ib); ", "if (vuaCap) ip.ptr[NDIR] = ib; "],
  "create lấy inode trước, hỏng thì quên trả": ["  const dir = iget(dev, ROOT);\n  let cho", "  setbit(ibm, n, 1); dev.write(1, ibm);\n  const dir = iget(dev, ROOT);\n  let cho"],
  "readi cấp block cho lỗ": ["const b = bmap(dev, ip, Math.floor(p / BS), false);", "const b = bmap(dev, ip, Math.floor(p / BS), true);"],
  "lệch một: i <= NDIR là trực tiếp": ["if (i < NDIR) {", "if (i <= NDIR) {"],
  "lệch một: bỏ mất block cuối": ["if (i >= MAXBLK) return 0;", "if (i >= MAXBLK - 1) return 0;"],
  "size co lại khi ghi đè": ["ip.size = Math.max(ip.size, off + done);", "ip.size = off + done;"],
  "size tăng dù không ghi được": ["if (done) ip.size = Math.max(ip.size, off + done);", "ip.size = Math.max(ip.size, off + data.length);"],
  "size cộng dồn": ["ip.size = Math.max(ip.size, off + done);", "ip.size = ip.size + done;"],
  "ghi block không đọc trước": ["const buf = dev.read(b);                       // đọc, sửa, ghi", "const buf = new Uint8Array(BS);"],
  "tra tên theo tiền tố": ["if (ino && entName(buf, o) === name) return (kq = ino);", "if (ino && entName(buf, o).startsWith(name)) return (kq = ino);"],
  "không dùng lại ô trống": ["if (!ino) { cho = off; return true; }", ""],
  "đếm ký tự thay vì byte": ["if (nameLen(name) > NAMELEN)", "if (name.length > NAMELEN)"],
  "quên kiểm trùng tên": ['  if (lookup(dev, name)) return "EEXIST";\n', ""],
  "ghi tên trước inode": ["  iput(dev, n, { type: T_FILE, nlink: 1, size: 0, ptr: Array(NDIR + 1).fill(0) });\n  const buf = dev.read(b);\n  setEnt(buf, cho % BS, n, name); dev.write(b, buf);   // TÊN sau inode\n", "  const buf = dev.read(b);\n  setEnt(buf, cho % BS, n, name); dev.write(b, buf);\n  iput(dev, n, { type: T_FILE, nlink: 1, size: 0, ptr: Array(NDIR + 1).fill(0) });\n"],
  "unlink trả bitmap trước khi xóa tên": ['  setEnt(thay.buf, thay.o, 0, ""); dev.write(thay.b, thay.buf);       // TÊN trước tiên\n  iput(dev, thay.ino, { type: 0, nlink: 0, size: 0, ptr: Array(NDIR + 1).fill(0) });\n  for (const b of cacBlock(dev, ip)) bfree(dev, b);                   // bitmap sau cùng\n', '  for (const b of cacBlock(dev, ip)) bfree(dev, b);\n  setEnt(thay.buf, thay.o, 0, ""); dev.write(thay.b, thay.buf);\n  iput(dev, thay.ino, { type: 0, nlink: 0, size: 0, ptr: Array(NDIR + 1).fill(0) });\n'],
  "unlink quên bitmap inode": ["setbit(ibm, thay.ino, 0); dev.write(1, ibm);", ""],
  "mkfs không xóa bảng inode": ["  for (let b = 3; b < DATA; b++) dev.write(b, new Uint8Array(BS));   // đĩa cũ có thể đầy rác\n", ""],
  "mkfs không đánh dấu metadata": ["for (let b = 0; b < DATA; b++) setbit(bbm, b, 1);", "for (let b = 0; b < 3; b++) setbit(bbm, b, 1);"],
  "fsck không đi vào block gián tiếp": ["for (const b of cacBlock(dev, ip)) if (b >= DATA && b < dev.n) chu[b]++;", "for (const b of ip.ptr) if (b >= DATA && b < dev.n) chu[b]++;"],
  "fsck quên chính block gián tiếp": ["for (const b of cacBlock(dev, ip)) if", "for (const b of cacBlock(dev, ip).filter(x => x !== ip.ptr[NDIR])) if"],
  "fsck dùng tập, không đếm chủ": ["chu[b]++;\n  }\n  const bbm", "chu[b] = 1;\n  }\n  const bbm"],
  "bmap nhớ block gián tiếp trong biến": ["  const ind = dev.read(ib), o", "  const ind = (globalThis.__c ||= new Map()).get(ib) || dev.read(ib); globalThis.__c.set(ib, ind); const o"],
};

for (const [ten, [a, b]] of Object.entries(bad)) {
  if (!sec.sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", ten); hong++; continue; }
  const r = chay(sec.sol.replace(a, () => b)).map(x => x.split(" ")[0]);
  console.log(r.length ? "bắt " : "LỌT ", ten, r.join(",")); if (!r.length) hong++;
}
console.log(hong ? "CÒN LỖI " + hong : "tất cả bản sai đều bị bắt (" + Object.keys(bad).length + ")");
process.exit(hong ? 1 : 0);

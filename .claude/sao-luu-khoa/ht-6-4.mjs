import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-6-4.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [[i + 1, t.name, x.fail || x.message]]; } });
const sol = sec.sol;
const bad = {
  "băm chỉ theo tên": ["return cha.id + \"/\" + ten;", "return ten;"],
  "không giữ dentry âm": ["    gan(c, d);\n  }\n  d.used", "    if (d.ino !== null) gan(c, d);\n  }\n  d.used"],
  "create quên lật dentry âm": ["  d.ino = tt.ino;", "  return tt.ino;\n  d.ino = tt.ino;"],
  "create không tăng seq": ["  d.x = tt.x;\n  d.seq += 2;", "  d.x = tt.x;"],
  "unlink để dentry vẫn dương": ["else { d.ino = null; d.dir = false; }", "else {}"],
  "unlink file đang giữ vẫn thành âm": ["if (d.count > 0) bo(c, d);                          // đang có người giữ: chỉ rút khỏi bảng băm\n  else", ""],
  "unlink bỏ hẳn, không để dentry âm": ["else { d.ino = null; d.dir = false; }", "else bo(c, d);"],
  "quyền x chỉ kiểm khi trượt": ["if (!cur.x) return \"EACCES\";                      // kiểm mỗi lần, kể cả khi con đã có trong cache", "if (!cur.x && !c.hash.get(khoa(cur, ten))) return \"EACCES\";"],
  "không phân biệt ENOTDIR": ["if (!cur.dir) return \"ENOTDIR\";", ""],
  "rename xóa rồi để tra lại": ["  d.parent = b[0];\n  d.name = b[1];\n  gan(c, d);\n  d.seq += 2;", "  d.seq += 2;"],
  "rename quên tăng seq": ["  gan(c, d);\n  d.seq += 2;", "  gan(c, d);"],
  "rename quên xóa khóa cũ": ["  bo(c, d);                                           // chuyển", "  d.parent.nchild--;                                  // chuyển"],
  "rename quên đếm con ở cha mới": ["  gan(c, d);\n  d.seq", "  c.hash.set(khoa(d.parent, d.name), d);\n  d.seq"],
  "rename quên bỏ đích cũ": ["  bo(c, dich);                                        // đích cũ (dương hay âm) rời bảng băm\n", ""],
  "đuổi cả cha còn con": ["d.count === 0 && d.nchild === 0 && ", "d.count === 0 && "],
  "đuổi thứ đang được giữ": ["d.count === 0 && d.nchild === 0 && ", "d.nchild === 0 && "],
  "LRU thành FIFO": ["  d.used = ++c.tick;\n  return d;", "  if (!d.used) d.used = ++c.tick;\n  return d;"],
  "đuổi cái mới nhất": ["d.used < cu.used", "d.used > cu.used"],
  "shrink chỉ bỏ một cái": ["while (c.hash.size > c.max) {", "if (c.hash.size > c.max) {"],
  "shrink bỏ khi bằng trần": ["while (c.hash.size > c.max) {", "while (c.hash.size >= c.max && c.max) {"],
  "walk quên shrink": ["  const d = di(c, tach(duong));\n  shrink(c);", "  const d = di(c, tach(duong));"],
  "rcu không xét seq cha": ["if (cur.seq !== seq) return \"ECHILD\";             // cha đổi trong lúc mình tìm", ""],
  "rcu không xét lại tên và cha": ["if (d.parent !== cur || d.name !== ten) return \"ECHILD\";", ""],
  "rcu lấy seq cha quá muộn": ["    const d = c.hash.get(khoa(cur, ten));\n    if (!d) return \"ECHILD\";", "    const d = c.hash.get(khoa(cur, ten));\n    if (!d) return \"ECHILD\";\n    seq = cur.seq;"],
  "rcu xuống đĩa khi hụt": ["    const d = c.hash.get(khoa(cur, ten));\n    if (!d) return \"ECHILD\";", "    let d = c.hash.get(khoa(cur, ten));\n    if (!d) d = lookup(c, cur, ten);"],
  "rcu cập nhật LRU": ["    const ino = d.ino;\n", "    const ino = d.ino;\n    d.used = ++c.tick;\n"],
  "rcu coi âm là hụt": ["if (ino === null) return \"ENOENT\";\n    cur = d;", "if (ino === null) return \"ECHILD\";\n    cur = d;"],
};
let fail = 0;
let t0 = performance.now(); const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + JSON.stringify(s) : "qua " + TESTS.length, Math.round(performance.now() - t0) + " ms"); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  t0 = performance.now(); const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x[0]).join(","), Math.round(performance.now() - t0) + "ms"); if (!r.length) fail++;
}
if (process.argv[2]) { const [a, b] = bad[process.argv[2]]; console.log(run(sol.replace(a, b))); }
process.exit(fail ? 1 : 0);

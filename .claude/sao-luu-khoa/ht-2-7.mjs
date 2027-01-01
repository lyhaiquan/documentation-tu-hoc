import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-2-7.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const CHA = 'try { k.setpgid(pid, pgid); }       // phía cha\n    catch (e) { if (e.errno !== "EACCES" && e.errno !== "ESRCH") throw e; }';
const CON = "c.setpgid(0, pgid);               // phía con";
const GIAO = "if (!nen) c.tcsetpgrp(pgid || c.getpid());";
const RINT = 'c.signal("INT", "dfl");', RTOU = 'c.signal("TTOU", "dfl");          // sau tcsetpgrp';
const WAIT = "for (let con = cacLenh.length; con > 0; con--) k.waitpid(-pgid);";
const bad = {
  "chỉ con gọi setpgid": [[CHA, ""]],
  "chỉ cha gọi setpgid": [[CON, ""], ['catch (e) { if (e.errno !== "EACCES" && e.errno !== "ESRCH") throw e; }', "catch (e) {}"]],
  "mỗi con một nhóm riêng": [["c.setpgid(0, pgid);", "c.setpgid(0, 0);"], ["k.setpgid(pid, pgid);", "k.setpgid(pid, pid);"]],
  "cha không bắt lỗi": [[CHA, "k.setpgid(pid, pgid);"]],
  "chỉ bắt EACCES": [[' && e.errno !== "ESRCH"', ""]],
  "shell quên bỏ qua SIGTTOU": [['k.signal("TTOU", "ign");              // để lấy lại được terminal từ nền', ""]],
  "shell quên bỏ qua SIGINT": [['k.signal("INT", "ign");', ""]],
  "shell quên bỏ qua SIGTSTP": [['k.signal("TSTP", "ign");', ""]],
  "con quên trả INT về mặc định": [[RINT, ""]],
  "con quên trả TTOU về mặc định": [[RTOU, ""]],
  "con trả tín hiệu trước khi giành terminal": [[RTOU, ""], [GIAO, 'c.signal("TTOU", "dfl");\n      ' + GIAO]],
  "con không gọi tcsetpgrp": [[GIAO, ""]],
  "con tcsetpgrp cả khi chạy nền": [[GIAO, "c.tcsetpgrp(pgid || c.getpid());"]],
  "con tcsetpgrp trước setpgid": [[CON, ""], [GIAO, GIAO + "\n      c.setpgid(0, pgid);"]],
  "cha không tcsetpgrp": [["  k.tcsetpgrp(pgid);\n", ""], [GIAO, ""]],
  "chỉ chờ một lần": [[WAIT, "k.waitpid(-pgid);"]],
  "chờ đúng con cuối": [[WAIT, "k.waitpid(-pgid); if (cacLenh.length > 1) k.waitpid(-pgid);"]],
  "quên lấy lại terminal": [["k.tcsetpgrp(k.getpgrp());", ""]],
  "nền mà vẫn chờ": [["if (nen) return pgid;\n  k.tcsetpgrp(pgid);", "if (!nen) k.tcsetpgrp(pgid);"], ["k.tcsetpgrp(k.getpgrp());", "if (!nen) k.tcsetpgrp(k.getpgrp());"]],
  "nền dùng chung nhóm shell": [[CON, "if (!nen) c.setpgid(0, pgid);"], ["try { k.setpgid", "if (!nen) try { k.setpgid"]],
  "tty bỏ qua ISIG": [["if (tty.isig) {", "if (true) {"]],
  "tty viết cứng số 3": [["byte === tty.cc.intr", "byte === 3"]],
  "tty quên xả bộ đệm": [["if (!tty.noflsh) tty.buf.length = 0;", ""]],
  "tty xả cả khi NOFLSH": [["if (!tty.noflsh) ", ""]],
  "tty cho byte ngắt vào bộ đệm": [["      return;                           // byte không vào bộ đệm\n", ""]],
  "tty nhầm QUIT và TSTP": [['? "QUIT"', '? "TSTP"']],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, reps] of Object.entries(bad)) {
  let m = sol, miss = 0;
  for (const [a, b] of reps) { if (!m.includes(a)) miss = 1; m = m.replace(a, b); }
  if (miss) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(m); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(","), name.startsWith("con trả") || name === "chỉ cha gọi setpgid" ? "\n     " + r[0] : ""); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);

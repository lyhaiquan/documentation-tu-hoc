import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-2-3.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const PHA2 = "  // Pha 2: điểm không quay lại.\n";
const DONG = "  proc.fds.forEach((f, i) => {\n    if (f && f.cloexec) { proc.fds[i] = null; k.release(f.file); }\n  });\n";
const HD = '  for (const sig in proc.handlers)\n    if (proc.handlers[sig] !== "IGN") proc.handlers[sig] = "DFL";\n';
const bad = {
  "diệt thread trước khi kiểm lỗi": [['  let args =', '  proc.threads = [proc.pid]; proc.tid = proc.pid;\n  let args =']],
  "đóng fd trước khi kiểm lỗi": [[DONG, ""], ['  let args =', DONG + '  let args =']],
  "reset handler trước khi kiểm lỗi": [[HD, ""], ['  let args =', HD + '  let args =']],
  "kiểm PT_INTERP sau vạch": [['  if (file.interp && !k.open(file.interp)) return "ENOENT";\n', ""], ['  proc.mm = mm;\n', '  proc.mm = mm;\n  if (file.interp && !k.open(file.interp)) return "ENOENT";\n']],
  "không kiểm PT_INTERP": [['  if (file.interp && !k.open(file.interp)) return "ENOENT";\n', ""]],
  "không kiểm quyền chạy": [['    if (!file.x) return "EACCES";\n', ""]],
  "chỉ kiểm quyền file đầu": [['if (!file.x) return', 'if (!file.x && !scripts) return']],
  "không kiểm ENOEXEC": [['if (!file.data.startsWith(k.ELF)) return "ENOEXEC";', ""]],
  "đóng mọi fd": [["if (f && f.cloexec)", "if (f)"]],
  "không đóng fd": [[DONG, ""]],
  "dồn mảng fd": [[DONG, DONG + "  proc.fds = proc.fds.filter(f => f);\n"]],
  "đóng mà không release": [["proc.fds[i] = null; k.release(f.file);", "proc.fds[i] = null;"]],
  "đóng theo file thay vì fd": [[DONG, "  const gone = new Set(proc.fds.filter(f => f && f.cloexec).map(f => f.file));\n  proc.fds.forEach((f, i) => { if (f && gone.has(f.file)) { proc.fds[i] = null; k.release(f.file); } });\n"]],
  "release mỗi file một lần": [[DONG, "  const gone = new Set();\n  proc.fds.forEach((f, i) => { if (f && f.cloexec) { proc.fds[i] = null; gone.add(f.file); } });\n  gone.forEach(f => k.release(f));\n"]],
  "reset cả SIG_IGN": [['if (proc.handlers[sig] !== "IGN") ', ""]],
  "không reset handler": [[HD, ""]],
  "xóa luôn mặt nạ tín hiệu": [[HD, HD + "  proc.sigmask = []; proc.pending = [];\n"]],
  "quên diệt thread": [["  proc.threads = [proc.pid];                 // thread gọi nhận tid = pid\n", ""]],
  "giữ tid của thread gọi": [["proc.threads = [proc.pid];                 // thread gọi nhận tid = pid\n  proc.tid = proc.pid;", "proc.threads = [proc.tid];"]],
  "pid mới": [[PHA2, PHA2 + "  proc.pid = proc.tid;\n  proc.pid += 1;\n"]],
  "argv không chép": [['let args = argv.length ? [...argv] : [""];', 'let args = argv.length ? argv : [""];']],
  "envp không chép": [["mm.envp = [...envp];", "mm.envp = envp;"]],
  "argv rỗng để rỗng": [['let args = argv.length ? [...argv] : [""];', "let args = [...argv];"]],
  "#!: giữ argv[0] cũ": [["...args.slice(1)", "...args"]],
  "#!: tách đối số theo dấu cách": [["const opt = m[2] === undefined ? [] : [m[2]];", "const opt = m[2] === undefined ? [] : m[2].split(/\\s+/);"]],
  "#!: bỏ đối số tùy chọn": [["const opt = m[2] === undefined ? [] : [m[2]];", "const opt = [];"]],
  "#!: dùng path gốc ở mọi tầng": [["...opt, name, ...args", "...opt, path, ...args"]],
  "#!: trim cả \\r": [['.replace(/^[ \\t]+|[ \\t]+$/g, "")', ".trim()"]],
  "#!: chỉ một tầng": [['    if (++scripts > 5) return "ELOOP";\n', '    if (++scripts > 1) break;\n']],
  "#!: giới hạn 4": [["++scripts > 5", "++scripts > 4"]],
  "#!: giới hạn 6": [["++scripts > 5", "++scripts > 6"]],
  "#!: dòng trống trả ENOENT": [['if (!m) return "ENOEXEC";', 'if (!m) return "ENOENT";']],
  "lỗi sau vạch trả errno": [['return k.kill(proc, "SIGSEGV");', 'return "EINVAL";']],
  "bỏ qua lỗi loadElf": [['if (k.loadElf(proc, file) !== "ok") return k.kill(proc, "SIGSEGV");', "k.loadElf(proc, file);"]],
  "loadElf trước khi gắn mm": [['  proc.mm = mm;\n', ""], ['return k.kill(proc, "SIGSEGV");\n', 'return k.kill(proc, "SIGSEGV");\n  proc.mm = mm;\n']],
  "không gán mm.argv": [["mm.argv = args;", "mm.argv = argv;"]],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, reps] of Object.entries(bad)) {
  let code = sol, miss = 0;
  for (const [a, b] of reps) { if (!code.includes(a)) miss = 1; code = code.replace(a, () => b); }
  if (miss) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(code); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
console.log(fail ? "CÒN " + fail + " LỖI" : "ĐẠT"); process.exit(fail ? 1 : 0);

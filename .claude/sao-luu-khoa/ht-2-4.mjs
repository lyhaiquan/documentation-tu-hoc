import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-2-4.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "cha quên đóng đầu ghi": ["    if (next) sys.close(next[1]);\n", ""],
  "cha quên đóng đầu đọc cũ": ["    if (prev !== null) sys.close(prev);  // cha bỏ ngay\n", ""],
  "con quên đóng đầu đọc mới": ["      if (next) sys.close(next[0]);      // 1. bỏ đầu đọc mới TRƯỚC khi dup2\n", ""],
  "con quên đóng sau dup2": ["  sys.dup2(fd, to);\n  sys.close(fd);", "  sys.dup2(fd, to);"],
  "move không kiểm fd === to": ["  if (fd === to) return;                 // đã đúng ô: KHÔNG được close\n", ""],
  "đóng đầu đọc mới sau dup2": ["      if (next) sys.close(next[0]);      // 1. bỏ đầu đọc mới TRƯỚC khi dup2\n      if (prev !== null) move(sys, prev, 0);   // 2. stdin\n      if (next) move(sys, next[1], 1);         // 3. stdout\n", "      if (prev !== null) move(sys, prev, 0);\n      if (next) move(sys, next[1], 1);\n      if (next) sys.close(next[0]);\n"],
  "stdout trước stdin": ["      if (prev !== null) move(sys, prev, 0);   // 2. stdin\n      if (next) move(sys, next[1], 1);         // 3. stdout\n", "      if (next) move(sys, next[1], 1);\n      if (prev !== null) move(sys, prev, 0);\n"],
  "cha kiểm if (prev) khi đóng": ["if (prev !== null) sys.close(prev);", "if (prev) sys.close(prev);"],
  "chỉ chờ con cuối": ["for (const pid of pids) status = sys.waitpid(pid);", "status = sys.waitpid(pids[pids.length - 1]);"],
  "trả mã thoát con đầu": ["for (const pid of pids) status = sys.waitpid(pid);", "for (const pid of pids.slice().reverse()) status = sys.waitpid(pid);"],
  "thiếu exit(127)": ["      sys.exit(127);                     // chỉ tới đây khi exec thất bại\n", ""],
  "luôn tạo ống, kể cả lệnh cuối": ["const next = i < cmds.length - 1 ? sys.pipe() : null;", "const next = sys.pipe();"],
  "đóng cứng fd 3 và 4 trong con": ["      if (next) sys.close(next[0]);      // 1. bỏ đầu đọc mới TRƯỚC khi dup2\n      if (prev !== null) move(sys, prev, 0);   // 2. stdin\n      if (next) move(sys, next[1], 1);         // 3. stdout\n", "      if (prev !== null) sys.dup2(prev, 0);\n      if (next) sys.dup2(next[1], 1);\n      sys.close(3); sys.close(4); sys.close(5); sys.close(6);\n"],
  "waitpid ngay trong vòng lặp": [null, null],
  "đóng ống dồn ở cuối": [null, null],
  "pipe cloexec + dup2, quên trường hợp cùng số": [null, null],
};
const special = {
  "waitpid ngay trong vòng lặp": s => s.replace("prev = next ? next[0] : null;\n", "prev = next ? next[0] : null;\n    sys.waitpid(pids[i]);\n").replace("for (const pid of pids) status = sys.waitpid(pid);", "status = 0;"),
  "đóng ống dồn ở cuối": s => s.replace("    if (prev !== null) sys.close(prev);  // cha bỏ ngay\n    if (next) sys.close(next[1]);\n", "    if (next) giu.push(...next);\n").replace("  let status = 0;                        //", "  giu.forEach(fd => sys.close(fd));\n  let status = 0; //").replace("  let prev = null;\n", "  let prev = null;\n  const giu = [];\n").replace("      if (next) sys.close(next[0]);      // 1. bỏ đầu đọc mới TRƯỚC khi dup2\n", "      giu.forEach(fd => fd !== prev && sys.close(fd));\n      if (next) sys.close(next[0]);\n"),
  "pipe cloexec + dup2, quên trường hợp cùng số": () => CX.replace("if (fd === to) sys.setCloexec(fd, false); else ", ""),
};
const CX = `function runPipeline(sys, cmds) {
  const pids = []; let prev = null;
  const move = (fd, to) => { if (fd === to) sys.setCloexec(fd, false); else sys.dup2(fd, to); };
  for (let i = 0; i < cmds.length; i++) {
    const next = i < cmds.length - 1 ? sys.pipe({ cloexec: true }) : null;
    pids.push(sys.fork(() => {
      if (prev !== null) move(prev, 0);
      if (next) move(next[1], 1);
      sys.exec(cmds[i]); sys.exit(127);
    }));
    if (prev !== null) sys.close(prev);
    if (next) sys.close(next[1]);
    prev = next ? next[0] : null;
  }
  let st = 0; for (const p of pids) st = sys.waitpid(p); return st;
}`;
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const c = run(CX); console.log("lời giải thứ hai (O_CLOEXEC):", c.length ? "TRƯỢT " + c.join(" | ") : "qua " + TESTS.length); if (c.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  const m = special[name] ? special[name](sol) : sol.replace(a, () => b);
  if (m === sol) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(m); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);

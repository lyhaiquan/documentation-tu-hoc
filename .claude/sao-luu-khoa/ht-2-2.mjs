import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-2-2.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, g = {}) => new Function(...Object.keys(g), '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...Object.values(g));
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const TH = "if ((co & CLONE_THREAD) && !(co & CLONE_SIGHAND)) return -EINVAL;", SH = "if ((co & CLONE_SIGHAND) && !(co & CLONE_VM)) return -EINVAL;";
const bad = {
  "quên tăng đếm": ["cu.ref++; return cu;", "return cu;"],
  "đặt ref = 2 thay vì ++": ["cu.ref++; return cu;", "cu.ref = 2; return cu;"],
  "bảng fd chép nông (chung mảng)": ["const fds = [...cha.files.fds];", "const fds = cha.files.fds;"],
  "chép bảng quên tăng ref file": ["for (const f of fds) if (f) f.ref++;", ""],
  "chép bảng làm mất số fd": ["const fds = [...cha.files.fds];", "const fds = cha.files.fds.filter(x => x);"],
  "pages chép tham chiếu": ["[...cha.mm.pages]", "cha.mm.pages"],
  "action chép tham chiếu": ["[...cha.sighand.action]", "cha.sighand.action"],
  "tgid luôn = pid": ["co & CLONE_THREAD ? cha.tgid : pid", "pid"],
  "tgid của thread = pid người tạo": ["co & CLONE_THREAD ? cha.tgid : pid", "co & CLONE_THREAD ? cha.pid : pid"],
  "fork thừa hưởng tgid": ["co & CLONE_THREAD ? cha.tgid : pid", "cha.tgid === cha.pid && !(co & CLONE_THREAD) ? pid : cha.tgid"],
  "chỉ kiểm luật THREAD": [SH, ""],
  "chỉ kiểm luật SIGHAND": [TH, ""],
  "cấp pid trước khi kiểm cờ": [TH, "k.newPid(); " + TH],
  "kiểm cờ sau khi đã tăng đếm": ["  k.tasks.push(t);\n  return t;", "  k.tasks.push(t);\n  if (((co & CLONE_THREAD) && !(co & CLONE_SIGHAND)) || ((co & CLONE_SIGHAND) && !(co & CLONE_VM))) { thoat(k, t); return -EINVAL; }\n  return t;", [TH, SH]],
  "sighand theo cờ VM": ["lay(CLONE_SIGHAND,", "lay(CLONE_VM,"],
  "signal theo cờ SIGHAND": ["lay(CLONE_THREAD,", "lay(CLONE_SIGHAND,"],
  "fs theo cờ FILES": ["lay(CLONE_FS,", "lay(CLONE_FILES,"],
  "fs dùng chung không đếm": ["t.fs = lay(", "t.fs = !(co & CLONE_FS) ? cha.fs : lay("],
  "giải phóng khi đếm còn 1": ["--r.ref > 0", "--r.ref > 1"],
  "không bao giờ trả file": ["for (const f of r.fds) if (f && --f.ref === 0) k.free(f);", ""],
  "giảm ref file dù bảng còn dùng": ["    if (!r || --r.ref > 0) continue;", "    if (!r) continue;\n    if (ten === \"files\") for (const f of r.fds) if (f && --f.ref === 0) k.free(f);\n    if (--r.ref > 0) continue;"],
  "trả file bất kể ref": ["if (f && --f.ref === 0) k.free(f);", "if (f) { f.ref = 0; k.free(f); }"],
  "quên trả signal": ['"sighand", "signal"]', '"sighand"]'],
  "không xử lý mm null khi clone": ["    if (!cu) return null;                       // kernel thread không có mm\n", ""],
  "không xử lý mm null khi thoát": ["!r || --r.ref > 0", "--r.ref > 0"],
  "quên push": ["  k.tasks.push(t);\n", ""],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b, drop]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  let code = sol; for (const d of drop || []) code = code.replace(d, "");
  const r = run(code.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);

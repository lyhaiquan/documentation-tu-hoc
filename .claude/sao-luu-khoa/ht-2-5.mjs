import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-2-5.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, env = {}) => new Function(...Object.keys(env), '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...Object.values(env));
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "gộp chéo cả hai sổ": ["so.some(x => x.sig === sig)", "[...t.pending, ...t.shared].some(x => x.sig === sig)"],
  "gộp luôn realtime": ["if (sig < SIGRTMIN && so", "if (so"],
  "gộp sai biên (<=)": ["sig < SIGRTMIN &&", "sig <= SIGRTMIN &&"],
  "bản gộp đè giá trị": ["so.some(x => x.sig === sig)) return;", "so.some(x => x.sig === sig)) { so.find(x => x.sig === sig).val = val; return; }"],
  "gui giao luôn": ["so.push({ sig, val });", "so.push({ sig, val }); veUser(t);"],
  "realtime LIFO": ["so[i].sig < so[j].sig", "so[i].sig <= so[j].sig"],
  "sổ chung trước sổ riêng": ["[t.pending, t.shared]", "[t.shared, t.pending]"],
  "gộp hai sổ rồi lấy số nhỏ": ["for (const so of [t.pending, t.shared]) {", "for (const so of [t.pending, t.shared].sort((a, b) => Math.min(99, ...a.map(x => x.sig)) - Math.min(99, ...b.map(x => x.sig)))) {"],
  "lấy theo thứ tự gửi": ["(j < 0 || so[i].sig < so[j].sig)", "j < 0"],
  "không xét mask": ["!t.blocked.has(so[i].sig) && ", ""],
  "bỏ tín hiệu bị chặn": ["if (j >= 0) return so.splice(j, 1)[0];", "if (j >= 0) return so.splice(j, 1)[0];\n    so.length = 0;"],
  "mỗi lần chỉ giao một": ["while ((s = chon(t))) {", "if ((s = chon(t))) {"],
  "chụp mask sau khi đổi": ["mask: new Set(t.blocked) });   // chụp TRƯỚC", "mask: t.blocked });"],
  "khung quên pc": ["pc: t.pc, mask", "pc: \"main\", mask"],
  "thay mask thay vì cộng": ["for (const m of a.mask) t.blocked.add(m);", "if (a.mask.length) t.blocked = new Set(a.mask); for (const m of a.mask) t.blocked.add(m);"],
  "bỏ qua SA_NODEFER": ["if (!a.nodefer) t.blocked.add", "t.blocked.add"],
  "NODEFER bỏ cả sa_mask": ["for (const m of a.mask) t.blocked.add(m);", "if (!a.nodefer) for (const m of a.mask) t.blocked.add(m);"],
  "sigreturn chỉ xóa sig và sa_mask": ["t.blocked = new Set(f.mask);", "t.blocked.delete(f.sig); for (const m of t.actions[f.sig].mask) t.blocked.delete(m);"],
  "sigreturn xóa sạch mask": ["t.blocked = new Set(f.mask);", "t.blocked = new Set();"],
  "sigreturn về thẳng main": ["t.pc = f.pc;", "t.pc = \"main\";"],
  "sigreturn không giao tiếp": ["  veUser(t);                                                   // đây cũng là một lần về user\n", ""],
  "gỡ nhầm khung đáy": ["t.stack.pop()", "t.stack.shift()"],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  const m = sol.replace(a, b);
  if (m === sol) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(m); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);

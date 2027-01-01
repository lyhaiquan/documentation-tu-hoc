import fs from "node:fs"; import vm from "node:vm";
const page = fs.readFileSync("D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/bai/8-2-vo-hieu-hoa-cache.html", "utf8");
const [anim] = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
let o; vm.runInNewContext(anim, { TC: { stepper: x => (o = x) } , seq_:0});
for (const [mi, m] of o.modes.entries()) for (const [i, S] of m.steps.entries()) {
  for (const t of S.h) if (t.length > 14) console.log("tiêu đề dài", mi, i, t);
  if (S.msgs.length > 8) console.log("quá 8 dòng", mi, i);
  if (!S.n || !S.term) console.log("thiếu n/term", mi, i);
}
const ctx = { TC: { stepper: x => (o = x) } }; vm.createContext(ctx); vm.runInContext(anim, ctx);
const g = { box() {}, line() {}, text() {}, arrow() {} };
let n = 0; for (const [mi, m] of o.modes.entries()) for (const [i, S] of m.steps.entries()) { o.draw(g, S, m, i, mi); n++; }
console.log("vẽ được", o.modes.length, "chế độ,", n, "bước");

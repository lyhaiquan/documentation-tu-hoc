import fs from "fs";
import vm from "vm";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const html = fs.readFileSync(KH + "/bai/6-6-khoa-deadlock.html", "utf8").replace(/\r\n/g, "\n");
const get = n => new Function("return `" + html.match(new RegExp("const " + n + " = `([\\s\\S]*?)`;\\n"))[1] + "`")();
const START = get("LAB_START"), SOL = get("LAB_SOL");
const w = html.match(/worker: function \(\) \{\n([\s\S]*?)\n  \},\n\}\);/)[1];
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => { const g = new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(); names.forEach(n => { if (!g[n]) throw new Error("thiếu " + n); }); return g; };
const { makeEnv, TESTS } = new Function("ok", "load", w + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.map((t, i) => { try { t.run(makeEnv(code)); return null; } catch (x) { return { i: i + 1, msg: x.fail || x.message }; } }).filter(Boolean);
const mut = (...p) => p.reduce((s, [a, b]) => { const r = s.replace(a, b); if (r === s) throw new Error("mutant không đổi code: " + a); return r; }, SOL);
const BAD = {
  "start": START,
  "bỏ hàng đợi": mut(["soft.add(other.pid)", "0"]),
  "mọi người chờ trước đều chặn": mut(["if (!CONFLICTS[want.mode].includes(other.mode)) continue;", "if (other.granted && !CONFLICTS[want.mode].includes(other.mode)) continue;"]),
  "mọi người chờ đều chặn": mut(["other.waitstart < want.waitstart", "true"]),
  "thứ tự mảng thay waitstart": mut(["other.waitstart < want.waitstart", "locks.indexOf(other) < locks.indexOf(want)"]),
  "tính cả chính mình": mut(["other.pid === pid || ", ""]),
  "bỏ qua obj": mut([" || other.obj !== want.obj", ""]),
  "lặp pid": mut(["const hard = new Set(), soft = new Set();", "const hard = [], soft = [];"], ["hard.add(", "hard.push("], ["soft.add(", "soft.push("], ["sorted(new Set([...hard, ...soft]))", "[...hard, ...soft].sort((a, b) => a - b)"]),
  "sort kiểu chữ": mut(["[...set].sort((a, b) => a - b)", "[...set].sort()"]),
  "đếm trực tiếp": mut(["todo.push(q); }", "}"]),
  "đếm theo đường": mut(["if (seen.size > 1) out.push({ pid: root, waiters: seen.size - 1 });", "let n = 0; const walk = (x, path) => { for (const q of pids) if (!path.has(q) && by.get(q).includes(x)) { n++; walk(q, new Set([...path, q])); } }; walk(root, new Set([root])); if (n) out.push({ pid: root, waiters: n });"]),
  "gốc = bất kỳ ai chặn": mut(["if (by.get(root).length) continue;", ""]),
  "gốc = không chờ dòng nào": mut(["if (by.get(root).length) continue;", "if (locks.some(l => l.pid === root && !l.granted)) continue;"]),
  "không sort theo waiters": mut(["b.waiters - a.waiters || ", ""]),
  "gốc không lọc 0 waiter": mut(["if (seen.size > 1) ", ""]),
  "deadlock tính cạnh mềm": mut(["[...edges(locks, p).hard]", "blockers(locks, p)"]),
  "deadlock gồm cả đuôi": mut(["if (x === start) return true;", "if (x === start || seen.has(x)) return true;"]),
  "chỉ vòng hai": mut(["return sorted(pids.filter(reaches));", "return sorted(pids.filter(p => hard.get(p).some(q => hard.get(q).includes(p))));"]),
  "chỉ vòng đầu tiên": mut(["return sorted(pids.filter(reaches));", "const f = pids.find(reaches); if (f === undefined) return []; const back = q => { const s = new Set(), t = [...hard.get(q)]; while (t.length) { const x = t.pop(); if (!s.has(x)) { s.add(x); t.push(...hard.get(x)); } } return s; }; return sorted(pids.filter(p => back(f).has(p) && back(p).has(f)));"]),
  "chỉ xét khóa chờ ở một người giữ": mut(["if (other.granted) hard.add(other.pid);", "if (other.granted) { if (!hard.size) hard.add(other.pid); }"]),
};
const s = run(SOL);
console.log("lời giải:", s.length ? s : `qua hết ${TESTS.length}`);
let hole = s.length;
for (const [n, c] of Object.entries(BAD)) { const f = run(c); console.log(n.padEnd(34), f.length ? "trượt " + f.map(x => x.i).join(",") : "LỌT"); if (!f.length) hole++; }
// cú pháp mọi script + vẽ thử mọi bước animation
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
scripts.forEach(x => new Function(x));
let opt; vm.runInNewContext(scripts[0], { TC: { stepper: o => (opt = o) } });
const g = new Proxy({}, { get: (_, k) => (...a) => { if (a.flat(3).some(v => typeof v === "number" && !isFinite(v))) throw new Error("NaN " + String(k)); if (k === "box" && a[0] + a[2] > 900) throw new Error("tràn " + a[4].title); } });
let n = 0; opt.modes.forEach((M, m) => M.steps.forEach((S, i) => { opt.draw(g, S, M, i, m); n++; }));
console.log("vẽ được", n, "bước;", hole ? "CÒN LỖ " + hole : "OK");

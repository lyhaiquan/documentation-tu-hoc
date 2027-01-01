import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.existsSync(S + "/bai/ht-8-5.txt") ? fs.readFileSync(S + "/bai/ht-8-5.txt", "utf8").replace(/\r/g, "") : null;
const rd = f => fs.readFileSync(S + "/thu-ht-8-5/lab/" + f, "utf8").replace(/\r/g, "");
const sec = src ? Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []))
  : { sol: rd("sol.js"), start: rd("start.js"), worker: rd("worker.js") };
import vm from "node:vm";
const PRE = `const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\\n' + code + "\\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
`;
const ctx = vm.createContext({});
vm.runInContext(PRE + sec.worker + `
globalThis.N = TESTS.length;
globalThis.mot = (code, i) => { try { TESTS[i].run(makeEnv(code)); return null; } catch (x) { return (i + 1) + ". " + TESTS[i].name + " — " + (x.fail || x.message); } };`, ctx);
const run = code => Array.from({ length: ctx.N }, (_, i) => {
  ctx.CODE = code;
  let m; try { m = vm.runInContext("mot(CODE, " + i + ")", ctx, { timeout: 1500 }); } catch (x) { m = (i + 1) + ". quá giờ (lặp vô hạn)"; }
  return m && { i: i + 1, m };
}).filter(Boolean);
const sol = sec.sol.replace(/\n+$/, "\n");
const bad = {
  "refill: gán đè thay vì cộng": ["Math.min(b.runtime + b.quota, b.quota + b.burst)", "b.quota"],
  "refill: quên trần burst": ["Math.min(b.runtime + b.quota, b.quota + b.burst)", "b.runtime + b.quota"],
  "refill: trần quên burst": ["Math.min(b.runtime + b.quota, b.quota + b.burst)", "Math.min(b.runtime + b.quota, b.quota)"],
  "assign: luôn rút đủ một slice (quên nợ)": ["const want = b.slice - q.remaining;", "const want = b.slice;"],
  "assign: rút quá bể": ["Math.min(b.runtime, want)", "(b.runtime > 0 ? want : 0)"],
  "assign: còn 0 coi như được": ["return q.remaining > 0;\n}\nfunction run", "return q.remaining >= 0;\n}\nfunction run"],
  "run: ví về 0 chưa rút": ["if (q.remaining > 0 || assign(b, q))", "if (q.remaining >= 0 || assign(b, q))"],
  "run: không ghi vào hàng bị bóp": ["b.throttled.push(q);", ""],
  "tick: phát đủ slice thay vì nợ + 1": ["1 - q.remaining, b.runtime", "b.slice - q.remaining, b.runtime"],
  "tick: trả nợ về đúng 0 rồi thả": ["1 - q.remaining, b.runtime", "-q.remaining, b.runtime"],
  "tick: thả hết dù còn nợ": ["if (q.remaining > 0) q.throttled = false;\n    else con.push(q);", "q.throttled = false;"],
  "tick: nr_throttled đếm theo CPU": ["b.nr_throttled++;\n  const con = [];", "b.nr_throttled += b.throttled.length;\n  const con = [];"],
  "tick: nr_throttled tăng mọi period": ["if (!b.throttled.length) return;\n  b.nr_throttled++;", "b.nr_throttled++;\n  if (!b.throttled.length) return;"],
  "tick: phát trước rồi mới nạp": ["  refill(b);\n  if (!b.throttled.length) return;", "  if (!b.throttled.length) return refill(b);"],
  "share: tính cả nhóm rảnh": ["const kids = node.children.filter(active);", "const kids = node.children;"],
  "share: không nhân phần của cha": ["share(k, part * k.weight / sum, out)", "share(k, k.weight / sum, out)"],
  "share: nhóm luôn coi là bận": ["(n.children ? n.children.some(active) : n.busy)", "(n.children ? true : n.busy)"],
  "charge: chỉ xét trần của chính nhóm": ["[...up(cg)].find(c => c.usage + n > c.max)", "[cg].find(c => c.usage + n > c.max)"],
  "charge: xét trần xa gốc trước": ["[...up(cg)].find(c => c.usage + n > c.max)", "[...up(cg)].reverse().find(c => c.usage + n > c.max)"],
  "charge: đúng trần đã coi là quá": ["c.usage + n > c.max", "c.usage + n >= c.max"],
  "charge: usage chỉ cộng ở lá": ["    c.usage += n;\n    if", "    if (c === cg) c.usage += n;\n    if"],
  "charge: high chặn như max": ["c.usage + n > c.max", "c.usage + n > Math.min(c.max, c.high)"],
  "reclaim: bỏ cả cache ngoài cây con": ["if (!under(owner, over)) continue;", ""],
  "reclaim: giết luôn, không bỏ cache": ["if (reclaim(sys, over, over.usage + n - over.max)) continue;", ""],
  "victim: quên lọc theo cây con": ["p.adj === -1000 || !under(p.cg, over)", "p.adj === -1000"],
  "victim: quên -1000": ["p.dead || p.adj === -1000 ||", "p.dead ||"],
  "victim: bỏ qua adj": ["p.anon + p.adj * Math.floor(over.max / 1000)", "p.anon"],
  "victim: adj cộng thẳng, không nhân trần": ["p.adj * Math.floor(over.max / 1000)", "p.adj"],
  "victim: bằng điểm lấy pid nhỏ": ["p.pid > best.pid", "p.pid < best.pid"],
  "group: lấy nhóm thấp nhất": ["if (c.oomGroup) group = c;", "if (c.oomGroup && !group) group = c;"],
  "group: leo quá nhóm chạm trần": ["if (c === over) break;", ""],
  "group: giết cả -1000": ["!p.dead && p.adj !== -1000 && under(p.cg, group)", "!p.dead && under(p.cg, group)"],
  "kill: quên trả bộ nhớ": ["uncharge(p.cg, p.anon);", ""],
  "cache: tính lại cho mỗi người đọc": ['if (sys.cache.has(page)) return "hit";', 'if (sys.cache.get(page) === p.cg) return "hit";'],
  "enable: cấm mọi controller khi có tiến trình": ['if (!DOMAIN.includes(ctrl) && threadRoot) return "ok";', ""],
  "enable: threaded luôn được": ['if (!DOMAIN.includes(ctrl) && threadRoot) return "ok";', 'if (!DOMAIN.includes(ctrl)) return "ok";'],
  "enable: chỉ xét con trực tiếp": ["!cg.children.some(populated) && !cg.subtree", "!cg.children.some(c => c.procs > 0) && !cg.subtree"],
  "enable: quên ENOENT": ['return "ENOENT";', 'return "ok";'],
  "enable: gốc cũng bị cấm": ['if (!cg.parent || cg.procs === 0) return "ok";', 'if (cg.procs === 0) return "ok";'],
  "attach: cấm mọi nút trong": ['return cg.children.some(populated) ? "EBUSY" : "ok";', 'return "EBUSY";'],
  "attach: chỉ cấm controller domain": ['return cg.children.some(populated) ? "EBUSY" : "ok";', 'return "ok";'],
};
let fail = 0, t0 = Date.now();
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.map(x => x.m).join(" | ") : "qua " + ctx.N, (Date.now() - t0) + " ms"); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + ctx.N); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  const code = sol.replace(a, b);
  if (code === sol) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(code); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.i).join(",")); if (!r.length) fail++;
}
if (process.env.XEM) { const [a, b] = bad[process.env.XEM]; run(sol.replace(a, b)).forEach(x => console.log(x.m.slice(0, 600))); }
console.log(Object.keys(bad).length, "bản sai;", fail ? "CÓ LỖI " + fail : "đạt");
process.exit(fail ? 1 : 0);

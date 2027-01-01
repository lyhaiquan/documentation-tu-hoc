import fs from "fs";
import vm from "vm";
import path from "path";
import { execFileSync } from "child_process";
const ROOT = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(ROOT + "/bai/14-2.txt", "utf8").replace(/\r/g, "");
const parts = src.split(/^===(\w+)\n/m), X = {};
for (let i = 1; i < parts.length; i += 2) X[parts[i]] = parts[i + 1];
let fail = 0;
const assert = (c, m) => { if (!c) { fail++; console.log("FAIL " + m); } };

/* ---------- 1. số liệu: dữ liệu minh họa 90 ngày ---------- */
const data = [[18, "order pricing payment web"], [6, "order pricing web"], [2, "inventory order"], [1, "user notify"], [3, "order pricing"],
  [2, "pricing"], [2, "web"], [3, "inventory"], [2, "notify"], [1, "user"]];
let rows = [], n = 0;
for (const [c, s] of data) for (let k = 0; k < c; k++) { n++; for (const x of s.split(" ")) rows.push(`SHOP-${n},${x}`); }
fs.writeFileSync(ROOT + "/kiem/14-2-changes.csv", rows.join("\n") + "\n");
const code = src.match(/```js coupling\.js[^\n]*\n([\s\S]*?)\n```/)[1];
fs.writeFileSync(ROOT + "/kiem/14-2-coupling.js", code);
console.log(execFileSync("node", [ROOT + "/kiem/14-2-coupling.js", ROOT + "/kiem/14-2-changes.csv"], { encoding: "utf8" }));
const sets = data.flatMap(([c, s]) => Array(c).fill(s.split(" ")));
const merged = sets.map(s => [...new Set(s.map(x => x === "order" || x === "pricing" ? "sales" : x))]);
const sum = a => a.reduce((t, s) => t + s.length, 0);
console.log("lượt trước", sum(sets), "sau gộp", sum(merged), "ticket >=2", sets.filter(s => s.length > 1).length, merged.filter(s => s.length > 1).length, ">=3", sets.filter(s => s.length > 2).length);
for (const k of [6, 5, 3, 1]) console.log(k, (0.999 ** k * 100).toFixed(2) + "%", Math.round((1 - 0.999 ** k) * 43200), "phút");
console.log("request hỏng", 540 * 20 + 660 * 20 * 0.15);

/* ---------- 2. lab ---------- */
const tcLab = fs.readFileSync("D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/assets/tc-lab.js", "utf8");
const a = tcLab.indexOf("function HARNESS() {"), b = tcLab.indexOf("const bodyOf");
const harness = tcLab.slice(a + "function HARNESS() {".length, tcLab.lastIndexOf("}", b));
function run(user) {
  return new Promise((res, rej) => {
    const ctx = { MessageChannel, console, postMessage: m => res(m) };
    vm.createContext(ctx);
    vm.runInContext(harness + "\n" + X.worker, ctx);
    ctx.onmessage({ data: user }).catch(rej);
  });
}
const report = r => r.fatal ? "FATAL " + r.fatal : `${r.results.filter(x => x.ok).length}/${r.results.length} trượt: ` + r.results.map((x, i) => x.ok ? "" : i + 1).filter(Boolean).join(",");
let r = await run(X.sol); console.log("lời giải", report(r)); assert(r.results?.every(x => x.ok), "lời giải " + JSON.stringify(r.results?.filter(x => !x.ok)));
r = await run(X.start); console.log("ban đầu", report(r)); assert(r.results?.some(x => !x.ok), "code đầu");
const bad = {
  "enum response ngược chiều": ["!inside(p.values, c.values)", "!inside(c.values, p.values || [])"],
  "enum request ngược chiều": ["!inside(c.values, p.values)", "!inside(p.values, c.values || [])"],
  "kiểu đối xứng": ['(from === "int" && to === "number")', '(from === "int" && to === "number") || (from === "number" && to === "int")'],
  "đảo chiều kiểu response": ["fits(p.type, c.type)", "fits(c.type, p.type)"],
  "bỏ sometimes": [" || sends[f].sometimes", ""],
  "bỏ qua strict": ['if (api.strict) out.push', 'if (false) out.push'],
  "coi optional như luôn có": ["(!p || p.optional)", "(!p)"],
  "optional thì bỏ cả kiểm kiểu": ["if (!p) continue;", "if (!p || c.optional) continue;"],
  "bỏ fallback": [" && !c.fallback", ""],
  "trường thừa là vỡ": ["return out.sort();\n}\n\nfunction canDeploy", "for (const f in api.response) if (!reads[f]) out.push('res:thừa:' + f);\n  return out.sort();\n}\n\nfunction canDeploy"],
  "không sắp xếp breaks": ["return out.sort();\n}\n\nfunction canDeploy", "return out;\n}\n\nfunction canDeploy"],
  "chỉ vai provider": ["for (const c of uses[id] || []) {", "for (const c of []) {"],
  "chỉ vai consumer": ["if (c.provider === service) check", "if (false) check"],
  "chỉ bản provider đầu": ["for (const v of versions) check(id", "for (const v of versions.slice(0, 1)) check(id"],
  "chỉ bản consumer cuối": ["for (const v of versions) {\n      const consumer", "for (const v of versions.slice(-1)) {\n      const consumer"],
  "tự cản mình": ["if (other === service) continue;", ""],
  "không biết coi là được (bản xét)": ['if (!uses[id]) out.push', 'if (false) out.push'],
  "không biết coi là được (đang chạy)": ['if (!uses[consumer]) out.push', 'if (false) out.push'],
  "provider chưa chạy là được": ["if (!versions.length) out.push", "if (false) out.push"],
  "bỏ qua endpoint thiếu": ["for (const code of breaks(ep, c))", "if (ep) for (const code of breaks(ep, c))"],
  "chỉ uses đầu tiên của consumer đang chạy": ["for (const c of uses[consumer] || []) if", "for (const c of (uses[consumer] || []).slice(0, 1)) if"],
  "chỉ uses đầu tiên của bản đang xét": ["for (const c of uses[id] || []) {", "for (const c of (uses[id] || []).slice(0, 1)) {"],
  "dừng ở consumer đầu tiên bị cản": ["if (other === service) continue;", "if (other === service) continue;\n    if (out.length) break;"],
  "thứ tự: chỉ thử xuôi và ngược": ["  const order = [];", "  for (const cand of [pending, [...pending].reverse()]) {\n    const run2 = { ...running };\n    if (cand.every(s => { const good = !canDeploy(s, targets[s], { ...world, running: run2 }).length; run2[s] = [targets[s]]; return good; })) return [...cand];\n  }\n  return null;\n  const order = [];"],
  "thứ tự theo đầu vào": ["const order = [];", "return pending;"],
  "không cập nhật running": ["running[s] = [targets[s]];", ""],
  "sửa world": ["const running = { ...world.running };", "const running = world.running;"],
  "trả danh sách dở": ["if (i < 0) return null;", "if (i < 0) return order;"],
  "bỏ qua nếu đã có bản đích trong rolling": ["String(running[s]) !== targets[s]", "!(running[s] || []).includes(targets[s])"],
  "kẹt thì deploy đại": ["if (i < 0) return null;", "if (i < 0) return order.concat(pending);"],
};
for (const [name, [from, to]] of Object.entries(bad)) {
  if (!X.sol.includes(from)) { assert(false, "không thấy đoạn: " + name); continue; }
  const res = await run(X.sol.replace(from, () => to));
  console.log("sai:", name, "→", report(res)); assert(res.results && res.results.some(x => !x.ok), "bản sai lọt: " + name);
}

/* ---------- 3. animation: vẽ mọi chế độ, mọi bước bằng g giả, chữ phóng 19,5 ---------- */
let opt;
const ctx = { TC: { stepper: o => opt = o }, T: (t, c) => [t, c] };
vm.createContext(ctx); vm.runInContext(X.anim, ctx);
const [W, H] = opt.vb;
for (const [m, M] of opt.modes.entries()) {
  assert(M.steps[0].term?.length, "thiếu term " + M.name);
  M.steps.forEach((S, i) => {
    const boxes = [], texts = [], at = `${M.name} bước ${i + 1}`;
    const tw = (s, o) => s.length * 19.5 * (o.mono ? 0.6 : (o.weight || 400) >= 600 ? 0.58 : 0.55);
    const g = {
      box(x, y, w, h, o = {}) {
        boxes.push({ x, y, w, h, o });
        assert(x >= 3 && x + w <= W - 3 && y >= 0 && y + h <= H, `${at}: ô ra mép ${o.title}`);
        for (const t of [o.title, o.sub]) if (t) assert(t.length * 11.3 <= w - (o.center ? 4 : 28), `${at}: chữ tràn ô "${t}" ${w}`);
        if (o.sub) assert(h >= 60, `${at}: ô hai dòng thấp`);
      },
      text(x, y, s, o = {}) { const w = tw(s, o), x0 = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x; texts.push({ x0, x1: x0 + w, y, s }); assert(x0 >= 0 && x0 + w <= W && y <= H - 4, `${at}: chữ ra ngoài "${s}"`); },
      arrow() {}, line() {}, dot() {},
    };
    opt.draw(g, S, M, i, m);
    for (let p = 0; p < texts.length; p++) {
      const t = texts[p];
      for (let q = p + 1; q < texts.length; q++) { const u = texts[q]; assert(Math.abs(t.y - u.y) >= 30 || t.x1 <= u.x0 || u.x1 <= t.x0, `${at}: chữ sát nhau "${t.s}" / "${u.s}"`); }
      for (const b of boxes) assert(t.x1 <= b.x || t.x0 >= b.x + b.w || t.y + 5 <= b.y || t.y - 15 >= b.y + b.h, `${at}: chữ đè ô "${t.s}" / ${b.o.title}`);
    }
    for (let p = 0; p < boxes.length; p++) for (let q = p + 1; q < boxes.length; q++) {
      const u = boxes[p], v = boxes[q];
      if (u.o.fill === "none" || v.o.fill === "none") continue;
      assert(u.x + u.w <= v.x || v.x + v.w <= u.x || u.y + u.h <= v.y || v.y + v.h <= u.y, `${at}: ô chồng ${u.o.title}/${v.o.title}`);
    }
  });
}
const words = X.html.replace(/```[\s\S]*?```/g, "").split(/\s+/).filter(Boolean).length;
console.log("số từ html (không tính code):", words);
/* ---------- 4. trang đã dựng: script không lỗi cú pháp ---------- */
const page = fs.readFileSync("D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/bai/14-2-distributed-monolith.html", "utf8");
for (const m of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(m[1]);
for (const lang of ["expand"]) new vm.Script(src.match(/```js expand\.js[^\n]*\n([\s\S]*?)\n```/)[1]);
console.log(fail ? fail + " LỖI" : "TẤT CẢ ĐẠT");
process.exit(fail ? 1 : 0);

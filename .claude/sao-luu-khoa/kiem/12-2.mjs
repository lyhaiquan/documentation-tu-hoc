// Kiểm bài 12.2: lab (lời giải, code ban đầu, các bản sai) và bố cục animation (ước lượng chữ 19,5 đơn vị).
import { readFileSync } from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/12-2.txt", "utf8").replace(/\r/g, "");
const parts = src.split(/^===(\w+)\n/m), X = {};
for (let i = 1; i < parts.length; i += 2) X[parts[i]] = parts[i + 1];
const lab = readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r/g, "");
const h = lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf"));
const worker = h.slice(h.indexOf("{") + 1, h.lastIndexOf("}")) + "\n" + X.worker;
function run(code) {
  return new Promise(res => {
    const f = new Function("postMessage", "MessageChannel", "let onmessage;\n" + worker + "\nreturn onmessage;");
    const ports = [];
    class MC extends MessageChannel { constructor() { super(); ports.push(this); } }
    const on = f(m => { ports.forEach(p => p.port1.close()); res(m); }, MC);
    on({ data: code });
  });
}
const sol = X.sol;
const mut = (a, b) => { if (!sol.includes(a)) throw new Error("không thấy đoạn để sửa: " + a); return sol.replace(a, () => b); };
const bad = {
  "chỉ băm user": mut('hash32(name + ":" + user.id)', 'hash32(String(user.id))'),
  "percent nằm trong khóa băm": mut('hash32(name + ":" + user.id)', 'hash32(name + f.percent + ":" + user.id)'),
  "Math.random": mut('hash32(name + ":" + user.id) % 10000', 'Math.floor(Math.random() * 10000)'),
  "100 xô": mut('% 10000;\n    return bucket < Math.round(f.percent * 100);', '% 100;\n    return bucket < f.percent;'),
  "<= thay vì <": mut('return bucket < Math.round', 'return bucket <= Math.round'),
  "áp một phần bản hỏng": mut('if (!isObj(next.flags) || !Object.values(next.flags).every(validFlag)) return false;\n      current = next;', 'if (!isObj(next.flags)) return false;\n      const okf = Object.fromEntries(Object.entries(next.flags).filter(([, v]) => validFlag(v)));\n      current = { version: next.version, flags: { ...current.flags, ...okf } };'),
  "sửa bản luật tại chỗ": mut('      current = next;\n', '      current.version = next.version; for (const k of Object.keys(current.flags)) delete current.flags[k]; Object.assign(current.flags, next.flags);\n'),
  "nhớ từng flag, không chụp bản luật": mut('evaluate(snap, name, user);', 'evaluate(current, name, user);'),
  "percent không kiểm kiểu": mut('typeof f.percent === "number" && f.percent >= 0 && f.percent <= 100', '!(f.percent < 0 || f.percent > 100)'),
  "không kiểm version": mut(' || next.version <= current.version', ''),
  "allow-list trước công tắc khẩn": mut('    if (!f.enabled) return false;                                  // công tắc khẩn\n    const rule = (f.rules || []).find(r => user[r.attr] !== undefined && r.in.includes(user[r.attr]));\n    if (rule) return rule.value;', '    const rule = (f.rules || []).find(r => user[r.attr] !== undefined && r.in.includes(user[r.attr]));\n    if (rule) return rule.value;\n    if (!f.enabled) return false;'),
  "luật cuối thắng": mut('(f.rules || []).find', '[...(f.rules || [])].reverse().find'),
  "luật chỉ được bật, không được tắt": mut('if (rule) return rule.value;', 'if (rule && rule.value) return true;'),
  "không id thì băm 'undefined'": mut('if (user.id === undefined || user.id === null || user.id === "") return false;', ''),
  "!user.id (bỏ id 0)": mut('user.id === undefined || user.id === null || user.id === ""', '!user.id'),
  "mặc định luôn false": mut('return Object.hasOwn(defaults, name) ? defaults[name] : false;', 'return false;'),
  "dùng in thay hasOwn": mut('!Object.hasOwn(snap.flags, name)', '!snap.flags[name]'),
  "inherited chuỗi cũng nhận": mut('if (isBool(v)) seen[k] = v;', 'seen[k] = v;'),
  "bỏ qua inherited": mut('if (isBool(v)) seen[k] = v;', ';'),
  "không chuyển tiếp inherited chưa hỏi": mut('return { ...seen }; },', 'return Object.fromEntries(Object.entries(seen).filter(([k]) => asked.has(k))); },').replace('isOn(name) {', 'isOn(name) { asked.add(name);').replace('const seen = {};', 'const seen = {}, asked = new Set();'),
  "decisions chỉ ghi flag bật": mut('return { ...seen }; },', 'return Object.fromEntries(Object.entries(seen).filter(([k, v]) => v || k in (inherited ?? {}))); },'),
  "không chịu user null": mut('user = user ?? {};', ''),
};
const show = r => r.fatal ? "FATAL " + r.fatal : r.results.filter(x => !x.ok).map(x => x.name);
let fail = 0;
let r = await run(sol); console.log("lời giải trượt:", show(r), r.results?.length); if (r.fatal || r.results.some(x => !x.ok)) { fail++; console.log(r.results?.filter(x => !x.ok)); }
r = await run(X.start); console.log("code ban đầu trượt:", r.fatal || r.results.filter(x => !x.ok).length + "/" + r.results.length); if (!r.fatal && r.results.every(x => x.ok)) fail++;
for (const [n, c] of Object.entries(bad)) { r = await run(c); const s = show(r); if (!s.length) fail++; console.log((s.length ? "bắt được " : "LỌT ") + n + ": " + [s].flat().join(" | ")); }

// ---- bố cục animation
let opt; const TC = { stepper: o => (opt = o) };
new Function("TC", "const T=(t,c)=>[t,c];\n" + X.anim)(TC);
const [W, H] = opt.vb, issues = [];
opt.modes.forEach((M, m) => { let prev = new Map(); M.steps.forEach((S, i) => {
  const cur = new Map();
  const texts = [], boxes = [], at = `mode ${m} bước ${i + 1}`;
  const text = (x, y, s, size, anchor, bold, owner) => {
    const fs = 19.5, w = String(s).length * (bold ? 11.3 : 10.7);
    const x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
    texts.push({ x0, x1: x0 + w, y, s, owner });
    if (x0 < 0 || x0 + w > W || y > H - 3 || y - fs < 0) issues.push(`${at}: tràn khung "${s}"`);
  };
  const g = {
    box(x, y, w, h, o = {}) {
      const id = boxes.push({ x, y, w, h }) - 1;
      const pos = [x, y, w, h].join(); cur.set(pos, o.key);
      if (prev.has(pos) && prev.get(pos) !== o.key) issues.push(`${at}: ô đổi key ${prev.get(pos)} → ${o.key}`);
      if (x < 3 || x + w > W - 3 || y + h > H) issues.push(`${at}: ô sát mép ${o.title}`);
      const cx = o.center ? x + w / 2 : x + 14, an = o.center ? "middle" : "start", room = o.center ? w - 4 : w - 28;
      if (o.title && o.sub && h < 56) issues.push(`${at}: ô hai dòng thấp ${o.title}`);
      [[o.title, o.sub ? y + h / 2 - 6 : y + h / 2 + 6, true], [o.sub, y + h / 2 + 20, false]].forEach(([s, ty, b]) => {
        if (!s) return; if (s.length * (b ? 11.3 : 10.7) > room) issues.push(`${at}: chữ tràn ô "${s}" (${w})`); text(cx, ty, s, 0, an, b, id); });
    },
    text(x, y, s, o = {}) { text(x, y, s, 0, o.anchor || "start", (o.weight || 400) >= 600, -1); },
    arrow(a, b, lab) { if (lab) text((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10, lab, 0, "middle", true, -1); },
    line() {}, dot(x, y) { if (x < 3 || x > W - 3) issues.push(`${at}: chấm ngoài khung`); }, c: n => n,
  };
  opt.draw(g, S, M, i, m);
  texts.forEach((a, p) => {
    texts.slice(p + 1).forEach(b => { if (a.owner >= 0 && a.owner === b.owner) return; if (a.x0 < b.x1 && b.x0 < a.x1 && Math.abs(a.y - b.y) < 30) issues.push(`${at}: đè "${a.s}" / "${b.s}"`); });
    if (a.owner < 0) boxes.forEach(B => { if (a.x0 < B.x + B.w && B.x < a.x1 && a.y - 17 < B.y + B.h && B.y < a.y + 5) issues.push(`${at}: chữ đè ô "${a.s}"`); });
  });
  prev = cur;
}); });
console.log("bố cục:", issues.length ? [...new Set(issues)] : "0 vấn đề");
console.log(fail || issues.length ? "CÒN LỖI" : "ĐẠT");

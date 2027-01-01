import fs from "fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/9-6.txt", "utf8").replace(/\r/g, "");
const parts = src.split(/^===(\w+)\n/m), X = {};
for (let i = 1; i < parts.length; i += 2) X[parts[i]] = parts[i + 1];
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const bodyOf = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
// lấy HARNESS thật của khóa
const h = lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf"));
const harness = bodyOf(h);
let out;
const run = code => new Promise(res => {
  const ctx = { postMessage: d => res(d) };
  new Function("postMessage", "ctx", "let onmessage;\n" + harness.replace("onmessage = async", "ctx.onmessage = async") + "\n" + X.worker)(ctx.postMessage, ctx);
  ctx.onmessage({ data: code });
});
const sol = X.sol;
const bad = [
  ["code ban đầu", null],
  ["sau rebalance đọc tiếp từ position", "const rewind = g => { g.position = [...g.committed]; };", "const rewind = g => {};"],
  ["offset dùng chung mọi group", "g.position[p]++", "(groups.values().next().value).position[p]++"],
  ["poll xóa tin khỏi log", "out.push({ ...parts[p][g.position[p]++] })", "out.push(parts[p].splice(g.position[p], 1)[0])"],
  ["consumer thừa vẫn có partition", "filter(p => owner(g, p) === member)", "filter(p => owner(g, p) === member || (g.members.indexOf(member) >= n && p === 0))"],
  ["max tính riêng từng partition", "while (out.length < max &&", "let c = 0; while (c++ < max &&"],
  ["commit không kiểm chủ", "if (owner(g, p) !== member) return false;", ""],
  ["commit kéo luôn position", "g.committed[p] = offset;\n", "g.committed[p] = g.position[p] = offset;\n"],
  ["commit không cho lùi", "g.committed[p] = offset;\n", "g.committed[p] = Math.max(g.committed[p], offset);\n"],
  ["commit offset cuối (+1 khi đọc lại)", "g.position = [...g.committed];", "g.position = g.committed.map(c => c ? c + 1 : 0);"],
  ["reset không lưu committed", "g.committed[p] = g.position[p] = offset;", "g.position[p] = offset;"],
  ["ack kiểu offset: xóa mọi tin trước", "held.delete(tag);                                             //", "for (const t of [...held.keys()]) if (t <= tag) held.delete(t); //"],
  ["ack không kiểm chủ", "if (!mine(consumer, tag)) return false;\n      held.delete", "if (!held.has(tag)) return false;\n      held.delete"],
  ["close trả tin của mọi người", "if (h.consumer === consumer) giveBack(tag)", "giveBack(tag)"],
  ["bỏ qua prefetch", "holding >= prefetch || ", ""],
  ["trả tin về cuối hàng", "ready.sort((a, b) => a.tag - b.tag);", ""],
  ["quên cờ redelivered", "redelivered: true", "redelivered: false"],
  ["join trùng tên thêm hai lần", "[...g.members.filter(m => m !== member), member]", "[...g.members, member]"],
  ["không sắp tên thành viên", "member].sort()", "member]"],
  ["group mới bắt đầu ở cuối", "committed: Array(n).fill(0),", "committed: parts.map(x => x.length),"],
  ["nack trả mọi tin đang giữ", "if (!mine(consumer, tag)) return false;\n      giveBack(tag);", "if (!mine(consumer, tag)) return false;\n      for (const [t, h] of [...held]) if (h.consumer === consumer) giveBack(t);"],
  ["nack không gắn redelivered", "if (!mine(consumer, tag)) return false;\n      giveBack(tag);", "if (!mine(consumer, tag)) return false;\n      const m = held.get(tag).msg; held.delete(tag); ready.push(m); ready.sort((a, b) => a.tag - b.tag);"],
  ["nack đẩy lên đầu, không sắp", "if (!mine(consumer, tag)) return false;\n      giveBack(tag);", "if (!mine(consumer, tag)) return false;\n      const m = held.get(tag).msg; held.delete(tag); ready.unshift({ ...m, redelivered: true });"],
  ["tag tính từ số tin còn lại", "tag: next++,", "tag: ready.length + held.size + 1,"],
];
let fail = 0;
for (const [name, a, b] of [["LỜI GIẢI", ""], ...bad]) {
  let code = a === null ? X.start : sol;
  if (a) { if (!sol.includes(a)) { console.log("!! không thay được:", name); fail++; continue; } code = sol.replace(a, b); }
  const d = await run(code);
  if (d.fatal) { console.log(name, "FATAL", d.fatal); fail++; continue; }
  const f = d.results.filter(r => !r.ok);
  const good = name === "LỜI GIẢI" ? f.length === 0 : f.length > 0;
  if (!good) fail++;
  console.log(good ? "ok " : "SAI", name, "· trượt", f.length + "/" + d.results.length, f.slice(0, 3).map(r => r.name).join(" | "), name === "LỜI GIẢI" ? f.map(r => r.msg) : "");
}

// kiểm cảnh bằng g giả
const anim = X.anim, boxes = [], issues = [];
let opt;
new Function("TC", "T", anim)({ stepper: o => opt = o }, (t, c) => [t, c]);
for (const [mi, m] of opt.modes.entries()) for (const [si, S] of m.steps.entries()) {
  const bx = [], tx = [], at = `${m.name} #${si + 1}`;
  const g = { box: (x, y, w, h, o = {}) => bx.push({ x, y, w, h, o }), text: (x, y, s, o = {}) => tx.push({ x, y, s, o }), line() {}, arrow() {} };
  opt.draw(g, S, m, si, mi);
  for (const b of bx) {
    if (b.x < 3 || b.x + b.w > 897) issues.push(at + " mép " + b.o.title);
    for (const t of [b.o.title, b.o.sub]) if (t && t.length > (b.w - 4) / (b.o.mono ? 11.7 : 11.3)) issues.push(at + " chữ tràn ô: " + t);
    if (b.o.sub && b.h < 56) issues.push(at + " ô thấp");
  }
  for (const t of tx) { const w = t.s.length * 11.3, l = t.o.anchor === "middle" ? t.x - w / 2 : t.x; if (l < 0 || l + w > 900) issues.push(at + " chữ tràn khung: " + t.s); }
  for (let i = 0; i < tx.length; i++) for (let j = i + 1; j < tx.length; j++) { const a = tx[i], b = tx[j]; if (Math.abs(a.y - b.y) < 22 && Math.abs(a.x - b.x) < (a.s.length + b.s.length) * 5.6) issues.push(at + " chữ đè: " + a.s + " / " + b.s); }
}
console.log("cảnh:", opt.modes.map(m => m.steps.length).join("+"), "bước, lỗi:", issues.length ? issues : "không");
process.exit(fail || issues.length ? 1 : 0);

// Kiểm bài 17.4: lab (lời giải, code đầu, bản sai), sim.mjs trong bài, và bố cục animation.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const SP = "D:/Temp/claude/s/808512082245/scratchpad";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync(SP + "/bai/17-4.txt", "utf8").replace(/\r/g, "");
const parts = src.split(/^===(\w+)\n/m), X = {};
for (let i = 1; i < parts.length; i += 2) X[parts[i]] = parts[i + 1];

const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const h0 = lab.indexOf("function HARNESS()"), h1 = lab.indexOf("const bodyOf");
const HARNESS = lab.slice(lab.indexOf("{", h0) + 1, lab.lastIndexOf("}", h1));
async function run(code) {
  let out;
  const done = new Promise(res => { out = res; });
  const on = new Function("postMessage", "let onmessage;\n" + HARNESS + "\n" + X.worker + "\nreturn onmessage;")(out);
  await on({ data: code });
  return done;
}
const fails = r => r.fatal ? [r.fatal] : r.results.filter(t => !t.ok).map(t => t.name + " | " + t.msg);

let bad = 0;
const sol = await run(X.sol), start = await run(X.start);
console.log("lời giải: trượt", fails(sol).length, fails(sol).join("\n  "), "/", sol.results?.length);
console.log("code đầu: trượt", fails(start).length);
if (fails(sol).length || !fails(start).length) bad++;

const M = [
  ["so < thay vì <=", "e.fetchedAt <= rules.get(k).at", "e.fetchedAt < rules.get(k).at"],
  ["giữ lệnh đến sau cùng, không phải max", "if (rules.has(key) && rules.get(key).at >= p.at) return;", ""],
  ["dùng giờ nhận làm mốc", "const rule = { at: p.at,", "const rule = { at: now(),"],
  ["con trỏ = seq lớn nhất", "if (p.seq > mark) { early.add(p.seq); advance(); }", "mark = Math.max(mark, p.seq);"],
  ["bỏ kiểm im lặng", "mark < head || now() - beatAt > maxSilence", "mark < head"],
  ["biên im lặng >=", "now() - beatAt > maxSilence", "now() - beatAt >= maxSilence"],
  ["nhịp cũ đè nhịp mới", "beatAt = Math.max(beatAt, at);", "beatAt = at;"],
  ["nhịp lấy giờ nhận", "beatAt = Math.max(beatAt, at);", "beatAt = now();"],
  ["nhịp cũ hạ đầu", "head = Math.max(head, h);", "head = h;"],
  ["bỏ lệnh ngay khi dọn xong", "r.left === 0 && now() > r.at + fillTimeout", "r.left === 0"],
  ["biên bỏ lệnh >=", "now() > r.at + fillTimeout", "now() >= r.at + fillTimeout"],
  ["không bỏ lệnh sớm (lười)", "(r.left === 0 && now() > r.at + fillTimeout) || ", ""],
  ["bỏ lệnh chưa theo maxTtl", " || now() >= r.at + maxTtl) rules", ") rules"],
  ["tiền tố không theo ranh giới", 'u === value || u.startsWith(value + "/")', "u.startsWith(value)"],
  ["đọc: tiền tố startsWith", "const purged = (url, e) => keysOf(url, e).some(", "const purged = (url, e) => [...keysOf(url, e), ...[...rules.keys()].filter(k => k.startsWith(\"prefix \") && url.startsWith(k.slice(7)))].some("],
  ["không bỏ / cuối", 'p.kind === "prefix" ? trimSlash(p.value) : p.value', "p.value"],
  ["đọc không so lệnh (chỉ chờ dọn)", "!expired(e) && !purged(url, e) ? e.body", "!expired(e) ? e.body"],
  ["put không so lệnh", "|| fetchedAt <= floor || purged(url, e)", "|| fetchedAt <= floor"],
  ["put không trần fill", "now() - fetchedAt > fillTimeout || ", ""],
  ["put đè bản mới hơn", "if (store.has(url) && store.get(url).fetchedAt > fetchedAt) return false;", ""],
  ["sweep xóa không kiểm lại", "if (store.has(url) && purged(url, store.get(url))) drop(url);", "drop(url);"],
  ["sweep bỏ qua giới hạn", "todo.splice(0, n)", "todo.splice(0)"],
  ["apply xóa luôn", "urls.forEach(url => todo.push({ url, rule }));", "urls.forEach(url => { drop(url); rule.left--; });"],
  ["xóa bản quên chỉ mục", "e.tags.forEach(t => byTag.get(t).delete(url));", ""],
  ["không trần TTL", "Math.min(e.ttl, maxTtl)", "e.ttl"],
  ["cắt không bao giờ xóa cache", "for (const url of [...store.keys()]) drop(url);", ""],
  ["cắt luôn xóa cache", "if (now() < log.cutAt + maxTtl) {", "if (true) {"],
  ["không chặn fill sau khi xóa sạch", "floor = Math.max(floor, log.cutAt);", ""],
  ["catchUp không nhảy con trỏ", "mark = log.cutSeq;\n", "\n"],
  ["catchUp không advance sau nhảy", "for (const s of early) if (s <= mark) early.delete(s);\n        advance();", ""],
  ["catchUp quên nhịp", "heartbeat(log.head, log.at);", ""],
  ["trimLog dùng filter", "while (n < log.entries.length && log.entries[n].at + maxTtl <= now) n++;\n  const cut = log.entries.slice(0, n);", "const cut = log.entries.filter(p => p.at + maxTtl <= now); n = cut.length;"],
  ["trimLog biên <", "log.entries[n].at + maxTtl <= now", "log.entries[n].at + maxTtl < now"],
  ["cutAt = lệnh cuối", "cutAt: cut.reduce((m, p) => Math.max(m, p.at), log.cutAt),", "cutAt: n ? cut[n - 1].at : log.cutAt,"],
  ["cutSeq về 0 khi không cắt", "cutSeq: n ? cut[n - 1].seq : log.cutSeq,", "cutSeq: n ? cut[n - 1].seq : 0,"],
];
for (const [name, a, b] of M) {
  if (!X.sol.includes(a)) { console.log("KHÔNG TÌM THẤY đoạn để cài lỗi:", name); bad++; continue; }
  const f = fails(await run(X.sol.replace(a, () => b)));
  console.log(f.length ? "trượt " + f.length : "LỌT   ", "|", name, f.length ? "→ " + f[0].split(" | ")[0] : "");
  if (!f.length) bad++;
}

// sim.mjs trong bài phải in đúng các dòng ở mục ①
const sim = /```js sim\.mjs[^\n]*\n([\s\S]*?)\n```/.exec(X.html)[1];
fs.mkdirSync(SP + "/thu-17-4", { recursive: true });
fs.writeFileSync(SP + "/thu-17-4/sim.mjs", sim + "\n");
const out = execFileSync("node", [SP + "/thu-17-4/sim.mjs"], { encoding: "utf8" }).trim().split("\n");
for (const l of out) { const ok = X.html.includes(l.trimEnd()); if (!ok) bad++; console.log(ok ? "khớp " : "LỆCH ", l); }

for (const [so] of X.anim.matchAll(/p(50|99) \d+ ms/g)) if (!out.join(" ").replace(/\s+/g, " ").includes(so) && so !== "p99 170 ms") { bad++; console.log("LỆCH animation:", so); }
// animation: chạy draw với g giả, chữ ở cỡ 19,5 (khung hẹp)
let modes, draw, probs = [];
const TC = { stepper: o => { modes = o.modes; draw = o.draw; } };
const seqSrc = /SEQ='''([\s\S]*?)'''/.exec(fs.readFileSync(KH + "/tao-bai.py", "utf8"))[1];
new Function("TC", seqSrc + X.anim)(TC);
modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const at = `${M.name} bước ${i + 1}`, texts = [], boxes = [];
  const width = (s, bold) => [...String(s)].length * 19.5 * (bold ? 0.58 : 0.55);
  const add = (x, y, s, anchor, bold, box) => {
    const w = width(s, bold), x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
    if (x0 < 0 || x0 + w > 900) probs.push(`${at}: tràn khung "${s}"`);
    if (box && (x0 < box[0] || x0 + w > box[0] + box[2])) probs.push(`${at}: tràn ô "${s}" ${Math.round(w)}/${box[2]}`);
    texts.push({ x0, x1: x0 + w, y, s, box });
  };
  const g = {
    text: (x, y, s, o = {}) => add(x, y, s, o.anchor, o.weight >= 600),
    box(x, y, w, h, o) {
      if (x < 3 || x + w > 897 || y + h > 437) probs.push(`${at}: ô sát mép ${o.title}`);
      const b = [x, y, w, h]; boxes.push(b);
      if (o.title) add(o.center ? x + w / 2 : x + 14, y + h / 2 + (o.sub ? -6 : 6), o.title, o.center ? "middle" : "start", true, b);
      if (o.sub) add(o.center ? x + w / 2 : x + 14, y + h / 2 + 20, o.sub, o.center ? "middle" : "start", false, b);
    },
    line() {},
    arrow(a, b, label) { if (label) add((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10, label, "middle", true); },
  };
  draw(g, S, M, i, m);
  for (let a = 0; a < texts.length; a++) for (let b = a + 1; b < texts.length; b++) {
    const p = texts[a], q = texts[b];
    if (p.x0 < q.x1 && q.x0 < p.x1 && Math.abs(p.y - q.y) < (p.box && p.box === q.box ? 24 : 30)) probs.push(`${at}: đè "${p.s}" / "${q.s}"`);
  }
  for (const t of texts) if (!t.box) for (const [x, y, w, h] of boxes)
    if (t.x0 < x + w && x < t.x1 && t.y - 15 < y + h && t.y + 4 > y) probs.push(`${at}: chữ ngoài đè ô "${t.s}"`);
  if (i === 0 && !S.term) probs.push(`${at}: thiếu term`);
}));
console.log("bố cục:", probs.length ? probs.join("\n  ") : "sạch", `(${modes.length} chế độ, ${modes.reduce((s, m) => s + m.steps.length, 0)} bước)`);
if (probs.length) bad++;
console.log("số từ html (không tính code):", X.html.replace(/```[\s\S]*?```/g, "").split(/\s+/).filter(Boolean).length);
console.log(bad ? `CÒN ${bad} LỖI` : "ĐẠT");
process.exit(bad ? 1 : 0);

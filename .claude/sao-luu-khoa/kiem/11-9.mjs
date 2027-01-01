// node 11-9.mjs : bài kiểm của lab (lời giải, code ban đầu, bản sai), hình animation (tĩnh), và script ⑥
import fs from "fs";
import { execFileSync } from "child_process";
const R = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const DIR = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(DIR + "/bai/11-9.txt", "utf8").replace(/\r/g, "");
const X = {}; const parts = src.split(/^===(\w+)\n/m); for (let i = 1; i < parts.length; i += 2) X[parts[i]] = parts[i + 1];
const lab = fs.readFileSync(R + "/assets/tc-lab.js", "utf8");
const body = f => f.slice(f.indexOf("{") + 1, f.lastIndexOf("}"));
const a = lab.indexOf("function HARNESS()"), b = lab.indexOf("const bodyOf");
const all = body(lab.slice(a, b).trim()) + "\n" + X.worker;
const run = code => new Promise(res => {
  let port;
  const self = { postMessage: d => { res(d); port.close(); } };
  class MC extends MessageChannel { constructor() { super(); port = this.port1; } }
  new Function("MessageChannel", "self", "let onmessage; const postMessage = self.postMessage;\n" + all + "\nself.on = onmessage;")(MC, self);
  self.on({ data: code });
});
const sol = X.sol;
const bad = {
  "code ban đầu": null,
  "không nhân số lần thử": ["e.timeout * (e.tries ?? 1)", "e.timeout"],
  "bỏ qua tỉ lệ gọi trong hold": ["sum + share(e) * wait(e, lat, err)", "sum + wait(e, lat, err)"],
  "lấy max thay vì tổng": ["(sum, e) => sum + share(e) * wait(e, lat, err), g.services[s].ms", "(m, e) => Math.max(m, g.services[s].ms + share(e) * wait(e, lat, err)), g.services[s].ms"],
  "quên ms tự làm": ["wait(e, lat, err), g.services[s].ms);", "wait(e, lat, err), 0);"],
  "cạn khi bằng đúng số chỗ": ["svc.rps * ms > svc.slots * 1000", "svc.rps * ms >= svc.slots * 1000"],
  "hết giờ khi bằng đúng timeout": ["const slow = lat[e.to] > e.timeout;", "const slow = lat[e.to] >= e.timeout;"],
  "chờ cả khi quá timeout": ["return slow ? e.timeout * (e.tries ?? 1) : lat[e.to];", "return Math.min(lat[e.to], 1e7);"],
  "cạnh mềm không giữ chỗ": ["const slow = lat[e.to] > e.timeout;", "const slow = lat[e.to] > e.timeout;\n  if (slow && e.soft) return 0;"],
  "bỏ qua breaker": ["&& e.breaker) return 0;", "&& false) return 0;"],
  "breaker mở cả khi bên kia khỏe": ["if ((slow || err.has(e.to)) && e.breaker)", "if (e.breaker)"],
  "breaker không xét bên đang lỗi": ["(slow || err.has(e.to))", "slow"],
  "lỗi không lan lên": ["down.has(e.to) || err.has(e.to) ||", "down.has(e.to) ||"],
  "cạnh mềm vẫn truyền lỗi": ["if (e.soft || !share(e)", "if (!share(e)"],
  "không tính độ trễ lan qua nhiều tầng": ["round < 100", "round < 1"],
  "thời điểm không cộng của bên gây ra": ["svc.slots / svc.rps + (down.has(via) ? down.get(via).at : 0)", "svc.slots / svc.rps"],
  "sập theo số chặng (ai xét trước lấy trước)": ["if (!best || at < best.at - 1e-9)", "if (!best)"],
  "thủ phạm là cạnh khai báo đầu": ["(w > most || (w === most && w > 0 && e.to < via))", "!via"],
  "thủ phạm không cần quá timeout": ["if (lat[e.to] > e.timeout && (w", "if ((w"],
  "recover luôn gỡ hết": ["if (next === undefined) return [...down].sort();", "return [];"],
  "recover chỉ duyệt một lượt": ["function recover(graph, downNames) {\n  const down = new Set(downNames);\n  for (;;) {", "function recover(graph, downNames) {\n  const down = new Set(downNames);\n  for (let once = 0; once < 1; once++) {"],
  "recover trả thứ tự đưa vào": ["if (next === undefined) return [...down].sort();", "if (next === undefined) return [...down];"],
  "cắt cả cạnh không optional": [".filter(e => e.optional)", ""],
  "cắt không kèm fallback": ["breaker: true, soft: true } : e", "breaker: true } : e"],
  "điểm chỉ đếm ok": ["a[0] > b[0] || (a[0] === b[0] && a[1] > b[1])", "a[0] > b[0]"],
  "hòa thì lấy theo thứ tự khai báo": [".sort((a, b) => key(a) < key(b) ? -1 : 1)", ""],
  "không cần khá hơn vẫn cắt": ["let top = score(simulate(graph, fault)), pick = null;", "let top = [-1, 0], pick = null;"],
};
let fail = 0;
const s = await run(sol);
if (!s.results) { console.log(s); process.exit(1); }
console.log("lời giải:", s.results.filter(r => r.ok).length + "/" + s.results.length);
for (const r of s.results) if (!r.ok) { console.log("  ✕", r.name, r.msg); fail++; }
for (const [name, m] of Object.entries(bad)) {
  if (m && !sol.includes(m[0])) { console.log("KHÔNG TÌM THẤY đoạn cho", name); fail++; continue; }
  const d = await run(m ? sol.replace(m[0], m[1]) : X.start);
  const f = d.results ? d.results.filter(r => !r.ok) : [{ name: d.fatal }];
  console.log(name + ": trượt " + f.length + (f.length ? " (" + f.map(r => r.name).join("; ") + ")" : "  ← LỌT"));
  if (!f.length) fail++;
}

// ----- script ⑥: lấy đúng bản trong file nguồn, chạy, so từng khối text dán ở bài -----
const js = src.match(/```js daychuyen\.js[^\n]*\n([\s\S]*?)\n```/);
if (js) {
  const f = DIR + "/kiem/11-9-parts/daychuyen.js"; fs.writeFileSync(f, js[1] + "\n");
  const cache = {};
  const out = args => cache[args] ||= execFileSync(process.execPath, [f, ...args.split(" ").filter(Boolean)], { encoding: "utf8" });
  let n = 0;
  for (const m of src.matchAll(/^```text\n([\s\S]*?)\n```/gm)) {
    const h = m[1].match(/^che_do=(\S+)\s+phong_thu=(\S+)/); if (!h) continue;
    const real = out(h[1] + (h[2] === "không" ? "" : " " + h[2])).split("\n").map(l => l.trimEnd());
    for (const l of m[1].split("\n")) { const t = l.split("←")[0].replace(/\[\[|\]\]/g, "").trimEnd(); if (t && t !== "..." && !real.includes(t)) { console.log("LỆCH đầu ra:", h[1], h[2], "|", t); fail++; } }
    n++;
  }
  console.log("khối đầu ra đã so:", n);
}

// ----- animation: vẽ mọi bước bằng g giả, kiểm chữ và ô -----
let opt = null;
new Function("TC", "const T = (t, c) => [t, c];\n" + X.anim)({ stepper: o => (opt = o) });
const [W, H] = opt.vb; let issues = 0, steps = 0;
for (const [mi, M] of opt.modes.entries()) for (const [i, S] of M.steps.entries()) {
  const boxes = []; steps++;
  const where = `chế độ ${mi + 1} bước ${i + 1}`, say = t => { console.log(where + ": " + t); issues++; };
  const g = {
    box(x, y, w, h, o = {}) {
      if (x < 3 || x + w > W - 3 || y < 0 || y + h > H) say("ô tràn " + o.title);
      for (const b of boxes) if (x < b.x + b.w && b.x < x + w && y < b.y + b.h && b.y < y + h) say("ô đè " + o.title + " / " + b.t);
      boxes.push({ x, y, w, h, t: o.title });
      if (o.sub && h < 56) say("ô hai dòng thấp " + o.title);
      const cap = o.center ? (w - 4) / (o.mono ? 11.7 : 11.3) : (w - 28) / 10.7;
      for (const t of [o.title, o.sub]) if (t && String(t).length > cap) say(`chữ dài "${t}" (${String(t).length} > ${cap.toFixed(1)})`);
    },
    text(x, y, t, o = {}) {
      const len = String(t).length * (o.mono ? 11.7 : o.weight >= 600 ? 11.3 : 10.7);
      const l = o.anchor === "middle" ? x - len / 2 : o.anchor === "end" ? x - len : x;
      if (l < 0 || l + len > W || y > H || y < 14) say("chữ tràn: " + t);
      for (const b of boxes) if (l < b.x + b.w && b.x < l + len && y - 14 < b.y + b.h && b.y < y + 4) say("chữ đè ô: " + t + " / " + b.t);
    },
    line() {}, arrow(a, b, label) { if (label) say("mũi tên có nhãn, kiểm tay: " + label); }, dot() {}, c: n => n,
  };
  if (!S.n || S.n.length < 60) say("thiếu lời dẫn");
  opt.draw(g, S, M, i, mi);
}
console.log("animation:", opt.modes.length, "chế độ,", steps, "bước,", issues, "vấn đề");
console.log(fail || issues ? "CÓ VẤN ĐỀ " + (fail + issues) : "ĐẠT"); process.exit(0);

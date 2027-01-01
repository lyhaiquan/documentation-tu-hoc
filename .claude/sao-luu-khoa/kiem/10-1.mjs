// Kiểm bài 10.1: nạp trang ĐÃ DỰNG, chạy lab (lời giải, code ban đầu, bản sai) và vẽ thử mọi bước animation.
import fs from "fs";
const H = fs.readFileSync("D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/bai/10-1-microservice-monolith.html", "utf8");
const scripts = [...H.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
scripts.forEach(s => new Function(s));
let cfg, scene;
const TC = { mountLab: o => (cfg = o), stepper: o => (scene = o) };
for (const s of scripts) new Function("TC", s)(TC);

/* ----- LAB ----- */
const body = f => { const s = f.toString(); return s.slice(s.indexOf("{") + 1, s.lastIndexOf("}")); };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.join(",") + "}")();
const ok = (c, m) => { if (!c) throw new Error(m); };
const { makeEnv, TESTS } = new Function("load", "ok", body(cfg.worker) + "\n;return {makeEnv, TESTS}")(load, ok);
const run = code => TESTS.map(T => { try { T.run(makeEnv(code)); return null; } catch (e) { return T.name + " → " + e.message; } }).filter(Boolean);
const sol = cfg.solution;
let bad = 0;
const r = run(sol); console.log("lời giải:", TESTS.length - r.length + "/" + TESTS.length, r); bad += r.length;
const s0 = run(cfg.start); console.log("code ban đầu trượt", s0.length); if (!s0.length) bad++;
const MUT = {
  "so trung vị hai nhóm": ["const k = rank(n);", "const med = a => { const s = [...a].sort((p, q) => p - q), i = s.length >> 1; return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2; };\n  const q = arch => med(runs.filter(r => r.arch === arch && !dropped.some(d => d.pair === r.pair)).map(r => r.p50));\n  if (n) return { dropped, n, median: q('micro') - q('mono'), lo: diffs[rank(n) - 1] ?? null, hi: diffs[n - rank(n)] ?? null, verdict: !rank(n) ? 'thieu-du-lieu' : Math.abs(monoFirst - microFirst) > 1 ? 'lech-thu-tu' : diffs[rank(n) - 1] > 0 ? 'cham-hon' : diffs[n - rank(n)] < 0 ? 'nhanh-hon' : 'chua-ro' };\n  const k = rank(n);"],
  "ghép theo hạng": ["diffs.sort((a, b) => a - b);\n", "{ const q = arch => runs.filter(r => r.arch === arch && !dropped.some(d => d.pair === r.pair)).map(r => r.p50).sort((a, b) => a - b); const mm = q('micro'), mo = q('mono'); diffs.splice(0, diffs.length, ...mm.map((v, i) => v - mo[i])); }\n  diffs.sort((a, b) => a - b);\n"],
  "coi các dịch vụ chia đều": ["Math.abs(total(x.cores) - total(y.cores)) > 1e-9", "Math.abs(x.cores[0] - y.cores[0] * y.cores.length) > 1e-9"],
  "core ===": ["Math.abs(total(x.cores) - total(y.cores)) > 1e-9", "total(x.cores) !== total(y.cores)"],
  "sort chữ": ["diffs.sort((a, b) => a - b);", "diffs.sort();"],
  "dropped không sắp số": [".sort((a, b) => a - b)) {", ".sort()) {"],
  "khoảng = min/max": ["diffs[k - 1] : null, hi = k ? diffs[n - k]", "diffs[0] : null, hi = k ? diffs[n - 1]"],
  "k lệch một": ["diffs[k - 1] : null, hi = k ? diffs[n - k]", "diffs[k] : null, hi = k ? diffs[n - k - 1]"],
  "ngưỡng 10%": ["> 0.05) break", "> 0.1) break"],
  "một phía": ["if (2 * sum / 2 ** n > 0.05)", "if (sum / 2 ** n > 0.05)"],
  "cân thứ tự trước khi loại": ["if (mono.order === 1) monoFirst++; else microFirst++;", "monoFirst = runs.filter(r => r.arch === 'mono' && r.order === 1).length; microFirst = runs.filter(r => r.arch === 'micro' && r.order === 1).length;"],
  "lệch cho phép 2": ["> 1) verdict", "> 2) verdict"],
  "lệch một phía": ["Math.abs(monoFirst - microFirst) > 1", "monoFirst - microFirst > 1"],
  "lệch xét trước thiếu": ["if (!k) verdict = \"thieu-du-lieu\";\n  else if (Math.abs(monoFirst - microFirst) > 1) verdict = \"lech-thu-tu\";", "if (Math.abs(monoFirst - microFirst) > 1) verdict = \"lech-thu-tu\";\n  else if (!k) verdict = \"thieu-du-lieu\";"],
  "đảo dấu": ["micro.p50 - mono.p50", "mono.p50 - micro.p50"],
  "lo >= 0": ["else if (lo > 0)", "else if (lo >= 0)"],
  "hi <= 0": ["else if (hi < 0)", "else if (hi <= 0)"],
  "dùng trung vị để kết luận": ["else if (lo > 0) verdict = \"cham-hon\";\n  else if (hi < 0)", "else if (median > 0) verdict = \"cham-hon\";\n  else if (median < 0)"],
  "trung vị n chẵn": [": (diffs[h - 1] + diffs[h]) / 2", ": diffs[h]"],
  "đếm n trước khi loại": ["rank(n);", "rank(groups.size);"],
  "bỏ qua lỗi": [" || r.errors > 0.01", ""],
  "tải >= 1%": ["r.done < 0.99 * r.rps", "r.done <= 0.99 * r.rps"],
  "lỗi >= 1%": ["r.errors > 0.01", "r.errors >= 0.01"],
  "chỉ xét micro giữ tải": ["[x, y].some(", "[y].some("],
  "sai thứ tự lý do": ["if (x.db !== y.db) return \"db\";\n  if (x.rps !== y.rps) return \"tai\";", "if (x.rps !== y.rps) return \"tai\";\n  if (x.commit !== y.commit) return \"commit\";\n  if (x.db !== y.db) return \"db\";"],
  "chỉ cần có mỗi bên một lượt": ["a.length !== 1 || b.length !== 1 || list.length !== 2", "a.length < 1 || b.length < 1"],
  "sửa đầu vào": ["const groups = new Map();", "runs.sort((a, b) => a.pair - b.pair);\n  const groups = new Map();"],
};
for (const [name, [a, b]] of Object.entries(MUT)) {
  if (!sol.includes(a)) { console.log("KHÔNG TÌM THẤY:", name); bad++; continue; }
  const f = run(sol.replace(a, () => b));
  console.log((f.length ? "trượt " + f.length : "LỌT!!") + "  " + name + (f.length ? "  (" + f[0].slice(0, 80) + ")" : ""));
  if (!f.length) bad++;
}

/* ----- ANIMATION: hình học ước lượng ở khung hẹp ----- */
const [W, HH] = scene.vb, F = 19.5;
const issues = [];
scene.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const texts = [], boxes = [], arrows = [], at = `${M.name} bước ${i + 1}`;
  const tw = (s, size, bold, mono) => [...String(s)].length * Math.max(size, F) * (mono ? .6 : bold ? .58 : .55);
  const text = (x, y, s, size, anchor, bold, mono) => {
    const w = tw(s, size, bold, mono), x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x, h = Math.max(size, F);
    texts.push({ s, x0, x1: x0 + w, y0: y - h * .75, y1: y + h * .2 });
  };
  const g = {
    text: (x, y, s, o = {}) => text(x, y, s, o.size || 16, o.anchor, (o.weight || 400) >= 600, o.mono),
    box(x, y, w, h, o = {}) {
      boxes.push({ x, y, w, h });
      if (x < 3 || x + w > W - 3) issues.push(`${at}: ô sát mép ${o.title}`);
      for (const [s, b] of [[o.title, 1], [o.sub, 0]]) if (s && tw(s, 14, b) > w - 4) issues.push(`${at}: chữ tràn ô "${s}" ${Math.round(tw(s, 14, b))}>${w}`);
      if (o.title && o.sub && h < 56) issues.push(`${at}: ô hai dòng thấp ${o.title}`);
      const cx = o.center ? x + w / 2 : x + 14, an = o.center ? "middle" : "start";
      if (o.title && o.sub) { text(cx, y + h / 2 - 6, o.title, 15, an, 1); text(cx, y + h / 2 + 20, o.sub, 13.5, an); }
      else if (o.title) text(cx, y + h / 2 + 6, o.title, 16, an, 1);
    },
    line() {},
    arrow(a, b, label) { if (label) text((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10, label, 15, "middle", 1); arrows.push([a, b]); },
    dot(x, y) { if (x < 3 || x > W - 3 || y < 3 || y > HH - 3) issues.push(`${at}: chấm ngoài khung`); },
  };
  scene.draw(g, S, M, i, m);
  if (!S.n) issues.push(at + ": thiếu lời dẫn");
  for (const t of texts) if (t.x0 < 0 || t.x1 > W || t.y1 > HH || t.y0 < 0) issues.push(`${at}: chữ tràn khung "${t.s}"`);
  texts.forEach((a, j) => texts.slice(j + 1).forEach(b => {
    if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) issues.push(`${at}: chữ đè chữ "${a.s}" / "${b.s}"`);
  }));
  for (const t of texts) for (const b of boxes) {
    const overlap = t.x0 < b.x + b.w && b.x < t.x1 && t.y0 < b.y + b.h && b.y < t.y1;
    const inside = t.x0 >= b.x - 1 && t.x1 <= b.x + b.w + 1 && t.y0 >= b.y - 1 && t.y1 <= b.y + b.h + 1;
    if (overlap && !inside) issues.push(`${at}: chữ đè mép ô "${t.s}"`);
  }
}));
console.log("animation:", scene.modes.map(m => m.steps.length), [...new Set(issues)]);
process.exit(bad || issues.length ? 1 : 0);

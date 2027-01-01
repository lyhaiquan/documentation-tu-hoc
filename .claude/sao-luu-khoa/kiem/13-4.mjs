import fs from "node:fs";
import vm from "node:vm";
const ROOT = "D:/Temp/claude/s/808512082245/scratchpad";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync(ROOT + "/bai/13-4.txt", "utf8").replace(/\r/g, "");
const parts = src.split(/^===(\w+)\n/m), X = {};
for (let i = 1; i < parts.length; i += 2) X[parts[i]] = parts[i + 1];
let failed = 0;
const bad = m => { failed++; console.log("  LỖI:", m); };

/* ---- lab: chạy đúng bộ kiểm của trang đã dựng ---- */
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const harness = lab.slice(lab.indexOf("function HARNESS() {") + 20, lab.indexOf("const bodyOf"));
const hbody = harness.slice(0, harness.lastIndexOf("}"));
async function run(code) {
  return await new Promise(resolve => {
    const ctx = vm.createContext({ console, MessageChannel, postMessage: d => { resolve(d); ctx.ch_close?.(); } });
    vm.runInContext("var onmessage;\n" + hbody + "\n" + X.worker + "\nonmessage = onmessage; globalThis.ch_close = () => ch.port1.close();", ctx);
    ctx.onmessage({ data: code });
  });
}
const sol = X.sol, mut = (a, b) => { if (!sol.includes(a)) throw new Error("không thấy đoạn: " + a); return sol.replace(a, b); };
const BAD = {
  "khóa phụ thuộc thứ tự nhãn": mut("Object.keys(labels).sort()", "Object.keys(labels)"),
  "ghép ngây thơ, không nháy": mut(`k + '="' + escapeValue(labels[k]) + '"'`, `k + '=' + labels[k]`),
  "không thoát ký tự": mut("escapeValue(labels[k])", "labels[k]"),
  "thoát sai thứ tự": mut(`.replace(/\\\\/g, "\\\\\\\\").replace(/"/g, '\\\\"')`, `.replace(/"/g, '\\\\"').replace(/\\\\/g, "\\\\\\\\")`),
  "giữ nhãn rỗng": mut(`.filter(k => String(labels[k]) !== "")`, ""),
  "lọc mọi giá trị falsy": mut(`String(labels[k]) !== ""`, "labels[k]"),
  "vượt trần thì bỏ": mut("key = otherKey; own = otherLabels;", "return;"),
  "series cũ bị chặn khi đầy": mut("!table.has(key) && key !== otherKey", "key !== otherKey"),
  "trần toàn cục": "let GLOBAL = 0;\n" + mut("used >= limit", "GLOBAL >= limit").replace("else used++;", "else GLOBAL++;"),
  "lệch một (>)": mut("used >= limit", "used > limit"),
  "other chiếm chỗ": mut("!table.has(key) && key !== otherKey", "!table.has(key)"),
  "dùng size bảng làm biến đếm": mut("used >= limit", "table.size >= limit"),
  "other cộng 1": mut("table.get(key).value += n;", "table.get(key).value += own === otherLabels ? 1 : n;"),
  "giữ tham chiếu labels": mut("labels: { ...own }, value: 0", "labels: own, value: 0"),
  "chỉ một nhãn thành other": mut("key = otherKey; own = otherLabels;", "own = { ...labels, [labelNames.at(-1)]: 'other' }; key = seriesKey(name, own);"),
  "dropLabel không cộng": mut("merged.get(key).value += s.value;", "merged.get(key).value = s.value;"),
  "dropLabel sửa đầu vào": mut("const labels = { ...s.labels };\n    delete", "const labels = s.labels;\n    delete"),
  "dropLabel khóa JSON theo thứ tự": mut(`seriesKey("", labels)`, "JSON.stringify(labels)"),
  "culprit: nhiều giá trị nhất": mut("const saved = series.length - dropLabel(series, label).length;", "const saved = new Set(series.map(s => s.labels[label])).size;"),
  "culprit: không trả null": mut("saved > 0 && ", ""),
  "culprit: hòa lấy tên sau": mut("saved > best.saved", "saved >= best.saved"),
  "culprit: không sắp tên": mut("))].sort();", "))];"),
  "culprit: chỉ xem nhãn series đầu": mut("series.flatMap(s => Object.keys(s.labels))", "Object.keys(series[0]?.labels ?? {})"),
};
const count = r => r.fatal ? r.fatal : r.results.filter(x => x.ok).length + "/" + r.results.length;
let r = await run(sol); console.log("lời giải:", count(r));
if (r.fatal || r.results.some(x => !x.ok)) bad("lời giải trượt " + JSON.stringify(r.results?.filter(x => !x.ok)));
r = await run(X.start); console.log("code ban đầu:", count(r)); if (r.results.every(x => x.ok)) bad("code ban đầu qua hết");
for (const [n, c] of Object.entries(BAD)) {
  r = await run(c); const f = r.fatal ? [r.fatal] : r.results.filter(x => !x.ok).map(x => x.name);
  console.log(f.length ? "  bắt được" : "  LỌT    ", n, "→", f.length, "bài trượt"); if (!f.length) bad("lọt: " + n);
}

/* ---- animation: vẽ mọi chế độ, mọi bước, ước lượng bố cục ở chữ 19,5 đơn vị ---- */
let opt;
vm.runInNewContext("const T = (t, c) => [t, c];\n" + X.anim, { TC: { stepper: o => (opt = o) } });
let steps = 0;
for (const [m, M] of opt.modes.entries()) for (const [i, S] of M.steps.entries()) {
  steps++;
  const at = `[${M.name} b${i + 1}]`;
  if (!S.n) bad(at + " thiếu n");
  if (!S.term?.length) bad(at + " thiếu term");
  const boxes = [], texts = [];
  const width = (s, weight, mono) => [...String(s)].length * (mono ? 11.7 : weight >= 600 ? 11.3 : 10.7);
  const add = (x, y, s, anchor, weight, mono, box) => {
    const w = width(s, weight, mono), x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
    texts.push({ s: String(s), x0, x1: x0 + w, y, box });
  };
  const g = {
    c: n => n,
    text: (x, y, s, o = {}) => add(x, y, s, o.anchor, o.weight || 400, o.mono),
    box: (x, y, w, h, o = {}) => {
      const b = { x, y, w, h }; boxes.push(b);
      const cx = o.center ? x + w / 2 : x + 14, an = o.center ? "middle" : "start";
      if (o.title && o.sub) { if (h < 56) bad(at + " ô hai dòng thấp: " + o.title); add(cx, y + h / 2 - 6, o.title, an, 700, o.mono, b); add(cx, y + h / 2 + 20, o.sub, an, 400, false, b); }
      else if (o.title) add(cx, y + h / 2 + 6, o.title, an, 600, o.mono, b);
    },
    line: () => {},
    arrow: (a, b, label) => label && add((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10, label, "middle", 700),
    dot: () => {},
  };
  opt.draw(g, S, M, i, m);
  for (const b of boxes) if (b.x < 3 || b.x + b.w > 897 || b.y < 0 || b.y + b.h > opt.vb[1]) bad(at + " ô sát/ra mép " + JSON.stringify(b));
  for (const t of texts) {
    if (t.x0 < 0 || t.x1 > 900) bad(at + " chữ tràn khung: " + t.s);
    if (t.box && (t.x0 < t.box.x + 2 || t.x1 > t.box.x + t.box.w - 2)) bad(at + " chữ tràn ô: " + t.s + " " + Math.round(t.x1 - t.x0) + "/" + t.box.w);
    if (!t.box) for (const b of boxes) if (t.x1 > b.x && t.x0 < b.x + b.w && t.y > b.y - 2 && t.y - 15 < b.y + b.h) bad(at + " chữ đè ô: " + t.s);
    if (/undefined|NaN/.test(t.s)) bad(at + " chữ hỏng: " + t.s);
  }
  texts.forEach((a, k) => texts.slice(k + 1).forEach(b => { if (Math.abs(a.y - b.y) < 30 && a.x1 > b.x0 && b.x1 > a.x0 && !(a.box && a.box === b.box && Math.abs(a.y - b.y) >= 24)) bad(at + " hai nhãn sát nhau: " + a.s + " | " + b.s + " Δ" + Math.abs(a.y - b.y)); }));
}
console.log("animation:", opt.modes.length, "chế độ,", steps, "bước");
console.log(failed ? failed + " LỖI" : "TẤT CẢ ĐẠT");
process.exit(failed ? 1 : 0);

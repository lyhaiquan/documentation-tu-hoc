// chạy mọi chế độ, mọi bước với bộ vẽ giả: bắt lỗi JS, chữ đè chữ, chữ tràn ô/khung ở cỡ 19,5
import fs from "fs";
const h = fs.readFileSync(process.argv[2], "utf8").replace(/\r/g, "");
const js = h.split("<script>\n/* ---------- animation ---------- */")[1].split("</script>")[0];
let opt; new Function("TC", js)({ stepper: o => (opt = o) });
const W = (s, f) => s.length * 19.5 * f;
let bad = 0;
for (const M of opt.modes) M.steps.forEach((S, i) => {
  const T = [], B = [];
  const text = (x, y, s, a, f) => { const w = W(s, f); const l = a === "middle" ? x - w / 2 : a === "end" ? x - w : x; T.push({ l, r: l + w, y, s }); };
  const g = {
    text: (x, y, s, o = {}) => text(x, y, s, o.anchor, o.mono ? .6 : o.weight >= 600 ? .58 : .55),
    box: (x, y, w, hh, o = {}) => { B.push({ x, w }); const a = o.center ? "middle" : "start", cx = o.center ? x + w / 2 : x + 14;
      if (o.sub) { text(cx, y + hh / 2 - 6, o.title, a, o.mono ? .6 : .58); text(cx, y + hh / 2 + 20, o.sub, a, .55); } else if (o.title) text(cx, y + hh / 2 + 6, o.title, a, o.mono ? .6 : .58);
      for (const t of T.slice(o.sub ? -2 : -1)) if (o.title && (t.l < x || t.r > x + w)) { bad++; console.log("tràn ô", M.name, i + 1, t.s); } },
    line() {}, dot() {},
    arrow: (a, b, lab) => lab && text((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10, lab, "middle", .58),
  };
  opt.draw(g, S, M, i, opt.modes.indexOf(M));
  if (!S.term) { bad++; console.log("thiếu term", M.name, i + 1); }
  T.forEach((a, k) => { if (a.l < 0 || a.r > 900) { bad++; console.log("tràn khung", M.name, i + 1, a.s); }
    T.slice(k + 1).forEach(b => { if (Math.abs(a.y - b.y) < 24 && a.l < b.r && b.l < a.r) { bad++; console.log("đè", M.name, i + 1, a.s, "|", b.s); } }); });
  B.forEach(b => { if (b.x < 3 || b.x + b.w > 897) { bad++; console.log("ô sát mép", M.name, i + 1); } });
});
console.log("lỗi cảnh:", bad);

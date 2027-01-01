// chạy thử mọi bước animation với DOM giả, bắt lỗi JS và ước lượng chữ đè/tràn ở cỡ 19,5
import fs from "fs";
const h = fs.readFileSync(process.argv[2], "utf8");
const js = h.split("/* ---------- animation ---------- */")[1].split("</script>")[0];
let opt; new Function("TC", js)({ stepper: o => (opt = o) });
opt.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const T = [];
  const add = (x, y, s, size, an, bold) => { const w = s.length * size * (bold ? 0.58 : 0.55); const l = an === "middle" ? x - w / 2 : an === "end" ? x - w : x; T.push({ s, l, r: l + w, y }); };
  const g = { text: (x, y, s, o = {}) => add(x, y, String(s), 19.5, o.anchor, o.weight > 500),
    box: (x, y, w, h, o = {}) => { const cx = x + w / 2;
      if (x < 3 || x + w > 897) console.log("ô sát mép", m, i, o.title);
      for (const [t, yy, b] of o.title && o.sub ? [[o.title, y + h / 2 - 6, 1], [o.sub, y + h / 2 + 20, 0]] : [[o.title || "", y + h / 2 + 6, 1]]) { if (!t) continue; const sz = Math.max(19.5, o.ts || 0); add(cx, yy, t, sz, "middle", b); if (t.length * sz * (b ? 0.58 : 0.55) > w - 4) console.log("tràn ô", m, i, t); } },
    line() {}, arrow() {}, dot() {} };
  opt.draw(g, S, M, i, m);
  for (let a = 0; a < T.length; a++) { if (T[a].l < 0 || T[a].r > 900) console.log("tràn khung", m, i, T[a].s);
    for (let b = a + 1; b < T.length; b++) if (Math.abs(T[a].y - T[b].y) < 22 && T[a].l < T[b].r && T[b].l < T[a].r) console.log("đè", m, i, T[a].s, "|", T[b].s); }
  if (!S.term) console.log("thiếu term", m, i);
}));
console.log("đã chạy", opt.modes.map(m => m.steps.length).join("+"), "bước");

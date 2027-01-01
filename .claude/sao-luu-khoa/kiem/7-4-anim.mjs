// giả lập TC.stepper và g để kiểm mọi chế độ, mọi bước: lỗi chạy, độ dài chữ, toạ độ
import fs from "fs";
const s = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/7-4.txt", "utf8").replace(/\r/g, "");
const code = s.split("===anim\n")[1].split(/^===\w+$/m)[0];
let opt, issues = 0, n = 0;
const T = (t, c) => [t, c];
new Function("TC", "T", code)({ stepper: o => (opt = o) }, T);
const bad = m => { issues++; console.log(m); };
for (const M of opt.modes) M.steps.forEach((S, i) => {
  n++; const at = M.name + " bước " + (i + 1), boxes = [];
  const g = {
    box(x, y, w, h, o) { const lim = Math.floor((w - 4) / 11.3); if (o.title.length > lim) bad(at + ": ô dài " + o.title.length + " > " + lim + " " + o.title); if (x < 0 || x + w > 900 || y + h > 356) bad(at + ": ô tràn"); boxes.push([x, y]); },
    text(x, y, t, o = {}) { const w = t.length * ((o.size || 16) >= 15 ? 11.3 : 10.7); const x0 = o.anchor === "middle" ? x - w / 2 : x; if (x0 < 0 || x0 + w > 900 || y > 356) bad(at + ": chữ tràn " + t); if (y < 50 && w > 220) bad(at + ": tiêu đề cột dài " + t); },
    arrow(a, b) { if (Math.abs(a[0] - b[0]) > 40 || a[1] !== b[1]) bad(at + ": mũi tên băng qua cột"); }, line() {}, dot() {},
  };
  opt.draw(g, S, M, i);
  for (const [col, row] of S.a || []) { const to = col === 3 ? 2 : col + 1; if (!S.c[col]?.[row]) bad(at + ": mũi tên từ ô trống cột " + col + " hàng " + row); if (to > 3) bad(at + ": mũi tên ra ngoài");
    const x = S.c[col]?.[row], y = S.c[to]?.[row], id = z => z && (z[0].match(/^(\d+):/) || [])[1];
    if (!y) bad(at + ": mũi tên tới ô trống cột " + to + " hàng " + row); else if (id(x) && id(y) && id(x) !== id(y)) bad(at + ": mũi tên nối " + x[0] + " → " + y[0]); }
  if (!S.n || !S.term) bad(at + ": thiếu lời dẫn hoặc term");
});
console.log(n, "bước,", issues, "vấn đề");

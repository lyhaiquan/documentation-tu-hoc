import fs from "node:fs";
const h = fs.readFileSync("D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/bai/14-8-discord-nghin-ti-tin-nhan.html", "utf8");
const js = h.split("/* ---------- animation ---------- */")[1].split("</script>")[0];
let o; new Function("TC", js)({ stepper: x => { o = x; } });
let bad = 0, n = 0;
o.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const T = [], B = [];
  const tw = (s, sz, w) => s.length * Math.max(sz, 19.5) * (w >= 600 ? .58 : .55);
  const g = {
    text(x, y, s, q = {}) { const w = tw(s, q.size || 16, q.weight || 400); const x0 = q.anchor === "middle" ? x - w / 2 : q.anchor === "end" ? x - w : x; T.push({ x0, x1: x0 + w, y, s }); },
    box(x, y, w, h, q = {}) { B.push({ x, y, w, h }); if (x < 3 || x + w > 897 || y + h > 420) { bad++; console.log("ra khung", m, i, q.title); }
      for (const s of [q.title, q.sub]) if (s && tw(s, 15, s === q.title ? 700 : 400) > w - 4) { bad++; console.log("chữ tràn ô", m, i, s, w); } if (q.title && q.sub && h < 60) console.log("ô thấp", m, i); },
    arrow() {}, line() {},
  };
  o.draw(g, S, M, i, m); n++;
  T.forEach((a, k) => { if (a.x0 < 0 || a.x1 > 900) { bad++; console.log("chữ ra khung", m, i, a.s); }
    T.slice(k + 1).forEach(b => { if (Math.abs(a.y - b.y) < 30 && a.x0 < b.x1 && b.x0 < a.x1) { bad++; console.log("đè", m, i, a.s, b.s); } });
    B.forEach(r => { if (a.y > r.y && a.y - 16 < r.y + r.h && a.x0 < r.x + r.w && r.x < a.x1) { bad++; console.log("chữ đè ô", m, i, a.s); } }); });
  if (!S.n || !S.term?.length) { bad++; console.log("thiếu n/term", m, i); }
}));
console.log(n, "bước,", bad, "vấn đề");

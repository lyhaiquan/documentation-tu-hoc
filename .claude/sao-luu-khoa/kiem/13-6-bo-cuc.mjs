// kiểm bố cục cảnh: chữ to 19,5 đơn vị, chữ không đè nhau, không tràn ô / khung; mỗi chế độ bật terminal đều có dòng term
import fs from "node:fs";
const html = fs.readFileSync(process.argv[2], "utf8");
const code = html.split("/* ---------- animation ---------- */")[1].split("</script>")[0];
let opt; new Function("TC", code)({ stepper: o => opt = o });
const W = opt.vb[0], H = opt.vb[1], issues = [];
const wid = (t, o) => t.length * 19.5 * (o.mono ? 0.6 : o.bold ? 0.58 : 0.55);
opt.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const L = [], B = [];
  const text = (x, y, t, o = {}, box) => { const w = wid(String(t), o); const x0 = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x; L.push({ x0, x1: x0 + w, y, t, box }); };
  const g = {
    text: (x, y, t, o = {}) => text(x, y, t, { ...o, bold: o.weight >= 600 }),
    box(x, y, w, h, o = {}) {
      const b = { x, y, w, h }; B.push(b); const cx = o.center ? x + w / 2 : x + 14, an = o.center ? "middle" : "start";
      if (o.title && o.sub) { text(cx, y + h / 2 - 6, o.title, { anchor: an, bold: true, mono: o.mono }, b); text(cx, y + h / 2 + 20, o.sub, { anchor: an }, b); }
      else if (o.title) text(cx, y + h / 2 + 6, o.title, { anchor: an, bold: true, mono: o.mono }, b);
    }, line() {}, arrow() {}, dot() {},
  };
  opt.draw(g, S, M, i, m);
  const at = `chế độ ${m} bước ${i + 1}`;
  if (opt.term && !(S.term || []).length) issues.push(at + ": thiếu term");
  B.forEach(b => { if (b.x < 3 || b.x + b.w > W - 3 || b.y < 0 || b.y + b.h > H) issues.push(at + ": ô sát mép"); });
  B.forEach((a, p) => B.slice(p + 1).forEach(b => { if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) issues.push(at + ": hai ô chồng nhau"); }));
  L.forEach((a, p) => {
    if (a.x0 < 0 || a.x1 > W) issues.push(at + ": tràn khung " + a.t);
    if (a.box && (a.x0 < a.box.x + 2 || a.x1 > a.box.x + a.box.w - 2)) issues.push(at + ": tràn ô " + a.t);
    if (!a.box) B.forEach(b => { if (a.x0 < b.x + b.w && b.x < a.x1 && a.y > b.y && a.y - 17 < b.y + b.h) issues.push(at + ": chữ đè ô " + a.t); });
    L.slice(p + 1).forEach(b => { if (a.x0 < b.x1 && b.x0 < a.x1 && Math.abs(a.y - b.y) < (a.box && a.box === b.box ? 26 : 30)) issues.push(at + ": chữ gần nhau " + a.t + " / " + b.t); });
  });
}));
console.log(issues.length ? issues.join("\n") : "bố cục: 0 lỗi, " + opt.modes.length + " chế độ, " + opt.modes.map(m => m.steps.length).join("+") + " bước");

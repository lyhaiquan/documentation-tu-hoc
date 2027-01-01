// Kiểm bài 6.3 trên file HTML đã dựng: lab (lời giải, code đầu, các bản sai) và animation (vẽ giả mọi bước).
import fs from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const html = fs.readFileSync(KH + "/bai/6-3-mvcc-snapshot.html", "utf8");
let failed = 0;
const bad = m => { failed++; console.log("LỖI:", m); };

/* ---------- LAB: chạy đúng HARNESS của tc-lab.js ---------- */
const cap = {};
new Function("TC", "window", html.match(/const LAB_START = [\s\S]*?(?=<\/script>)/)[0])
  ({ mountLab: o => Object.assign(cap, o) }, {});
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const bodyOf = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const harness = lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf")).trim();
const src = bodyOf(harness) + "\n" + bodyOf(cap.worker.toString());
const run = code => new Promise(res => {
  const w = new Function("postMessage", "let onmessage;\n" + src + "\n;return d => onmessage({ data: d });")(res);
  w(code);
});
const failing = d => d.fatal ? ["fatal: " + d.fatal] : d.results.map((r, i) => r.ok ? null : i + 1).filter(Boolean);

const sol = await run(cap.solution);
console.log("lời giải:", sol.results.filter(r => r.ok).length + "/" + sol.results.length, "(khai", cap.ntests + ")");
if (failing(sol).length) bad("lời giải trượt " + JSON.stringify(sol.results.filter(r => !r.ok)));
const st = failing(await run(cap.start));
console.log("code đầu trượt bài:", st.join(","));
if (!st.length || String(st[0]).startsWith("fatal")) bad("code đầu phải chạy được và trượt");

const MUT = {
  "bỏ qua xip": [["|| snap.xip.includes(x)", ""]],
  "chỉ hỏi trạng thái hiện tại": [["if (x >= snap.xmax || snap.xip.includes(x)) return false;", ""]],
  "> thay vì >= ở xmax": [["x >= snap.xmax", "x > snap.xmax"]],
  "xid < xmin thì thấy luôn": [["if (x === me) return true;", "if (x === me) return true; if (x < snap.xmin) return true;"]],
  "xmax khác 0 là đã xóa": [["!(row.xmax !== 0 && seen(row.xmax))", "row.xmax === 0"]],
  "xmax chỉ xét commit hiện tại": [["!(row.xmax !== 0 && seen(row.xmax))", "!(row.xmax !== 0 && (row.xmax === me || status(row.xmax) === \"committed\"))"]],
  "không xét của mình": [["if (x === me) return true;", ""]],
  "xét của mình sau ảnh chụp": [["if (x === me) return true;", ""], ["return status(x) === \"committed\";", "return x === me || status(x) === \"committed\";"]],
  "của mình xóa vẫn thấy": [["!(row.xmax !== 0 && seen(row.xmax))", "!(row.xmax !== 0 && row.xmax !== me && seen(row.xmax))"]],
  "xip giữ tham chiếu": [["db.running.filter(x => x < xmax && x !== me)", "db.running"]],
  "quên bỏ mình khỏi xip": [["&& x !== me", ""]],
  "quên lọc < xmax": [["x < xmax && ", ""]],
  "sort() kiểu chữ": [["Math.min(xmax, ...db.running)", "([...db.running].sort()[0] ?? xmax)"]],
  "xmin = phần tử đầu": [["Math.min(xmax, ...db.running)", "(db.running[0] ?? xmax)"]],
  "không ai chạy → Infinity": [["Math.min(xmax, ...db.running)", "Math.min(...db.running)"]],
  "xmin bỏ xid của mình": [["Math.min(xmax, ...db.running)", "Math.min(xmax, ...db.running.filter(x => x !== me))"]],
  "xmax = latestCompleted": [["db.latestCompleted + 1", "db.latestCompleted"]],
  "xmax từ xid đang chạy": [["db.latestCompleted + 1", "Math.max(db.latestCompleted, ...db.running) + 1"]],
  "RR cũng chụp mỗi câu": [["if (!tx.snap) tx.snap", "tx.snap"]],
  "RC dùng lại ảnh": [["if (tx.level === \"read committed\") return takeSnapshot(db, tx.xid);", ""]],
  "RC quên truyền tx.xid": [["return takeSnapshot(db, tx.xid);", "return takeSnapshot(db, null);"]],
  "RR quên truyền tx.xid": [["tx.snap = takeSnapshot(db, tx.xid)", "tx.snap = takeSnapshot(db, null)"]],
  "cache ảnh toàn cục": [["function snapshotFor(tx, db) {", "let G; function snapshotFor(tx, db) { if (tx.level !== \"read committed\") return G || (G = takeSnapshot(db, tx.xid));"]],
};
for (const [name, reps] of Object.entries(MUT)) {
  let code = cap.solution;
  for (const [a, b] of reps) {
    // bỏ chú thích cuối dòng để thay được chuỗi liền nhau
    code = code.replace(/[ \t]+\/\/.*$/gm, "");
    if (!code.includes(a)) bad(name + ": không tìm thấy " + a);
    code = code.replace(a, b);
  }
  const f = failing(await run(code));
  console.log((name + " ").padEnd(34, "."), "trượt bài", f.join(",") || "KHÔNG");
  if (!f.length || String(f[0]).startsWith("fatal")) bad("bản sai lọt hoặc không nạp được: " + name);
}

/* ---------- ANIMATION ---------- */
const anim = html.match(/\/\* ---------- animation ---------- \*\/([\s\S]*?)<\/script>/)[1];
let opt;
new Function("TC", anim)({ stepper: o => { opt = o; } });
const [W, H] = opt.vb;
opt.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const at = `mode ${m + 1} bước ${i + 1}`;
  const inside = (x, y) => { if (!(x >= 0 && x <= W && y >= 0 && y <= H)) bad(`${at}: ra ngoài khung ${x},${y}`); };
  const fit = (s, room, per, what) => { if (String(s).length * per > room) bad(`${at}: chữ dài "${s}" (${what} ${room})`); };
  const texts = [];
  const g = {
    box(x, y, w, h, o = {}) {
      inside(x, y); inside(x + w, y + h);
      for (const s of [o.title, o.sub]) if (s != null) {
        if (String(s).includes("undefined")) bad(at + ": undefined");
        fit(s, w - (o.center ? 4 : 28), o.mono ? 11.7 : 11.3, "ô rộng");
      }
      if (o.sub && h < 56) bad(at + ": ô hai dòng thấp");
    },
    text(x, y, s, o = {}) {
      inside(x, y); const n = String(s).length * ((o.size || 16) >= 17 ? 12 : 11.3);
      const l = o.anchor === "middle" ? x - n / 2 : o.anchor === "end" ? x - n : x;
      if (l < 0 || l + n > W) bad(`${at}: chữ tràn khung "${s}"`);
      for (const t of texts) if (Math.abs(t.y - y) < 20 && l < t.r && t.l < l + n) bad(`${at}: chữ đè "${s}" / "${t.s}"`);
      texts.push({ l, r: l + n, y, s });
    },
    arrow(a, b, lab) { inside(...a); inside(...b); if (lab) fit(lab, 300, 11.3, "nhãn mũi tên"); },
    line(a, b) { inside(...a); inside(...b); },
    dot() {},
  };
  if (!S.n) bad(at + ": thiếu lời dẫn");
  try { opt.draw(g, S, M, i, m); } catch (e) { bad(at + ": " + e.message); }
}));
console.log("animation:", opt.modes.map(M => M.steps.length).join("+"), "bước đã vẽ thử");
console.log(failed ? failed + " lỗi" : "TẤT CẢ ĐẠT");
process.exit(failed ? 1 : 0);

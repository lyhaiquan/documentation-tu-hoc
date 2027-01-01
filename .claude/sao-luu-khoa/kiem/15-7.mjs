// Kiểm bài 15.7: lab (nạp từ HTML đã dựng, chạy đúng HARNESS của tc-lab.js), bản sai, bố cục animation, quét chuỗi giống khóa thật.
import fs from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const html = fs.readFileSync(KH + "/bai/15-7-lo-secret.html", "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
let fail = 0;
const bad = m => { fail++; console.log("LỖI:", m); };

/* ---- lab ---- */
let lab;
new Function("TC", scripts[1])({ mountLab: o => (lab = o) });
const lj = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const bodyOf = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const harness = lj.slice(lj.indexOf("function HARNESS()"), lj.indexOf("const bodyOf")).trim();
const src = bodyOf(harness) + "\n" + bodyOf(lab.worker.toString());
const run = code => new Promise(res => {
  const api = new Function("postMessage", "let onmessage;\n" + src + "\n;return d => onmessage({ data: d });")(res);
  api(code);
});
const summary = d => d.fatal ? { fatal: d.fatal, failed: ["fatal"] } : { failed: d.results.map((r, i) => r.ok ? null : i + 1).filter(Boolean), r: d.results };

const sol = summary(await run(lab.solution));
console.log("lời giải: trượt", JSON.stringify(sol.failed), "/", lab.ntests);
if (sol.failed.length) { bad("lời giải không qua hết"); for (const r of sol.r || []) if (!r.ok) console.log("  ", r.name, "→", r.msg); if (sol.fatal) console.log(sol.fatal); }
const st = summary(await run(lab.start));
console.log("code ban đầu: trượt", JSON.stringify(st.failed));
if (!st.failed.length) bad("code ban đầu qua hết");

const wrong = [
  ["quét cả dòng ngữ cảnh", 'else if (c !== "\\\\") { so++;', 'else if (c !== "\\\\") { xet(dong.slice(1)); so++;'],
  ["quét cả dòng xóa", 'else if (c === "-") conCu--;', 'else if (c === "-") { xet(dong.slice(1)); conCu--; }'],
  ["dòng xóa cũng tăng số dòng", 'else if (c === "-") conCu--;', 'else if (c === "-") { conCu--; so++; }'],
  ["coi +++ trong hunk là header", 'if (c === "+") {', 'if (c === "+" && !dong.startsWith("+++")) {'],
  ["mỗi dòng chỉ lấy một đoạn", "|| []) {", "|| []) {\n      if (kq.some(f => f.dong === so && f.file === file)) continue;"],
  ["ngưỡng dùng > thay >=", "entropy(t) >= nguong", "entropy(t) > nguong"],
  ["không đòi có chữ số", "&& /[0-9]/.test(t) ", ""],
  ["boQua che cả tiền tố", "if (coTienTo.test(t)) kieu", "if (coTienTo.test(t) && !boQua.some(r => r.test(t))) kieu"],
  ["che trả nguyên khóa", 'che: t.slice(0, 6) + "…" + t.slice(-4)', "che: t"],
  ["regex cờ g giữ lastIndex", 'new RegExp(tienTo + "[A-Za-z0-9]{16,}")', 'new RegExp(tienTo + "[A-Za-z0-9]{16,}", "g")'],
  ["quên số đếm mặc định là 1", "conCu = +(h[1] ?? 1); so = +h[2]; conMoi = +(h[3] ?? 1);", "conCu = +(h[1] ?? 0); so = +h[2]; conMoi = +(h[3] ?? 0);"],
  ["so tên có phân biệt hoa thường", 'TEN.has(k.toLowerCase().replace(/[-_]/g, ""))', 'TEN.has(k.replace(/[-_]/g, ""))'],
  ["tên chứa chuỗi con là che", 'TEN.has(k.toLowerCase().replace(/[-_]/g, ""))', '[...TEN].some(n => k.toLowerCase().replace(/[-_]/g, "").includes(n))'],
  ["che giá trị chỉ lần đầu", '.replace(/shopk_gia_[A-Za-z0-9]+/g, "***")', '.replace(/shopk_gia_[A-Za-z0-9]+/, "***")'],
  ["bỏ Error.cause", '"message", "stack", "cause"]', '"message", "stack"]'],
  ["Error như object thường", "if (giaTri instanceof Error) {", "if (false) {"],
  ["quên delete khỏi đường đi", "duong.delete(giaTri);", ""],
  ["sửa thẳng đối tượng gốc", "ra = {};\n", "ra = giaTri;\n"],
  ["che null", "nhay && v !== null && v !== undefined", "nhay"],
  ["yên dùng > thay >=", "now() - this.cu.yenTu < this.yen", "now() - this.cu.yenTu <= this.yen"],
  ["chữ ký sai cũng tính lại đồng hồ", "if (!k || thu.chuKy", "if (k && k === this.cu) k.yenTu = now();\n    if (!k || thu.chuKy"],
  ["dùng khóa cũ không tính lại", "if (k === this.cu) k.yenTu = now();", ""],
  ["thu hồi ghi đè hạn (nới được)", "Math.min(this.cu.hetHan, now() + sauMs)", "now() + sauMs"],
  ["hạn cứng chỉ áp khi huy()", "don() { if (this.cu && now() >= this.cu.hetHan) this.cu = null; }", "don() {}"],
  ["hạn lệch một nhịp", "now() >= this.cu.hetHan", "now() > this.cu.hetHan"],
  ["xoay đè khóa cũ", 'if (this.cu) throw new Error("Còn khóa cũ, chưa xoay tiếp được");', ""],
  ["kiểm chữ ký bằng mọi khóa, bỏ qua kid", "const k = thu.kid === this.moi.kid ? this.moi : this.cu && thu.kid === this.cu.kid ? this.cu : null;", "const k = [this.moi, this.cu].find(x => x && thu.chuKy === kyGia(x.biMat, duLieu));"],
  ["thu hồi được khóa đang ký", 'if (kid === this.moi.kid) throw new Error("Phải xoay sang khóa mới trước");', ""],
  ["số dòng lấy từ phía file cũ", "so = +h[2];", "so = +dong.match(/-(\\d+)/)[1];"],
  ["entropy dùng log tự nhiên", "Math.log2(n / s.length)", "Math.log(n / s.length)"],
  ["dangNhan không dọn khóa hết hạn", "dangNhan() { this.don(); ", "dangNhan() { "],
  ["xoay không dọn khóa hết hạn", "xoay(khoaMoi) {\n    this.don();", "xoay(khoaMoi) {"],
  ["kiem không dọn khóa hết hạn", "kiem(duLieu, thu) {\n    this.don();", "kiem(duLieu, thu) {"],
  ["chuỗi kết nối phải có tên user", "[^\\/\\s:@]*:)", "[^\\/\\s:@]+:)"],
  ["regex kết nối quá tham", "[^\\/\\s@]+@/g", "\\S+@/g"],
  ["yên tính từ lúc tạo đối tượng", "yenTu: now(), hetHan", "yenTu: 0, hetHan"],
];
for (const [name, a, b] of wrong) {
  if (!lab.solution.includes(a)) { bad("không tìm thấy đoạn để cài lỗi: " + name); continue; }
  const s = summary(await run(lab.solution.replace(a, () => b)));
  console.log((s.failed.length ? "  trượt " : "  LỌT   ") + name + " " + JSON.stringify(s.failed) + (s.fatal ? " " + s.fatal : ""));
  if (!s.failed.length || s.fatal) bad("bản sai: " + name);
}

/* ---- animation: ước lượng ở khung hẹp ---- */
let anim;
new Function("TC", "document", scripts[0])({ stepper: o => (anim = o) }, {});
const [W, H] = anim.vb, F = 19.5;
for (const [mi, M] of anim.modes.entries()) {
  if (!M.steps[0].term) bad("chế độ " + M.name + ": bước đầu thiếu term");
  for (const [i, S] of M.steps.entries()) {
    const at = `[${M.name} ${i + 1}]`, boxes = [], labels = [];
    const label = (x, y, s, per, anchor, size = F) => { const w = s.length * per; const x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
      labels.push({ x0, x1: x0 + w, y, s }); if (x0 < 0 || x0 + w > W || y > H) bad(at + " chữ tràn khung: " + s); };
    const g = {
      text: (x, y, s, o = {}) => label(x, y, s, o.mono ? 11.7 : (o.weight >= 600 ? 11.3 : 10.7), o.anchor),
      box: (x, y, w, h, o = {}) => {
        boxes.push({ x, y, w, h, t: o.title });
        if (x < 3 || x + w > W - 3 || y + h > H) bad(at + " ô ra mép: " + o.title);
        if (o.sub && h < 60) bad(at + " ô hai dòng thấp: " + o.title);
        for (const [s, per] of [[o.title, o.mono ? 11.7 : 11.3], [o.sub, o.mono ? 11.7 : 10.7]]) if (s && s.length * per > w - (o.center ? 4 : 28)) bad(at + " chữ không vừa ô " + w + ": " + s);
      },
      line: () => {},
      arrow: (a, b, l, o = {}) => { if (l) label(o.lx ?? (a[0] + b[0]) / 2, o.ly ?? (a[1] + b[1]) / 2 - 10, l, 11.3, "middle"); },
    };
    anim.draw(g, S, M, i, mi);
    for (let p = 0; p < labels.length; p++) {
      const a = labels[p];
      for (let q = p + 1; q < labels.length; q++) { const b = labels[q]; if (Math.abs(a.y - b.y) < 30 && a.x0 < b.x1 && b.x0 < a.x1) bad(at + ` nhãn sát nhau: "${a.s}" / "${b.s}"`); }
      for (const b of boxes) if (a.x0 < b.x + b.w && b.x < a.x1 && a.y > b.y && a.y - 17 < b.y + b.h) bad(at + ` nhãn "${a.s}" đè ô "${b.t}"`);
    }
    if (!S.n) bad(at + " thiếu lời dẫn");
  }
}

/* ---- chuỗi giống khóa thật, và số từ ---- */
const P = [/AKIA[0-9A-Z]{12,}/, /ASIA[0-9A-Z]{12,}/, /[sr]k_(live|test)_[0-9A-Za-z]{10,}/, /gh[pousr]_[0-9A-Za-z]{20,}/, /github_pat_\w{20,}/, /glpat-[\w-]{15,}/,
  /xox[abprs]-[0-9A-Za-z-]{10,}/, /AIza[\w-]{30,}/, /sk-[A-Za-z0-9_-]{20,}/, /npm_[A-Za-z0-9]{30,}/, /eyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/];
const files = ["D:/Temp/claude/s/808512082245/scratchpad/bai/15-7.txt", KH + "/bai/15-7-lo-secret.html", "D:/Temp/claude/s/808512082245/scratchpad/kiem/15-7.mjs"];
for (const f of files.slice(0, 2)) { const t = fs.readFileSync(f, "utf8"); for (const p of P) if (p.test(t)) bad("giống khóa thật trong " + f + ": " + p); }
const prose = fs.readFileSync(files[0], "utf8").split("===html")[1].split("===sach")[0].replace(/```[\s\S]*?```/g, " ");
console.log("số từ phần chữ (không tính code):", prose.split(/\s+/).filter(Boolean).length);
console.log(fail ? `KẾT QUẢ: ${fail} lỗi` : "KẾT QUẢ: đạt");
process.exit(fail ? 1 : 0);

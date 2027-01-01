// Nạp lab và animation từ HTML đã dựng, chạy bằng HARNESS thật của tc-lab.js
import fs from "node:fs";
import vm from "node:vm";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const html = fs.readFileSync(KH + "/bai/16-3-cache-cho-llm.html", "utf8").replace(/\r\n/g, "\n");
const scripts = [...html.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map(m => m[1]);
let cfg, anim;
vm.runInNewContext(scripts[1], { TC: { mountLab: o => cfg = o } });
vm.runInNewContext(scripts[0], { TC: { stepper: o => anim = o } });
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r\n/g, "\n");
const body = f => f.slice(f.indexOf("{") + 1, f.lastIndexOf("}"));
const harness = lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf"));
const src = body(harness) + "\n" + body(cfg.worker.toString());
const run = code => new Promise(res => {
  const ctx = { MessageChannel, postMessage: d => res(d) };
  vm.createContext(ctx); vm.runInContext(src, ctx);
  ctx.onmessage({ data: code });
});
const sol = cfg.solution;
const BAD = {
  "start (code ban đầu)": null,
  "chỉ sắp khóa tầng ngoài": ["function jsonOnDinh(x) {", "function jsonOnDinh(x) {\n  return JSON.stringify(x, x && !Array.isArray(x) && typeof x === 'object' ? Object.keys(x).sort() : undefined);"],
  "sắp cả mảng": ['x.map(v => v === undefined ? "null" : jsonOnDinh(v)).join', 'x.map(v => v === undefined ? "null" : jsonOnDinh(v)).sort().join'],
  "không sắp công cụ": ["[...p.congCu].sort(", "[...p.congCu].filter(() => 1) && [...p.congCu].slice(0, 9e9, "],
  "sort sửa đầu vào": ["[...p.congCu].sort", "p.congCu.sort"],
  "giờ nằm trong onDinh": ['const onDinh = "CÔNG CỤ "', 'const onDinh = "GIỜ " + p.gio + "\\nCÔNG CỤ "'],
  "giờ trước lịch sử": ['p.lichSu.map(l => "\\n" + l).join("") + "\\nGIỜ " + p.gio', '"\\nGIỜ " + p.gio + p.lichSu.map(l => "\\n" + l).join("")'],
  "đếm cả token trùng sau chỗ khác": ["while (i < a.length && i < b.length && a[i] === b[i]) i++;\n  return i;", "return a.filter((x, j) => x === b[j]).length;"],
  "không làm tròn khối": ["const tron = n => Math.floor(n / c.khoi) * c.khoi;", "const tron = n => n;"],
  "bỏ độ dài tối thiểu": ["if (L >= c.toiThieu) {", "if (L > 0) {"],
  "tối thiểu sai biên": ["if (L >= c.toiThieu) {", "if (L > c.toiThieu) {"],
  "trùng dưới tối thiểu vẫn đọc": ["k >= c.toiThieu && k > doc", "k > doc"],
  "lấy mục trùng đầu tiên": ["k >= c.toiThieu && k > doc", "k >= c.toiThieu && !doc"],
  "không gia hạn": ["if (trung) trung.luc = r.t;", ""],
  "TTL sai biên": ["r.t - m.luc >= c.ttl", "r.t - m.luc > c.ttl"],
  "ghi tính giá thường": ["ghi * c.heSoGhi", "ghi"],
  "tích vô hướng": ["return aa && bb ? ab / Math.sqrt(aa * bb) : 0;", "return ab;"],
  "trả mục đầu tiên": ["if (diem >= this.nguong && (!tot || diem > tot.diem)) tot", "if (diem >= this.nguong && !tot) tot"],
  "> thay vì >=": ["diem >= this.nguong", "diem > this.nguong"],
  "tìm gần nhất rồi mới lọc": ["if (m.khoa !== khoa || m.ma !== ma || this.now() - m.luc >= this.ttl) continue;", ""],
  "lọc phạm vi sau": ["for (const m of this.muc) {", "let gan = null; for (const m of this.muc) if (!gan || cosine(v, m.v) > cosine(v, gan.v)) gan = m;\n    for (const m of gan ? [gan] : []) {"],
  "khóa nối chuỗi": ['JSON.stringify([pv.tenant, [...pv.quyen].sort(), pv.phienBan, pv.ngonNgu])', '[pv.tenant, [...pv.quyen].sort(), pv.phienBan, pv.ngonNgu].join("|")'],
  "quyền tính thứ tự": ["[...pv.quyen].sort()", "pv.quyen"],
  "quên quyền": ["[...pv.quyen].sort(), ", ""],
  "quên phiên bản": ["pv.phienBan, ", ""],
  "quên ngôn ngữ": [", pv.ngonNgu]", "]"],
  "quên tenant": ["[pv.tenant, ", "["],
  "không xét mã": ["m.ma !== ma || ", ""],
  "lưu cả dữ liệu sống": ["co.riengTu || co.duLieuSong", "co.riengTu"],
  "TTL cache câu sai biên": ["this.now() - m.luc >= this.ttl", "this.now() - m.luc > this.ttl"],
};
let loi = 0;
const show = async (name, code) => {
  const r = await run(code);
  const fail = r.fatal ? [r.fatal] : r.results.filter(x => !x.ok).map(x => x.name);
  return { r, fail };
};
const a = await show("sol", sol);
console.log("LỜI GIẢI:", a.r.results.length - a.fail.length + "/" + a.r.results.length, a.r.results.filter(x => !x.ok).map(x => x.name + " | " + x.msg));
if (a.fail.length) loi++;
for (const [name, rep] of Object.entries(BAD)) {
  let code = cfg.start;
  if (rep) { if (!sol.includes(rep[0])) { console.log("KHÔNG THAY ĐƯỢC:", name); loi++; continue; } code = sol.replace(rep[0], () => rep[1]); }
  const { fail } = await show(name, code);
  console.log((fail.length ? "trượt " + fail.length : "LỌT").padEnd(9), name, "→", fail.slice(0, 3).join("; "));
  if (!fail.length) loi++;
}
// animation: vẽ mọi bước bằng g giả, ước lượng bề rộng chữ ở khung hẹp
const W = s => String(s).length * 11.3;
for (const [m, M] of anim.modes.entries()) {
  if (!M.steps[0].term) { console.log("thiếu term", M.name); loi++; }
  M.steps.forEach((S, i) => {
    const boxes = [];
    const chk = (c, msg) => { if (!c) { console.log(`anim ${M.name} bước ${i + 1}: ${msg}`); loi++; } };
    const g = {
      box(x, y, w, h, o) { chk(x >= 3 && x + w <= 897 && y + h <= 420, "ô tràn " + o.title);
        for (const t of [o.title, o.sub]) if (t) chk(W(t) <= w - 4, "chữ tràn ô: " + t); },
      text(x, y, s, o = {}) { const w = W(s), x0 = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x; chk(x0 >= 0 && x0 + w <= 900, "chữ tràn khung: " + s); },
      line() {}, arrow() {}, dot() {},
    };
    anim.draw(g, S, M, i, m);
  });
}
console.log(loi ? "CÓ " + loi + " LỖI" : "ỔN");
process.exit(loi ? 1 : 0);

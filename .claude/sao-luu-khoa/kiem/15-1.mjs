// Kiểm bài 15.1 từ HTML đã dựng: lab (lời giải, code ban đầu, bản sai) và hình vẽ (g giả).
import fs from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/15-1-luu-mat-khau.html", "utf8").replace(/\r\n/g, "\n");
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const scripts = [...page.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map(m => m[1]);

/* ---------- lab ---------- */
let opt;
new Function("TC", scripts[1])({ mountLab: o => (opt = o) });
const bodyOf = f => { const s = f.toString(); return s.slice(s.indexOf("{") + 1, s.lastIndexOf("}")); };
const harness = bodyOf(new Function("return " + lab.slice(lab.indexOf("function HARNESS"), lab.indexOf("const bodyOf")))());
const src = harness + "\n" + bodyOf(opt.worker);
const run = code => new Promise(res => {
  const ports = [];
  class MC { constructor() { const a = {}, b = {}; a.postMessage = () => setImmediate(() => b.onmessage && b.onmessage({})); b.postMessage = () => setImmediate(() => a.onmessage && a.onmessage({})); this.port1 = a; this.port2 = b; ports.push(this); } }
  const api = new Function("MessageChannel", "postMessage", "var onmessage;\n" + src + "\nreturn d => onmessage(d);")(MC, res);
  api({ data: code });
});
let hong = 0;
const failed = d => d.fatal ? ["nạp: " + d.fatal] : d.results.map((r, i) => r.ok ? null : i + 1).filter(Boolean);
const sol = opt.solution;
const a = await run(sol);
console.log("lời giải:", a.results.filter(r => r.ok).length + "/" + a.results.length, a.results.filter(r => !r.ok).map(r => r.name + ": " + r.msg));
if (failed(a).length) hong++;
const b = await run(opt.start);
console.log("ban đầu trượt:", failed(b).join(","));
if (!failed(b).length) hong++;

const BAD = [
  ["muối cố định trong tao", "const muoi = muoiMoi();\n  return \"$toy$\"", "const muoi = \"co-dinh\";\n  return \"$toy$\""],
  ["viết cứng cost 12 trong tao", "return \"$toy$\" + COST + \"$\" + muoi + \"$\" + await bam(matKhau, muoi, COST)", "return \"$toy$12$\" + muoi + \"$\" + await bam(matKhau, muoi, 12)"],
  ["kiểm bằng COST thay vì cost trong chuỗi", "await bam(vao, x.muoi, x.cost)", "await bam(vao, x.muoi, COST)"],
  ["so bằng ===", "bangNhau(await bam(vao, x.muoi, x.cost), x.hash)", "(await bam(vao, x.muoi, x.cost)) === x.hash"],
  ["canNangCap khi cost khác", "x.cost < COST)", "x.cost !== COST)"],
  ["canNangCap cả khi sai", "canNangCap: dung && (x.kieu === \"boc\" || x.cost < COST)", "canNangCap: x.kieu === \"boc\" || x.cost < COST"],
  ["quên nâng hash bọc", "(x.kieu === \"boc\" || x.cost < COST)", "x.cost < COST"],
  ["thử cả hai kiểu", "const dung = bangNhau(await bam(vao, x.muoi, x.cost), x.hash);", "let dung = bangNhau(await bam(matKhau, x.muoi, x.cost), x.hash);\n  if (!dung && x.kieu === \"boc\") dung = bangNhau(await bam(sha(matKhau), x.muoi, x.cost), x.hash);"],
  ["không chặn cost ngoài 4..20", "cost < 4 || cost > 20 || ", ""],
  ["biên cost bị loại", "cost < 4 || cost > 20 ||", "cost <= 4 || cost >= 20 ||"],
  ["chặn trần quá cao", "cost > 20 ||", "cost > 30 ||"],
  ["không kiểm cost là số nguyên", "!/^\\d+$/.test(c) || ", ""],
  ["không kiểm số phần", "p.length !== 5 || p[0] !== \"\"", "p.length < 5"],
  ["trả sớm khi không có người dùng", "const kq = await kiemTra", "if (!u) return false;\n  const kq = await kiemTra"],
  ["chuỗi giả bằng tao rồi kiểm (2 lần băm)", "u ? u.hash : CHUOI_GIA", "u ? u.hash : await tao(\"x\")"],
  ["tin kết quả của chuỗi giả", "if (!u || !kq.dung) return false;", "if (!kq.dung) return false;\n  if (!u) return true;"],
  ["rehash không await", "try { await db.capNhat(u.id, u.hash, await tao(matKhau)); }", "try { tao(matKhau).then(m => db.capNhat(u.id, u.hash, m)).catch(() => {}); }"],
  ["đọc lại rồi mới ghi đè", "db.capNhat(u.id, u.hash, await tao(matKhau))", "db.capNhat(u.id, (await db.tim(ten)).hash, await tao(matKhau))"],
  ["không bắt lỗi ghi", "catch (e) { /* ghi lỗi: lần đăng nhập sau nâng tiếp */ }", "finally {}"],
  ["rehash mọi lần đăng nhập đúng", "if (kq.canNangCap) {", "if (true) {"],
  ["rehash thành bọc", "await db.capNhat(u.id, u.hash, await tao(matKhau))", "await db.capNhat(u.id, u.hash, await boc(sha(matKhau)))"],
  ["boc băm SHA hai lần", "await bam(shaCu, muoi, COST)", "await bam(sha(shaCu), muoi, COST)"],
];
for (const [name, from, to] of BAD) {
  if (!sol.includes(from)) { console.log("KHÔNG TÌM THẤY:", name); hong++; continue; }
  const f = failed(await run(sol.replace(from, () => to)));
  console.log((f.length ? "trượt " : "LỌT   ") + name + " → " + f.join(","));
  if (!f.length) hong++;
}

/* ---------- hình vẽ ---------- */
let demo;
new Function("TC", scripts[0])({ stepper: o => (demo = o) });
// seq() và draw dùng chung phạm vi của script đầu
const [W, H] = demo.vb;
const loi = new Set();
demo.modes.forEach((M, mi) => M.steps.forEach((S, i) => {
  const texts = [];
  const at = `chế độ ${mi + 1} bước ${i + 1}`;
  const add = (x, y, s, per, anchor) => {
    const w = String(s).length * per, x0 = anchor === "middle" ? x - w / 2 : x;
    if (x0 < 0 || x0 + w > W) loi.add(`${at}: chữ tràn khung “${s}”`);
    texts.push({ x0, x1: x0 + w, y, s });
  };
  const g = {
    box(x, y, w, h, o) {
      if (x < 3 || x + w > W - 3 || y + h > H) loi.add(`${at}: ô ngoài khung ${o.title}`);
      const per = o.mono ? 11.7 : 11.3;
      for (const s of [o.title, o.sub]) if (s && s.length * per > w - 4) loi.add(`${at}: chữ quá rộng cho ô ${Math.round(w)}: “${s}”`);
      if (o.title) add(x + w / 2, o.sub ? y + h / 2 - 6 : y + h / 2 + 6, o.title, per, "middle");
      if (o.sub) add(x + w / 2, y + h / 2 + 20, o.sub, 10.7, "middle");
    },
    text(x, y, s, o = {}) {
      const w = String(s).length * 11.3, x0 = o.anchor === "end" ? x - w : o.anchor === "middle" ? x - w / 2 : x;
      add(x0, y, s, 11.3, "start");
    },
    line() {},
    arrow(a, b, label) {
      if (!label) return;
      if (label.length * 11.3 > Math.abs(b[0] - a[0]) - 8) loi.add(`${at}: nhãn mũi tên dài “${label}”`);
      add((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10, label, 11.3, "middle");
    },
  };
  demo.draw(g, S, M, i, mi);
  for (let p = 0; p < texts.length; p++) for (let q = p + 1; q < texts.length; q++) {
    const s = texts[p], t = texts[q];
    if (s.x0 < t.x1 && t.x0 < s.x1 && Math.abs(s.y - t.y) < 26) loi.add(`${at}: đè “${s.s}” / “${t.s}”`);
  }
  if (!S.term) loi.add(at + ": thiếu term");
  if (!S.n) loi.add(at + ": thiếu lời dẫn");
}));
console.log("hình:", demo.modes.map(m => m.steps.length).join("+"), "bước,", loi.size, "lỗi", [...loi]);
if (loi.size) hong++;

/* ---------- số từ ---------- */
const nguon = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/15-1.txt", "utf8").replace(/\r\n/g, "\n");
const html = nguon.split("===html\n")[1].split("===sach")[0].replace(/```[\s\S]*?```/g, "");
console.log("số từ ===html (trừ code):", html.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length);
console.log(hong ? "CÒN " + hong + " VẤN ĐỀ" : "ĐẠT");
process.exit(hong ? 1 : 0);

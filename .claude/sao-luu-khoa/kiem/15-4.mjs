// Kiểm lab bài 15.4: lời giải qua hết, code ban đầu và mỗi bản sai trượt ít nhất một bài. Lấy code từ trang đã dựng.
import { readFileSync } from "node:fs";
const page = readFileSync("D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/bai/15-4-tls-va-mtls.html", "utf8").replace(/\r/g, "");
const tpl = n => new Function("return `" + page.match(new RegExp("const " + n + " = `([\\s\\S]*?)`;\\n"))[1] + "`")();
const START = tpl("LAB_START"), SOL = tpl("LAB_SOL");
const body = page.match(/worker: function \(\) \{\n([\s\S]*?)\n  \},\n\}\);/)[1];
const ok = (c, msg) => { if (!c) throw { fail: msg }; };
const load = (code, names, env = {}) => {
  const k = Object.keys(env);
  const got = new Function(...k, '"use strict";\n' + code + "\n;return {" + names.map(n => `${n}: typeof ${n}==="function"?${n}:null`).join(",") + "};")(...k.map(x => env[x]));
  names.forEach(n => { if (!got[n]) throw new Error("thiếu " + n); });
  return got;
};
const { makeEnv, TESTS } = new Function("ok", "load", body + "\nreturn { makeEnv, TESTS };")(ok, load);
const chay = code => TESTS.flatMap(T => { try { T.run(makeEnv(code)); return []; } catch (x) { return [T.name + " — " + (x.fail || x.message)]; } });

const sua = (a, b) => { if (!SOL.includes(a)) throw new Error("không thấy đoạn: " + a); return SOL.replace(a, () => b); };
const SAI = {
  "không kiểm hạn của CA": sua("    const sai = han(c);", "    const sai = c === leaf ? han(c) : null;").replace("(khoTin.includes(x)) kq = han(x) ||", "(khoTin.includes(x)) kq ="),
  "không kiểm hạn của root": sua("kq = han(x) || {", "kq = {"),
  "biên hạn dùng >=": sua('bayGio > c.den ? loi("HET_HAN"', 'bayGio >= c.den ? loi("HET_HAN"'),
  "không kiểm chữ ký": sua("      if (!kyDung(c, x.khoa)) continue;", ""),
  "không kiểm CA:TRUE": sua('      if (!x.ca) kq = loi("KHONG_PHAI_CA", x);\n      else if', "      if"),
  "tin mọi cert tự ký": sua('    const sai = han(c);\n    if (sai) return sai;', '    const sai = han(c);\n    if (sai) return sai;\n    if (c.ten === c.cap) return { ok: true, chuoi: duong.map(y => y.ten) };'),
  "không quay lui (chỉ thử ứng viên đầu khớp chữ ký)": sua("      dauTien = dauTien || kq;", "      return kq;\n      dauTien = dauTien || kq;"),
  "chọn ứng viên đầu theo tên": sua("if (!kyDung(c, x.khoa)) continue;", 'if (!kyDung(c, x.khoa)) return loi("SAI_CHU_KY", c);'),
  "wildcard nhiều nhãn": sua("cham > 0 && ten.slice(cham + 1) === mau.slice(2)", "ten.endsWith(mau.slice(1))"),
  "wildcard cho nhãn rỗng": sua("cham > 0 &&", "cham >= 0 &&"),
  "phân biệt hoa thường": sua("mau = mau.toLowerCase(); ten = ten.toLowerCase();", ""),
  "rơi về CN khi SAN không khớp": sua("!leaf.san.some(m => khopTen(m, ten))", "![...leaf.san, leaf.ten].some(m => khopTen(m, ten))"),
  "kiểm tên trước chuỗi": sua("  const kq = di(leaf, [leaf]);", '  if (!leaf.san.some(m => khopTen(m, ten))) return loi("SAI_TEN", leaf);\n  const kq = di(leaf, [leaf]);'),
  "gia hạn ở 1/2": sua("doi * 2 / 3", "doi / 2"),
  "quên cộng tu": sua("cert.tu + doi * 2 / 3", "doi * 2 / 3"),
  "canh_bao dùng <=": sua("cert.den - bayGio < doi / 4", "cert.den - bayGio <= doi / 4"),
  "đổi CA: cấp lại trước": sua('  for (const [buoc, con] of cacBuoc) {', '  for (const [buoc, con] of [cacBuoc[1], cacBuoc[0], cacBuoc[2]]) {'),
  "đổi CA: quên khôi phục tin cũ": sua(" || (conCertCu && !d.tin.includes(cu))", ""),
  "đổi CA: luôn đòi tin cu": sua("(conCertCu && !d.tin.includes(cu))", "!d.tin.includes(cu)"),
};
const sol = chay(SOL);
console.log("lời giải:", sol.length ? "TRƯỢT " + sol.join("; ") : `qua hết ${TESTS.length} bài`);
const st = chay(START);
console.log("code ban đầu: trượt", st.length, "/", TESTS.length);
let lot = 0;
for (const [ten, code] of Object.entries(SAI)) { const f = chay(code); if (!f.length) lot++; console.log(f.length ? "  trượt" : "  LỌT ", f.length, ten, "·", (f[0] || "").slice(0, 60)); }

// Animation: chạy mọi chế độ, mọi bước với stepper giả; ước lượng chữ ở cỡ phóng to (19,5)
const anim = page.match(/\/\* ---------- animation ---------- \*\/\n([\s\S]*?)\n<\/script>/)[1];
let cfg; new Function("TC", anim)({ stepper: c => cfg = c });
const loi = new Set();
cfg.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const texts = [];
  const rong = (s, w) => String(s).length * (w >= 700 ? 11.3 : 10.7);
  const g = {
    box(x, y, w, h, o) { if (x < 3 || x + w > 897) loi.add(`${M.name}: ô sát mép ${o.title}`);
      for (const [t, b] of [[o.title, 700], [o.sub, 400]]) if (t && rong(t, b) > w - 4) loi.add(`${M.name}: chữ tràn ô "${t}" ${Math.round(rong(t, b))} > ${w}`);
      if (o.title && o.sub && h < 60) loi.add("ô hai dòng thấp " + o.title); },
    text(x, y, s, o = {}) { const w = rong(s, o.weight || 400), a = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x; texts.push([a, a + w, y, s]); if (a < 0 || a + w > 900) loi.add(`${M.name}: chữ tràn khung "${s}"`); },
    arrow(a, b, lab) { if (lab) { const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2 - 10, w = rong(lab, 700); texts.push([x - w / 2, x + w / 2, y, lab]); } },
    line() {}, dot() {},
  };
  cfg.draw(g, S, M, i, m);
  texts.forEach((p, k) => texts.slice(k + 1).forEach(q => { if (p[0] < q[1] && q[0] < p[1] && Math.abs(p[2] - q[2]) < 30) loi.add(`${M.name}: chữ đè "${p[3]}" / "${q[3]}"`); }));
  if (!S.term || !S.n) loi.add(`${M.name} bước ${i + 1}: thiếu term hoặc lời dẫn`);
}));
console.log("animation:", cfg.modes.length, "chế độ,", cfg.modes.reduce((s, m) => s + m.steps.length, 0), "bước;", loi.size ? [...loi].join("\n  ") : "không thấy lỗi bố cục theo ước lượng");
const chu = page.split("<main>")[1].split("</main>")[0].replace(/<pre>[\s\S]*?<\/pre>/g, "").replace(/<[^>]+>/g, " ");
console.log("số từ html (trừ code):", chu.split(/\s+/).filter(Boolean).length);
process.exit(sol.length || lot || !st.length ? 1 : 0);

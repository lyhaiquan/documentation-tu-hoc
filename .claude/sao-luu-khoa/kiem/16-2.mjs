// node 16-2.mjs : chạy bài kiểm của bài 16.2 trên lời giải, code ban đầu và các bản sai (lấy từ file nguồn).
import fs from "fs";
import vm from "vm";
const src = fs.readFileSync(new URL("../bai/16-2.txt", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const muc = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, x, i, l) => (i % 2 ? a : [...a, [x, l[i + 1]]]), []));
const lab = fs.readFileSync("D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/assets/tc-lab.js", "utf8");
const than = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const HARNESS = than(lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf")).trim());

function chay(code) {
  return new Promise((xong, loi) => {
    const ctx = { MessageChannel, console };
    ctx.postMessage = d => { clearTimeout(t); xong(d); ch(); };
    const cong = [];
    ctx.MessageChannel = class { constructor() { const c = new MessageChannel(); cong.push(c); return c; } };
    const ch = () => cong.forEach(c => { c.port1.close(); c.port2.close(); });
    const t = setTimeout(() => { xong({ fatal: "quá 5 giây" }); ch(); }, 5000);
    vm.createContext(ctx);
    vm.runInContext(HARNESS + "\n" + muc.worker, ctx);
    ctx.onmessage({ data: code }).catch(loi);
  });
}
const sol = muc.sol;
const sai = (ten, a, b) => { if (!sol.includes(a)) throw new Error("không thấy đoạn cần sửa: " + ten); return [ten, sol.replace(a, b)]; };
const BAN_SAI = [
  sai("không hoàn token", "muc.vao = kq.vao; muc.ra = kq.ra;", ""),
  sai("không giữ chỗ (ghi 0 lúc gửi)", "xong: false, ...can(v.viec) };", "xong: false, request: 1, vao: v.viec.tokenVao, ra: 0 };"),
  sai("cửa sổ lệch một (<= thay cho <)", "t - m.t < this.cuaSo", "t - m.t <= this.cuaSo"),
  sai("cửa sổ cố định theo phút", "t - m.t < this.cuaSo", "Math.floor(m.t / this.cuaSo) === Math.floor(t / this.cuaSo)"),
  sai("chỉ kiểm request và token ra", 'return CHIEU.some(c => dung.tong[c]', 'return ["request", "ra"].some(c => dung.tong[c]'),
  sai("chia theo số request", "const giaCua = v => v.tokenVao + v.tranRa;", "const giaCua = v => 1000;"),
  sai("cộng quantum mỗi lần bơm", "if (k.thamHut >= giaCua(v.viec)) return v;", "k.thamHut += this.cfg.quantum; if (k.thamHut >= giaCua(v.viec)) return v;"),
  (() => { const [, c] = sai("x", "const k = { ten, hang: [], thamHut: 0,", "const k = { ten, hang: [], thamHut: (this.cu ??= {})[lan + ten] ?? 0,");
    return ["cất dành thâm hụt", c.replace("v.trongHang = false;", "v.trongHang = false; (this.cu ??= {})[v.lan + k.ten] = k.thamHut;")]; })(),
  sai("việc nhỏ nhảy cóc", 'if (r === "tong") return null;', ""),
  sai("nền không chừa phần", 'if (v.lan === "nen") phan = 1 - duTru.tuongTac;', 'if (v.lan === "nen") phan = 1;'),
  sai("nền bị bỏ đói", "else if (this.lan.nen.vong.length) phan = 1 - duTru.nen;", ""),
  sai("luôn trừ phần của nền", "else if (this.lan.nen.vong.length) phan", "else phan"),
  sai("hết hạn chỉ trả lời, không gỡ khỏi hàng", "this.boHetHan(v); this.bom(); } });\n      this.bom();", 'v.tra({ trangThai: "het_han" }); } });\n      this.bom();'),
  sai("hết hạn đúng lúc vẫn gửi", "      if (now() >= v.het) { this.boHetHan(v); continue; }", ""),
  sai("ước lượng bỏ tạm dừng", "return cho + Math.max(0, this.nghiDen - now());", "return cho;"),
  sai("ước lượng chỉ tính token ra", "let cho = 0;\n    for (const c of CHIEU)", 'let cho = 0;\n    for (const c of ["ra"])'),
  sai("429 không hoàn thâm hụt", "    k.thamHut += giaCua(v.viec);\n", ""),
  sai("ước lượng cả hàng", "Math.min(tong(k), toi)", "tong(k)"),
  sai("Retry-After sau ghi đè", "this.nghiDen = Math.max(this.nghiDen, now() + kq.retryAfterMs);", "this.nghiDen = now() + kq.retryAfterMs;"),
  sai("429 về cuối hàng", "k.hang.unshift(v);", "k.hang.push(v);"),
  sai("429 không hoàn token", "muc.vao = 0; muc.ra = 0; ", ""),
  sai("429 không tính request", "muc.vao = 0; muc.ra = 0; ", "muc.vao = 0; muc.ra = 0; muc.request = 0;"),
  sai("lỗi mạng không đóng mục sổ", "this.dang--;\n    muc.xong = true;", "this.dang--;\n    if (kq) muc.xong = true;"),
  sai("lỗi mạng xóa chỗ đã giữ", "v.tra({ trangThai: \"loi\" });", "muc.vao = muc.ra = 0; v.tra({ trangThai: \"loi\" });"),
  sai("bỏ qua conLai", "if (kq.conLai) this.hieuChinh(kq.conLai);", ""),
  sai("không giới hạn hàng", "if (k && k.hang.length >= this.cfg.hangToiDa)", "if (false)"),
  sai("qua_to không tính phần dành riêng", "nc[c] > this.cfg.han[c] * phan", "nc[c] > this.cfg.han[c]"),
];
if (process.argv[2] === "liet-ke") console.log(BAN_SAI.map(x => x[0]));
let hong = false;
for (const [ten, code] of [["LỜI GIẢI", sol], ["BAN ĐẦU", muc.start], ...BAN_SAI]) {
  const d = await chay(code);
  const truot = d.fatal ? [d.fatal] : d.results.filter(r => !r.ok);
  if (ten === "LỜI GIẢI") { if (truot.length) hong = true; console.log(ten, d.fatal || `${d.results.length - truot.length}/${d.results.length}`); for (const r of truot) console.log("   ", r.name, "|", r.msg); }
  else { if (!truot.length) hong = true; console.log(truot.length ? "trượt" : "LỌT  ", ten, "|", truot.map(r => r.name || r).join(", ")); }
}
console.log(hong ? "CÓ VẤN ĐỀ" : "ĐẠT");
process.exit(hong ? 1 : 0);

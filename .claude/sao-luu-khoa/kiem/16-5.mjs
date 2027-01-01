// Kiểm lab 16.5: lời giải qua hết, code ban đầu và mỗi bản sai trượt ít nhất một bài
import fs from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/16-5.txt", "utf8").replace(/\r/g, "");
const sec = n => src.split(new RegExp("^===" + n + "\\n", "m"))[1].split(/^===\w+\n/m)[0];
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const harness = lab.slice(lab.indexOf("function HARNESS() {") + "function HARNESS() {".length, lab.indexOf("const bodyOf"));
const body = harness.slice(0, harness.lastIndexOf("}"));
async function run(code) {
  return new Promise((res, rej) => {
    let onmessage;
    const fn = new Function("postMessage", body.replace("onmessage = async", "const __h = async") + "\n" + sec("worker") + "\nreturn __h;");
    const h = fn(m => res(m));
    h({ data: code }).catch(rej);
  });
}
const sol = sec("sol"), start = sec("start");
const sai = [
  ["lấy người dùng từ đối số", "if (!don || don.khach !== phien.ai)", "if (!don || don.khach !== (a.khach || don.khach))"],
  ["không kiểm chủ đơn", "if (!don || don.khach !== phien.ai)", "if (!don)"],
  ["băm không chuẩn hóa thứ tự khóa", "Object.keys(a).sort().map(k => [k, a[k]])", "a"],
  ["băm thiếu số tiền", "Object.keys(a).sort()", "Object.keys(a).filter(k => k !== \"so_tien\").sort()"],
  ["băm thiếu lý do", "Object.keys(a).sort()", "Object.keys(a).filter(k => k !== \"ly_do\").sort()"],
  ["duyệt dùng được nhiều lần", "if (yc?.trangThai === \"xong\") return xong(yc.ketQua);", "if (yc?.trangThai === \"xong\") yc.trangThai = \"da_duyet\";"],
  ["không kiểm hết hạn", "&& kho.now() < yc.hetHan", ""],
  ["hết hạn lệch biên (<=)", "kho.now() < yc.hetHan", "kho.now() <= yc.hetHan"],
  ["hạn mức chỉ đếm số lần", "|| tong + a.so_tien > HAN_TONG", ""],
  ["hạn mức chỉ cộng tiền", "trongNgay.length >= HAN_SO_LAN ||", ""],
  ["hạn mức không trừ sau 24 giờ", "&& kho.now() - x.luc < MOT_NGAY", ""],
  ["yêu cầu đang chờ cũng trừ hạn mức", "(treo(x) ||", "(treo(x) || x.trangThai === \"cho\" ||"],
  ["khoản đang chạy không tính", "const treo = x => x.trangThai === \"dang_chay\" || x.trangThai === \"chua_ro\";", "const treo = x => false;"],
  ["không giữ chỗ trước await", "yc.trangThai = \"dang_chay\";                                        // giữ chỗ TRƯỚC khi await", ""],
  ["mất phản hồi coi như chưa hoàn", "yc.trangThai = \"chua_ro\";", "yc.trangThai = \"da_duyet\";"],
  ["khóa cổng mới mỗi lần", "\"ht-\" + khoa", "\"ht-\" + kho.now()"],
  ["không kiểm phần còn lại của đơn", "if (a.so_tien > don.tong - don.daHoan - giu)", "if (a.so_tien > don.tong)"],
  ["cho phép trường thừa", "return \"trường không được phép: \" + k;", "continue;"],
  ["dùng in thay hasOwn", "!Object.hasOwn(s.properties, k)", "!(k in s.properties)"],
  ["không kiểm số nguyên", "!Number.isInteger(v)", "typeof v !== \"number\""],
  ["lỗi schema trả -32602", "const r = sai ?", "if (sai) return loi(id, -32602, sai);\n  const r = sai ?"],
  ["gọi được tool bị ẩn", "const t = duocDung(phien).find", "const t = CONG_CU.find"],
  ["list không lọc quyền", "tools: duocDung(phien).map", "tools: CONG_CU.map"],
  ["list cache public", "cacheScope: \"private\"", "cacheScope: \"public\""],
  ["cắt trước rồi mới che", "cat(che(d.noiDung))", "che(cat(d.noiDung))"],
  ["không che", "cat(che(d.noiDung))", "cat(d.noiDung)"],
  ["lọc từ khóa thay vì phòng", "cat(che(d.noiDung))", "cat(che(d.noiDung)).replace(/hoàn tiền/g, \"…\")"],
  ["không ghi nhật ký khi từ chối", "if (!t) { ghi(\"tu_choi\", \"tool lạ hoặc không có quyền\");", "if (!t) {"],
  ["trả lời cả thông báo", "if (tin.id === undefined) return null;", ""],
  ["không kiểm phiên bản", "if (ban !== BAN) return", "if (false) return"],
  ["không đòi clientCapabilities", "|| typeof meta[P + \"clientCapabilities\"] !== \"object\"", ""],
  ["đơn không có khác câu với đơn người khác", "return hong(\"Không tìm thấy đơn \" + a.ma_don + \".\");", "return hong(don ? \"Không phải đơn của bạn\" : \"Không tìm thấy đơn \" + a.ma_don + \".\");"],
  ["hạn mức chung cho mọi khách", "x.ai === phien.ai &&", ""],
  ["thông báo tools/call vẫn chạy", "if (tin.id === undefined) return null;", "if (tin.id === undefined && tin.method !== \"tools/call\") return null;"],
  ["phần còn lại không trừ khoản đang treo", "- don.daHoan - giu)", "- don.daHoan)"],
  ["trả id cố định", "const traLoi = (id, result) => ({ jsonrpc: \"2.0\", id,", "const traLoi = (id, result) => ({ jsonrpc: \"2.0\", id: 1,"],
  ["tools/call thiếu resultType", "return traLoi(id, r);", "return { jsonrpc: \"2.0\", id, result: r };"],
  ["sai thì duyệt tự động số nhỏ", "if (!duDieuKien) {", "if (!duDieuKien && a.so_tien > 200000) {"],
];
const show = (ten, r) => {
  if (r.fatal) return console.log(ten, "FATAL", r.fatal);
  const f = r.results.filter(x => !x.ok);
  console.log(`${ten}: qua ${r.results.length - f.length}/${r.results.length}` + (f.length ? " · trượt: " + f.map(x => x.name).join(", ") : ""));
  return f;
};
let lot = 0;
const f = show("LỜI GIẢI", await run(sol)); if (!f || f.length) { lot++; console.log(f); }
if (!show("BAN ĐẦU", await run(start))?.length) lot++;
for (const [ten, a, b] of sai) {
  if (!sol.includes(a)) { console.log("KHÔNG THẤY đoạn để cài lỗi:", ten); lot++; continue; }
  if (!show("sai · " + ten, await run(sol.replace(a, () => b)))?.length) lot++;
}
console.log(lot ? "CÒN LỖ: " + lot : "OK: " + sai.length + " bản sai đều trượt");
process.exit(lot ? 1 : 0);

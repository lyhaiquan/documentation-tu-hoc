// Kiểm bài 17.5: chạy lab (lời giải, code đầu, các bản sai) và mô phỏng lấy từ HTML đã dựng.  node 17-5.mjs
import fs from "node:fs";
import { spawnSync } from "node:child_process";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/17-5-retry-khong-jitter-thanh-toan.html", "utf8").replace(/\r/g, "");
const lit = n => eval(page.match(new RegExp("const " + n + " = (`[\\s\\S]*?`);\\n"))[1]);
const START = lit("LAB_START"), SOL = lit("LAB_SOL");
const worker = page.match(/worker: function \(\) \{\n([\s\S]*?)\n  \},\n\}\);/)[1];
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r/g, "");
const hs = lab.slice(lab.indexOf("function HARNESS() {") + 20, lab.indexOf("const bodyOf"));
const src = hs.slice(0, hs.lastIndexOf("}")) + "\n" + worker;
function run(code) {
  return new Promise(res => {
    globalThis.postMessage = d => res(d);
    new Function(src)();
    globalThis.onmessage({ data: code });
  });
}
const BAD = [
  ["không jitter", "rand() * Math.min(4000, 500 * 2 ** (n - 1))", "Math.min(4000, 500 * 2 ** (n - 1))"],
  ["chỉ cộng thêm chút ngẫu nhiên", "rand() * Math.min(4000, 500 * 2 ** (n - 1))", "Math.min(4000, 500 * 2 ** (n - 1)) + rand() * 100"],
  ["equal jitter", "rand() * Math.min(4000, 500 * 2 ** (n - 1))", "(1 + rand()) / 2 * Math.min(4000, 500 * 2 ** (n - 1))"],
  ["không có trần chờ", "Math.min(4000, 500 * 2 ** (n - 1))", "(500 * 2 ** (n - 1))"],
  ["khóa mới mỗi lần thử", "gateway.charge(key, order)", 'gateway.charge(key + "-" + n, order)'],
  ["gọi lại mù sau timeout", "askNext = unsure = true", "unsure = true"],
  ["processing coi như not_found", 'if (res === "not_found") askNext = false;', 'if (res === "not_found" || res === "processing") askNext = false;'],
  ["status lỗi thì gọi charge", 'if (!asking && e.code === "timeout") askNext = unsure = true;', 'if (asking) askNext = false; else if (e.code === "timeout") askNext = unsure = true;'],
  ["không rõ trả failed", 'unsure ? "pending" : "failed"', '"failed"'],
  ["chỉ nhớ cờ hỏi, quên đã từng không rõ", 'unsure ? "pending" : "failed"', 'askNext ? "pending" : "failed"'],
  ["declined coi như lỗi", 'if (res === "declined") return { state: "declined" };', ""],
  ["status không qua trần gửi", "send(() => asking ? gateway.status(key) : gateway.charge(key, order))", "(asking ? gateway.status(key) : send(() => gateway.charge(key, order)))"],
  ["status không tốn ví", "fifths -= 5;", "if (!askNext) fifths -= 5;"],
  ["không trừ ví", "fifths -= 5;", ""],
  ["ví không nạp lại", "fifths = Math.min(50, fifths + 1);", ""],
  ["nạp mỗi lời gọi", "const asking = askNext;", "const asking = askNext; fifths = Math.min(50, fifths + 1);"],
  ["ví không có trần", "Math.min(50, fifths + 1)", "fifths + 1"],
  ["nạp cả lượt mỗi giao dịch", "fifths + 1)", "fifths + 5)"],
  ["mở thẳng 32", "let rate = 2", "let rate = 32"],
  ["không bao giờ giảm", "else if (n && good / n < 0.8)", "else if (false)"],
  ["giảm khi có bất kỳ lỗi nào", "good / n < 0.8", "good / n < 0.95"],
  ["tăng từ 80%", "good / n >= 0.95", "good / n >= 0.8"],
  ["giảm không có sàn", "Math.max(1, Math.floor(rate / 2))", "Math.floor(rate / 2)"],
  ["không xóa bộ đếm sau khi xét", "slotId = id; used = 0; good = bad = 0;", "slotId = id; used = 0;"],
  ["không có kết quả vẫn tăng", "if (n && good / n >= 0.95)", "if (slotId >= 0 && (!n || good / n >= 0.95))"],
  ["tăng theo số giây trôi qua", "rate = Math.min(32, rate * 2);", "rate = Math.min(32, rate * 2 ** (slotId < 0 ? 1 : id - slotId));"],
  ["tối đa 7 lời gọi", "n < 6", "n < 7"],
];
let fail = 0;
const show = async (name, code, wantPass) => {
  const t = Date.now(), d = await run(code);
  if (d.fatal) { console.log("✗", name, d.fatal); fail++; return; }
  const bad = d.results.map((r, i) => r.ok ? null : i + 1).filter(Boolean);
  const good = wantPass ? !bad.length : bad.length > 0;
  if (!good) fail++;
  console.log(good ? "✓" : "✗", name, "| trượt:", bad.join(",") || "không", "|", Date.now() - t, "ms");
  if (wantPass) d.results.filter(r => !r.ok).forEach(r => console.log("   ", r.name, r.msg, r.meta));
};
await show("lời giải", SOL, true);
await show("code ban đầu", START, false);
for (const [n, a, b] of BAD) {
  if (!SOL.includes(a)) { console.log("✗ không tìm thấy đoạn thay của", n); fail++; continue; }
  await show(n, SOL.replace(a, () => b), false);
}
// mô phỏng in trong bài phải chạy đúng và khớp các dòng output đã chép vào bài
const unesc = s => s.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const sim = unesc(page.match(/hoiphuc\.js · [^\n]*<\/div>\n<pre>([\s\S]*?)<\/pre>/)[1]);
const tmp = "D:/Temp/claude/s/808512082245/scratchpad/thu-17-5/tu-trang.js";
fs.writeFileSync(tmp, sim);
const out = spawnSync("node", [tmp], { encoding: "utf8" }).stdout + spawnSync("node", ["-e", sim.replace("NGUONG_SAP = 600", "NGUONG_SAP = Infinity")], { encoding: "utf8" }).stdout;
const lines = out.split("\n").map(l => l.trimEnd());
const shown = unesc(page).split("\n").filter(l => /^[A-G] .*\d/.test(l) && /\s(chua|\d+)\s+\d+(\s+←.*)?$/.test(l));
for (const l of shown) if (!lines.includes(l.replace(/\s+←.*$/, "").trimEnd())) { console.log("✗ dòng trong bài không khớp:", l); fail++; }
console.log("dòng output đối chiếu:", shown.length);
// chuỗi số trong animation phải khớp mô phỏng
const probe = sim.split("const J = ")[0].replace("r.goi += n;", "r.goi += n; (r.s ||= []).push(n);");
const chay = new Function(probe + "; return chay;")();
const J = { jitter: true }, CF = { A: {}, B: J, C: { ...J, rai: 60 }, D: { ...J, rai: 120 }, F: { ...J, nganSach: true, moDan: true } };
for (const k in CF) {
  const want = page.match(new RegExp("const " + k + '_ = "([\\d,]+)"'))[1];
  if (chay(CF[k]).s.slice(0, 48).join(",") !== want) { console.log("✗ chuỗi animation lệch:", k); fail++; }
}
console.log(fail ? "CÒN " + fail + " LỖI" : "TẤT CẢ ĐẠT");
process.exit(fail ? 1 : 0);

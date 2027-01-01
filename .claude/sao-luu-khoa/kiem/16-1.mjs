import { readFileSync } from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad/bai/16-1.txt";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const parts = readFileSync(S, "utf8").replace(/\r/g, "").split(/^===(\w+)\n/m);
const X = {}; for (let i = 1; i < parts.length; i += 2) X[parts[i]] = parts[i + 1];
const lab = readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r/g, "");
const a = lab.indexOf("function HARNESS() {") + "function HARNESS() {".length;
const b = lab.indexOf("const bodyOf");
let harness = lab.slice(a, b); harness = harness.slice(0, harness.lastIndexOf("}"));
const src = harness + "\n" + X.worker;
const run = code => new Promise(res => {
  new Function("postMessage", src)(m => res(m));
  globalThis.onmessage({ data: code });
});
const sol = X.sol;
const bad = [
  ["TextDecoder không stream", "decode(bytes, { stream: true })", "decode(bytes)"],
  ["data ghi đè thay vì nối", "data.push(v)", "data = [v]"],
  ["bỏ đệm giữa các khúc", "dem += giaiMa", "dem = giaiMa"],
  ["không bỏ \\r", "if (d.endsWith(\"\\r\")) d = d.slice(0, -1);", ""],
  ["thử lại cả khi đã có chữ", "!thuDuoc || kq.chu ||", "!thuDuoc ||"],
  ["ping gia hạn token đầu", "batDau + o.hanTokenDauMs", "now() + o.hanTokenDauMs"],
  ["hạn im lặng tính tuyệt đối từ đầu", "now() + o.hanImLangMs", "batDau + o.hanImLangMs"],
  ["bỏ qua retry-after", "sauMs ?? ", ""],
  ["không abort khi bỏ lần thử", "const hong = (loi, them) => { dieuKhien.abort(); ", "const hong = (loi, them) => { "],
  ["thử lại mọi mã HTTP", "thuDuoc: s === 408 || s === 429 || s >= 500", "thuDuoc: true"],
  ["quên 408", "s === 408 || ", ""],
  ["hạn tổng theo từng lần thử", "await motLan(yeuCau, moHinh, o, hanTong)", "await motLan(yeuCau, moHinh, o, now() + o.hanTongMs)"],
  ["ngủ quá hạn tổng", "choMs >= hanTong - now() || ", ""],
  ["hủy không cắt backoff", "await cho(sleep(choMs), choMs + 1, o.tinHieuHuy);", "await sleep(choMs);"],
  ["đứt coi như thành công", "return hong(\"dut\", { thuDuoc: true });", "return { ok: true, chu, lyDoDung: null, usage: { vao, ra: 0 } };"],
  ["soLanThu là số lần thử lại", "soLan >= o.soLanThu", "soLan > o.soLanThu"],
  ["bỏ qua budget", " || !o.conNganSach()", ""],
  ["không jitter", "o.ngauNhien() * ", ""],
  ["backoff không trần", "Math.min(8000, 500 * 2 ** (soLan - 1))", "500 * 2 ** (soLan - 1)"],
  ["không kiểm đã hủy từ trước", "if (daHuy()) return", "if (false) return"],
  ["onChu dồn cuối", "if (o.onChu) o.onChu(d.text);", ""],
  ["mọi lỗi trong luồng đều thử lại", "[\"qua_tai\", \"may_chu\", \"qua_nhip\"].includes(loiLuong)", "true"],
  ["token ra không tính giá riêng", "usage.ra * gia.ra", "usage.ra * gia.vao"],
  ["quên câu trả lời cũ", "lichSu += l.hoi + l.dap", "lichSu += l.hoi"],
  ["đường cũ: phát cả event không data", "if (data.length) onSuKien", "if (data.length || loai) onSuKien"],
];
const sum = r => r.fatal ? "FATAL " + r.fatal : `${r.results.filter(x => x.ok).length}/${r.results.length}`;
let fail = 0;
const s = await run(sol);
console.log("lời giải", sum(s));
for (const x of s.results || []) if (!x.ok) { console.log("  ✕", x.name, x.msg); fail++; }
const st = await run(X.start);
console.log("ban đầu", sum(st)); if (st.results?.every(x => x.ok)) fail++;
for (const [name, from, to] of bad) {
  if (!sol.includes(from)) { console.log("KHÔNG TÌM THẤY", name); fail++; continue; }
  const r = await run(sol.replace(from, () => to));
  const f = (r.results || []).filter(x => !x.ok).map(x => x.name);
  console.log(name, sum(r), f.join(" | ") || "LỌT"); if (!f.length || r.fatal) fail++;
}
console.log(fail ? "CÒN " + fail + " VẤN ĐỀ" : "ĐẠT"); process.exit(fail ? 1 : 0);

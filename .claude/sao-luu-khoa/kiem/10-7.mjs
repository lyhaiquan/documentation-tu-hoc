// Kiểm lab 10.7: lấy HARNESS từ tc-lab.js và worker từ html đã dựng
import fs from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const html = fs.readFileSync(KH + "/bai/10-7-benchmark-sai-cach.html", "utf8").replace(/\r\n/g, "\n");
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r\n/g, "\n");
const bodyOf = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const harness = bodyOf(lab.slice(lab.indexOf("function HARNESS"), lab.indexOf("const bodyOf")).trim());
const worker = html.slice(html.indexOf("worker: function () {") + "worker: function () {".length, html.lastIndexOf("\n  },\n});"));
const unesc = s => new Function("return `" + s + "`")();
const tpl = n => unesc(html.match(new RegExp("const " + n + " = `((?:\\\\.|[^`\\\\])*)`;"))[1]);
const START = tpl("LAB_START"), SOL = tpl("LAB_SOL");
const run = code => new Promise(res => {
  let onmessage;
  const self = new Function("postMessage", "MessageChannel", harness + "\n" + worker + "\n;return d => onmessage({ data: d });");
  const chans = [];
  class MC extends MessageChannel { constructor() { super(); chans.push(this); } }
  globalThis.onmessage = undefined;
  const go = self(m => { chans.forEach(c => c.port1.close()); res(m); }, MC);
  go(code);
});
const sub = (a, b) => s => { if (!s.includes(a)) throw new Error("không thấy đoạn: " + a); return s.replace(a, b); };
const bad = {
  "cắt cứng 20 mẫu": sub("  const k = Math.floor", "  if (samples.length >= 40) return 20;\n  const k = Math.floor"),
  "so hai cửa sổ kề nhau": sub("Math.abs(w[s - 1] - ref) <= TOL * ref", "Math.abs(w[s - 1] - w[Math.min(s, k - 1)]) <= TOL * w[Math.min(s, k - 1)]"),
  "cửa sổ dùng trung bình": sub("w.push(median(samples.slice(i * WIN, (i + 1) * WIN)))", "w.push(samples.slice(i * WIN, (i + 1) * WIN).reduce((a, b) => a + b) / WIN)"),
  "chỉ kiểm một phía": sub("Math.abs(w[s - 1] - ref) <= TOL * ref", "w[s - 1] - ref <= TOL * ref"),
  "bỏ điều kiện nửa chuỗi": sub("return s <= half ? s * WIN : -1;", "return s < k ? s * WIN : -1;"),
  "nửa chuỗi dùng < thay <=": sub("return s <= half", "return s < half"),
  "tham chiếu = cửa sổ cuối": sub("const ref = median(w.slice(half));", "const ref = w[k - 1];"),
  "tham chiếu = trung vị cả chuỗi": sub("const ref = median(w.slice(half));", "const ref = median(w);"),
  "dùng < thay <= cho TOL": sub("<= TOL * ref", "< TOL * ref"),
  "sort không hàm so sánh": sub("sort((a, b) => a - b)", "sort()"),
  "sửa mảng đầu vào": sub("  const k = Math.floor(samples.length / WIN);", "  samples.splice(samples.length - samples.length % WIN);\n  const k = Math.floor(samples.length / WIN);"),
  "không bỏ mẫu lẻ": sub("const k = Math.floor(samples.length / WIN);", "const k = Math.ceil(samples.length / WIN);"),
  "chạy AAAA rồi BBBB": sub('for (let i = 0; i < ROUNDS; i++) {\n    for (const v of i % 2 ? ["B", "A"] : ["A", "B"]) {', 'for (const v of ["A", "B"]) {\n    for (let i = 0; i < ROUNDS; i++) {'),
  "luôn AB không đảo": sub('i % 2 ? ["B", "A"] : ["A", "B"]', '["A", "B"]'),
  "Promise.all": sub("const xs = await env.run(v);", "const [xs] = await Promise.all([env.run(v), env.run(v)]);"),
  "dừng sớm khi thấy thắng": sub("  const reject", "  const reject0 = 0;\n  const reject").constructor && sub("got[v].push(s < 0 ? NaN : median(xs.slice(s)));\n    }", "got[v].push(s < 0 ? NaN : median(xs.slice(s)));\n    }\n    if (i === 2) break;"),
  "chỉ xét độ ồn của A": sub(" || spread(got.B) > 0.10", ""),
  "không xét máy ồn": sub('if (spread(got.A) > 0.10 || spread(got.B) > 0.10) return reject("may-on");', ""),
  "bỏ qua -1": sub('if (unstable) return reject("chua-on-dinh");', "").constructor && (s => s.replace('if (unstable) return reject("chua-on-dinh");', "").replace("s < 0 ? NaN : median(xs.slice(s))", "median(xs.slice(Math.max(0, s)))")),
  "không cắt khởi động": sub("median(xs.slice(s)));", "median(xs));"),
  "lượt lấy trung bình": sub("median(xs.slice(s)));", "xs.slice(s).reduce((a, b) => a + b) / (200 - s));"),
  "chỉ nhìn trung vị, bỏ dấu": sub('lo > 0 && mid > 0.02 ? "cham-hon"\n    : hi < 0 && mid < -0.02', 'mid > 0.02 ? "cham-hon"\n    : mid < -0.02'),
  "không có mức tối thiểu": sub('lo > 0 && mid > 0.02 ? "cham-hon"\n    : hi < 0 && mid < -0.02', 'lo > 0 ? "cham-hon"\n    : hi < 0'),
  "ồn xét trước chưa ổn định": sub('  if (unstable) return reject("chua-on-dinh");\n', "").constructor && (s => s.replace('if (unstable) return reject("chua-on-dinh");', "").replace("const d = got.B", 'if (unstable) return reject("chua-on-dinh");\n  const d = got.B')),
  "hiệu tính từ trung vị hai nhóm": sub("const d = got.B.map((b, i) => b / got.A[i] - 1);", "const d = [median(got.B) / median(got.A) - 1];"),
};
Object.assign(bad, {
  "lấy chuỗi ổn định đầu tiên đủ dài, không cần tới cuối": sub("while (s > 0 && Math.abs(w[s - 1] - ref) <= TOL * ref) s--;", "s = w.findIndex((x, i) => i <= half && w.slice(i, i + 4).every(y => Math.abs(y - ref) <= TOL * ref)); if (s < 0) s = k;"),
  "min-max toàn cục thay độ lệch của từng bản": sub("if (spread(got.A) > 0.10 || spread(got.B) > 0.10)", "if (spread([...got.A, ...got.B]) > 0.10)"),
  "độ lệch chia cho min": sub("/ median(xs);", "/ Math.min(...xs);"),
  "hiệu tuyệt đối thay vì tỉ lệ": sub("b / got.A[i] - 1", "b - got.A[i]"),
  "d ngược chiều": sub("b / got.A[i] - 1", "got.A[i] / b - 1"),
});
let fail = 0;
const show = r => r.fatal ? r.fatal : r.results.filter(x => x.ok).length + "/" + r.results.length;
const sol = await run(SOL);
console.log("lời giải:", show(sol));
for (const x of sol.results || []) if (!x.ok) { console.log("   ✕", x.name, x.msg); fail = 1; }
const st = await run(START);
console.log("ban đầu:", show(st)); if (st.results.every(x => x.ok)) fail = 1;
for (const [n, f] of Object.entries(bad)) {
  const r = await run(f(SOL));
  const failed = (r.results || []).map((x, i) => x.ok ? null : i + 1).filter(Boolean);
  console.log((failed.length || r.fatal ? "trượt " : "LỌT   ") + n + ": " + (r.fatal || failed.join(",")));
  if (!failed.length && !r.fatal) fail = 1;
}
process.exit(fail);

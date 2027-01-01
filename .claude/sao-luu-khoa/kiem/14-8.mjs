// Nạp file nguồn bài 14.8, chạy bài kiểm bằng chính HARNESS của tc-lab.js
import fs from "node:fs";
import { Worker } from "node:worker_threads";
const SP = "D:/Temp/claude/s/808512082245/scratchpad";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync(SP + "/bai/14-8.txt", "utf8").replace(/\r/g, "");
const sec = n => src.split(/^===/m).find(s => s.startsWith(n + "\n")).slice(n.length + 1);
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const a = lab.indexOf("function HARNESS()"), b = lab.indexOf("const bodyOf");
const hz = lab.slice(a, b); const harness = hz.slice(hz.indexOf("{") + 1, hz.lastIndexOf("}"));
const boot = `const {parentPort}=require("worker_threads");
let onmessage; const postMessage=m=>parentPort.postMessage(m);
${harness}
${sec("worker")}
parentPort.on("message",d=>onmessage({data:d}));`;
const run = code => new Promise(res => {
  const w = new Worker(boot, { eval: true });
  const t = setTimeout(() => { w.terminate(); res({ fatal: "quá 5 giây" }); }, 5000);
  w.on("message", m => { clearTimeout(t); w.terminate(); res(m); });
  w.on("error", e => { clearTimeout(t); res({ fatal: "worker: " + e.message }); });
  w.postMessage(code);
});
const sol = sec("sol"), start = sec("start");
const sub = (x, y) => { if (!sol.includes(x)) throw new Error("không tìm thấy: " + x); return sol.replace(x, y); };
const bad = {
  "Number(id) trong bucketOf": sub("Number((BigInt(id) >> 22n) / BUCKET_MS)", "Math.floor(Number(id) / 4194304 / 864000000)"),
  "top = bucketOf(before), không trừ 1": sub("bucketOf(BigInt(before) - 1n)", "bucketOf(before)"),
  "luôn bắt đầu từ hiện tại": sub("before === null ? current : bucketOf(BigInt(before) - 1n)", "current"),
  "bỏ bucket tạo kênh": sub("b >= floor", "b > floor"),
  "không kiểm đủ limit trong vòng": sub("if (messages.length === limit) return", "if (messages.length > 1e9) return"),
  "không lọc tombstone": sub("if (r.deleted) continue;", ""),
  "không đọc tiếp trong bucket": sub("if (rows.length < limit) break;", "break;"),
  "chạm trần báo hết": sub("next: String(firstId(b + 1)) }", "next: null }"),
  "con trỏ trần lệch một bucket": sub("firstId(b + 1)) }", "firstId(b)) }"),
  "con trỏ trần = tin cuối": sub("next: String(firstId(b + 1)) }", "next: messages.at(-1)?.id ?? null }"),
  "bucket bỏ qua cũng tính trần": sub("if (empty.has(b)) continue;", "if (empty.has(b)) { asked++; continue; }"),
  "bỏ qua tính trần, so >=": sub("if (empty.has(b)) continue;", "if (empty.has(b)) { asked++; continue; }").replace("asked === maxBuckets", "asked >= maxBuckets"),
  "không nhớ bucket rỗng": sub("empty.add(b)", "0"),
  "nhớ cả bucket hiện tại": sub("!live && b < current", "!live"),
  "nhớ cả khi đọc một đoạn": sub("whole && !live", "!live"),
  "nhớ khi trang cuối rỗng": sub("if (rows.length < limit) break;", "if (rows.length === 0) live = false; if (rows.length < limit) break;").replace("live = true;", ""),
  "khóa chỉ gồm kênh": sub('[channelId, before, limit].join("|")', "String(channelId)"),
  "khóa thiếu limit": sub('[channelId, before, limit]', "[channelId, before]"),
  "khóa nối không dấu ngăn": sub('[channelId, before, limit].join("|")', '"" + channelId + (before ?? "") + limit'),
  "khóa chứa now": sub('{ limit = 50, before = null }', '{ limit = 50, before = null, now }').replace("[channelId, before, limit]", "[channelId, before, limit, now]"),
  "không xóa khóa (thành cache)": sub("p.then(clean, clean);", ""),
  "chỉ xóa khi thành công": sub("p.then(clean, clean);", "p.then(clean, () => {});"),
  "chỉ xóa khi lỗi": sub("p.then(clean, clean);", "p.then(() => {}, clean);"),
  "xóa khóa không kiểm chủ": sub("if (flying.get(key) === p) flying.delete(key);", "flying.delete(key);"),
  "forget không làm gì": sub("forget(key) { flying.delete(key); }", "forget(key) {}"),
  "người chờ sau nhận undefined khi lỗi": sub("if (p) return p;", "if (p) return p.catch(() => undefined);"),
  "set sau await (không gộp)": sub("p = new Promise(resolve => resolve(fn()));", "return (async () => { const v = await fn(); return v; })();\n      "),
};
let fail = 0;
const s = await run(sol);
console.log("lời giải:", s.fatal || s.results.filter(r => r.ok).length + "/" + s.results.length);
(s.results || []).filter(r => !r.ok).forEach(r => console.log("  ✕", r.name, r.msg));
if (s.fatal || s.results.some(r => !r.ok)) fail++;
for (const [n, c] of [["code ban đầu", start], ...Object.entries(bad)]) {
  const r = await run(c);
  const f = r.fatal ? [r.fatal] : r.results.filter(x => !x.ok).map(x => x.name);
  console.log((f.length ? "trượt " : "LỌT   ") + n + " → " + f.join("; "));
  if (!f.length) fail++;
}
// Số trong phần chữ: chạy lại mô hình bằng lời giải
const M = new Function(sol + "\nreturn {readLatest, idAt, bucketOf, BUCKET_MS};")();
const NOW = Date.UTC(2026, 11, 20), cur = M.bucketOf(M.idAt(NOW));
const mk = (bk, k) => ((BigInt(bk) * M.BUCKET_MS + 1000n + BigInt(k)) << 22n);
async function count(data, floor, empty) {
  let q = 0;
  const query = async (bk, before, n) => { q++; return (data.get(bk) || []).filter(i => before == null || i < BigInt(before)).sort((x, y) => x < y ? 1 : -1).slice(0, n).map(i => ({ id: String(i) })); };
  const r = await M.readLatest(query, String(mk(floor, 0)), { limit: 50, now: NOW, maxBuckets: 1000, empty });
  return `queries=${q} db=${q * 4}ms returned=${r.messages.length}`;
}
const fill = (bks, per) => new Map(bks.map(([bk, n]) => [bk, Array.from({ length: n ?? per }, (_, k) => mk(bk, k))]));
const R = n => Array.from({ length: n }, (_, i) => [cur - i]);
console.log("thong-bao", await count(fill(R(73), 60), cur - 72, new Set()));
console.log("du-an-cu ", await count(fill(R(73), 3), cur - 72, new Set()));
const club = fill(Array.from({ length: 14 }, (_, i) => [cur - i * 5, i < 12 ? 3 : 2]));
const em = new Set();
console.log("clb-sach ", await count(club, cur - 72, em));
console.log("clb-sach lần 2", await count(club, cur - 72, em));
// gộp: 5.000 request rải đều 1 giây, truy vấn 10 ms
let q = 0, end = -1; for (let i = 0; i < 5000; i++) { const t = i * 0.2; if (t >= end) { q++; end = t + 10; } }
console.log("gộp 1 bản chạy:", q);
process.exit(fail ? 1 : 0);

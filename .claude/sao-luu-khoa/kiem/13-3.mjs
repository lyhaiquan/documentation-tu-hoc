// Kiểm lab bài 13.3: chạy đúng HARNESS của tc-lab.js với phần worker của bài.
import fs from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/13-3.txt", "utf8").replace(/\r/g, "");
const sec = n => src.split(new RegExp("^===(\\w+)\\n", "m")).reduce((a, v, i, l) => (i % 2 && v === n ? l[i + 1] : a), null);
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r/g, "");
const h = lab.slice(lab.indexOf("function HARNESS() {") + 20, lab.indexOf("const bodyOf"));
const harness = h.slice(0, h.lastIndexOf("}"));
function run(code) {
  return new Promise(res => {
    let onmessage;
    const fn = new Function("postMessage", "set", harness.replace("onmessage = async", "const __h = async") + "\n" + sec("worker") + "\nset(__h);");
    fn(res, f => (onmessage = f));
    onmessage({ data: code });
  });
}
const sol = sec("sol"), start = sec("start");
const M = [
  ["nhận chữ hoa", "HEADER = /^([0-9a-f]{2})-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})(-.*)?$/", "HEADER = /^([0-9a-f]{2})-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})(-.*)?$/i"],
  ["nhận version ff", 'version === "ff" || ', ""],
  ["nhận toàn 0", "if (ZERO.test(traceId) || ZERO.test(spanId)) return null;", ""],
  ["chỉ kiểm trace-id toàn 0", " || ZERO.test(spanId)", ""],
  ["version 00 có đuôi", ' || (version === "00" && extra !== undefined)', ""],
  ["từ chối mọi đuôi", '(version === "00" && extra !== undefined)', "(extra !== undefined)"],
  ["cờ === 01", "(parseInt(flags, 16) & 1) === 1", 'flags === "01"'],
  ["parseInt 16 hex", "parseInt(traceId.slice(-13), 16) / 2 ** 52 < ratio", "parseInt(traceId.slice(0, 13), 16) / 2 ** 52 < ratio"],
  ["<= thay <", "/ 2 ** 52 < ratio", "/ 2 ** 52 <= ratio"],
  ["quyết lại ở dịch vụ sau", "parent.spanId, parent.sampled, []", "parent.spanId, sampleByTraceId(parent.traceId, config.ratio), []"],
  ["parent bị bỏ thì ratio", "parent.spanId, parent.sampled, []", "parent.spanId, parent.sampled || sampleByTraceId(parent.traceId, config.ratio), []"],
  ["export cả khi không lấy mẫu", "if (sampled) exportSpan", "exportSpan"],
  ["export hai lần", "if (ended) return;", ""],
  ["không ghi header khi không lấy mẫu", "headers.traceparent = \"00-\"", "if (span.sampled) headers.traceparent = \"00-\""],
  ["chuyển tiếp header đến", "for (const key of Object.keys(headers)) if (isTraceparent(key)) delete headers[key];", "if (Object.keys(headers).some(isTraceparent)) return headers;"],
  ["không xóa header viết hoa", "for (const key of Object.keys(headers)) if (isTraceparent(key)) delete headers[key];", ""],
  ["inject id của cha", "span.traceId + \"-\" + span.spanId", "span.traceId + \"-\" + (span.parentId || span.spanId)"],
  ["extract phân biệt hoa thường", "const key = Object.keys(headers).find(isTraceparent);", 'const key = "traceparent" in headers ? "traceparent" : null;'],
  ["lô lấy tin đầu làm cha", "if (list.length === 1)", "if (list.length >= 1)"],
  ["một tin cũng dùng link", "if (list.length === 1) return startSpan(name, extract(list[0]));", ""],
  ["lô không lọc header hỏng", "list.map(extract).filter(Boolean)", "list.map(h => extract(h) || { traceId: null, spanId: null })"],
  ["lô: every thay some", "found.some(", "found.every("],
  ["lô: chỉ theo ratio", "found.length ? found.some(c => c.sampled) : ", ""],
  ["cộng từng con", "if (b > Math.max(a, edge)) { covered += b - Math.max(a, edge); edge = b; }", "covered += Math.max(0, b - a);"],
  ["edge = b luôn", "if (b > Math.max(a, edge)) { covered += b - Math.max(a, edge); edge = b; }", "covered += Math.max(0, b - Math.max(a, edge)); edge = b;"],
  ["không cắt theo cha", "[Math.max(c.start, s.start), Math.min(c.start + c.duration, end)]", "[c.start, c.start + c.duration]"],
  ["không sort", ".sort((a, b) => a[0] - b[0]);", ";"],
  ["không khử trùng", "if (!byId.has(s.spanId)) byId.set(s.spanId, s);", "byId.set(s.spanId + (byId.has(s.spanId) ? \"#\" : \"\"), s);"],
  ["trùng: bản sau thắng", "if (!byId.has(s.spanId)) byId.set", "byId.set"],
  ["mồ côi bị bỏ", "for (const s of byId.values()) {\n    const end", "for (const s of byId.values()) {\n    if (orphans.includes(s.spanId)) continue;\n    const end"],
  ["start(span) lúc end", "name, start, duration: now() - start", "name, start: now(), duration: now() - start"],
];
let fail = 0;
const ok2 = (a, name) => { if (!sol.includes(a)) { console.log("XX  không thấy đoạn:", name); fail++; } };
const show = async (label, code, want) => {
  const r = await run(code);
  if (r.fatal) { console.log(label, "FATAL", r.fatal); fail++; return; }
  const bad = r.results.filter(x => !x.ok);
  const good = want === "pass" ? !bad.length : bad.length > 0;
  if (!good) fail++;
  console.log(good ? "OK " : "XX ", label, "trượt", bad.length + "/" + r.results.length, bad.slice(0, 2).map(x => "| " + x.name + (want === "pass" ? ": " + x.msg : "")).join(" "));
};
await show("lời giải", sol, "pass");
await show("code ban đầu", start, "fail");
// bản đúng nhưng viết khác: phải qua hết
const alt = [
  ["link đổi thứ tự khóa", "({ traceId: c.traceId, spanId: c.spanId })", "({ spanId: c.spanId, traceId: c.traceId })"],
  ["link giữ cả context", "found.map(c => ({ traceId: c.traceId, spanId: c.spanId }))", "found"],
  ["extract trả null hẳn", "return key ? parseTraceparent(headers[key]) : null;", "if (!key) return null;\n  return parseTraceparent(headers[key]);"],
  ["parse bằng split", "const m = typeof value === \"string\" && HEADER.exec(value);", "const m = typeof value === \"string\" ? value.match(HEADER) : null;"],
];
for (const [name, a, b] of alt) { ok2(a, name); await show("đúng khác: " + name, sol.replace(a, () => b), "pass"); }
for (const [name, a, b] of M) {
  if (!sol.includes(a)) { console.log("XX  không thấy đoạn để cài lỗi:", name); fail++; continue; }
  await show(name, sol.replace(a, () => b), "fail");
}
// Số trong bài: tính lại từ cùng một bộ span
const T = { A:[0,1200], B:[10,1190], C:[20,1180], D:[40,140], E:[40,240], F:[260,760], G:[860,1100], H:[1110,1150] };
const d = k => T[k][1] - T[k][0];
const sum = d("D")+d("E")+d("F")+d("G")+d("H");
console.log("tổng con", sum, "| tự thân sai", d("C")-sum, "| đúng", d("C")-(200+d("F")+d("G")+d("H")), "| thanh toán", d("F")+(T.G[0]-T.F[1])+d("G"), "| chờ hàng", 9410-1410);
console.log("TB/ngày", 2000*14*500*86400/1e12, "| MB giữ", 2000*14*30*500/1e6);
// Animation: chạy draw với g giả, đo chữ ở khung hẹp (19,5 đơn vị; 10,7 thường, 11,3 đậm, 11,7 mono)
let cfg;
new Function("TC", "T", sec("anim"))({ stepper: o => (cfg = o) }, (t, c) => [t, c]);
for (const [mi, M] of cfg.modes.entries()) for (const [i, S] of M.steps.entries()) {
  const texts = [], at = `chế độ ${mi} bước ${i + 1}`, out = [];
  if (!S.term?.length) out.push("thiếu term");
  const wid = (s, bold, mono) => String(s).length * (mono ? 11.7 : bold ? 11.3 : 10.7);
  const add = (s, x, y, an, bold, mono) => { const w = wid(s, bold, mono), l = an === "middle" ? x - w / 2 : an === "end" ? x - w : x; texts.push({ s, l, r: l + w, y }); if (l < 3 || l + w > 897) out.push("tràn khung: " + s); };
  const g = {
    text: (x, y, s, o = {}) => add(s, x, y, o.anchor, o.weight >= 600, o.mono),
    box: (x, y, w, h, o = {}) => {
      if (x < 3 || x + w > 897) out.push("ô sát mép " + o.title);
      for (const [t, dy, b] of o.title && o.sub ? [[o.title, -(o.mono ? 8 : 6), 1], [o.sub, 20, 0]] : o.title ? [[o.title, 6, 1]] : []) {
        add(t, o.center ? x + w / 2 : x + 14, y + h / 2 + dy, o.center ? "middle" : "start", b, o.mono);
        if (wid(t, b, o.mono) > w - 4) out.push(`chữ quá ô (${Math.round(wid(t, b, o.mono))}>${w}): ${t}`);
      }
      if (o.title && o.sub && h < 56) out.push("ô thấp " + o.title);
    },
    line() {}, arrow() {}, dot() {},
  };
  cfg.draw(g, S, M, i, mi);
  for (let a = 0; a < texts.length; a++) for (let b = a + 1; b < texts.length; b++) {
    const p = texts[a], q = texts[b];
    if (Math.abs(p.y - q.y) < (Math.abs(p.y - q.y) === 26 || Math.abs(p.y - q.y) === 28 ? 0 : 30) && p.l < q.r && q.l < p.r) out.push(`đè: "${p.s}" / "${q.s}"`);
  }
  if (out.length) { fail++; console.log(at, out); }
}
console.log(fail ? "CÒN " + fail + " LỖI" : "TẤT CẢ ĐẠT");
process.exit(fail ? 1 : 0);

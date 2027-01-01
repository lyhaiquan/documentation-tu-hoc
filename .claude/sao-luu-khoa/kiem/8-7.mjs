// Kiểm bài 8.7: đọc start/sol/worker từ HTML ĐÃ DỰNG (kiểm luôn phần thoát ký tự), chạy lời giải và các bản sai; vẽ thử mọi bước animation.
import fs from "node:fs";
import vm from "node:vm";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const html = fs.readFileSync(KH + "/bai/8-7-cdn.html", "utf8");
const labJs = html.slice(html.indexOf("/* ---------- LAB"), html.lastIndexOf("</script>"));
let opt; vm.runInNewContext(labJs, { TC: { mountLab: o => { opt = o; } } });
const lib = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const body = f => { const s = f.toString(); return s.slice(s.indexOf("{") + 1, s.lastIndexOf("}")); };
const harness = lib.slice(lib.indexOf("function HARNESS()"), lib.indexOf("const bodyOf"));
const src = body(vm.runInNewContext("(" + harness.trim() + ")")) + "\n" + body(opt.worker);
function run(code) {
  return new Promise(res => {
    const ctx = { MessageChannel, setTimeout, URL, URLSearchParams, console };
    ctx.postMessage = d => { if (d.fatal || d.results) { res(d); ctx.chan && ctx.chan(); } };
    const made = [];
    ctx.MessageChannel = class extends MessageChannel { constructor() { super(); made.push(this); } };
    ctx.chan = () => made.forEach(c => { c.port1.close(); c.port2.close(); });
    vm.createContext(ctx); vm.runInContext(src, ctx); ctx.onmessage({ data: code });
  });
}
const fails = r => r.fatal ? [r.fatal] : r.results.map((x, i) => x.ok ? null : i + 1).filter(Boolean);
const sol = opt.solution;
const M = [
  ["khóa bỏ cả query", 'u.pathname + "?" + u.searchParams;', 'u.pathname;'],
  ["không sắp query", "u.searchParams.sort();", ""],
  ["không bỏ tham số quảng cáo", "if (TRACKING.test(name))", "if (false)"],
  ["khóa không có tên miền", "return u.host + u.pathname", "return u.pathname"],
  ["bỏ qua Vary", "const matches = e => variantOf(req, e.vary) === e.variant;", "const matches = e => true;"],
  ["Vary nối chuỗi không phân cách", 'JSON.stringify(vary.map(name => req.headers[name] ?? ""))', 'vary.map(name => req.headers[name] ?? "").join("")'],
  ["không kiểm private", "d.private || ", ""],
  ["không kiểm Set-Cookie", 'h["set-cookie"] || ', ""],
  ["không kiểm Authorization", "if (req.headers.authorization &&", "if (false &&"],
  ["chỉ thị phân biệt hoa thường", "value.toLowerCase().split", "value.split"],
  ["s-maxage dùng || trên số", 'const ttl = d["s-maxage"] ?? d["max-age"];', 'const ttl = Number(d["s-maxage"]) || d["max-age"];'],
  ["max-age trước s-maxage", 'd["s-maxage"] ?? d["max-age"]', 'd["max-age"] ?? d["s-maxage"]'],
  ["no-cache coi như còn mới", 'if (d["no-cache"]) return 0;', ""],
  ["còn mới dùng <=", "age < old.ttl", "age <= old.ttl"],
  ["bỏ qua Age", "age0: Number(res.headers.age || 0)", "age0: 0"],
  ["HIT không cập nhật age", "age: String(Math.floor(age))", 'age: "0"'],
  ["304 không tính lại tuổi", 'headers: { ...old.headers, age: "0", ...res.headers } };', 'headers: { ...old.headers, ...res.headers } };\n        old.keep = true;'],
  ["304 cất lại storedAt cũ", "storedAt: now() });", "storedAt: cache === \"REVALIDATED\" ? old.storedAt : now() });"],
  ["không bỏ bản cũ khi thành private", "const rest = (pages.get(key) || []).filter(e => !matches(e));\n        const ttl = ttlOf(req, res);", "const ttl = ttlOf(req, res);\n        const rest = (pages.get(key) || []).filter(e => ttl === null || !matches(e));"],
  ["nhãn so theo chuỗi con", "!e.tags.includes(tag)", '!e.tags.join(" ").includes(tag)'],
  ["purge chỉ xóa một biến thể", "list.filter(e => !e.tags.includes(tag))", "list.filter((e, i) => i !== list.findIndex(x => x.tags.includes(tag)))"],
  ["không chặn request đang bay", "res.status === 200 && !stale", "res.status === 200"],
  ["chỉ chặn theo nhãn", '["url:" + key, ...tags', "[...tags"],
  ["chặn mãi sau mọi lần purge", "purged.get(m) > started", "purged.has(m)"],
  ["mốc ghi sau khi origin trả", "const stale = marks.some(m => purged.get(m) > started);", "const late = ++seq; const stale = marks.some(m => purged.get(m) > late);"],
  ["purge bất kỳ chặn mọi request", "const stale = marks.some(m => purged.get(m) > started);", "const stale = [...purged.values()].some(v => v > started);"],
  ["304 dùng bản đang còn trong kho", "body: old.body, headers", "body: (pages.get(key) || []).find(matches)?.body, headers"],
  ["bỏ qua header của 304", 'headers: { ...old.headers, age: "0", ...res.headers } };', 'headers: { ...old.headers, age: "0" } };'],
  ["response không cất được xóa mọi biến thể", "const ttl = ttlOf(req, res);\n", "const ttl = ttlOf(req, res);\n        if (ttl === null) rest.length = 0;\n"],
  ["cất cả POST", 'if (req.method !== "GET") return', 'if (req.method !== "GET" && req.method !== "POST") return'],
];
let bad = 0;
const a = fails(await run(sol)), b = fails(await run(opt.start));
console.log("lời giải trượt:", a, "| ban đầu trượt:", b.join(","), "/", opt.ntests);
if (a.length || !b.length) bad++;
for (const [name, from, to] of M) {
  if (!sol.includes(from)) { console.log("KHÔNG TÌM THẤY:", name); bad++; continue; }
  const f = fails(await run(sol.replace(from, to)));
  console.log((f.length ? "  trượt " : "  LỌT  ") + name + ": " + f.join(","));
  if (!f.length) bad++;
}
// --- vẽ thử animation: ước lượng bề rộng chữ ở khung hẹp (19,5 đơn vị) ---
const animJs = html.slice(html.indexOf("/* ---------- animation"), html.indexOf("</script>", html.indexOf("/* ---------- animation")));
let st; vm.runInNewContext(animJs, { TC: { stepper: o => { st = o; } } });
const w = (s, k) => [...s].length * k;
for (const m of st.modes) m.steps.forEach((S, i) => {
  const boxes = [], texts = [];
  const text = (s, x, y, anchor, k) => { const W = w(s, k), x0 = anchor === "middle" ? x - W / 2 : anchor === "end" ? x - W : x; texts.push({ s, x0, x1: x0 + W, y }); if (x0 < 0 || x0 + W > 900) console.log("TRÀN KHUNG", m.name, i + 1, s), bad++; };
  const g = {
    box(x, y, bw, h, o) { boxes.push({ x, y, bw, h }); if (o.title && w(o.title, 11.3) > bw - 4) console.log("TRÀN Ô", m.name, i + 1, o.title), bad++; if (o.sub && w(o.sub, 10.7) > bw - 4) console.log("TRÀN Ô", m.name, i + 1, o.sub), bad++; },
    text(x, y, s, o = {}) { text(s, x, y, o.anchor, 11.3); },
    line() {}, dot() {},
    arrow(p, q, label) { if (Math.abs(p[0] - q[0]) < 1) console.log("MŨI TÊN DỌC/0", m.name, i + 1, label); if (label) { if (w(label, 11.3) > Math.abs(p[0] - q[0])) console.log("NHÃN DÀI HƠN MŨI TÊN", m.name, i + 1, label, Math.abs(p[0] - q[0])), bad++; text(label, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 10, "middle", 11.3); } },
  };
  st.draw(g, S, m, i);
  for (let p = 0; p < texts.length; p++) for (let q = p + 1; q < texts.length; q++) { const A = texts[p], B = texts[q]; if (Math.abs(A.y - B.y) < 20 && A.x0 < B.x1 && B.x0 < A.x1) console.log("CHỮ ĐÈ", m.name, i + 1, A.s, "|", B.s), bad++; }
  for (const t of texts) for (const c of boxes) if (t.y > c.y - 4 && t.y - 18 < c.y + c.h && t.x0 < c.x + c.bw && t.x1 > c.x) console.log("CHỮ ĐÈ Ô", m.name, i + 1, t.s), bad++;
});
console.log(bad ? "CÒN " + bad + " VẤN ĐỀ" : "ĐẠT (" + M.length + " bản sai, " + st.modes.length + " chế độ, " + st.modes.reduce((n, m) => n + m.steps.length, 0) + " bước)");
process.exit(bad ? 1 : 0);

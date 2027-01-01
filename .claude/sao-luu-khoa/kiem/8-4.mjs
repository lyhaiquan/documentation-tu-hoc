// Kiểm bài 8.4: lấy code và bộ kiểm từ trang ĐÃ DỰNG, chạy trong node.
import fs from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/8-4-hot-key.html", "utf8").replace(/\r\n/g, "\n");
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const bodyOf = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const harness = bodyOf(lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf")).trim());
const lit = name => { const m = page.match(new RegExp("const " + name + " = (`(?:\\\\[\\s\\S]|[^`\\\\])*`);")); return eval(m[1]); };
const START = lit("LAB_START"), SOL = lit("LAB_SOL");
const W0 = page.indexOf("worker: function () {");
const worker = page.slice(W0 + "worker: function () {".length, page.indexOf("\n  },\n});", W0));
const ntests = +page.match(/ntests: (\d+)/)[1];

function run(code) {
  return new Promise((res, rej) => {
    let done;
    const post = d => res(d);
    const fn = new Function("postMessage", "let onmessage;\n" + harness + "\n" + worker + "\n;return onmessage;");
    fn(post)({ data: code }).catch(rej);
  });
}
const show = d => d.fatal ? d.fatal : d.results.filter(r => !r.ok).map(r => r.name + " [" + r.msg + "]");

const bad = [
  ["key mới đếm từ 1 (không min+1)", "count: min + 1, err: min", "count: 1, err: 0"],
  ["đẩy ô cũ nhất thay vì nhỏ nhất", "for (const [name, x] of slots) if (x.count < min) { min = x.count; victim = name; }", "victim = slots.keys().next().value; min = slots.get(victim).count;"],
  ["bỏ qua err khi so ngưỡng", "return s.count - s.err;", "return s.count;"],
  ["đếm không giới hạn k", "else if (slots.size < k)", "else if (true)"],
  ["err = 0 khi thế chỗ", "count: min + 1, err: min", "count: min + 1, err: 0"],
  ["không reset theo cửa sổ", "counter.reset();", ""],
  ["không có holdMs (nóng chỉ trong cửa sổ)", "if (counter.add(key) >= opt.threshold) hot.set(key, now + opt.holdMs);", "if (counter.add(key) >= opt.threshold) hot.set(key, now + 1); else hot.delete(key);"],
  ["hot không bao giờ hết", "if (!(now < hot.get(key)))", "if (!hot.has(key))", "for (const [name, until] of hot) if (now >= until) { hot.delete(name); local.delete(name); }", ""],
  ["chỉ đếm khi không có bản tại chỗ", "if (counter.add(key) >= opt.threshold)", "const c0 = local.get(key); if (!(c0 && now < c0.until) && counter.add(key) >= opt.threshold)"],
  ["cache mọi key", "if (!(now < hot.get(key))) return opt.fetch(key, 0);", ""],
  ["null coi như chưa có", "if (entry && now < entry.until)", "if (entry && entry.value != null && now < entry.until)"],
  ["không gộp miss", "if (!inflight.has(key)) {", "if (true) {"],
  ["lỗi kẹt trong inflight", ".finally(() => inflight.delete(key)));", ".then(v => { inflight.delete(key); return v; }));"],
  ["TTL tính từ lúc nhận", "until: now + opt.ttlMs", "until: opt.now() + opt.ttlMs"],
  ["đọc lại thì gia hạn", "if (entry && now < entry.until) return entry.value;", "if (entry && now < entry.until) { entry.until = now + opt.ttlMs; return entry.value; }"],
  ["bản tại chỗ không hết hạn", "if (entry && now < entry.until)", "if (entry)"],
  ["noLocal vẫn cache", "if (opt.noLocal(key)) return", "if (false) return"],
  ["bỏ master khi xoay vòng", "turn++ % (opt.replicas + 1)", "1 + turn++ % opt.replicas"],
  ["reset() không làm gì", "reset() { slots.clear(); }", "reset() {}"],
  ["ngưỡng dùng > thay vì >=", ">= opt.threshold", "> opt.threshold"],
  ["inflight dùng một khóa chung", "!inflight.has(key)", "!inflight.has(0)", "inflight.set(key,", "inflight.set(0,", "inflight.delete(key)", "inflight.delete(0)", "return inflight.get(key);", "return inflight.get(0);"],
  ["local dùng một khóa chung", "local.get(key)", "local.get(0)", "local.set(key,", "local.set(0,"],
  ["không gỡ key đã nguội", "for (const [name, until] of hot) if (now >= until) { hot.delete(name); local.delete(name); }", ""],
  ["chỉ gỡ hot, quên local", "{ hot.delete(name); local.delete(name); }", "hot.delete(name);"],
  ["chỉ gia hạn hot khi chưa nóng", "hot.set(key, now + opt.holdMs);", "{ if (!hot.has(key)) hot.set(key, now + opt.holdMs); }"],
];

let fail = false;
const s = await run(SOL);
console.log("LỜI GIẢI:", s.fatal || s.results.filter(r => r.ok).length + "/" + s.results.length, show(s));
s.results.forEach(r => r.meta && console.log("   ", r.name, "→", r.meta));
if (s.results.length !== ntests || s.results.some(r => !r.ok)) fail = true;
const a = await run(START);
console.log("CODE BAN ĐẦU:", a.fatal || a.results.filter(r => r.ok).length + "/" + a.results.length);
if (!a.fatal && a.results.every(r => r.ok)) fail = true;
for (const [name, ...pairs] of bad) {
  let code = SOL;
  for (let i = 0; i < pairs.length; i += 2) { if (!code.includes(pairs[i])) { console.log("KHÔNG TÌM THẤY:", name, pairs[i]); fail = true; } code = code.replace(pairs[i], () => pairs[i + 1]); }
  const d = await run(code);
  const f = d.fatal ? [d.fatal] : d.results.filter(r => !r.ok).map(r => r.name);
  console.log((f.length ? "trượt " : "LỌT   ") + name + ": " + f.join("; "));
  if (!f.length) fail = true;
}

/* ---- ước lượng chữ trong animation ở khung hẹp ---- */
const anim = page.slice(page.indexOf("/* ---------- animation ---------- */"), page.indexOf("/* ---------- LAB ---------- */")).replace(/<\/script>[\s\S]*$/, "");
let opt; new Function("TC", anim)({ stepper: o => (opt = o) });
const issues = [];
opt.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const texts = [], where = M.name + " b" + (i + 1);
  const width = (t, o) => [...t].length * (o.mono ? 11.7 : (o.weight || 0) >= 600 ? 11.3 : 10.7);
  const add = (t, x, y, anchor, o) => { if (!t) return; const w = width(t, o), l = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x; if (l < 0 || l + w > opt.vb[0]) issues.push(where + " tràn khung: " + t); texts.push({ t, l, r: l + w, top: y - 15, bot: y + 4 }); };
  const g = { c: n => n, line() {}, dot() {},
    text: (x, y, t, o = {}) => add(t, x, y, o.anchor, o),
    box: (x, y, w, h, o = {}) => { if (y < 0 || y + h > opt.vb[1]) issues.push(where + " ô ngoài khung " + o.title);
      for (const [t, dy, wt] of o.sub ? [[o.title, -6, 700], [o.sub, 20, 400]] : [[o.title, 6, 600]]) if (t) { if (width(t, { ...o, weight: wt }) > w - 4) issues.push(where + " chữ rộng hơn ô: " + t + " (" + Math.round(width(t, { ...o, weight: wt })) + ">" + w + ")"); add(t, x + w / 2, y + h / 2 + dy, "middle", { ...o, weight: wt }); } },
    arrow() {} };
  opt.draw(g, S, M, i, m);
  for (let a = 0; a < texts.length; a++) for (let b = a + 1; b < texts.length; b++) { const p = texts[a], q = texts[b]; if (p.l < q.r && q.l < p.r && p.top < q.bot && q.top < p.bot) issues.push(where + " đè chữ: '" + p.t + "' / '" + q.t + "'"); }
}));
console.log("ANIMATION:", issues.length ? issues : "không thấy chữ tràn/đè (ước lượng)");
console.log(fail ? "CÓ LỖI" : "ĐẠT");
process.exit(fail ? 1 : 0);

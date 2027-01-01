import fs from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/9-7-job-dinh-ky.html", "utf8").replace(/\r\n/g, "\n");
const lit = n => new Function("return `" + page.match(new RegExp("const " + n + " = `((?:\\\\[\\s\\S]|[^\\\\`])*)`;"))[1] + "`")();
const START = lit("LAB_START"), SOL = lit("LAB_SOL");

const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const h0 = lab.indexOf("function HARNESS()"), h1 = lab.indexOf("const bodyOf");
const HARNESS = new Function(lab.slice(h0, h1) + "; return HARNESS;")();
const w0 = page.indexOf("worker: function () {"), w1 = page.indexOf("\n  },\n});", w0);
const bodyOf = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const SRC = bodyOf(HARNESS.toString()) + "\n" + page.slice(w0 + "worker: function () {".length, w1);

function run(code) {
  return new Promise(res => {
    const api = new Function("postMessage", "var onmessage;\n" + SRC + "\nreturn onmessage;")(res);
    api({ data: code });
  });
}
const sub = (src, a, b) => { if (!src.includes(a)) throw new Error("không thấy đoạn: " + a); return src.replace(a, b); };
const S = (...pairs) => pairs.reduce((s, [a, b]) => sub(s, a, b), SOL);
const FENCE = "if (t.get(run.slot).fence !== run.fence) return false;";
const LEASE = "if (r.leaseUntil > t.now()) return null;";

const bad = {
  "1 không kiểm fence khi ghi": S([FENCE, ""]),
  "2 chỉ kiểm status done": S([FENCE, 'if (t.get(run.slot).status === "done") return false;']),
  "3 không gia hạn lease": S(["leaseUntil: t.now() + TTL,\n        status", "status"]),
  "4 slot theo đồng hồ máy": S(["recent(t.now()).forEach", "recent(m.now()).forEach"], ["of recent(t.now()))", "of recent(m.now()))"]),
  "4b chỉ schedule theo giờ máy": S(["recent(t.now()).forEach", "recent(m.now()).forEach"]),
  "5 lease theo đồng hồ máy": S([LEASE, "if (r.leaseUntil > m.now()) return null;"], ["owner: m.name, leaseUntil: t.now() + TTL", "owner: m.name, leaseUntil: m.now() + TTL"], ["leaseUntil: t.now() + TTL,\n        status", "leaseUntil: m.now() + TTL,\n        status"]),
  "6 fence không tăng": S(["const fence = r.fence + 1;", "const fence = r.fence;"]),
  "7 lease hết hạn không nhận lại": S([LEASE, "if (r.owner) return null;"]),
  "8 làm lại từ lô 0": S(["cursor: r.cursor };", "cursor: 0 };"]),
  "9 không chạy bù (chỉ lượt hiện tại)": S(["current - (KEEP - 1) * PERIOD", "current"]),
  "10 chạy bù không trần": S(["current - (KEEP - 1) * PERIOD", "0"]),
  "11 lượt cũ đang giữ thì làm lượt sau": S([LEASE, "if (r.leaseUntil > t.now()) continue;"]),
  "12 mới nhất trước": S(["return slots;", "return slots.reverse();"]),
  "13 slot không làm tròn": S(["const current = Math.floor(now / PERIOD) * PERIOD;", "const current = now;"]),
  "14 kiểm fence ở transaction riêng": S([FENCE, ""], ["const mine = await db.tx(t => {", "if (!await db.tx(t => t.get(run.slot).fence === run.fence)) return;\n    const mine = await db.tx(t => {"]),
  "15 trừ tiền và cursor ở hai transaction": S(["t.charge(run.slot, b);\n", ""], ["if (!mine) return;", "if (!mine) return;\n    await db.tx(t => t.charge(run.slot, b));"]),
  "16 cursor trước, trừ sau (hai tx)": S(["t.charge(run.slot, b);\n", ""], ["const mine = await db.tx(t => {", "const mine = await db.tx(t => {"], ["if (!mine) return;", "if (!mine) return;\n    await db.tx(t => { if (t.get(run.slot).fence === run.fence) t.charge(run.slot, b); });"]),
  "17 đánh done sớm một lô": S(['status: b + 1 === BATCHES ? "done"', 'status: b + 2 >= BATCHES ? "done"']),
  "18 bỏ qua lease (ai cũng nhận)": S([LEASE, ""]),
  "19 nhận hai transaction (đọc rồi ghi)": S(["const run = await db.tx(t => {", "const seen = await db.tx(t => recent(t.now()).map(s => t.get(s)).find(r => r && r.status !== \"done\" && r.leaseUntil <= t.now()));\n  const run = seen && await db.tx(t => {"], ["for (const slot of recent(t.now())) {", "for (const slot of [seen.slot]) {"], ["if (!r || r.status === \"done\") continue;", ""], [LEASE, ""], ["const fence = r.fence + 1;", "const fence = seen.fence + 1;"]),
  "20 cờ trong bộ nhớ thay vì lease": "const did = new Set();\n" + S([LEASE, "if (did.has(slot)) continue; did.add(slot);"]),
};
bad["21 so tên máy thay fence"] = S([FENCE, "if (t.get(run.slot).owner !== m.name) return false;"]);
bad["3b không gia hạn lease, không ghi owner"] = bad["3 không gia hạn lease"].replace("owner: m.name, ", "");
bad["5b lease theo giờ máy, không ghi owner"] = bad["5 lease theo đồng hồ máy"].replace("owner: m.name, ", "");
if (bad["3b không gia hạn lease, không ghi owner"].includes("owner: m.name") || bad["5b lease theo giờ máy, không ghi owner"].includes("owner: m.name")) throw new Error("chưa bỏ được owner");
// bản đúng viết kiểu khác: so cursor thay vì fence
const alt = {
  "so cursor (CAS) thay fence": S([FENCE, 'if (t.get(run.slot).cursor !== b) return false;']),
};

let failed = 0;
const t0 = Date.now();
for (const [name, code, want] of [["LỜI GIẢI", SOL, true], ["CODE BAN ĐẦU", START, false], ...Object.entries(bad).map(([n, c]) => [n, c, false]), ...Object.entries(alt).map(([n, c]) => [n, c, null])]) {
  const t = Date.now(), r = await run(code);
  if (r.fatal) { console.log(name, "FATAL", r.fatal); failed++; continue; }
  const f = r.results.map((x, i) => x.ok ? null : i + 1).filter(Boolean);
  const okk = want === null || (want ? f.length === 0 : f.length > 0);
  if (!okk) failed++;
  console.log((okk ? "  " : "!!"), name, "qua", r.results.length - f.length + "/" + r.results.length, f.length ? "trượt " + f.join(",") : "", Date.now() - t + "ms");
  if (want !== false && f.length) r.results.filter(x => !x.ok).forEach(x => console.log("      ", x.name, "|", x.msg));
  if (name === "CODE BAN ĐẦU") r.results.filter(x => !x.ok).slice(0, 3).forEach(x => console.log("      ", x.name, "|", x.msg));
}

/* animation: chạy mọi bước với g giả, kiểm ô nằm trong khung và độ dài chữ ở cỡ khung hẹp */
const script = page.match(/\/\* -+ animation -+ \*\/([\s\S]*?)<\/script>/)[1];
let opt; new Function("TC", "document", script)({ stepper: o => opt = o }, {});
const issues = [];
let steps = 0;
for (const M of opt.modes) M.steps.forEach((st, i) => {
  steps++;
  const at = `${M.name} b${i + 1}`;
  const g = {
    box(x, y, w, h, o) {
      if (x < 3 || x + w > 897 || y < 0 || y + h > opt.vb[1]) issues.push(at + " ô ra ngoài " + o.title);
      if (o.title && o.title.length * 11.3 > w - 4) issues.push(at + " title dài: " + o.title);
      if (o.sub && o.sub.length * 10.7 > w - 4) issues.push(at + " sub dài: " + o.sub);
    },
    text(x, y, s, o = {}) { const w = s.length * (o.mono ? 11.7 : 11.3); const l = o.anchor === "middle" ? x - w / 2 : x; if (l < 0 || l + w > 900) issues.push(at + " chữ tràn: " + s); },
    arrow(a, b, lab) { if (lab.length > 4) issues.push(at + " nhãn mũi tên dài " + lab); },
    line() {}, dot() {},
  };
  opt.draw(g, st, M, i);
  if (!st.n) issues.push(at + " thiếu n");
});
console.log("animation:", opt.modes.length, "chế độ,", steps, "bước, lỗi:", issues);
console.log("sai kỳ vọng:", failed, "| tổng", Date.now() - t0, "ms");
process.exit(failed || issues.length ? 1 : 0);

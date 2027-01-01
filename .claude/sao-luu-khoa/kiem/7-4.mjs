// node 7-4.mjs : chạy bộ kiểm của bài 7.4 trên lời giải, code ban đầu, các bản sai và bản đúng khác
import fs from "fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/7-4.txt", "utf8").replace(/\r/g, "");
const parts = src.split(/^===(\w+)\n/m), X = {};
for (let i = 1; i < parts.length; i += 2) X[parts[i]] = parts[i + 1];
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const h = lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf"));
const harness = h.slice(h.indexOf("{") + 1, h.lastIndexOf("}"));
function run(code) {
  return new Promise((res, rej) => {
    const ctx = {};
    const t = setTimeout(() => rej(new Error("treo")), 20000);
    const fn = new Function("postMessage", "MessageChannel", "ctx", "var onmessage;\n" + harness + "\n" + X.worker + "\nctx.go = onmessage;");
    class MC { constructor() { this.port1 = {}; this.port2 = { postMessage: () => setImmediate(() => this.port1.onmessage()) }; } }
    fn(d => { clearTimeout(t); res(d); }, MC, ctx);
    ctx.go({ data: code });
  });
}
const sol = X.sol, sub = (a, b, base = sol) => { if (!base.includes(a)) throw new Error("không thấy đoạn: " + a); return base.replace(a, () => b); };
const DRAIN = "  let ev;\n  while ((ev = await db.nextEvent())) await applyEvent(db, ev);   // 2. áp nốt\n";
const LOCK = "  await db.lockTable();                          // 1. chặn ghi mới\n";
const SWAP = "  await db.swap();                               // 3. đổi tên, mở khóa";
const R = "  const rows = await db.readChunk(after, size, { lock: true });\n";
const INS = "  await db.insertIgnore(rows);                   // chép: không bao giờ đè\n";
const COM = "  await db.commit();                             // ghi xong mới thả khóa\n";
const REP = "  await db.replace(ev.after);                    // binlog mới hơn: được đè";
const PK = "  if (ev.type === \"update\" && ev.before.id !== ev.after.id) await db.remove(ev.before.id);\n";
const bad = {
  "chép bằng INSERT thường": sub("db.insertIgnore(rows)", "db.insert(rows)"),
  "chép REPLACE, không khóa": sub("db.insertIgnore(rows)", "db.replace(rows)", sub(", { lock: true }", "")),
  "chép IGNORE, không khóa": sub(", { lock: true }", ""),
  "thả khóa trước khi ghi": sub(INS + COM, COM + INS),
  "quên commit": sub(COM, ""),
  "áp bằng insertIgnore": sub("db.replace(ev.after)", "db.insertIgnore(ev.after)"),
  "bỏ qua sự kiện delete": sub("return db.remove(ev.before.id);", "return;"),
  "đổi khóa không xóa khóa cũ": sub(PK, ""),
  "xóa nhầm khóa mới khi đổi khóa": sub("await db.remove(ev.before.id);\n  await db.replace", "await db.remove(ev.after.id);\n  await db.replace"),
  "áp ảnh cũ (before)": sub("db.replace(ev.after)", "db.replace(ev.before || ev.after)"),
  "cut-over không áp nốt": sub(DRAIN, ""),
  "áp nốt rồi mới khóa": sub(LOCK + DRAIN, DRAIN + LOCK),
  "không khóa khi cut-over": sub(LOCK, ""),
  "đổi tên rồi mới áp nốt": sub(DRAIN + SWAP, SWAP + "\n" + DRAIN),
  "chỉ áp một sự kiện": sub("while ((ev", "if ((ev"),
  "con trỏ nhảy quá một id": sub("rows[rows.length - 1].id :", "rows[rows.length - 1].id + 1 :"),
  "lô to hơn size": sub("readChunk(after, size,", "readChunk(after, size * 2,"),
  "áp dồn trong copy giữa đọc và ghi, không khóa": sub(INS, "  let e; while ((e = await db.nextEvent())) await applyEvent(db, e);\n" + INS, sub(", { lock: true }", "")),
};
bad["dừng ở khoảng trống id"] = sub("rows.length ? rows[rows.length - 1].id : null", "rows.length && rows[rows.length - 1].id <= after + size * 10 ? rows[rows.length - 1].id : null");
bad["dừng khi lô chỉ còn một dòng"] = sub("rows.length ? rows", "rows.length > 1 ? rows");
bad["IGNORE không khóa, UPDATE áp bằng db.update"] = sub(REP, "  if (ev.type === \"update\" && ev.before.id === ev.after.id) await db.update(ev.after); else await db.replace(ev.after);", sub(", { lock: true }", ""));
const good = {
  "UPDATE bằng db.update (vắng thì thôi)": sub(REP, "  if (ev.type === \"insert\" || ev.before.id !== ev.after.id) await db.replace(ev.after);\n  else await db.update(ev.after);"),
  "INSERT áp bằng insertIgnore": sub(REP, "  if (ev.type === \"insert\") await db.insertIgnore(ev.after); else await db.replace(ev.after);"),
  "chép REPLACE nhưng có khóa": sub("db.insertIgnore(rows)", "db.replace(rows)"),
  "chép từng dòng rồi commit": sub("await db.insertIgnore(rows);", "for (const r of rows) await db.insertIgnore(r);"),
  "dừng khi lô thiếu dòng": sub("rows.length ? rows", "rows.length === size ? rows"),
  "áp nốt trước và sau khi khóa": sub(LOCK, DRAIN.replace("let ev", "let e0").replace(/ev/g, "e0") + LOCK),
};
let fail = 0;
for (const [name, code, want] of [["lời giải", sol, true], ["code ban đầu", X.start, false], ...Object.entries(good).map(([n, c]) => [n, c, true]), ...Object.entries(bad).map(([n, c]) => [n, c, false])]) {
  const t0 = Date.now(), d = await run(code);
  if (d.fatal) { console.log("FATAL", name, d.fatal); fail++; continue; }
  const miss = d.results.filter(r => !r.ok), pass = !miss.length;
  if (pass !== want) fail++;
  console.log((pass === want ? "ok  " : "SAI ") + (want ? "[đúng] " : "[sai]  ") + name + " · " + (d.results.length - miss.length) + "/" + d.results.length + " · " + (Date.now() - t0) + "ms" + (miss.length ? " · " + miss[0].name + ": " + miss[0].msg : ""));
}
console.log(fail ? "CÒN " + fail + " chỗ không như ý" : "Tất cả như ý");
process.exit(fail ? 1 : 0);

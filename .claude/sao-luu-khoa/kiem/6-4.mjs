import fs from "fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const html = fs.readFileSync(KH + "/bai/6-4-vacuum-bloat.html", "utf8").replace(/\r\n/g, "\n");
const get = n => new Function("return `" + html.match(new RegExp("const " + n + " = `([\\s\\S]*?)`;\\n"))[1] + "`")();
const START = get("LAB_START"), SOL = get("LAB_SOL");
const w = html.match(/worker: function \(\) \{\n([\s\S]*?)\n  \},\n\}\);/)[1];
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => { const g = new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(); names.forEach(n => { if (!g[n]) throw new Error("thiếu " + n); }); return g; };
const { makeEnv, TESTS } = new Function("ok", "load", w + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.map((t, i) => { try { t.run(makeEnv(code)); return null; } catch (x) { return { i: i + 1, name: t.name, msg: x.fail || x.message }; } }).filter(Boolean);
const mut = (a, b) => { const s = SOL.replace(a, b); if (s === SOL) throw new Error("mutant không đổi code: " + a); return s; };
const BAD = {
  "start": START,
  "<= thay <": mut("r.xmax < limit", "r.xmax <= limit"),
  "null tính là 0": mut("ids.filter(x => x != null)", "ids"),
  "bỏ backend_xid": mut("ids.push(b.xid, b.xmin)", "ids.push(b.xmin)"),
  "bỏ backend_xmin": mut("ids.push(b.xid, b.xmin)", "ids.push(b.xid)"),
  "xmin ?? xid": mut("ids.push(b.xid, b.xmin)", "ids.push(b.xmin ?? b.xid)"),
  "không lọc db": mut("if (b.db === sys.db) ids", "ids"),
  "prepared không lọc db": mut("if (p.db === sys.db) ids", "ids"),
  "bỏ prepared": mut("ids.push(p.xid)", "0"),
  "bỏ slot": mut("ids.push(s.xmin)", "0"),
  "tính catalogXmin": mut("ids.push(s.xmin)", "ids.push(s.xmin, s.catalogXmin)"),
  "xmax bị hủy coi là xóa": mut("!tx.aborted.includes(r.xmax) && ", ""),
  "xmax đang chạy coi là xóa": mut(" && !tx.running.includes(r.xmax)", ""),
  "insert bị hủy phải chờ mốc": mut("tx.aborted.includes(r.xmin) || ", "(tx.aborted.includes(r.xmin) && r.xmin < limit) || "),
  "notYet đếm mọi xmax": mut("else if (deleted) notYet++", "else if (r.xmax) notYet++"),
  "xóa mọi page trống": mut(/  while \(table\.pages\.length.*pop\(\);/.exec(SOL)[0], "  table.pages = table.pages.filter(p => p.some(Boolean));"),
  "chỉ cắt một page": mut("while (table.pages.length &&", "if (table.pages.length &&"),
  "không cắt": mut("while (table.pages.length &&", "while (false &&"),
  "splice trong page": mut("page[i] = null; removed++;", "page[i] = undefined; removed++;").replace("return { removed, notYet };", "for (const p of table.pages) p.sort((a, b) => !a - !b);\n  return { removed, notYet };"),
  "insert chỉ page cuối": mut("table.pages.findIndex(page => page.includes(null))", "(table.pages.length && table.pages[table.pages.length - 1].includes(null) ? table.pages.length - 1 : -1)"),
  "insert từ cuối lên": mut("table.pages.findIndex(page => page.includes(null))", "table.pages.map(p => p.includes(null)).lastIndexOf(true)"),
};
const s = run(SOL); console.log("lời giải:", s.length ? s : "qua " + TESTS.length + "/" + TESTS.length);
let lot = 0;
for (const [n, c] of Object.entries(BAD)) { const f = run(c); if (!f.length) lot++; console.log(n, "→", f.length ? "trượt " + f.map(x => x.i).join(",") : "LỌT"); }
process.exit(s.length || lot ? 1 : 0);

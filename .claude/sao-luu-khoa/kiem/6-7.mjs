import fs from "fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const html = fs.readFileSync(KH + "/bai/6-7-connection-pool-size.html", "utf8").replace(/\r\n/g, "\n");
const get = n => new Function("return `" + html.match(new RegExp("const " + n + " = `([\\s\\S]*?)`;\\n"))[1] + "`")();
const START = get("LAB_START"), SOL = get("LAB_SOL");
const bodyOf = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r\n/g, "\n");
const harness = bodyOf(lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf")));
const worker = html.match(/worker: function \(\) \{\n([\s\S]*?)\n  \},\n\}\);/)[1];
process.on("unhandledRejection", () => {});
let post;
new Function("postMessage", harness + "\n" + worker)(m => post(m));
const onmsg = globalThis.onmessage;
const run = code => new Promise(res => { post = res; onmsg({ data: code }); })
  .then(d => d.fatal ? [{ i: 0, msg: d.fatal }] : d.results.map((r, i) => ({ ...r, i: i + 1 })).filter(r => !r.ok)).then(f => f);
const mut = (a, b) => { const s = SOL.replace(a, () => b); if (s === SOL) throw new Error("mutant không đổi code: " + a); return s; };
const BAD = {
  "start": START,
  "LIFO": mut("queue.shift()", "queue.pop()"),
  "thừa một kết nối": mut("length: max }", "length: max + 1 }"),
  "không clearTimeout": mut("clearTimeout(timer); ", ""),
  "hết giờ không rời hàng": mut("queue.splice(queue.indexOf(waiter), 1);", ""),
  "release hai lần": mut("if (done) return;", ""),
  "cờ done theo pool": mut("let done = false;", "").replace("const queue = [];", "const queue = []; let done = false;").replace("return { conn, release", "done = false;\n    return { conn, release"),
  "không finally": mut("try { return await fn(l.conn); }\n    finally { l.release(); }", "const v = await fn(l.conn); l.release(); return v;"),
  "return không await": mut("return await fn(l.conn)", "return fn(l.conn)"),
  "chỉ trả khi fn trả promise": mut("try { return await fn(l.conn); }\n    finally { l.release(); }", "return fn(l.conn).finally(() => l.release());"),
  "người mới chen ngang": mut("if (next) next(conn);                  // trao thẳng, người mới không chen được\n      else idle.push(conn);", "idle.push(conn);\n      if (next) setTimeout(() => next(idle.pop()), 0);"),
  "hạn tính cả lúc chạy": mut("const l = await acquire();", "const l = await acquire();\n    let over; const t = new Promise((_, no) => over = setTimeout(() => no(new Error('pool timeout')), timeoutMs));\n    fn = (f => c => Promise.race([f(c), t]).finally(() => clearTimeout(over)))(fn);"),
  "hết giờ không báo timeout": mut('"pool timeout"', '"busy"'),
  "song song": mut(/  const results = \[\];[\s\S]*?await measure\(size\) \}\);[^\n]*/.exec(SOL)[0], "  const results = await Promise.all([...sizes].sort((a, b) => a - b).map(async size => ({ size, rps: await measure(size) })));"),
  "trả đỉnh": mut("results.find(r => r.rps >= best * (1 - tolerance))", "results.find(r => r.rps === best)"),
  "> thay >=": mut("r.rps >= best", "r.rps > best"),
  "không sắp xếp": mut("[...sizes].sort((a, b) => a - b)", "sizes"),
  "sắp xếp tại chỗ": mut("[...sizes].sort", "sizes.sort"),
  "sort theo chữ": mut("sort((a, b) => a - b)", "sort()"),
  "dừng ở lần tụt đầu": mut("results.push({ size, rps: await measure(size) });", "{ const rps = await measure(size); if (results.length && rps < results.at(-1).rps) break; results.push({ size, rps }); }"),
  "rỗng không null": mut("return found ? found.size : null;", "return found?.size;"),
};
const t0 = Date.now(), s = await run(SOL);
console.log("lời giải:", s.length ? s : "qua hết", "·", Date.now() - t0, "ms");
let lot = 0;
for (const [n, c] of Object.entries(BAD)) { const t = Date.now(), f = await run(c); if (!f.length) lot++; console.log(n, "→", f.length ? "trượt " + f.map(x => x.i).join(",") : "LỌT", `(${Date.now() - t} ms)`); }
// số liệu hiển thị dưới bài kiểm
await new Promise(res => { post = d => { d.results.filter(r => r.meta).forEach(r => console.log("meta", r.name, "|", r.meta)); res(); }; new Function("postMessage", harness + "\n" + worker)(m => post(m)); globalThis.onmessage({ data: SOL }); });

/* ---------- animation với g giả: chữ tràn ô, tràn khung, đè nhau ---------- */
const anim = html.split("<script>")[1].split("</script>")[0];
let opt; const TC = { stepper: o => opt = o };
new Function("TC", anim)(TC);
const [W, H] = opt.vb, issues = [];
for (const [mi, M] of opt.modes.entries()) M.steps.forEach((S, si) => {
  const texts = [], tag = M.name + " #" + (si + 1);
  const bad = m => issues.push(tag + ": " + m);
  const tw = (t, o = {}) => String(t).length * (o.mono ? 11.7 : (o.weight >= 600 ? 11.3 : 10.7));
  const addText = (x, y, t, o = {}) => { const w = tw(t, o), x0 = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x; texts.push([x0, y - 14, x0 + w, y + 4, t]); if (x0 < 0 || x0 + w > W || y > H - 2 || y < 14) bad("tràn khung: " + t); };
  const g = {
    text: (x, y, t, o) => addText(x, y, t, o),
    box(x, y, w, h, o = {}) {
      if (x < 0 || y < 0 || x + w > W || y + h > H) bad("ô tràn khung " + (o.title || ""));
      if (o.title && o.sub && h < 56) bad("ô hai dòng thấp: " + o.title);
      for (const [t, k] of [[o.title, o.mono ? 11.7 : 11.3], [o.sub, 10.7]]) if (t && t.length * k > w - 4) bad(`chữ tràn ô (${Math.round(t.length * k)} > ${w - 4}): ${t}`);
    },
    line() {}, dot() {},
    arrow(a, b, label, o = {}) { if (label) addText(o.lx ?? (a[0] + b[0]) / 2, o.ly ?? (a[1] + b[1]) / 2 - 10, label, { anchor: "middle", weight: 700 }); },
  };
  try { opt.draw(g, S, M, si, mi); } catch (e) { bad("lỗi: " + e.message); }
  texts.forEach((a, i) => texts.slice(i + 1).forEach(b => { if (a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]) bad("chữ đè: " + a[4] + " / " + b[4]); }));
  if (!S.n) bad("thiếu lời dẫn");
});
console.log("animation:", opt.modes.length, "chế độ,", opt.modes.reduce((s, m) => s + m.steps.length, 0), "bước,", issues.length ? issues : "0 lỗi");
process.exit(s.length || lot || issues.length ? 1 : 0);

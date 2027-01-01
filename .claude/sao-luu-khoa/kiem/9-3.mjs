// Kiểm bài 9.3: lấy lab từ HTML đã dựng + HARNESS thật của tc-lab.js
import fs from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/9-3-thu-tu-tin-nhan.html", "utf8").replace(/\r\n/g, "\n");
const lib = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r\n/g, "\n");
const bodyOf = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const HARNESS = bodyOf(lib.slice(lib.indexOf("function HARNESS()"), lib.indexOf("const bodyOf")).trimEnd());
const tpl = name => eval("`" + page.match(new RegExp("const " + name + " = `([\\s\\S]*?)`;\\n"))[1] + "`");
const START = tpl("LAB_START"), SOL = tpl("LAB_SOL");
const WORKER = page.slice(page.indexOf("worker: function () {") + "worker: function () {".length, page.lastIndexOf("\n  },\n});"));
process.on("unhandledRejection", () => {});

async function run(code) {
  return new Promise(res => {
    const make = new Function("postMessage", "var onmessage;\n" + HARNESS + "\n" + WORKER + "\nreturn onmessage;");
    make(res)({ data: code });
  });
}
const rep = (a, b) => { if (!SOL.includes(a)) throw new Error("không thấy đoạn: " + a); return SOL.replace(a, () => b); };

const BAD = {
  "code ban đầu": START,
  "song song, không theo khóa": rep("let lane = lanes.get(msg.key);", "const k = msg.offset; let lane = lanes.get(k);").replace("lanes.set(msg.key, lane = []);", "lanes.set(k, lane = []);").replace("ready.push(msg.key);", "ready.push(k);"),
  "tuần tự toàn bộ": rep("running < limit &&", "running < 1 &&"),
  "commit offset lớn nhất đã xong": rep("    advance();\n", "    commit(Math.max(max, item.msg.offset + 1)); max = Math.max(max, item.msg.offset + 1);\n").replace("let running = 0;", "let running = 0, max = 0;"),
  "commit offset+1 mỗi tin": rep("    advance();\n", "    commit(item.msg.offset + 1);\n"),
  "commit offset, quên +1": rep("open.shift().msg.offset + 1", "open.shift().msg.offset"),
  "không giới hạn song song": rep("running < limit &&", ""  ).replace("while ( ready.length)", "while (ready.length)"),
  "giữ chỗ trong lúc chờ tin trước": `function makeConsumer({ handle, commit, limit }) {
    const open = [], tail = new Map(); let running = 0; const q = [];
    const adv = () => { let n = null; while (open.length && open[0].done) n = open.shift().msg.offset + 1; if (n !== null) commit(n); };
    function pump() { while (running < limit && q.length) { const it = q.shift(); running++;
      const p = (tail.get(it.msg.key) || Promise.resolve()).then(async () => { for (;;) { try { await handle(it.msg); break; } catch (e) { await sleep(50); } } it.done = true; running--; adv(); pump(); });
      tail.set(it.msg.key, p); } }
    return msg => { const it = { msg, done: false }; open.push(it); q.push(it); pump(); };
  }`,
  "mốc bằng next++": rep("while (open.length && open[0].done) next = open.shift().msg.offset + 1;", "if (mark === null) mark = open[0].msg.offset; while (open.some(x => x.msg.offset === mark && x.done)) { open.splice(open.findIndex(x => x.msg.offset === mark), 1); next = ++mark; }").replace("let running = 0;", "let running = 0, mark = null;"),
  "chỉ commit khi rảnh hết": rep("if (next !== null) commit(next);", "if (next !== null) last = next; if (!open.length) commit(last);").replace("let running = 0;", "let running = 0, last = 0;"),
  "lỗi thì bỏ qua, chạy tin sau": rep("catch (err) { await sleep(50); }", "catch (err) { break; }"),
  "lỗi thì thử lại đúng một lần": rep("for (;;) {", "for (let a = 0; a < 2; a++) {"),
  "lỗi thì đẩy xuống cuối hàng của khóa": rep("    for (;;) {\n      try { await handle(item.msg); break; }\n      catch (err) { await sleep(50); }          // thử lại tại chỗ, khóa này đứng chờ\n    }\n    running--;",
    "    try { await handle(item.msg); }\n    catch (err) { await sleep(50); running--; lane.push(item); ready.push(key); pump(); return; }\n    running--;"),
};
BAD["không giới hạn song song"] = SOL.replace("running < limit && ", "");
BAD["làn cố định hash % limit"] = SOL.replace("let lane = lanes.get(msg.key);", "const k = [...msg.key].reduce((s, c) => s + c.charCodeAt(0), 0) % limit; let lane = lanes.get(k);").replace("lanes.set(msg.key, lane = []);", "lanes.set(k, lane = []);").replace("ready.push(msg.key);", "ready.push(k);");
BAD["hai khóa chung làn: hash % 64"] = BAD["làn cố định hash % limit"].replace("% limit; let", "% 8; let");
BAD["không xóa làn khi cạn"] = SOL.replace("else lanes.delete(key);", "");
BAD["mốc bắt đầu cứng từ 0"] = SOL.replace("if (next !== null) commit(next);", "if (next !== null) commit(next); else if (!started) commit(0); started = true;").replace("let running = 0;", "let running = 0, started = false;");
BAD["xong là gỡ, commit tin đầu còn mở (rỗng thì thôi)"] = SOL.replace("if (next !== null) commit(next);", "if (open.length && next !== null) commit(open[0].msg.offset);");
BAD["thử lại nhưng nhả khóa trong lúc chờ"] = SOL.replace("catch (err) { await sleep(50); }", "catch (err) { if (lane.length) { const nx = lane.shift(); try { await handle(nx.msg); nx.done = true; advance(); } catch (e) {} } await sleep(50); }");
BAD["commit trước khi handle xong"] = SOL.replace("    running++;\n", "    running++;\n    item.done = true; advance(); item.done = false;\n");

const sol = await run(SOL);
if (sol.fatal) throw new Error(sol.fatal);
console.log("LỜI GIẢI:", sol.results.filter(r => r.ok).length + "/" + sol.results.length);
for (const r of sol.results) console.log("  ", r.ok ? "✓" : "✕", r.name, r.ok ? "" : r.msg, "|", r.meta);
let holes = 0;
for (const [name, code] of Object.entries(BAD)) {
  if (!code || code === SOL) { console.log("!! bản sai không đổi được gì:", name); holes++; continue; }
  const r = await run(code);
  const fails = r.fatal ? [r.fatal] : r.results.map((x, i) => x.ok ? null : i + 1).filter(Boolean);
  if (!fails.length) holes++;
  console.log(fails.length ? "trượt" : "LỌT  ", name, "→ bài", fails.join(","), r.fatal ? "" : "| " + (r.results.find(x => !x.ok)?.msg || "").slice(0, 110));
}
console.log("lỗ hổng:", holes);

/* ---- hai bản ĐÚNG viết khác lời giải: cả hai phải qua hết ---- */
const ADV = `const open = []; const adv = () => { let n = null; while (open.length && open[0].done) n = open.shift().msg.offset + 1; if (n !== null) commit(n); };`;
const ALT = {
  "nhả chỗ trong lúc chờ thử lại": SOL.replace("catch (err) { await sleep(50); }", "catch (err) { running--; pump(); await sleep(50); while (running >= limit) await sleep(1); running++; }"),
  "chuỗi promise theo khóa + semaphore": `function makeConsumer({ handle, commit, limit }) { ${ADV}
    const tail = new Map(), waiters = []; let free = limit;
    const acquire = () => free > 0 ? (free--, Promise.resolve()) : new Promise(r => waiters.push(r));
    const release = () => waiters.length ? waiters.shift()() : free++;
    return msg => { const it = { msg, done: false }; open.push(it);
      tail.set(msg.key, (tail.get(msg.key) || Promise.resolve()).then(async () => {
        await acquire();
        for (;;) { try { await handle(msg); break; } catch (e) { await sleep(50); } }
        release(); it.done = true; adv();
      })); };
  }`,
};
for (const [name, code] of Object.entries(ALT)) {
  const r = await run(code);
  console.log("bản đúng khác:", name, r.fatal || r.results.filter(x => x.ok).length + "/" + r.results.length, (r.results || []).filter(x => !x.ok).map(x => x.name + ": " + x.msg).join(" ; "));
}

/* ---- lịch của chế độ "Hàng con": chạy lời giải thật ---- */
{
  let t = 0; const timers = []; const sleep = ms => new Promise(r => timers.push({ t: t + ms, r }));
  const mk = new Function("sleep", SOL + ";return makeConsumer")(sleep);
  const dur = [60, 20, 20, 20, 30, 10];
  const push = mk({ limit: 2, commit: c => console.log("   t=" + t, "commit", c), handle: async m => { console.log("   t=" + t, "chạy", m.offset); await sleep(dur[m.offset - 100]); console.log("   t=" + t, "xong", m.offset); } });
  ["A", "B", "A", "C", "B", "A"].forEach((key, i) => push({ offset: 100 + i, key }));
  for (;;) { await new Promise(r => setImmediate(r)); if (!timers.length) break; timers.sort((a, b) => a.t - b.t); const x = timers.shift(); t = x.t; x.r(); }
}

/* ---- animation: chạy draw cho mọi chế độ, mọi bước với g giả ---- */
{
  const code = page.split("/* ---------- animation ---------- */")[1].split("</script>")[0];
  let opt; new Function("TC", code)({ stepper: o => (opt = o) });
  const issues = []; const [W, H] = opt.vb;
  opt.modes.forEach((M, m) => M.steps.forEach((S, i) => {
    const boxes = [], texts = [], where = M.name + " bước " + (i + 1);
    const cw = o => o.mono ? 11.7 : (o.weight || 400) >= 600 ? 11.3 : 10.7;
    const g = {
      line() {}, dot() {},
      box(x, y, w, h, o = {}) {
        boxes.push({ x, y, w, h, t: o.title });
        for (const [s, k] of [[o.title, o.mono ? 11.7 : 11.3], [o.sub, 10.7]]) if (s && s.length * k > (o.center ? w - 4 : w - 28)) issues.push(where + ": chữ tràn ô '" + s + "' (" + w + ")");
        if (o.sub && h < 56) issues.push(where + ": ô hai dòng thấp " + o.title);
        if (x < 3 || x + w > W - 3 || y < 0 || y + h > H) issues.push(where + ": ô ra ngoài " + o.title);
      },
      text(x, y, s, o = {}) {
        const wd = String(s).length * cw(o), x0 = o.anchor === "middle" ? x - wd / 2 : o.anchor === "end" ? x - wd : x;
        if (x0 < 0 || x0 + wd > W || y > H) issues.push(where + ": chữ ra ngoài '" + s + "'");
        texts.push({ x: x0, y: y - 15, w: wd, h: 19, t: s });
      },
      arrow(a, b, label) {
        if (!label) return;
        const wd = label.length * 11.3, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - 10;
        if (wd > Math.abs(b[0] - a[0]) - 10) issues.push(where + ": nhãn mũi tên dài '" + label + "'");
        texts.push({ x: mx - wd / 2, y: my - 15, w: wd, h: 19, t: label });
      },
    };
    opt.draw(g, S, M, i, m);
    const hit = (a, b) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
    boxes.forEach((a, k) => boxes.slice(k + 1).forEach(b => hit(a, b) && issues.push(where + ": ô đè ô " + a.t + " / " + b.t)));
    texts.forEach((a, k) => { texts.slice(k + 1).forEach(b => hit(a, b) && issues.push(where + ": chữ đè chữ '" + a.t + "' / '" + b.t + "'")); boxes.forEach(b => hit(a, b) && !(a.x >= b.x && a.x + a.w <= b.x + b.w) && issues.push(where + ": chữ đè ô '" + a.t + "' / " + b.t)); });
  }));
  console.log("animation:", opt.modes.map(m => m.name + " " + m.steps.length).join(", "), "| vấn đề:", issues.length);
  issues.forEach(x => console.log("  ", x));
}
process.exit(0);

// Kiểm lab bài 9.1: nạp HARNESS từ tc-lab.js, START/SOL/worker từ HTML đã dựng.  node 9-1.mjs
import fs from "fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/9-1-at-least-once.html", "utf8").replace(/\r/g, "");
const lib = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const bodyOf = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const harness = bodyOf(lib.slice(lib.indexOf("function HARNESS"), lib.indexOf("const bodyOf")));
const lit = name => { const m = page.match(new RegExp("const " + name + " = `((?:\\\\.|[^`\\\\])*)`;", "s")); return eval("`" + m[1] + "`"); };
const START = lit("LAB_START"), SOL = lit("LAB_SOL");
const w0 = page.indexOf("worker: function () {"), w1 = page.indexOf("\n  },\n});", w0);
const worker = page.slice(w0 + "worker: function () {".length, w1);
let done;
const api = new Function("postMessage", "MessageChannel", "let onmessage;\n" + harness + "\n" + worker + "\nreturn d => onmessage({ data: d });")(m => done(m), MessageChannel);
const run = code => new Promise(r => { done = r; api(code); });

const sub = (a, b) => { if (!SOL.includes(a)) throw new Error("không thấy đoạn: " + a); return SOL.replace(a, () => b); };
const HEAD = "async function handle(msg, { db, mailer, queue }) {\n  const { paymentId, user, amount } = msg.body;\n";
const fn = body => HEAD + body + "\n}";
const TX = `await db.tx(async t => { if (await t.insertOnce(paymentId)) await t.addBalance(user, amount); });`;
const MAIL = `await mailer.send("receipt:" + paymentId, { user, amount });`;
const ACK = `await queue.ack(msg);`;
const bad = {
  "ack trước": fn([ACK, TX, MAIL].join("\n")),
  "không khử trùng": fn(`await db.addBalance(user, amount);\n${MAIL}\n${ACK}`),
  "has rồi cộng rồi mới ghi (ngoài tx)": fn(`if (!(await db.has(paymentId))) { await db.addBalance(user, amount); await db.insertOnce(paymentId); }\n${MAIL}\n${ACK}`),
  "ghi mã trước, tx riêng": fn(`if (await db.insertOnce(paymentId)) await db.addBalance(user, amount);\n${MAIL}\n${ACK}`),
  "cộng trước, ghi mã sau (tx riêng)": fn(`await db.addBalance(user, amount);\nawait db.insertOnce(paymentId);\n${MAIL}\n${ACK}`),
  "t.has rồi cộng, bỏ qua kết quả insert": fn(`await db.tx(async t => { if (await t.has(paymentId)) return; await t.addBalance(user, amount); await t.insertOnce(paymentId); });\n${MAIL}\n${ACK}`),
  "trùng thì return, không ack": fn(`let dup = false;\nawait db.tx(async t => { if (!(await t.insertOnce(paymentId))) { dup = true; return; } await t.addBalance(user, amount); });\nif (dup) return;\n${MAIL}\n${ACK}`),
  "khóa = mã tin": sub("t.insertOnce(paymentId)", "t.insertOnce(msg.id)"),
  "khóa = user + amount": sub("t.insertOnce(paymentId)", 't.insertOnce(user + ":" + amount)'),
  "Set trong bộ nhớ": "const seen = new Set();\n" + fn(`if (!seen.has(paymentId)) { await db.addBalance(user, amount); seen.add(paymentId); }\n${MAIL}\n${ACK}`),
  "nuốt lỗi rồi ack": fn(`try { ${TX}\n${MAIL} } catch (e) {} finally { ${ACK} }`),
  "nuốt lỗi email": fn(`${TX}\ntry { ${MAIL} } catch (e) {}\n${ACK}`),
  "khóa email ngẫu nhiên": sub('"receipt:" + paymentId', '"r" + Math.random()'),
  "khóa email = mã tin": sub('"receipt:" + paymentId', "msg.id"),
  "khóa email = user": sub('"receipt:" + paymentId', '"receipt:" + user'),
  "trùng thì bỏ email": fn(`let fresh = false;\nawait db.tx(async t => { if (await t.insertOnce(paymentId)) { fresh = true; await t.addBalance(user, amount); } });\nif (fresh) ${MAIL}\n${ACK}`),
  "ack trước email": fn([TX, ACK, MAIL].join("\n")),
  "email trong transaction": fn(`await db.tx(async t => { if (await t.insertOnce(paymentId)) await t.addBalance(user, amount); ${MAIL} });\n${ACK}`),
  "cộng ví ngoài tx (autocommit) trong tx": fn(`await db.tx(async t => { if (await t.insertOnce(paymentId)) await db.addBalance(user, amount); });\n${MAIL}\n${ACK}`),
  "cộng rồi ghi trong tx, bỏ kết quả": fn(`await db.tx(async t => { await t.addBalance(user, amount); await t.insertOnce(paymentId); });\n${MAIL}\n${ACK}`),
  "ack trong transaction": fn(`await db.tx(async t => { if (await t.insertOnce(paymentId)) await t.addBalance(user, amount); await queue.ack(msg); });\n${MAIL}`),
  "db.has sớm rồi ack, bỏ email": fn(`if (await db.has(paymentId)) return queue.ack(msg);\n${TX}\n${MAIL}\n${ACK}`),
  "quên await email": fn(`${TX}\nmailer.send("receipt:" + paymentId, { user, amount }).catch(() => {});\n${ACK}`),
  "quên await transaction": sub("await db.tx(", "db.tx("),
};
const good = {
  "lời giải": SOL,
  "cộng trước, trùng thì ném để rollback": fn(`try { await db.tx(async t => { await t.addBalance(user, amount); if (!(await t.insertOnce(paymentId))) throw new Error("DUP"); }); }\ncatch (e) { if (e.message !== "DUP") throw e; }\n${MAIL}\n${ACK}`),
};
let fail = 0;
for (const [name, code, want] of [["code ban đầu", START, false], ...Object.entries(good).map(([n, c]) => [n, c, true]), ...Object.entries(bad).map(([n, c]) => [n, c, false])]) {
  const t0 = Date.now(), r = await run(code);
  if (r.fatal) { console.log("FATAL", name, r.fatal); fail++; continue; }
  const red = r.results.filter(x => !x.ok), pass = !red.length;
  if (pass !== want) fail++;
  console.log((pass === want ? "ok  " : "SAI ") + name + ": qua " + (r.results.length - red.length) + "/" + r.results.length + ` (${Date.now() - t0} ms)` + (red.length ? " · trượt " + r.results.map((x, i) => x.ok ? "" : i + 1).filter(Boolean).join(",") + " · " + red[0].msg : ""));
}

/* animation: vẽ mọi bước của mọi chế độ bằng g giả, kiểm ngoại lệ, chữ ra ngoài khung, chữ đè nhau */
const anim = page.match(/\/\* ---------- animation ---------- \*\/\n([\s\S]*?)<\/script>/)[1];
let opt; new Function("TC", anim)({ stepper: o => opt = o });
for (const M of opt.modes) M.steps.forEach((S, i) => {
  const texts = [];
  const add = (x, y, s, size, anchor, weight) => { const fs_ = Math.max(size, 19.5), w = String(s).length * fs_ * (weight >= 600 ? .58 : .55); const x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x; texts.push({ x0, x1: x0 + w, y0: y - fs_ * .75, y1: y + fs_ * .2, s }); };
  const g = { text: (x, y, s, o = {}) => add(x, y, s, o.size || 16, o.anchor, o.weight || 400), line() {}, dot() {},
    box: (x, y, w, h, o = {}) => o.title && add(o.center ? x + w / 2 : x + 14, y + h / 2 + 6, o.title, o.ts || 16, o.center ? "middle" : "start", 700),
    arrow: (a, b, l, o = {}) => l && add((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10, l, o.size || 15, "middle", 700) };
  opt.draw(g, S, M, i);
  const out = texts.filter(t => t.x0 < 0 || t.x1 > 900 || t.y0 < 0 || t.y1 > 440).map(t => t.s);
  const over = [];
  texts.forEach((a, k) => texts.slice(k + 1).forEach(b => { if (a.x0 < b.x1 - 2 && b.x0 < a.x1 - 2 && a.y0 < b.y1 - 2 && b.y0 < a.y1 - 2) over.push(a.s + " × " + b.s); }));
  if (out.length || over.length) { fail++; console.log("anim", M.name, "bước", i + 1, "ngoài khung:", out, "đè:", over); }
});
console.log("anim: " + opt.modes.length + " chế độ, " + opt.modes.reduce((s, m) => s + m.steps.length, 0) + " bước");
console.log(fail ? "CÒN " + fail + " LỖI" : "TẤT CẢ ĐẠT");
process.exit(fail ? 1 : 0);

// Kiểm lab 6.5: lấy LAB_START, LAB_SOL, worker từ trang đã dựng + HARNESS từ tc-lab.js
import fs from "fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/6-5-muc-co-lap.html", "utf8").replace(/\r\n/g, "\n");
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r\n/g, "\n");
const lit = n => new Function("return `" + page.split("const " + n + " = `")[1].split("`;\n")[0] + "`")();
const START = lit("LAB_START"), SOL = lit("LAB_SOL");
const harness = lab.slice(lab.indexOf("function HARNESS() {") + "function HARNESS() {".length, lab.indexOf("const bodyOf") ).trimEnd().replace(/\}$/, "");
const worker = page.split("worker: function () {")[1].split("\n  },\n});")[0];
const boot = new Function("postMessage", "let onmessage;\n" + harness + "\n" + worker + "\nreturn d => onmessage(d);");
async function run(code) {
  let out; const go = boot(m => out = m);
  await go({ data: code });
  if (out.fatal) return { fatal: out.fatal, failed: ["(nạp lỗi)"], results: [] };
  return { results: out.results, failed: out.results.filter(r => !r.ok).map(r => r.name + " — " + r.msg) };
}
// sửa một đoạn trong lời giải; bắt buộc đoạn đó phải tồn tại
const mut = (...pairs) => pairs.reduce((s, [a, b]) => { if (!s.includes(a)) throw new Error("không thấy: " + a); return s.replace(a, b); }, SOL);
const fn = (name, body) => {   // thay cả một hàm của lời giải
  const i = SOL.indexOf("async function " + name); let j = SOL.indexOf("\nasync function ", i + 10); if (j < 0) j = SOL.length;
  return SOL.slice(0, i) + body + "\n" + SOL.slice(j);
};
const W = (level, body, wrap = true) => fn("withdraw", wrap ? `async function withdraw(db, id, amount) { return runTx(db, "${level}", async tx => { ${body} }); }` : `async function withdraw(db, id, amount) { const tx = db.begin("${level}"); ${body} }`);
const G = (level, body) => fn("goOffCall", `async function goOffCall(db, shiftId, doctor) { return runTx(db, "${level}", async tx => { ${body} }); }`);
const RW = `const w = await tx.get("wallets", id); if (w.balance < amount) return false; await tx.update("wallets", id, { balance: w.balance - amount }); return true;`;
const OFF = `const me = on.find(r => r.doctor === doctor); if (!me || on.length < 2) return false; await tx.update("oncall", me.id, { on: false }); return true;`;
const FIND = `const on = await tx.find("oncall", r => r.shift === shiftId && r.on); `;

const good = {
  "lời giải": SOL,
  "runTx: full jitter như mục ⑥": mut(["await sleep(2 ** attempt);", "await sleep(Math.random() * 10 * 2 ** attempt);"]),
  "rút: FOR UPDATE": W("rc", `const w = await tx.getForUpdate("wallets", id); if (w.balance < amount) return false; await tx.update("wallets", id, { balance: w.balance - amount }); return true;`),
  "rút: version": W("rc", `const w = await tx.get("wallets", id); if (w.balance < amount) return false; const n = await tx.update("wallets", id, { balance: w.balance - amount, version: w.version + 1 }, r => r.version === w.version); if (!n) throw Object.assign(new Error("cũ"), { code: "40001" }); return true;`),
  "rút: rr + thử lại": W("rr", RW),
  "rút: ser + thử lại": W("ser", RW),
  "trực: rc khóa mọi dòng đang trực": G("rc", `const on = await tx.findForUpdate("oncall", r => r.shift === shiftId && r.on); ` + OFF),
  "trực: rc khóa dòng ca": G("rc", `await tx.getForUpdate("shifts", shiftId); ` + FIND + OFF),
  "trực: rr khóa mọi dòng đang trực": G("rr", `const on = await tx.findForUpdate("oncall", r => r.shift === shiftId && r.on); ` + OFF),
};
const bad = {
  "code ban đầu": START,
  "thử lại mọi lỗi": mut(["!retry || attempt >= 5", "attempt >= 5"]),
  "không rollback": mut(["await tx.rollback();", ""]),
  "dùng lại giao dịch cũ": fn("runTx", `async function runTx(db, level, work) { const tx = db.begin(level); for (let a = 1; ; a++) { try { const r = await work(tx); await tx.commit(); return r; } catch (e) { await tx.rollback(); if (!["40001","40P01"].includes(e.code) || a >= 5) throw e; } await sleep(2 ** a); } }`),
  "thử lại vô hạn": mut(["!retry || attempt >= 5", "!retry"]),
  "bỏ 40P01": mut([` || e.code === "40P01"`, ""]),
  "COMMIT ngoài try": mut(["      await tx.commit();                              // nằm trong try\n      return result;", "      var out = result;"], ["    await sleep(2 ** attempt);", "    if (out !== undefined) { await tx.commit(); return out; }\n    await sleep(2 ** attempt);"]),
  "không await commit": mut(["await tx.commit();", "tx.commit().catch(() => {});"]),
  "nuốt lỗi cuối": mut(["if (!retry || attempt >= 5) throw e;", "if (!retry) throw e; if (attempt >= 5) return false;"]),
  "4 lần thay vì 5": mut(["attempt >= 5", "attempt >= 4"]),
  "không chờ": mut(["await sleep(2 ** attempt);", ""]),
  "chờ cố định": mut(["await sleep(2 ** attempt);", "await sleep(1);"]),
  "rút: rc đọc rồi ghi": W("rc", RW),
  "rút: kiểm ngoài, trừ không điều kiện": W("rc", `const w = await tx.get("wallets", id); if (w.balance < amount) return false; await tx.update("wallets", id, r => ({ balance: r.balance - amount })); return true;`),
  "rút: bỏ qua số dòng": mut(["return changed === 1;", "return true;"]),
  "rút: > thay vì >=": mut(["row.balance >= amount", "row.balance > amount"]),
  "rút: rr không thử lại": W("rr", RW + " ", false).replace(RW + " ", `const w = await tx.get("wallets", id); if (w.balance < amount) { await tx.commit(); return false; } await tx.update("wallets", id, { balance: w.balance - amount }); await tx.commit(); return true;`),
  "rút: quên đóng khi từ chối": fn("withdraw", `async function withdraw(db, id, amount) { const tx = db.begin("rc"); const n = await tx.update("wallets", id, r => ({ balance: r.balance - amount }), r => r.balance >= amount); if (!n) return false; await tx.commit(); return true; }`),
  "trực: rc đếm": G("rc", FIND + OFF),
  "trực: rr đếm": G("rr", FIND + OFF),
  "trực: rr khóa dòng của mình": G("rr", FIND + `const mine = on.find(r => r.doctor === doctor); if (mine) await tx.getForUpdate("oncall", mine.id); ` + OFF),
  "trực: rc khóa dòng của mình": G("rc", FIND + `const mine = on.find(r => r.doctor === doctor); if (mine) await tx.getForUpdate("oncall", mine.id); ` + OFF),
  "trực: rr khóa dòng ca (ảnh chụp cũ)": G("rr", `await tx.getForUpdate("shifts", shiftId); ` + FIND + OFF),
  "trực: đếm mọi ca": G("ser", `const all = await tx.find("oncall", r => r.on); const me = all.find(r => r.shift === shiftId && r.doctor === doctor); if (!me || all.length < 2) return false; await tx.update("oncall", me.id, { on: false }); return true;`),
  "trực: không kiểm người xin": G("ser", FIND + `if (on.length < 2) return false; const me = on.find(r => r.doctor === doctor); if (me) await tx.update("oncall", me.id, { on: false }); return true;`),
};
let wrong = 0;
for (const [group, list, expectPass] of [["PHẢI QUA", good, true], ["PHẢI TRƯỢT", bad, false]]) {
  console.log("== " + group);
  for (const [name, code] of Object.entries(list)) {
    const r = await run(code), pass = r.failed.length === 0;
    if (pass !== expectPass) wrong++;
    console.log((pass === expectPass ? "ok  " : "SAI ") + name + ": " + (pass ? "qua " + r.results.length + "/" + r.results.length : "trượt " + r.failed.length + " · " + (r.fatal || r.failed[0])));
    if (expectPass && !pass) console.log(r.failed);
  }
}
console.log(wrong ? wrong + " trường hợp không như mong đợi" : "Tất cả đúng như mong đợi");
process.exit(wrong ? 1 : 0);

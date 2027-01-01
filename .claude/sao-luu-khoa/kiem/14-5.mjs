// Kiểm lab 14.5: lời giải qua hết, code ban đầu và mọi bản sai trượt ít nhất một bài.
import fs from "fs";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/14-5.txt", "utf8").replace(/\r\n/g, "\n");
const sec = n => src.split("===" + n + "\n")[1].split(/\n===\w+\n/)[0];
const START = sec("start"), SOL = sec("sol"), WORKER = sec("worker");
const ok = (c, msg) => { if (!c) throw new Error(msg); };
function load(code, names) {
  return new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
}
const { makeEnv, TESTS } = new Function("load", "ok", WORKER + "\nreturn { makeEnv, TESTS };")(load, ok);
function run(code) {
  return TESTS.map(t => { try { t.run(makeEnv(code)); return null; } catch (e) { return t.name + ": " + e.message; } }).filter(Boolean);
}
const swap = (a, b) => { if (!SOL.includes(a)) throw new Error("không thấy đoạn: " + a); return SOL.replace(a, b); };
const BAD = {
  "ngân sách so từng lời gọi": swap("latencyMs + c.ms <= svc.budgetMs", "svc.ownMs + c.ms <= svc.budgetMs"),
  "< thay cho <=": swap("latencyMs + c.ms <= svc.budgetMs", "latencyMs + c.ms < svc.budgetMs"),
  "việc sau wait lại sync": swap("!waiting && ", ""),
  "khả dụng tính cả wait": swap('modes[c.name] = "wait";', 'modes[c.name] = "wait"; availability *= c.avail;'),
  "&& thay || (phải đủ hai câu)": swap("!c.needsAnswer && !c.mustSucceed", "!c.needsAnswer || !c.mustSucceed"),
  "chỉ xét mustSucceed": swap("!c.needsAnswer && !c.mustSucceed", "!c.mustSucceed"),
  "hết giờ thu tiền thì trả hàng": swap('if (at === "reserving") return go("releasing", "release");', 'if (at === "reserving" || at === "charging") return go("releasing", "release");'),
  "không kiểm hẹn giờ cũ": swap("msg.at !== at || !COMMAND[at]", "!COMMAND[at]"),
  "không khử trùng": swap("if (msg.id && state.seen.includes(msg.id))", "if (false)"),
  "khử trùng cả tin không id": swap("if (msg.id && state.seen.includes(msg.id))", "if (state.seen.includes(msg.id || null))").replace("msg.id ? [...state.seen, msg.id] : state.seen", "[...state.seen, msg.id || null]"),
  "nhớ id trong biến toàn cục": swap("if (msg.id && state.seen.includes(msg.id))", "if (msg.id && G.has(msg.id))").replace("const seen =", "if (msg.id) G.add(msg.id);\n  const seen =").replace("function split", "const G = new Set();\nfunction split"),
  "seen là Set": swap("if (msg.id && state.seen.includes(msg.id))", "if (msg.id && new Set(state.seen).has(msg.id))").replace("msg.id ? [...state.seen, msg.id] : state.seen", "new Set([...state.seen, msg.id])"),
  "sửa state đầu vào": swap("const seen = msg.id ? [...state.seen, msg.id] : state.seen;", "if (msg.id) state.seen.push(msg.id);\n  const seen = state.seen;"),
  "bỏ qua reserve.ok trễ": swap('return gaveUp ? stay("release") : stay();', "return stay();"),
  "reserve.ok thừa nào cũng release": swap('return gaveUp ? stay("release") : stay();', 'return stay("release");'),
  "bỏ qua charge.ok sau hủy": swap('return gaveUp ? stay("refund") : stay();', "return stay();"),
  "refund chỉ khi cancelled": swap('return gaveUp ? stay("refund") : stay();', 'return at === "cancelled" ? stay("refund") : stay();'),
  "charge.fail hủy luôn, quên trả hàng": swap('return at === "charging" ? go("releasing", "release") : stay();\n    case "release.ok"', 'return at === "charging" ? go("cancelled", "order.cancelled") : stay();\n    case "release.ok"'),
  "cancel tới sớm bị bỏ": swap('if (at === "new") return go("cancelled", "order.cancelled");', ""),
  "release.ok nào cũng báo hủy": swap('return at === "releasing" ? go("cancelled", "order.cancelled") : stay();', 'return go("cancelled", "order.cancelled");'),
  "resume phát lại sự kiện": swap("return COMMAND[state.step] ? [COMMAND[state.step]] : [];", 'return COMMAND[state.step] ? [COMMAND[state.step]] : state.step === "confirmed" ? ["order.confirmed"] : [];'),
};
let fail = 0;
const s = run(SOL); console.log("lời giải:", s.length ? (fail++, s) : "qua " + TESTS.length + "/" + TESTS.length);
const st = run(START); console.log("code ban đầu: trượt " + st.length + "/" + TESTS.length); if (!st.length) fail++;
for (const [n, c] of Object.entries(BAD)) { const r = run(c); if (!r.length) fail++; console.log((r.length ? "bắt được  " : "LỌT       ") + n + " (" + r.length + ") " + (r[0] || "").slice(0, 110)); }
process.exit(fail ? 1 : 0);

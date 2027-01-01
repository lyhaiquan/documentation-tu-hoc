import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-5-4.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, env = {}) => { const k = Object.keys(env); return new Function(...k, '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...k.map(x => env[x])); };
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap(t => { try { t.run(makeEnv(code)); return []; } catch (x) { return [t.name.split(" ")[0] + " " + (x.fail || x.message)]; } });
const sol = sec.sol;
const PUT = "while (q.count() === q.cap) yield wait(q.coCho, q.m);", GET = "while (q.count() === 0) yield wait(q.coMon, q.m);";
const W = "const s = yield atomicLoad(cv.seq);   // đọc KHI CÒN giữ mu\n  yield unlock(mu);\n  yield futexWait(cv.seq, s);";
const SIG = "yield atomicAdd(cv.seq, 1);           // đổi số trước\n  yield futexWake(cv.seq, 1);";
/* [đoạn cũ, đoạn mới] hoặc nhiều cặp; true đứng đầu = bản ĐÚNG, phải qua */
const bad = {
  "if chỉ ở get": [[GET, GET.replace("while", "if")]],
  "if chỉ ở put": [[PUT, PUT.replace("while", "if")]],
  "put báo nhầm condvar": [["yield signal(q.coMon);", "yield signal(q.coCho);"]],
  "get báo nhầm condvar": [["yield signal(q.coCho);", "yield signal(q.coMon);"]],
  "chỉ báo khi rỗng → có": [["yield signal(q.coMon);", "if (q.count() === 1) yield signal(q.coMon);"]],
  "chỉ báo khi đầy → vơi": [["yield signal(q.coCho);", "if (q.count() === q.cap - 1) yield signal(q.coCho);"]],
  "một condvar chung + signal": [[/q\.coCho/g, "q.coMon"]],
  "quên signal trong get": [["yield signal(q.coCho);", ""]],
  "nhả khóa trước khi shift": [["const x = q.shift();", "yield unlock(q.m);\n  const x = q.shift();\n  yield lock(q.m);"]],
  "chờ bằng cách quay": [[GET, "while (q.count() === 0) { yield unlock(q.m); yield lock(q.m); }"]],
  "quên yield khi signal": [["yield signal(q.coMon);", "signal(q.coMon);"]],
  "đọc seq sau khi nhả": [[W, "yield unlock(mu);\n  const s = yield atomicLoad(cv.seq);\n  yield futexWait(cv.seq, s);"]],
  "futexWait trên giá trị đọc lại": [[W, "yield atomicLoad(cv.seq);\n  yield unlock(mu);\n  yield futexWait(cv.seq, yield atomicLoad(cv.seq));"]],
  "quên lấy lại mutex": [["// seq đã đổi thì không ngủ\n  yield lock(mu);", ""]],
  "lấy lại mutex rồi mới ngủ": [["yield futexWait(cv.seq, s);           // seq đã đổi thì không ngủ\n  yield lock(mu);", "yield lock(mu);\n  yield futexWait(cv.seq, s);"]],
  "giữ mutex khi ngủ": [["yield unlock(mu);\n  yield futexWait(cv.seq, s);           // seq đã đổi thì không ngủ\n  yield lock(mu);", "yield futexWait(cv.seq, s);"]],
  "gọi dậy trước, tăng sau": [[SIG, "yield futexWake(cv.seq, 1);\n  yield atomicAdd(cv.seq, 1);"]],
  "không tăng seq": [[SIG, "yield futexWake(cv.seq, 1);"]],
  "broadcast chỉ gọi một": [["yield futexWake(cv.seq, Infinity);", "yield futexWake(cv.seq, 1);"]],
  "broadcast không tăng seq": [["function* condBroadcast(cv) {\n  yield atomicAdd(cv.seq, 1);", "function* condBroadcast(cv) {"]],
  "wait không ngủ": [["yield futexWait(cv.seq, s);", ""]],
  "ĐÚNG: broadcast thay signal": [true, [/yield signal\(q\.(\w+)\)/g, "yield broadcast(q.$1)"]],
  "ĐÚNG: signal sau unlock": [true, ["yield signal(q.coMon);\n  yield unlock(q.m);", "yield unlock(q.m);\n  yield signal(q.coMon);"], ["yield signal(q.coCho);\n  yield unlock(q.m);", "yield unlock(q.m);\n  yield signal(q.coCho);"]],
  "ĐÚNG: signal trước push": [true, ["q.push(x);\n  yield signal(q.coMon);", "yield signal(q.coMon);\n  q.push(x);"]],
  "ĐÚNG: condSignal gọi hết": [true, ["yield futexWake(cv.seq, 1);", "yield futexWake(cv.seq, Infinity);"]],
};
let fail = 0, tre = 0, ten = "";
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) fail++;
for (const [name, list] of Object.entries(bad)) {
  const dung = list[0] === true; let code = sol, thay = true;
  for (const [a, b] of dung ? list.slice(1) : list) { const moi = code.replace(a, b); if (moi === code) thay = false; code = moi; }
  if (!thay) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const t0 = Date.now(), r = run(code), ms = Date.now() - t0;
  if (ms > 1500) console.log("CHẬM", ms, name); if (ms > tre) tre = ms, ten = name;
  if (dung) { console.log(r.length ? "OAN " : "qua ", name, r.map(x => x.slice(0, 200)).join(" | ")); if (r.length) fail++; }
  else { console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(" ")[0]).join(",")); if (!r.length) fail++; }
}
const t1 = Date.now(); run(sol); console.log("thời gian cả bộ: lời giải", Date.now() - t1, "ms; bản sai chậm nhất", tre, "ms (" + ten + ")");
console.log(fail ? "CÓ LỖI " + fail : "đạt");
process.exit(fail ? 1 : 0);

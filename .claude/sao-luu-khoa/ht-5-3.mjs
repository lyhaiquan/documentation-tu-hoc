import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-5-3.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, env = {}) => {
  const k = Object.keys(env);
  return new Function(...k, '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...k.map(x => env[x]));
};
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = (code, xem) => TESTS.flatMap((t, i) => {
  const a = Date.now();
  try { t.run(makeEnv(code)); if (xem) console.log("   ", i + 1, t.name, Date.now() - a, "ms"); return []; }
  catch (x) { return [{ i: i + 1, m: x.fail || x.stack }]; }
});
const sol = sec.sol;
const thay = (a, b) => { if (!sol.includes(a)) throw new Error("KHÔNG THAY ĐƯỢC: " + a); return sol.replace(a, b); };
const khuc = (ten) => { const i = sol.indexOf("function* " + ten); const j = sol.indexOf("\n}\n", i); return sol.slice(i, j + 2); };
const doi = (ten, moi) => sol.replace(khuc(ten), moi);
const L = body => "function* lock(m) {\n" + body + "\n}";
const U = body => "function* unlock(m) {\n" + body + "\n}";
const K = body => "function* kernelFutexWait(addr, val) {\n const b = bucketOf(addr);\n" + body + "\n}";
/* các lời giải ĐÚNG khác phải qua */
const dung = {
  "kiểu glibc (load == 2 thì đi ngủ luôn)": doi("lock", L(`if ((yield cas(m,0,1)) === 0) return;
 if ((yield load(m)) === 2) yield futexWait(m, 2);
 while ((yield xchg(m, 2)) !== 0) yield futexWait(m, 2);`)),
  "Drepper mutex2 (cmpxchg và giảm)": doi("lock", L(`let c = yield cas(m,0,1);
 if (c !== 0) do {
   if (c === 2 || (yield cas(m,1,2)) !== 0) yield futexWait(m, 2);
 } while ((c = yield cas(m,0,2)) !== 0);`)).replace(khuc("unlock"), U(`if ((yield fetchSub(m,1)) !== 1) { yield store(m,0); yield futexWake(m,1); }`)),
  "luôn xchg(2) sau khi cas trượt": doi("lock", L(`if ((yield cas(m,0,1)) === 0) return;
 while ((yield xchg(m,2)) !== 0) yield futexWait(m,2);`)),
  "kernel xếp hàng trước rồi kiểm, sai thì rút": doi("kernelFutexWait", K(` yield lockBucket(b);
 yield enqueue(b, addr);
 if ((yield load(addr)) !== val) { yield dequeue(b); yield unlockBucket(b); return "EAGAIN"; }
 yield unlockBucket(b); yield sleep(); return 0;`)),
};
const sai = {
  "dậy rồi đặt 1 thay vì 2": thay("c = yield xchg(m, 2);                   // dậy", "c = yield cas(m, 0, 1);                 // dậy"),
  "đánh thức trước khi ghi 0": doi("unlock", U(`if ((yield load(m)) === 2) yield futexWake(m, 1);\n yield store(m, 0);`)),
  "đọc rồi ghi 0 tách làm hai bước": doi("unlock", U(`const v = yield load(m);\n yield store(m, 0);\n if (v === 2) yield futexWake(m, 1);`)),
  "ghi 0 rồi mới đọc xem có ai chờ": doi("unlock", U(`yield store(m, 0);\n if ((yield load(m)) === 2) yield futexWake(m, 1);`)),
  "ngủ với val = 1": thay("yield futexWait(m, 2);", "yield futexWait(m, 1);"),
  "ngủ với giá trị vừa đọc lại": thay("yield futexWait(m, 2);", "yield futexWait(m, yield load(m));"),
  "if thay vì while": thay("while (c !== 0) {", "if (c !== 0) {"),
  "không bao giờ đánh dấu 2": doi("lock", L(`while ((yield cas(m,0,1)) !== 0) yield futexWait(m, 1);`)),
  "luôn khóa bằng 2": doi("lock", L(`while ((yield xchg(m,2)) !== 0) yield futexWait(m,2);`)),
  "luôn gọi futexWake": doi("unlock", U(`yield xchg(m, 0);\n yield futexWake(m, 1);`)),
  "hai trạng thái, luôn wake (đúng mà phí)": doi("lock", L(`while ((yield cas(m,0,1)) !== 0) yield futexWait(m, 1);`)).replace(khuc("unlock"), U(`yield store(m,0);\n yield futexWake(m,1);`)),
  "đánh thức tất cả": thay("yield futexWake(m, 1);", "yield futexWake(m, 1000);"),
  "không bao giờ wake": thay("=== 2) yield futexWake(m, 1);", "=== 9) yield futexWake(m, 1);"),
  "wake khi giá trị cũ là 1": thay("=== 2) yield futexWake", "=== 1) yield futexWake"),
  "spin thuần": doi("lock", L(`while ((yield cas(m,0,1)) !== 0) {}`)),
  "quên yield trước xchg": thay("if (c !== 2) c = yield xchg(m, 2);", "if (c !== 2) c = xchg(m, 2);"),
  "cas trượt một lần thì ngủ rồi coi như có khóa": doi("lock", L(`if ((yield cas(m,0,1)) === 0) return;\n yield xchg(m,2); yield futexWait(m,2);`)),
  "kernel: kiểm trước khi khóa bucket": doi("kernelFutexWait", K(` if ((yield load(addr)) !== val) return "EAGAIN";
 yield lockBucket(b); yield enqueue(b, addr); yield unlockBucket(b); yield sleep(); return 0;`)),
  "kernel: không khóa bucket": doi("kernelFutexWait", K(` if ((yield load(addr)) !== val) return "EAGAIN";
 yield enqueue(b, addr); yield sleep(); return 0;`)),
  "kernel: nhả khóa giữa kiểm và xếp hàng": doi("kernelFutexWait", K(` yield lockBucket(b); const v = yield load(addr); yield unlockBucket(b);
 if (v !== val) return "EAGAIN";
 yield lockBucket(b); yield enqueue(b, addr); yield unlockBucket(b); yield sleep(); return 0;`)),
  "kernel: ngủ khi còn giữ khóa bucket": thay("yield unlockBucket(b);                    // nhả trước khi ngủ\n  yield sleep();", "yield sleep();\n  yield unlockBucket(b);"),
  "kernel: EAGAIN quên nhả khóa": thay("    yield unlockBucket(b);\n    return", "    return"),
  "kernel: EAGAIN để tên lại trong hàng": doi("kernelFutexWait", K(` yield lockBucket(b); yield enqueue(b, addr);
 if ((yield load(addr)) !== val) { yield unlockBucket(b); return "EAGAIN"; }
 yield unlockBucket(b); yield sleep(); return 0;`)),
  "kernel: không so giá trị": doi("kernelFutexWait", K(` yield lockBucket(b); yield enqueue(b, addr); yield unlockBucket(b); yield sleep(); return 0;`)),
};
let fail = 0;
let s = run(sol, true); console.log("lời giải:", s.length ? "TRƯỢT " + s.map(x => x.i + " " + x.m).join("\n") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) fail++;
for (const [n, c] of Object.entries(dung)) { const r = run(c); console.log(r.length ? "TRƯỢT OAN" : "đúng, qua", n, r.map(x => x.i + ": " + x.m).join("\n")); if (r.length) fail++; }
let ex = 0;
for (const [n, c] of Object.entries(sai)) { const r = run(c); console.log(r.length ? "bắt" : "LỌT", n, r.map(x => x.i).join(",")); if (!r.length) fail++; else if (/đặt 1|kiểm trước/.test(n) && ex++ < 2) console.log(r[0].m); }
process.exit(fail ? 1 : 0);

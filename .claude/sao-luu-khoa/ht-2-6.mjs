import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-2-6.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const mk = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };");
const run = (code, show) => { const { makeEnv, TESTS } = mk(ok, load); return TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + (show ? " — " + (x.fail || x.message) : "")]; } }); };
const sol = sec.sol;
const pipe = "const [r, w] = k.pipe2(k.O_NONBLOCK);            // ống có trước handler\n  const s = { r, w };";
const bad = {
  "ống chặn cả hai đầu": [["k.pipe2(k.O_NONBLOCK)", "k.pipe2(0)"]],
  "chỉ đầu đọc O_NONBLOCK": [["k.pipe2(k.O_NONBLOCK);", "k.pipe2(0); k.setNonblock(r);"]],
  "chỉ đầu ghi O_NONBLOCK": [["k.pipe2(k.O_NONBLOCK);", "k.pipe2(0); k.setNonblock(w);"]],
  "handler không giữ errno": [["  k.errno = saved;\n", ""]],
  "coi EAGAIN trong handler là lỗi": [["k.write(s.w, 0);", "if (k.write(s.w, 0) === -1) throw new Error(\"write lỗi\");"]],
  "chỉ đặt cờ, không ghi ống": [["  k.write(s.w, 0);                                 // byte chỉ để đánh thức; EAGAIN thì thôi\n", ""]],
  "số hiệu nằm trong byte": [["k.flags[sig] = 1;                                // thông tin ở cờ\n  k.write(s.w, 0);", "k.write(s.w, sig);"], ["while (k.read(s.r, 64) !== -1) ;             // rút cạn", "let d; while ((d = k.read(s.r, 64)) !== -1) for (const x of d) if (x) k.flags[x] = 1;"]],
  "đọc một byte mỗi lần thức": [["while (k.read(s.r, 64) !== -1) ;             // rút cạn", "k.read(s.r, 1);"]],
  "đọc ống một lần 4 byte": [["while (k.read(s.r, 64) !== -1) ;             // rút cạn", "k.read(s.r, 4);"]],
  "xét cờ trước khi rút ống": [["    if (ready.includes(s.r)) {\n      while (k.read(s.r, 64) !== -1) ;             // rút cạn\n    }\n", ""], ["    if (ready.includes(client)) {", "    if (ready.includes(s.r)) {\n      while (k.read(s.r, 64) !== -1) ;\n    }\n    if (ready.includes(client)) {"]],
  "làm xong mới xóa cờ": [["{ k.flags[k.SIGHUP] = 0; on.reload(); }", "{ on.reload(); k.flags[k.SIGHUP] = 0; }"]],
  "xóa mọi cờ ở cuối vòng": [["{ k.flags[k.SIGHUP] = 0; on.reload(); }", "{ on.reload(); }"], ["      if (data !== -1) on.request(data);\n    }\n", "      if (data !== -1) on.request(data);\n    }\n    k.flags[k.SIGHUP] = 0;\n"]],
  "poll EINTR coi là lỗi": [["if (k.errno === \"EINTR\") continue;\n      return -1;\n    }\n    if (ready", "return -1;\n    }\n    if (ready"]],
  "cài handler trước khi có ống": [["  " + pipe + "\n  k.sigaction(k.SIGHUP, sig => handler(k, s, sig));\n  k.sigaction(k.SIGTERM, sig => handler(k, s, sig));", "  const s = {};\n  k.sigaction(k.SIGHUP, sig => handler(k, s, sig));\n  k.sigaction(k.SIGTERM, sig => handler(k, s, sig));\n  [s.r, s.w] = k.pipe2(k.O_NONBLOCK);"]],
  "readRecord không thử lại EINTR": [["      if (k.errno === \"EINTR\") continue;\n      return -1;\n    }\n    if (d.length", "      return -1;\n    }\n    if (d.length"]],
  "readRecord thử lại mọi lỗi": [["      if (k.errno === \"EINTR\") continue;\n      return -1;\n    }\n    if (d.length", "      continue;\n    }\n    if (d.length"]],
  "readRecord đọc một lần": [["while (out.length < n) {\n    const d = k.read(fd, n - out.length);", "while (out.length === 0) {\n    const d = k.read(fd, n - out.length);"]],
  "readRecord quên EOF": [["    if (d.length === 0) return null;\n", ""]],
  "readRecord đọc lấn": [["k.read(fd, n - out.length)", "k.read(fd, 64)"]],
  "readRecord bỏ phần đã đọc khi EINTR": [["if (k.errno === \"EINTR\") continue;\n      return -1;\n    }\n    if (d.length", "if (k.errno === \"EINTR\") { out.length = 0; continue; }\n      return -1;\n    }\n    if (d.length"]],
};
let fail = 0;
let t = Date.now();
const s = run(sol, true); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua hết", (Date.now() - t) + " ms"); if (s.length) fail++;
const st = run(sec.start, true); console.log("ban đầu: trượt", st.length); st.forEach(x => console.log("    " + x)); if (!st.length) fail++;
for (const [name, reps] of Object.entries(bad)) {
  let code = sol, miss = false;
  for (const [a, b] of reps) { if (!code.includes(a)) miss = true; code = code.replace(a, b); }
  if (miss) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(code); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);

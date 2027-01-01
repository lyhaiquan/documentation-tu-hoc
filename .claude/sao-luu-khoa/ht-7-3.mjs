import fs from "node:fs";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/ht-7-3.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [[i + 1, x.fail || x.message]]; } });
let t = Date.now(); const s = run(sec.sol); console.log("lời giải:", s.length ? s : "qua " + TESTS.length, Date.now() - t, "ms");
console.log("ban đầu trượt", run(sec.start).map(x => x[0]).join(","));
const sol = sec.sol;
const bad = {
  "giữ tham chiếu khi fd sau sai": [["    files.push(p.fds[n].file);\n  }", "    files.push(p.fds[n].file);\n    p.fds[n].file.ref++;\n  }"], ["  for (const f of files) f.ref++;                    // gói giữ tham chiếu riêng của nó\n", ""]],
  "gói không tăng ref": [["for (const f of files) f.ref++;", ""]],
  "ctrunc quên bỏ tham chiếu": [["ctrunc = true; put(k, f); continue;", "ctrunc = true; continue;"]],
  "fd mới = cuối bảng": [["const n = fds.length < room ? slot(p) : -1;", "const n = fds.length < room && p.fds.length < p.max ? p.fds.length : slot(p) * 0 - 1;"]],
  "gộp qua ranh giới fd": [["&& data.length < size && !files.length)", "&& data.length < size)"], ["files = m.files;                                 // fd", "files = files.concat(m.files);                   // fd"]],
  "đọc dở thì giữ fd lại": [["files = m.files;                                 // fd đi cùng lần đọc ĐẦU TIÊN của gói\n    m.files = [];\n    if (m.data.length) break;", "if (m.data.length) break;\n    files = m.files;\n    m.files = [];"]],
  "giao lại fd khi đọc dở": [["    m.files = [];\n    if (m.data.length) break;", "    if (m.data.length) { for (const f of files) { f.ref++; k.inflight++; } break; }\n    m.files = [];"]],
  "release không dọn hàng": [["  for (const m of q) {                               // fd", "  for (const m of []) {                              // fd"]],
  "gc không cứu": [["for (const s of live)                              // Set", "for (const s of [])                                // Set"]],
  "gc cứu một tầng": [["for (const s of live)                              // Set", "for (const s of [...live])                         // Set"]],
  "gc coi ref 1 là sống": [["s.ref > (bay.get(s) || 0)", "s.ref > 1 || !bay.has(s)"]],
  "gc chỉ dọn vòng tự thân": [["if (!live.has(s)) { rac.push", "if (!live.has(s) && s.queue.some(m => m.files.includes(s))) { rac.push"]],
  "gc quên put file trong rác": [["    for (const f of m.files) put(k, f);\n  }\n}", "    for (const f of m.files) if (f.kind === \"sock\") put(k, f);\n  }\n}"]],
  "gc không trừ inflight": [["    k.inflight -= m.files.length;\n    for (const f of m.files) put(k, f);\n  }\n}", "    for (const f of m.files) put(k, f);\n  }\n}"]],
  "trần so bằng >=": [["k.inflight > p.max", "k.inflight >= p.max"]],
  "trần tính cả gói đang gửi": [["k.inflight > p.max", "k.inflight + files.length > p.max"]],
  "quên SCM_MAX_FD": [["if (fds.length > k.SCM_MAX_FD) return \"EINVAL\";", ""]],
  "0 byte vẫn xếp gói": [["if (!data.length) return 0; ", ""]],
  "close bỏ file dù còn người giữ": [["p.fds[fd] = undefined;\n  put(k, e.file);", "p.fds[fd] = undefined;\n  if (e.file.kind === \"sock\" && e.file.queue.length) { for (const m of e.file.queue) { k.inflight -= m.files.length; for (const x of m.files) put(k, x); } e.file.queue = []; }\n  put(k, e.file);"]],
  "quên cloexec": [["p.fds[n] = { file: f, cloexec };", "p.fds[n] = { file: f, cloexec: false };"]],
  "quên trừ inflight khi nhận": [["    k.inflight--;\n", ""]],
  "EPIPE sau khi đã giữ ref": [["  if (s.peer.dead) return \"EPIPE\";", ""], ["  for (const f of files) f.ref++;", "  for (const f of files) f.ref++;\n  if (s.peer.dead) return \"EPIPE\";"]],
  "EPIPE xét sau 0 byte và trần": [["  if (s.peer.dead) return \"EPIPE\";", ""], ["  for (const f of files) f.ref++;", "  if (s.peer.dead) return \"EPIPE\";\n  for (const f of files) f.ref++;"]],
};
let lot = 0;
for (const [name, reps] of Object.entries(bad)) {
  let c = sol, miss = false;
  for (const [a, b] of reps) { if (!c.includes(a)) miss = true; c = c.replace(a, b); }
  if (miss) { console.log("KHÔNG THAY ĐƯỢC", name); lot++; continue; }
  const r = run(c).map(x => x[0]); console.log(r.length ? "bắt" : "LỌT", name, r.join(",")); if (!r.length) lot++;
}
console.log("lọt:", lot);
process.exit(lot || s.length ? 1 : 0);

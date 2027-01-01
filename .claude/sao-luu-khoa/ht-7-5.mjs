import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-7-5.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [{ i: i + 1, s: (i + 1) + ". " + t.name + " — " + (x.fail || x.message) }]; } });
const sol = sec.sol;
const bad = {
  "ADD không hỏi trạng thái": ["    if (file.poll() & it.events) xep(ep, it);                    // đã sẵn sàng từ trước\n", ""],
  "MOD không hỏi lại": ["  it.data = data;\n  if (file.poll() & it.events) xep(ep, it);", "  it.data = data;"],
  "khóa chỉ theo fd": ["x.file === file && x.fd === fd", "x.fd === fd"],
  "khóa chỉ theo file": ["x.file === file && x.fd === fd", "x.file === file"],
  "epRelease không làm gì": ["  for (const it of ep.items.filter(x => x.file === file)) goMuc(ep, it);\n", ""],
  "DEL quên gỡ khỏi ready": ["  if (i >= 0) ep.ready.splice(i, 1);\n", ""],
  "DEL quên gỡ waiter": ["  it.go();\n", ""],
  "ONESHOT xóa mục": ["if (it.events & k.ONESHOT) it.events &= k.ET | k.ONESHOT;", "if (it.events & k.ONESHOT) goMuc(ep, it);"],
  "ONESHOT vẫn nhận callback": ["      if (!(it.events & ~(k.ET | k.ONESHOT))) return;            // ONESHOT đã tắt\n", "      if (!(it.events & ~(k.ET | k.ONESHOT))) { it.events |= k.IN; }\n"],
  "không ép ERR/HUP khi ADD": ["events: events | k.ERR | k.HUP, data", "events, data"],
  "không ép ERR/HUP khi MOD": ["it.events = events | k.ERR | k.HUP;\n  it.data", "it.events = events;\n  it.data"],
  "callback không lọc mặt nạ": ["      if (mask && !(mask & it.events)) return;\n", ""],
  "xếp trùng": ["if (!it.cho) { it.cho = true; ep.ready.push(it); }", "it.cho = true; ep.ready.push(it);"],
  "không hỏi lại trước khi báo": ["const r = it.file.poll() & it.events;\n    if (!r) continue;", "const r = (it.file.poll() & it.events) || (it.events & k.IN);\n    if (!r) continue;"],
  "ET cũng xếp lại như LT": ["else if (!(it.events & k.ET)) lt.push(it);", "else lt.push(it);"],
  "LT không xếp lại": ["else if (!(it.events & k.ET)) lt.push(it);", ""],
  "hạ cờ sau khi hỏi": ["    it.cho = false;                  // hạ cờ TRƯỚC khi hỏi\n    const r = it.file.poll() & it.events;\n", "    const r = it.file.poll() & it.events;\n    it.cho = false;\n"],
  "gán đè, mất sự kiện mới": ["ep.ready = [...lay.slice(i), ...moi, ...lt];", "ep.ready = [...lay.slice(i), ...lt];"],
  "mất phần dư maxevents": ["ep.ready = [...lay.slice(i), ...moi, ...lt];", "ep.ready = [...moi, ...lt];"],
  "phần dư xếp cuối": ["ep.ready = [...lay.slice(i), ...moi, ...lt];", "ep.ready = [...moi, ...lt, ...lay.slice(i)];"],
  "LT xếp trước phần dư": ["ep.ready = [...lay.slice(i), ...moi, ...lt];", "ep.ready = [...lt, ...lay.slice(i), ...moi];"],
  "duyệt thẳng danh sách đang sống": [sol.slice(sol.indexOf("  const lay = ep.ready;"), sol.indexOf("function epRelease")), "  let n = 0;\n  const soLuong = ep.ready.length;\n  for (let i = 0; i < soLuong && n < maxevents; i++) {\n    const it = ep.ready.shift();\n    const r = it.file.poll() & it.events;\n    it.cho = false;\n    if (!r) continue;\n    k.copyOut({ events: r, data: it.data });\n    n++;\n    if (it.events & k.ONESHOT) it.events &= k.ET | k.ONESHOT;\n    else if (!(it.events & k.ET)) xep(ep, it);\n  }\n}\n\n"],
  "server: đọc một lần": ["i < io.QUOTA", "i < 1"],
  "server: đọc tới EAGAIN, không hạn mức": ["i < io.QUOTA", "i < 100000"],
  "server: hết hạn mức thì quên": ["    if (con) s.cho.push(fd);         // hết hạn mức: tự nhớ, ET sẽ không nhắc\n", ""],
  "server: luôn wait(-1)": ["s.cho.length ? 0 : -1", "-1"],
  "server: luôn wait(0)": ["s.cho.length ? 0 : -1", "0"],
  "server: phục vụ trùng": ["    if (!s.cho.includes(fd)) s.cho.push(fd);", "    s.cho.push(fd);"],
  "server: chỉ phục vụ sự kiện mới": ["  const luot = s.cho;\n  s.cho = [];", "  const luot = s.cho.slice(0, 1);\n  s.cho = s.cho.slice(1);"],
  "server: EOF không đóng": ["      if (n === 0) io.close(fd);\n", ""],
};
let loi = 0;
let t = performance.now();
const r = run(sol);
console.log("lời giải:", r.length ? r.map(x => x.s).join("\n") : "qua " + TESTS.length + "/" + TESTS.length, Math.round(performance.now() - t) + " ms");
if (r.length) loi++;
console.log("code ban đầu trượt", run(sec.start).length, "bài");
for (const [n, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG TÌM THẤY:", n); loi++; continue; }
  const k = run(sol.replace(a, () => b));
  console.log((k.length ? "bắt " : "LỌT ") + n + ": " + k.map(x => x.i).join(","));
  if (!k.length) loi++;
}
const v = run(sol.replace("else if (!(it.events & k.ET)) lt.push(it);", "")).find(x => x.i === 11);
console.log(v && v.s);
console.log(loi ? "CÓ LỖI " + loi : "TẤT CẢ OK");

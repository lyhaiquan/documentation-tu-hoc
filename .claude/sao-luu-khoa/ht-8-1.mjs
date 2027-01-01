import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = !process.env.RAW && fs.existsSync(S + "/bai/ht-8-1.txt") ? fs.readFileSync(S + "/bai/ht-8-1.txt", "utf8").replace(/\r/g, "") : null;
const rd = f => fs.readFileSync(S + "/thu-ht-8-1/lab/" + f, "utf8").replace(/\r/g, "");
const sec = src ? Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []))
  : { sol: rd("sol.js"), start: rd("start.js"), worker: rd("worker.js") };
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [{ i: i + 1, m: (i + 1) + ". " + t.name + " — " + (x.fail || x.message) }]; } });
const sol = sec.sol;
const d0 = 'for (const p of m.deps) traRef(p);\n    k.free(m.initMem);';
const bad = {
  "COMING không cho lấy tham chiếu": ['if (m.state === "GOING") return false;', 'if (m.state !== "LIVE") return false;'],
  "GOING vẫn cho lấy": ['if (m.state === "GOING") return false;', ""],
  "từ chối mà vẫn tăng ref": ['if (m.state === "GOING") return false;            // đang gỡ: không cho vào thêm\n  m.ref++;', 'm.ref++;\n  if (m.state === "GOING") return false;'],
  "bỏ kiểm vermagic": ['if (ko.vermagic !== k.vermagic) return "ENOEXEC";', ""],
  "bỏ kiểm trùng tên": ['if (k.modules.has(ko.name)) return "EEXIST";', ""],
  "pc32 quên trừ P": ["S + r.A - P", "S + r.A"],
  "pc32 quên addend": ["S + r.A - P", "S - P"],
  "pc32 dùng P là đầu module": ["S + r.A - P", "S + r.A - m.core"],
  "abs quên addend": ['r.type === "abs" ? S + r.A', 'r.type === "abs" ? S'],
  "bỏ kiểm GPL": ['if (gpl && ko.license !== "GPL") return boCuoc("ENOENT");', ""],
  "GPL chỉ kiểm với module, không với kernel": ['if (gpl && ko.license !== "GPL")', 'if (chu && gpl && ko.license !== "GPL")'],
  "ref theo mỗi symbol": ["if (chu && !m.deps.includes(chu)) {", "if (chu) {"],
  "không tăng ref người cung cấp": ["if (!layRef(chu)) return boCuoc(\"ENOENT\");\n      m.deps.push(chu);", "m.deps.push(chu);"],
  "nhận symbol từ module COMING": ['if (chu.state === "COMING") return boCuoc("EBUSY");', ""],
  "nhận symbol từ module GOING": ['if (!layRef(chu)) return boCuoc("ENOENT");', "chu.ref++;"],
  "nạp lỗi không trả tham chiếu": [d0, "k.free(m.initMem);"],
  "nạp lỗi rò vùng init": [d0, "for (const p of m.deps) traRef(p);"],
  "nạp lỗi rò vùng core": ["k.free(m.initMem);\n    k.free(m.core);", "k.free(m.initMem);"],
  "nạp lỗi để lại tên": ["k.free(m.core);\n    k.modules.delete(m.name);\n    return err;", "k.free(m.core);\n    return err;"],
  "init lỗi coi như xong": ["if (err) {", "if (err && false) {"],
  "LIVE trước khi init": ['m.state = "COMING";', 'm.state = "LIVE";'],
  "quên trả vùng __init": ["k.free(m.initMem);                                // code __init không ai gọi lại nữa", ""],
  "không nạp được module không init": ["const err = m.init ? m.init() : 0;", "const err = m.init();"],
  "rmmod thứ chưa nạp: trả 0": ['if (!m) return "ENOENT";', "if (!m) return 0;"],
  "gỡ được khi COMING": ['if (m.state !== "LIVE") return "EBUSY";', ""],
  "không exit vẫn gỡ": ['if (m.init && !m.exit) return "EBUSY";            // không có exit: ở lại mãi', ""],
  "không exit: cấm cả khi không init": ['if (m.init && !m.exit)', 'if (!m.exit)'],
  "bỏ kiểm ref": ['if (m.ref > 0) return "EWOULDBLOCK";              // fd đang mở, hoặc module khác đang dùng', ""],
  "đổi GOING trước khi kiểm ref": ['if (m.ref > 0) return "EWOULDBLOCK";', 'm.state = "GOING";\n  if (m.ref > 0) return "EWOULDBLOCK";'],
  "free code trước exit": ['if (m.exit) m.exit();\n  for (const p of m.deps) traRef(p);\n  k.free(m.core);', 'k.free(m.core);\n  if (m.exit) m.exit();\n  for (const p of m.deps) traRef(p);'],
  "exit trước khi GOING": ['m.state = "GOING";                                // từ đây layRef từ chối\n  if (m.exit) m.exit();', 'if (m.exit) m.exit();\n  m.state = "GOING";'],
  "gỡ không trả tham chiếu": ['for (const p of m.deps) traRef(p);\n  k.free(m.core);', "k.free(m.core);"],
  "vao: quên kiểm kmalloc": ['if (!buf) return "ENOMEM";', ""],
  "vao: lỗi thread rò bộ đệm": ['api.kfree(buf);\n    return "ENOMEM";\n  }\n  api.henTimer', 'return "ENOMEM";\n  }\n  api.henTimer'],
  "vao: lỗi proc quên timer": ["api.dungThread();                               // hết người hẹn lại timer\n    api.tatTimer();", "api.dungThread();"],
  "vao: lỗi proc quên thread": ["api.dungThread();                               // hết người hẹn lại timer\n    api.tatTimer();", "api.tatTimer();"],
  "vao: lỗi proc dọn sai thứ tự": ["api.dungThread();                               // hết người hẹn lại timer\n    api.tatTimer();\n    api.kfree(buf);", "api.kfree(buf);\n    api.dungThread();\n    api.tatTimer();"],
  "vao: lỗi proc trả 0": ['api.kfree(buf);\n    return "ENOMEM";\n  }\n  return 0;', 'api.kfree(buf);\n  }\n  return 0;'],
  "ra: xoaTimer trước khi dừng thread": ["api.dungThread();\n  api.tatTimer();\n  api.kfree(buf);                                   // dữ liệu bỏ sau cùng", "api.xoaTimer();\n  api.dungThread();\n  api.kfree(buf);"],
  "ra: quên goProc": ["api.goProc();                                     // đóng cửa trước\n", ""],
  "ra: goProc sau kfree": ["api.goProc();                                     // đóng cửa trước\n  api.dungThread();\n  api.tatTimer();\n  api.kfree(buf);", "api.dungThread();\n  api.tatTimer();\n  api.kfree(buf);\n  api.goProc();"],
  "ra: kfree trước khi dừng thread": ["api.dungThread();\n  api.tatTimer();\n  api.kfree(buf);                                   // dữ liệu bỏ sau cùng", "api.kfree(buf);\n  api.dungThread();\n  api.tatTimer();"],
  "ra: quên dừng timer": ["api.tatTimer();\n  api.kfree(buf);                                   // dữ liệu bỏ sau cùng", "api.kfree(buf);"],
  "ra: rò bộ đệm": ["api.kfree(buf);                                   // dữ liệu bỏ sau cùng", ""],
};
let fail = 0;
let t0 = Date.now();
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.map(x => x.m).join(" | ") : "qua " + TESTS.length, (Date.now() - t0) + " ms"); if (s.length) fail++;
t0 = Date.now();
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, (Date.now() - t0) + " ms"); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.i).join(",")); if (!r.length) fail++;
}
if (process.env.XEM) { const [a, b] = bad[process.env.XEM]; run(sol.replace(a, b)).forEach(x => console.log(x.m)); }
console.log(Object.keys(bad).length, "bản sai;", fail ? "CÓ LỖI " + fail : "đạt");
process.exit(fail ? 1 : 0);

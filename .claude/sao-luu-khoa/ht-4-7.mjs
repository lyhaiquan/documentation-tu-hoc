import fs from "node:fs";
import vm from "node:vm";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-4-7.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const HARN = `const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\\n' + code + "\\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
${sec.worker}
globalThis.T = TESTS; globalThis.mk = makeEnv; globalThis.so = () => last;`;
const ctx = vm.createContext({ console });
vm.runInContext(HARN, ctx);
const run = code => ctx.T.flatMap((t, i) => { ctx.i = i; ctx.code = code; try { vm.runInContext("T[i].run(mk(code))", ctx, { timeout: 3000 }); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const lai = "const lai = p.bong !== null && may.tuoi - p.bong <= may.active.length;";
const bad = {
  "chạm một lần đã lên active": ["if (!p.ref) { p.ref = true; return; }", "p.ref = true;"],
  "kích hoạt không xóa ref": ["  may.active.unshift(p);\n  p.ref = false;\n  may.tuoi++;", "  may.active.unshift(p);\n  may.tuoi++;"],
  "trang ánh xạ cũng bị dời ngay": ["if (p.anhXa) { p.acc = true; return; }", "if (p.anhXa) p.acc = true;"],
  "them giữ nguyên cờ cũ": ["  p.ref = false;\n  p.acc = false;\n  p.bong = null;", "  p.bong = null;"],
  "canBang cả khi bằng nhau": ["may.inactive.length < may.active.length", "may.inactive.length <= may.active.length && may.active.length"],
  "canBang lấy đầu active": ["const p = may.active.pop();", "const p = may.active.shift();"],
  "canBang cho active cơ hội thứ hai": ["    p.acc = false;\n    may.inactive.unshift(p);", "    if (p.acc) { p.acc = false; may.active.unshift(p); continue; }\n    may.inactive.unshift(p);"],
  "lấy ở đầu inactive": ["const p = may.inactive.pop();", "const p = may.inactive.shift();"],
  "không cho cơ hội thứ hai": ["if (p.acc) {", "if (p.acc && p.ref) {"],
  "acc là lên active ngay": ["if (p.ref) { may.active.unshift(p); may.tuoi++; }", "if (true) { may.active.unshift(p); may.tuoi++; }"],
  "cờ ref của read() cũng cứu trang": ["    p.ref = false;\n    if (p.loai", "    if (p.ref) { p.ref = false; may.inactive.unshift(p); continue; }\n    if (p.loai"],
  "tuoi chỉ đếm đẩy ra": ["if (p.ref) { may.active.unshift(p); may.tuoi++; }", "if (p.ref) { may.active.unshift(p); }"],
  "chụp bóng sau khi tăng": ["p.bong = may.tuoi;                            // chụp TRƯỚC khi tăng\n    may.tuoi++;", "may.tuoi++;\n    p.bong = may.tuoi;"],
  "refault dùng <": [lai, "const lai = p.bong !== null && may.tuoi - p.bong < may.active.length;"],
  "coi bóng 0 là không có": [lai, "const lai = p.bong && may.tuoi - p.bong <= may.active.length;"],
  "refault luôn kích hoạt": [lai, "const lai = p.bong !== null;"],
  "refault không tăng tuoi": ["    may.active.unshift(p);\n    may.tuoi++;\n  } else", "    may.active.unshift(p);\n  } else"],
  "file bẩn tính là đã lấy": ["may.ghiDia(p); may.inactive.unshift(p); continue;", "may.ghiDia(p);"],
  "bẩn mà không ghi": ["if (p.loai === \"file\" && p.ban) { may.ghiDia(p); may.inactive.unshift(p); continue; }", ""],
  "không swap mà vẫn bỏ anon": ["if (p.loai === \"anon\" && !may.coSwap) { may.active.unshift(p); may.tuoi++; continue; }", ""],
  "quét không chặn trên": ["let luot = 2 * (may.active.length + may.inactive.length);", "let luot = Infinity;"],
  "chỉ quét một vòng": ["let luot = 2 * (may.active.length + may.inactive.length);", "let luot = n;"],
  "bỏ qua mlock": ["if (p.khoa) { may.khoaDS.push(p); continue; }", ""],
  "thuHoi không canBang": ["    canBang(may);\n", ""],
  "capPhat dùng >= low": ["soTrong(may) > may.low", "soTrong(may) >= may.low"],
  "capPhat dùng >= min": ["soTrong(may) > may.min", "soTrong(may) >= may.min"],
  "quên trang khóa khi đếm trống": ["may.inactive.length - may.khoaDS.length;", "may.inactive.length;"],
  "direct không đánh thức kswapd": ["may.kswapdDay = true;\n  if (soTrong(may) > may.min) return \"kswapd\";", "if (soTrong(may) > may.min) { may.kswapdDay = true; return \"kswapd\"; }"],
  "kswapd dừng ở low": ["while (soTrong(may) <= may.high) {\n    const k = thuHoi(may, may.high + 1", "while (soTrong(may) <= may.low) {\n    const k = thuHoi(may, may.low + 1"],
  "kswapd dừng khi bằng high": ["while (soTrong(may) <= may.high) {\n    const k = thuHoi(may, may.high + 1", "while (soTrong(may) < may.high) {\n    const k = thuHoi(may, may.high"],
  "kswapd không tắt cờ": ["may.kswapdDay = false;\n  return tong;", "return tong;"],
  "kswapd chạy cả khi chưa đánh thức": ["if (!may.kswapdDay) return 0;", ""],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + ctx.T.length, JSON.stringify(ctx.so())); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + ctx.T.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);

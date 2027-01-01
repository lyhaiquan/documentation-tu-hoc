import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-1-6.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, env = {}) => new Function(...Object.keys(env), '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...Object.values(env));
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "so sánh trực tiếp trong timeAfter": ["((b - a) | 0) < 0", "a > b"],
  "tính khoảng cách không ép 32 bit": ["let d = (e - w.jiffies) | 0;", "let d = e - w.jiffies;"],
  "làm tròn xuống (bỏ +1)": ["((e >>> (SHIFT * n)) + 1)", "(e >>> (SHIFT * n))"],
  "làm tròn lên kiểu ceil": ["((e >>> (SHIFT * n)) + 1)", "Math.floor((e + (1 << (SHIFT * n)) - 1) / (1 << (SHIFT * n)))"],
  "+1 chỉ ở tầng 0": ["((e >>> (SHIFT * n)) + 1)", "((e >>> (SHIFT * n)) + (n ? 0 : 1))"],
  "biên tầng dùng 8 thay vì 7": ["while (d >= (SIZE - 1) << (SHIFT * n)) n++;", "while (d >= SIZE << (SHIFT * n)) n++;"],
  "biên tầng dùng >": ["while (d >= (SIZE - 1)", "while (d > (SIZE - 1)"],
  "tầng cao xét ở mọi tick": ["if (w.jiffies & ((1 << s) - 1)) break;", ""],
  "chỉ xét tầng 0 và 1": ["n < LEVELS", "n < 2"],
  "chép đợt nổ ra mảng (hủy xong vẫn nổ)": ["for (const t of slot) { batch.add(t); t.slot = batch; }\n    slot.clear();", "for (const t of slot) { batch.add({ t }); }\n    slot.clear();"],
  "đặt t.slot = null sau callback": ["    t.slot = null;\n    t.fn();", "    t.fn();\n    t.slot = null;"],
  "tăng jiffies sau khi chạy callback": ["  w.jiffies = (w.jiffies + 1) >>> 0;                    // tăng TRƯỚC khi gọi callback\n  const batch", "  const J = (w.jiffies + 1) >>> 0;\n  const batch"],
  "add không gỡ chỗ cũ": ["  del(w, t);", "  "],
  "del quên đặt t.slot = null": ["  t.slot.delete(t);\n  t.slot = null;", "  t.slot.delete(t);"],
  "del luôn trả true": ["if (!t.slot) return false;", "if (!t.slot) return true;"],
  "không cắt quá tầm": ["{ d = MAX; e = (w.jiffies + MAX) >>> 0; }", "{ d = MAX; }"],
  "cắt quá tầm từ MAX": ["if (d >= (SIZE - 1) << (SHIFT * (LEVELS - 1)))", "if (d > MAX)"],
  "không xử lý quá hạn": ["if (d < 0) { d = 0; e = w.jiffies; }", ""],
};
// các bản sửa đặc biệt
const special = {
  "chép đợt nổ ra mảng (hủy xong vẫn nổ)": s => s.replace("const batch = new Set();", "const batch = [];").replace("for (const t of slot) { batch.add(t); t.slot = batch; }", "batch.push(...slot); for (const t of slot) t.slot = null;").replace("    batch.delete(t);\n", ""),
  "tăng jiffies sau khi chạy callback": s => { const a = s.indexOf("function tick"); return s.slice(0, a) + s.slice(a).replace("w.jiffies = (w.jiffies + 1) >>> 0;", "const J = (w.jiffies + 1) >>> 0;").replace(/w\.jiffies &/, "J &").replace("(w.jiffies >>> s)", "(J >>> s)").replace(/    t\.fn\(\);\n  }\n}/, "    t.fn();\n  }\n  w.jiffies = J;\n}"); },
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  const m = special[name] ? special[name](sol) : sol.replace(a, b);
  if (m === sol) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(m); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);

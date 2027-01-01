import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-4-2.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "findVma dùng >=": ["v.end > addr) || null", "v.end >= addr) || null"],
  "findVma chỉ trả vùng chứa addr": ["v.end > addr) || null", "v.end > addr && v.start <= addr) || null"],
  "mảnh quên dời offset": ["v.file ? v.off + (s - v.start) : 0", "v.off"],
  "dời offset theo e": ["v.off + (s - v.start)", "v.off + (e - v.start)"],
  "chỉ gộp một lần mỗi vùng": ["if (t && gopDuoc(t, v)) t.end = v.end;\n    else ra.push({ ...v });", "if (t && !t.x && gopDuoc(t, v)) { t.end = v.end; t.x = 1; }\n    else ra.push({ ...v });"],
  "không gộp": ["if (t && gopDuoc(t, v))", "if (false)"],
  "bỏ qua offset liên tục": ["(!a.file || a.off + (a.end - a.start) === b.off)", "true"],
  "so offset cả vùng ẩn danh": ["(!a.file || a.off + (a.end - a.start) === b.off)", "a.off + (a.end - a.start) === b.off"],
  "quên so shared": ["a.shared === b.shared && ", ""],
  "quên so quyền": ["a.prot === b.prot && ", ""],
  "quên so file": [" && a.file === b.file", ""],
  "gộp cả khi không kề": ["a.end === b.start && ", ""],
  "tìm từ dưới lên": ["a = h && ranh ? h : timCho(mm, len);", "a = h && ranh ? h : null;\n    if (a === null) { let d = mm.low; for (const w of mm.vmas) { if (w.start - d >= len) break; d = w.end; } a = d + len <= mm.high ? d : null; }"],
  "khe vừa khít bị bỏ": ["tren - v.end >= len", "tren - v.end > len"],
  "quên khoảng sát đáy": ["tren - len >= mm.low", "tren - len > mm.low"],
  "quên làm tròn độ dài": ["len = tron(len);\n  if", "if"],
  "bỏ qua gợi ý": ["a = h && ranh ? h :", "a ="],
  "dùng gợi ý dù bị chiếm": ["&& (!v || v.start >= h + len)", ""],
  "gợi ý chỉ xét điểm đầu": ["v.start >= h + len", "v.start > h"],
  "NOREPLACE chỉ xét điểm đầu": ["v && v.start < a + len", "v && v.start <= a"],
  "NOREPLACE bị bỏ qua": ["return \"EEXIST\";", ";"],
  "FIXED không gỡ vùng cũ": ["[...go(mm.vmas, a, a + len), moi]", "[...mm.vmas, moi]"],
  "kiểm trần sau khi đã gán": ["if (moi.length > mm.max) return \"ENOMEM\";\n  mm.vmas = moi;", "mm.vmas = moi;\n  if (moi.length > mm.max) return \"ENOMEM\";"],
  "kiểm trần trước khi gộp": ["if (moi.length > mm.max)", "if (vmas.length > mm.max)"],
  "trần dùng >=": ["moi.length > mm.max", "moi.length >= mm.max"],
  "trần chỉ kiểm ở mmap": ["if (moi.length > mm.max) return \"ENOMEM\";\n", ""],
  "trần kiểm trước mọi mmap": ["  let a;\n", "  let a;\n  if (mm.vmas.length >= mm.max) return \"ENOMEM\";\n"],
  "mprotect bỏ qua lỗ": ["if (x < e) return \"ENOMEM\";", ""],
  "mprotect chỉ xét hai đầu": ["if (x < e) return \"ENOMEM\";", "const p = findVma(mm.vmas, start), q = findVma(mm.vmas, e - 1);\n  if (!p || p.start > start || !q || q.start > e - 1) return \"ENOMEM\";"],
  "mprotect đổi cả VMA": ["({ ...manh(v, Math.max(v.start, start), Math.min(v.end, e)), prot })", "({ ...v, prot })"],
  "munmap quên kiểm căn trang": ["if (start % T || !len)", "if (!len)"],
  "munmap không làm tròn": ["go(mm.vmas, start, start + tron(len))", "go(mm.vmas, start, start + len)"],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);

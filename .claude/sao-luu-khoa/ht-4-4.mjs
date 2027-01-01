import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const file = process.argv[2] || S + "/bai/ht-4-4.txt";
const src = fs.readFileSync(file, "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const XOR = "const ban = pfn ^ (1 << o);", BIEN = "if (ban < z.start || ban >= z.end) break;", BAC = "if (mm.bac[ban] !== o) break;";
const bad = {
  "XOR tính theo đầu zone": [XOR, "const ban = ((pfn - z.start) ^ (1 << o)) + z.start;"],
  "bạn = pfn + 2^o": [XOR, "const ban = pfn + (1 << o);"],
  "bạn = pfn - 2^o": [XOR, "const ban = pfn - (1 << o);"],
  "không xét bậc của bạn": [BAC, "if (mm.bac[ban] === undefined || mm.bac[ban] < 0) break;"],
  "chỉ gộp một nấc": ["o++;\n  }", "o++;\n    break;\n  }"],
  "không dời đầu khối xuống": ["pfn &= ban;", ""],
  "không xét biên zone": [BIEN, ""],
  "chỉ xét biên dưới": [BIEN, "if (ban < z.start) break;"],
  "chỉ xét biên trên": [BIEN, "if (ban >= z.end) break;"],
  "biên trên dùng >": [BIEN, "if (ban < z.start || ban > z.end) break;"],
  "gộp quá bậc lớn nhất": ["while (o < mm.MAX) {", "while (o <= mm.MAX) {"],
  "dừng gộp sớm một bậc": ["while (o < mm.MAX) {", "while (o < mm.MAX - 1) {"],
  "quên xóa bac của bạn đã gộp": ["    mm.bac[ban] = -1;\n", ""],
  "quên gỡ bạn khỏi free list": ["z.free[o].delete(ban);", ""],
  "quên xóa bac khi cấp": ["z.free[o].delete(pfn);\n    mm.bac[pfn] = -1;", "z.free[o].delete(pfn);"],
  "không chặn trả hai lần": ['if (!mm.cap.has(pfn)) return "khong-cap";', ""],
  "chỉ chặn trả lại khối đầu trống": ['if (!mm.cap.has(pfn)) return "khong-cap";', 'if (mm.bac[pfn] >= 0) return "khong-cap";'],
  "không xét sai bậc": ['if (mm.cap.get(pfn) !== order) return "sai-bac";', ""],
  "tin bậc người gọi đưa": ['if (mm.cap.get(pfn) !== order) return "sai-bac";', "order = mm.cap.get(pfn);"],
  "trả nửa trên khi chẻ": ["const nua = pfn + (1 << o);\n      z.free[o].add(nua);\n      mm.bac[nua] = o;", "z.free[o].add(pfn);\n      mm.bac[pfn] = o;\n      pfn += 1 << o;"],
  "đưa khối lớn mà không chẻ": ["while (o > order) {", "while (o > o) {"],
  "lấy bậc lớn nhất": ["let o = order;\n    while (o <= mm.MAX && !z.free[o].size) o++;           // bậc nhỏ nhất đủ lớn\n    if (o > mm.MAX) continue;", "let o = mm.MAX;\n    while (o >= order && !z.free[o].size) o--;\n    if (o < order) continue;"],
  "thử THAP trước": ["[mm.zones[1], mm.zones[0]]", "[mm.zones[0], mm.zones[1]]"],
  "không sang zone dự phòng": ["[mm.zones[1], mm.zones[0]]", "[mm.zones[1]]"],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
console.log(fail ? "CÓ LỖI " + fail : "đạt");
process.exit(fail ? 1 : 0);

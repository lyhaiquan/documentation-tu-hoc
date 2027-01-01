// node 13-6.mjs : chạy bài kiểm của lab 13.6 trên lời giải, code ban đầu và các bản sai
import fs from "node:fs";
const src = fs.readFileSync(new URL("../bai/13-6.txt", import.meta.url), "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, x, i, all) => (i % 2 ? a : [...a, [x, all[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ":" + n).join(",") + "}")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap(t => {
  try { t.run(makeEnv(code)); return []; } catch (x) { return [t.name + " → " + (x.fail || x.message)]; }
});
const sol = sec.sol;
const sub = (a, b) => { if (!sol.includes(a)) throw new Error("không thấy đoạn cần thay: " + a); return sol.replace(a, b); };
const COND = "long.total >= minRequests && long.burn > r.burn && measure(r.short).burn > r.burn";
const BAD = {
  "chỉ cửa sổ dài": sub(COND, "long.total >= minRequests && long.burn > r.burn"),
  "chỉ cửa sổ ngắn": sub(COND, "long.total >= minRequests && measure(r.short).burn > r.burn"),
  "HOẶC thay cho VÀ": sub(COND, "long.total >= minRequests && (long.burn > r.burn || measure(r.short).burn > r.burn)"),
  "quên chia ngân sách": sub("bad / total / (1 - slo)", "bad / total"),
  "trung bình của tỉ lệ": sub("burn: total ? bad / total / (1 - slo) : 0", "burn: history.slice(-minutes).filter(Boolean).reduce((a, s) => a + (s.total ? s.bad / s.total : 0), 0) / Math.max(1, history.slice(-minutes).filter(Boolean).length) / (1 - slo)"),
  "null coi như 0 request": sub("if (sample === null) {", "if (sample === null) history[history.length - 1] = { total: 0, bad: 0 };\n      if (sample === null && ++missing === noDataAfter) out.push(\"nodata\");\n      if (false) {"),
  "null không chiếm chỗ cửa sổ": sub("history.push(sample);", "if (sample) history.push(sample);"),
  "không chờ clearAfter": sub("++quiet >= clearAfter", "true"),
  "quiet không đặt lại": sub("quiet = 0;\n        if", "if"),
  "gọi lại mỗi phút": sub("if (level > sent) {", "if (true) {"),
  "tụt mức thì quên đã gọi": sub("if (level > sent) { sent = level;", "const up = level > sent; sent = level; if (up) {"),
  "bỏ minRequests": sub("long.total >= minRequests && ", ""),
  "minRequests dùng >": sub("long.total >= minRequests", "long.total > minRequests"),
  "minRequests trên cửa sổ ngắn": sub("long.total >= minRequests", "measure(r.short).total >= minRequests"),
  "mức của luật đúng đầu tiên": sub("Math.max(0, ...rules.map((r, i) => active[i] ? RANK[r.severity] : 0))", "(active.includes(true) ? RANK[rules[active.indexOf(true)].severity] : 0)"),
  "nodata lặp mỗi phút": sub("++missing === noDataAfter", "++missing >= noDataAfter"),
  "đếm null không liền nhau": sub("missing = 0;\n\n      rules", "\n\n      rules"),
  "data-back mỗi lần sau null": sub("if (missing >= noDataAfter) out.push", "if (missing > 0) out.push"),
  "null tính là phút yên": sub("return out;\n      }\n      if (missing", "if (sent && !active.includes(true) && ++quiet >= clearAfter) { sent = 0; quiet = 0; out.push(\"resolve\"); }\n        return out;\n      }\n      if (missing"),
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length + "/" + TESTS.length); fail += s.length;
for (const [name, code] of [["code ban đầu", sec.start], ...Object.entries(BAD)]) {
  const r = run(code); if (!r.length) fail++;
  console.log(name + ":", r.length ? "trượt " + r.length + " (" + r.map(x => x.split(" → ")[0]).join("; ") + ")" : "LỌT");
}
process.exit(fail ? 1 : 0);

// Kiểm lab 13.5: lời giải qua hết; code ban đầu và từng bản sai trượt ít nhất một bài. Kèm tính lại số của slo.sql.
import fs from "fs";
const src = fs.readFileSync(new URL("../bai/13-5.txt", import.meta.url), "utf8").replace(/\r/g, "");
const sec = n => src.split("===" + n + "\n")[1].split(/\n===\w+\n/)[0];
const ok = (c, msg) => { if (!c) throw { fail: msg }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ":" + n).join(",") + "};")();
const { TESTS, makeEnv } = new Function("ok", "load", sec("worker") + "\nreturn {TESTS, makeEnv};")(ok, load);
const run = code => TESTS.filter(t => { try { t.run(makeEnv(code)); return false; } catch (e) { return true; } }).map(t => t.name);
const sol = sec("sol");
const sub = (a, b) => { if (!sol.includes(a)) throw new Error("không thấy đoạn: " + a); return sol.replace(a, b); };
const bad = {
  "code ban đầu": sec("start"),
  "SLI = trung bình tỉ lệ từng phút": sub("const sli = w.valid ? (w.valid - w.bad) / w.valid : null;", "const xs = buckets.filter(b => b.t > now - window && b.t <= now && b.valid); const sli = w.valid ? xs.reduce((s, b) => s + b.good / b.valid, 0) / xs.length : null;"),
  "không request thì SLI = 1": sub(": null;\n  const left", ": 1;\n  const left"),
  "cửa sổ lấy theo số phần tử": sub("for (const b of buckets) {\n      if", "for (const b of buckets.slice(-len)) {\n      if"),
  "biên dùng >=": sub("b.t > now - len", "b.t >= now - len"),
  "không bỏ phút tương lai": sub("&& b.t <= now", ""),
  "kẹp left về 0": sub("const left = w.valid ? 1 - w.bad / ((1 - target) * w.valid) : 1;", "const left = w.valid ? Math.max(0, 1 - w.bad / ((1 - target) * w.valid)) : 1;"),
  "burn tính trên cả cửa sổ": sub("const burn = r.valid ? r.bad / r.valid / (1 - target) : 0;", "const burn = w.valid ? w.bad / w.valid / (1 - target) : 0;"),
  "eta = left × window / burn": sub("let eta = null;", "return { sli, left, burn, eta: over(w.bad, w.valid) ? 0 : burn > 1 ? Math.ceil(left * window / burn) : null };\n  let eta = null;"),
  "dự báo quên phút cũ rời đi": sub("if (old) {", "if (false) {"),
  "dự báo giữ ngân sách cố định": sub("if (over(bad, valid))", "if (over(bad, w.valid))"),
  "trung bình chia theo số bucket": sub("for (let k = 1; k <= window; k++) {", "const n = buckets.filter(b => b.t > now - lookback && b.t <= now).length || 1;\n    for (let k = 1; k <= window; k++) {").replace("k * r.valid / lookback", "k * r.valid / n").replace("k * r.bad / lookback", "k * r.bad / n"),
  "lệch một phút khi rời cửa sổ": sub("at.get(now - window + k)", "at.get(now - window + k - 1)"),
  "đã vượt mà không trả 0": sub("if (over(w.bad, w.valid)) eta = 0;\n  else", "if (false) eta = 0;\n  else"),
  "so vượt dùng >= không sai số": sub("bad > (1 - target) * valid * (1 + 1e-9)", "bad >= (1 - target) * valid && bad > 0"),
  "so sánh không có sai số": sub(" * (1 + 1e-9);", ";"),
};
let fail = 0;
const s = run(sol);
console.log("lời giải:", s.length ? "TRƯỢT " + s : "qua hết " + TESTS.length); fail += s.length;
for (const [name, code] of Object.entries(bad)) {
  const f = run(code);
  console.log(name + ":", f.length ? "trượt " + f.length + " (" + f.join("; ") + ")" : "LỌT");
  if (!f.length && name !== "so sánh không có sai số") fail++;
}
// số của slo.sql (cùng công thức số nguyên)
let V = 0, Bd = 0, up = 0, v1 = 0, b1 = 0;
const q = (a, b) => Math.floor(a / b);
for (let t = 0; t < 43200; t++) {
  const valid = q((t + 1) * 1000000, 1440) - q(t * 1000000, 1440);
  const down = t >= 13000 && t <= 13003, dep = t >= 24000 && t <= 24359;
  const b = down ? valid : dep ? q((t + 1) * 1000000, 5760) - q(t * 1000000, 5760) : q((t + 1) * 9804, 43200) - q(t * 9804, 43200);
  V += valid; Bd += b; up += down ? 0 : 1; if (t > 24040 && t <= 24100) { v1 += valid; b1 += b; }
}
console.log("slo.sql:", { uptime: (100 * up / 43200).toFixed(2), valid: V, bad: Bd, sli: (100 * (V - Bd) / V).toFixed(2), used: Math.round(100 * Bd / (0.001 * V)), burn1h: Math.round(b1 / (0.001 * v1)) });
process.exit(fail ? 1 : 0);

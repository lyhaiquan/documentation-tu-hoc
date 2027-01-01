import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-3-5.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, g = {}) => new Function(...Object.keys(g), '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...Object.values(g));
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "kéo hết chênh lệch": ["Math.floor((src.rq.length - toi.rq.length) / 2)", "src.rq.length - toi.rq.length"],
  "làm tròn lên": ["Math.floor((src.rq.length - toi.rq.length) / 2)", "Math.ceil((src.rq.length - toi.rq.length) / 2)"],
  "chênh 1 cũng kéo": ["c.rq.length - toi.rq.length >= 2)", "c.rq.length - toi.rq.length >= 1)"],
  "tính số cần kéo trước khi khóa": ["      k.lock(a); k.lock(b);                     // id tăng dần: không deadlock\n      let can = Math.floor((src.rq.length - toi.rq.length) / 2);  // tính SAU khi khóa", "      let can = Math.floor((src.rq.length - toi.rq.length) / 2);\n      k.lock(a); k.lock(b);"],
  "khóa mình trước": ["k.lock(a); k.lock(b);", "k.lock(me); k.lock(src.id);"],
  "quên nhả khóa khi không kéo được": ["k.unlock(b); k.unlock(a);", "if (keo) { k.unlock(b); k.unlock(a); }"],
  "quên kiểm đang chạy": ["t.chay || ", ""],
  "quên affinity": [" || !t.cpus.includes(me)", ""],
  "quên cache nóng": ["        if (k.now - t.lastRun < NONG && toi.hong <= CO_GANG) continue;\n", ""],
  "nóng dùng <=": ["k.now - t.lastRun < NONG", "k.now - t.lastRun <= NONG"],
  "ngưỡng hỏng lệch một (>=)": ["toi.hong <= CO_GANG", "toi.hong < CO_GANG"],
  "nóng không bao giờ được đi": [" && toi.hong <= CO_GANG", ""],
  "quên đặt lại hong": ["toi.hong = 0; ", ""],
  "tăng hong cả khi không lệch": ["if (lech) toi.hong++;", "toi.hong++;"],
  "bỏ cuộc sau hàng đầu tiên": ["      if (keo) { toi.hong = 0; return keo; }", "      if (keo) { toi.hong = 0; return keo; }\n      toi.hong++; return 0;"],
  "không ưu tiên cụm": ["(c.cum === toi.cum) === gan && ", "gan && "],
  "chỉ xét cụm mình": ["for (const gan of [true, false])", "for (const gan of [true])"],
  "cụm xa trước": ["for (const gan of [true, false])", "for (const gan of [false, true])"],
  "hàng nhẹ trước": ["b.rq.length - a.rq.length ||", "a.rq.length - b.rq.length ||"],
  "bằng nhau lấy id lớn": ["|| a.id - b.id);\n    for", "|| b.id - a.id);\n    for"],
  "chỉ xét đúng số task đầu hàng": ["for (const t of [...src.rq]) {", "for (const t of src.rq.slice(0, can)) {"],
  "duyệt mảng đang bị sửa": ["for (const t of [...src.rq]) {", "for (const t of src.rq) {"],
  "đánh thức: quét mọi cụm": ["c.cum === cpu[dich].cum && duoc", "duoc"],
  "đánh thức: bỏ qua đích đang rảnh": ["  if (ranh(dich)) return dich;\n", ""],
  "đánh thức: chỗ cũ quên affinity": ["else if (duoc(t.prev)) dich", "else if (true) dich"],
  "đánh thức: waker quên affinity": ["if (duoc(waker) && (", "if (("],
  "đánh thức: tải bằng thì lấy waker": ["cpu[waker].rq.length < cpu[t.prev].rq.length", "cpu[waker].rq.length <= cpu[t.prev].rq.length"],
  "đánh thức: không xét waker": ["if (duoc(waker) && (!duoc(t.prev) || cpu[waker].rq.length < cpu[t.prev].rq.length))", "if (false)"],
  "đánh thức: fallback lấy CPU đầu": [".sort((a, b) => a.rq.length - b.rq.length || a.id - b.id)", ""],
  "đánh thức: CPU rảnh quên affinity": ["duoc(c.id) && ranh(c.id)", "ranh(c.id)"],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b, drop]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  let code = sol; for (const d of drop || []) code = code.replace(d, "");
  const r = run(code.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);

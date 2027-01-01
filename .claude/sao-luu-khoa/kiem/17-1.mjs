// Kiểm lab 17.1: lời giải qua hết, code ban đầu và từng bản sai trượt. Thêm --so để in bảng "chạy thẳng / lời giải".
import fs from "node:fs";
const root = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/17-1.txt", "utf8").replace(/\r/g, "");
const sec = n => src.split(new RegExp("^===" + n + "\\n", "m"))[1].split(/^===\w+\n/m)[0];
const lab = fs.readFileSync(root + "/assets/tc-lab.js", "utf8");
const harness = lab.slice(lab.indexOf("function HARNESS() {") + "function HARNESS() {".length, lab.indexOf("const bodyOf")).replace(/\}\s*$/, "");
const worker = sec("worker");
async function run(code, extra = "") {
  return await new Promise((resolve, reject) => {
    const ports = [];
    const Chan = class { constructor() { const c = new MessageChannel(); ports.push(c); return c; } };
    let onmsg;
    const fn = new Function("MessageChannel", "postMessage", "__set", harness + "\n" + worker + "\n" + extra + "\n__set(onmessage);");
    let onmessage;
    globalThis.onmessage = null;
    fn(Chan, m => { ports.forEach(c => c.port1.close()); resolve(m); }, f => { onmsg = f; });
    onmsg({ data: code }).catch(reject);
  });
}
const sol = sec("sol"), start = sec("start");
const bad = {
  "không kiểm vacuum": ["if (r.rows.some(row => wraparound(row.query))) skipped++;", "if (false) skipped++;"],
  "bỏ qua mọi autovacuum": ['q.endsWith("(to prevent wraparound)") &&\n    tables.some(t => q.includes("public." + t + " "))', 'tables.some(t => new RegExp("public\\\\." + t + "(?![a-z_])").test(q))'],
  "includes orders": ['q.includes("public." + t + " ")', "q.includes(t)"],
  "chỉ kiểm bảng đầu": ['tables.some(t => q.includes("public." + t + " "))', 'q.includes("public." + tables[0] + " ")'],
  "không lock_timeout": ["await conn.query(`SET LOCAL lock_timeout = '${lockTimeoutMs}ms'`);", ""],
  "SET thay vì SET LOCAL": ["SET LOCAL lock_timeout", "SET lock_timeout"],
  "thử lại mọi lỗi": ['if (err.code !== "55P03") throw err;', ""],
  "không jitter": ["random() * Math.min", "Math.min"],
  "không trần backoff": ["Math.min(capMs, baseMs * 2 ** (round - 1))", "baseMs * 2 ** (round - 1)"],
  "không backoff lũy thừa": ["baseMs * 2 ** (round - 1)", "baseMs"],
  "mũ lệch một vòng": ["2 ** (round - 1)", "2 ** round"],
  "ngủ khi còn cầm connection": ["await conn.query(\"ROLLBACK\");\n          if", "await conn.query(\"ROLLBACK\");\n          await sleep(10);\n          if"],
  "không kiểm hạn tổng": ["if (now() - start + delay + lockTimeoutMs > deadlineMs) break;", ""],
  "hạn tổng quên lockTimeout": ["delay + lockTimeoutMs > deadlineMs", "delay > deadlineMs"],
  "hạn tổng dùng >=": ["lockTimeoutMs > deadlineMs", "lockTimeoutMs >= deadlineMs"],
  "hạn tính từ 0": ["now() - start + delay", "now() + delay"],
  "ngủ sau vòng cuối": ["if (round >= maxAttempts) break;\n    const delay", "const delay"],
  "bỏ qua không tính vòng": ["if (round >= maxAttempts) break;", "if (sent >= maxAttempts || skipped >= 100) break;"],
  "không release": ["conn.release();                        // trả trước khi ngủ", ""],
  "maxPods bỏ surge": ["Math.ceil(p * b.surgePercent / 100)", "0"],
  "maxPods surge làm tròn xuống": ["Math.ceil(p * b.surgePercent / 100)", "Math.floor(p * b.surgePercent / 100)"],
  "maxPods trừ 25% thẳng": ["for (let p = slots; p > 0; p--)", "return Math.max(0, Math.floor(slots * (1 - b.surgePercent / 100)));\n  for (let p = slots; p > 0; p--)"],
  "maxPods quên draining": [" - b.draining", ""],
  "maxPods quên reserved": [" - b.reserved", ""],
  "kiểm một lần rồi nhớ": ["if (r.rows.some(row => wraparound(row.query))) skipped++;", "if (round === 1 && r.rows.some(row => wraparound(row.query))) skipped++;"],
  "rollback quên khi 55P03": ['await conn.query("ROLLBACK");', ""],
  "đuôi wraparound thiếu khoảng trắng tên bảng": ['q.includes("public." + t + " ")', 'q.includes("public." + t)'],
  "maxPods âm": ["return 0;\n}", "return slots;\n}"],
};
const show = m => m.fatal ? m.fatal : m.results.filter(r => !r.ok).map(r => r.name + ": " + r.msg).join(" | ");
let fails = 0;
const a = await run(sol);
console.log("LỜI GIẢI:", a.fatal || `${a.results.filter(r => r.ok).length}/${a.results.length}`, show(a));
if (a.fatal || a.results.some(r => !r.ok)) fails++; else for (const r of a.results) console.log("   ", r.name, "|", r.meta);
const s = await run(start);
console.log("BAN ĐẦU:", s.fatal || `${s.results.filter(r => r.ok).length}/${s.results.length}`);
if (!s.fatal && s.results.every(r => r.ok)) fails++;
for (const [name, [x, y]] of Object.entries(bad)) {
  if (!sol.includes(x)) { console.log("KHÔNG THẤY đoạn:", name); fails++; continue; }
  const m = await run(sol.replace(x, () => y));
  const f = m.fatal ? [m.fatal] : m.results.filter(r => !r.ok).map(r => r.name);
  console.log(f.length ? "trượt " : "LỌT  ", name, "→", f.join("; "));
  if (!f.length) fails++;
}
if (process.argv.includes("--so")) {
  const table = `TESTS.length = 0; TESTS.push({ name: "so", desc: "", async run(e) {
    for (const ms of [0]) { const r = await e.go([{ query: WRAP() }]); TESTS.out = r; 
      postMessage({ so: { sent: r.st.log.length, waiting: r.stats.waiting, took: r.took, value: r.value } }); } } });`;
  for (const [n, c] of [["chạy thẳng", start], ["lời giải", sol]]) { const m = await run(c, table); console.log(n, JSON.stringify(m.so || m)); }
}
console.log(fails ? "CÓ " + fails + " VẤN ĐỀ" : "ĐẠT");
process.exit(fails ? 1 : 0);

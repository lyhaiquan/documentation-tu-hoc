// Kiểm lab 13.2: lời giải qua hết, code ban đầu và mỗi bản sai trượt ít nhất 1 bài.
import { readFileSync } from "node:fs";
const root = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/";
const src = readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/13-2.txt", "utf8").replace(/\r/g, "");
const part = n => src.split(new RegExp("^===" + n + "\\n", "m"))[1].split(/^===\w+\n/m)[0];
const lab = readFileSync(root + "assets/tc-lab.js", "utf8").replace(/\r/g, "");
const harness = lab.slice(lab.indexOf("function HARNESS() {") + "function HARNESS() {".length, lab.lastIndexOf("}", lab.indexOf("const bodyOf")));
function run(code) {
  return new Promise(res => {
    const f = new Function("postMessage", "let onmessage;\n" + harness + "\n" + part("worker") + "\nreturn c => onmessage({ data: c });");
    f(res)(code);
  });
}
const sol = part("sol");
const M = (a, b) => { if (!sol.includes(a)) throw new Error("không thấy đoạn: " + a); return sol.replace(a, () => b); };
const bad = {
  "nối chuỗi thay JSON": M("return JSON.stringify({ ...head, ...bindings, ...fields, ...head, ...own }, clean);", 'return `{"ts":${head.ts},"level":"${level}","msg":"${msg}"}`;'),
  "fields đè trường cố định": M("...fields, ...head, ...own", "...fields"),
  "fields đè request_id": M("...head, ...own }", "...head }"),
  "child sửa bindings cha": M("make({ ...bindings, ...more }, sink)", "make(Object.assign(bindings, more), sink)"),
  "mức sao chép theo logger": M("const make = (bindings, sink) => {\n", "const make = (bindings, sink) => {\n    let min2 = min;\n").replace("RANK[level] >= min)", "RANK[level] >= min2)"),
  "che chỉ tầng đầu": M("...fields, ...head, ...own }, clean);", "...fields, ...head, ...own });").replace("const own =", "for (const k in fields) if (secret.has(k.toLowerCase())) fields = { ...fields, [k]: '[REDACTED]' };\n    const own ="),
  "che sửa object gốc": M("const head = { ts: now(), level, msg };", "const head = { ts: now(), level, msg };\n    const walk = o => { for (const k in o) { if (secret.has(k.toLowerCase())) o[k] = '[REDACTED]'; else if (o[k] && typeof o[k] === 'object') walk(o[k]); } };\n    walk(fields);"),
  "che phân biệt hoa thường": M("secret.has(key.toLowerCase())", "secret.has(key)"),
  "Error thành {}": M(": v instanceof Error ? { name: v.name, message: v.message, stack: v.stack } : v;", ": v;"),
  "regex không neo": M("/^[A-Za-z0-9._-]{8,64}$/", "/[A-Za-z0-9._-]{8,64}/"),
  "regex không kiểm kiểu": M('typeof incoming === "string" && ', ""),
  "id ở biến chung": M("const own = bindings.request_id === undefined ? {} : { request_id: bindings.request_id };", "const own = current ? { request_id: current } : {};").replace("const RANK", "let current;\nconst RANK").replace("const mine =", "current = id;\n        const mine ="),
  "stringify lúc xả": M("sink(format(bindings, level, msg, fields), level);", "sink(() => format(bindings, level, msg, fields), level);").replaceAll("write(line)", "write(line())").replace("write(format(mine", "write(format(mine").replace("return make({}, line => write(line()));", "return make({}, line => write(line()));"),
  "lỗi ném không xả": M("failure = err;\n          flush();", "failure = err;"),
  "tổng kết trước khi xả": M("failure = err;\n          flush();", "failure = err;\n          setTimeout(flush, 0);"),
  "bucket <= keepPercent": M("bucket(id) < keepPercent", "bucket(id) <= keepPercent"),
  "chỉ error mới xả": M("RANK[level] >= RANK.warn", "RANK[level] >= RANK.error"),
  "xả không xóa bộ đệm": M("buffer.splice(0).forEach", "buffer.forEach"),
  "xả xong vẫn đệm": M("open = true; buffer", "buffer"),
  "bỏ dòng mới nhất": M("buffer.shift(); dropped++;", "buffer.pop(); dropped++;"),
  "không trần": M("if (buffer.length > maxBuffer)", "if (false)"),
  "dropped dùng chung": M("let open = bucket(id) < keepPercent, dropped = 0,", "let open = bucket(id) < keepPercent,").replace("let min =", "let dropped = 0;\n  let min ="),
  "không tổng kết khi lỗi": M("write(format(mine, failure", "if (!failure) write(format(mine, failure"),
  "tổng kết bị mức log chặn": M('write(format(mine, failure ? "error" : worst,', 'if (RANK.info >= min) write(format(mine, failure ? "error" : worst,'),
  "nuốt lỗi": M("flush();\n          throw err;", "flush();"),
  "quên trả kết quả": M("return await handler(rlog);", "await handler(rlog);"),
};
let fail = 0;
for (const [name, code] of [["LỜI GIẢI", sol], ["CODE BAN ĐẦU", part("start")], ...Object.entries(bad)]) {
  const r = await run(code);
  if (r.fatal) { console.log(name, "FATAL", r.fatal); fail++; continue; }
  const wrong = r.results.map((t, i) => t.ok ? null : i + 1).filter(Boolean);
  console.log(name.padEnd(28), `qua ${r.results.length - wrong.length}/${r.results.length}`, "trượt:", wrong.join(",") || "-");
  if (name === "LỜI GIẢI" ? wrong.length : !wrong.length) { fail++; if (name === "LỜI GIẢI") r.results.filter(t => !t.ok).forEach(t => console.log("   ", t.name, t.msg)); }
}
console.log(fail ? "CÒN " + fail + " LỖI" : "ĐẠT");
process.exit(fail ? 1 : 0);

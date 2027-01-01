// Kiểm lab bài 9.4: chạy đúng HARNESS của tc-lab.js trên lab trong trang đã dựng
import fs from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const lib = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const harness = lib.slice(lib.indexOf("function HARNESS() {") + 20, lib.indexOf("const bodyOf")).trimEnd().replace(/\}$/, "");
const page = fs.readFileSync(KH + "/bai/9-4-dead-letter-queue.html", "utf8");
let LAB; new Function("TC", page.slice(page.indexOf("const LAB_START"), page.lastIndexOf("</script>")))({ mountLab: o => (LAB = o) });
const w = LAB.worker.toString(), body = w.slice(w.indexOf("{") + 1, w.lastIndexOf("}"));
const run = code => new Promise(res => {
  const t0 = Date.now();
  const post = d => res({ ...d, ms: Date.now() - t0 });
  const api = new Function("postMessage", "MessageChannel", "let onmessage;" + harness + "\n" + body + "\nreturn d => onmessage(d);");
  api(post, MessageChannel)({ data: code });
});
const S = LAB.solution;
const sub = (a, b) => { if (!S.includes(a)) throw new Error("không tìm thấy: " + a); return S.replace(a, () => b); };
const BAD = {
  "ack trước khi ghi DLQ": sub("function toDlq(env, msg, error, tries) {\n", "function toDlq(env, msg, error, tries) {\n  env.ack(msg);\n"),
  "ack trước khi đặt lịch thử lại": sub("env.retryLater(msg, d", "env.ack(msg); env.retryLater(msg, d"),
  "ack trước khi xử lý": sub("    env.handle(msg);\n", "    env.ack(msg);\n    env.handle(msg);\n"),
  "đếm trong biến RAM": "const M = new Map();\n" + S.replaceAll("env.getTries(msg.id)", "(M.get(msg.id) || 0)").replaceAll("env.setTries(msg.id, ", "M.set(msg.id, "),
  "đếm sau khi lỗi (trong catch)": sub("  env.setTries(msg.id, tries);                    ", "").replace("  } catch (e) {\n", "  } catch (e) {\n    env.setTries(msg.id, tries);\n"),
  "không kiểm số lần trước khi làm": sub('if (tries > MAX) return toDlq(env, msg, "MAX_TRIES", tries - 1);', ""),
  "lệch một: tries > MAX trong catch": sub("if (tries >= MAX)", "if (tries > MAX)"),
  "lỗi vĩnh viễn cũng thử lại": sub("if (PERMANENT.includes(e.code))", "if (false)"),
  "lỗi lạ coi là vĩnh viễn": sub("PERMANENT.includes(e.code)", '!["TIMEOUT", "HTTP_503", "HTTP_429", "ECONNREFUSED", "HTTP_401"].includes(e.code)'),
  "bản thử lại chỉ còn id": sub("env.retryLater(msg, d", "env.retryLater({ id: msg.id }, d"),
  "sập thì trả lượt về 0": sub("env.setTries(msg.id, tries - 1)", "env.setTries(msg.id, 0)"),
  "ping trước khi xét vĩnh viễn": sub("    if (PERMANENT.includes(e.code)) return toDlq(env, msg, e.code, tries);\n", "").replace("      return;                                     // không ack\n    }\n", "      return;\n    }\n    if (PERMANENT.includes(e.code)) return toDlq(env, msg, e.code, tries);\n"),
  "thiếu HTTP_422": sub(', "HTTP_422"', ""),
  "coi 401 là lỗi vĩnh viễn": sub('"HTTP_422"]', '"HTTP_422", "HTTP_401"]'),
  "không jitter": sub("d * (0.5 + 0.5 * env.random())", "d"),
  "full jitter [0,d]": sub("d * (0.5 + 0.5 * env.random())", "d * env.random()"),
  "backoff cố định": sub("BASE * 4 ** (tries - 1)", "BASE"),
  "không hỏi ping (đổ hết vào DLQ)": sub("if (!env.ping())", "if (false)"),
  "ping sau khi kiểm MAX": sub("    if (tries >= MAX) return toDlq(env, msg, e.code, tries);\n", "").replace("    if (!env.ping())", "    if (tries >= MAX) return toDlq(env, msg, e.code, tries);\n    if (!env.ping())"),
  "dừng nhưng không trả lại lượt": sub("      env.setTries(msg.id, tries - 1);\n", ""),
  "trả lượt nhưng không dừng": sub("      env.pause(PAUSE);\n", ""),
  "dừng rồi ack luôn (mất tin)": sub("      return;                                     // không ack\n", ""),
  "ngủ tại chỗ thay vì hàng trễ": sub("env.retryLater(msg, d * (0.5 + 0.5 * env.random()));", "env.pause(d); return;"),
  "DLQ thiếu body": sub("body: msg.body, ", ""),
  "DLQ đổi body thành object": sub("body: msg.body", "body: JSON.parse(msg.body)"),
  "DLQ thiếu source": sub("source: msg.source,", ""),
  "DLQ thiếu failedAt": sub(", failedAt: env.now()", ""),
  "redrive xóa trước khi đưa về": sub("    env.setTries(r.id, 0);\n", "    env.dlqRemove(r.id);\n    env.setTries(r.id, 0);\n"),
  "redrive không reset số lần": sub("    env.setTries(r.id, 0);\n", ""),
  "redrive reset số lần sau khi xóa": sub("    env.setTries(r.id, 0);\n", "").replace("    env.dlqRemove(r.id);                          // xóa SAU khi đã đưa về hàng\n", "    env.dlqRemove(r.id);\n    env.setTries(r.id, 0);\n"),
  "redrive không giãn tốc độ": sub("i * 1000 / perSecond", "0"),
  "redrive bỏ qua limit": sub(".slice(0, limit)", ""),
  "redrive bỏ qua bộ lọc": sub("r.error === code", "true"),
  "redrive id mới": sub("{ id: r.id, key", "{ id: r.id + '-r', key"),
};
let fail = 0;
const show = r => r.fatal ? r.fatal : r.results.filter(x => !x.ok).map(x => x.name).join(" | ");
const sol = await run(S);
const solOk = !sol.fatal && sol.results.every(r => r.ok);
console.log("lời giải:", solOk ? `qua ${sol.results.length}/${sol.results.length}` : "TRƯỢT " + JSON.stringify(sol.results?.filter(r => !r.ok) ?? sol), sol.ms + "ms"); if (!solOk) fail++;
if (LAB.ntests !== sol.results.length) { console.log("ntests lệch"); fail++; }
for (const [n, c] of [["code ban đầu", LAB.start], ...Object.entries(BAD)]) {
  const r = await run(c), bad = r.fatal || r.results.filter(x => !x.ok).length;
  console.log(bad ? "trượt " : "LỌT  ", n, "→", r.fatal ? r.fatal : bad + " bài: " + show(r).slice(0, 150)); if (!bad) fail++;
}
console.log(fail ? "CÓ " + fail + " LỖI" : "ĐẠT");
process.exit(fail ? 1 : 0);

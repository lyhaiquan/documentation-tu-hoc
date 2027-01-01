// chạy bài kiểm trực tiếp từ các mảnh (dùng khi soạn)
import fs from "fs";
const D = "D:/Temp/claude/s/808512082245/scratchpad/kiem/8-6-src/";
const lab = fs.readFileSync("D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/assets/tc-lab.js", "utf8");
const h = lab.slice(lab.indexOf("function HARNESS() {") + 20, lab.indexOf("const bodyOf"));
const harness = h.slice(0, h.lastIndexOf("}"));
for (const f of ["sol", "start"]) {
  const out = []; const post = m => out.push(m); let onmessage;
  const run = new Function("postMessage", "MessageChannel", harness.replace("onmessage = async", "const om = async") + fs.readFileSync(D + "worker.js", "utf8") + "\nreturn om;");
  class MC { constructor() { this.port1 = {}; this.port2 = { postMessage: () => setImmediate(() => this.port1.onmessage()) }; } }
  await run(post, MC)({ data: fs.readFileSync(D + f + ".js", "utf8") });
  console.log(f); for (const r of out[0].results) console.log(r.ok ? " ok " : " X  ", r.name, r.ok ? r.meta : r.msg);
}

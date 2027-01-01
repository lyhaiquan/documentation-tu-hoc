import fs from "fs";
import vm from "vm";
const root = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/10-4.txt", "utf8").replace(/\r/g, "");
const sec = n => src.split(new RegExp("^===" + n + "\\n", "m"))[1].split(/^===\w+\n/m)[0];
const lab = fs.readFileSync(root + "/assets/tc-lab.js", "utf8").replace(/\r/g, "");
const h = lab.slice(lab.indexOf("function HARNESS() {"), lab.indexOf("const bodyOf"));
const body = h.slice(h.indexOf("{") + 1, h.lastIndexOf("}"));

function run(code) {
  return new Promise(res => {
    const chans = [];
    class MC extends MessageChannel { constructor() { super(); chans.push(this); } }
    const ctx = { MessageChannel: MC, console, postMessage: d => { res(d); chans.forEach(c => c.port1.close()); } };
    vm.createContext(ctx);
    vm.runInContext(body + "\n" + sec("worker") + "\n;globalThis.__go = onmessage;", Object.assign(ctx, { onmessage: null }));
    ctx.__go({ data: code });
  });
}
const sol = sec("sol"), start = sec("start");
const sub = (a, b) => { if (!sol.includes(a)) throw new Error("không thấy đoạn: " + a); return sol.replace(a, b); };
const BAD = {
  "timeout ghi mẫu bằng đúng timeoutMs": sub("r.latencies.push(now() - due)", 'r.latencies.push(outcome === "timeouts" ? timeoutMs : now() - due)'),
  "lỗi tới muộn đếm lần hai": sub('send(i).then(() => "ok", () => "errors"),', 'send(i).then(() => "ok", () => { if (now() - due > timeoutMs) r.errors++; return "errors"; }),'),
  "code ban đầu (closed loop)": start,
  "đo từ giờ thực gửi": sub("    free--;\n", "    free--;\n    const sentAt = now();\n").replace("r.latencies.push(now() - due)", "r.latencies.push(now() - sentAt)"),
  "lịch cộng dồn sleep": sub("if (due > now()) await sleep(due - now());", "if (i) await sleep(1000 / rate);"),
  "sleep cả khi đã trễ": sub("if (due > now()) await sleep(due - now());", "await sleep(due - now());"),
  "làm tròn khoảng cách": sub("const due = start + i * 1000 / rate;", "const due = start + i * Math.round(1000 / rate);"),
  "await từng request": sub("jobs.push(new Promise(", "await (new Promise(").replace("else waiting.push(job);\n    }));", "else waiting.push(job);\n    }));"),
  "bỏ trần kết nối": sub("if (free > 0) fire(job);", "if (true) fire(job);"),
  "hết chỗ thì bỏ request": sub("else waiting.push(job);", "else done();"),
  "hàng đợi LIFO": sub("fire(waiting.shift())", "fire(waiting.pop())"),
  "timeout không nhả chỗ": sub("    free++;\n", "    if (outcome === \"timeouts\") return done();\n    free++;\n"),
  "lỗi không nhả chỗ": sub("    free++;\n", "    if (outcome === \"errors\") return done();\n    free++;\n"),
  "không ghi mẫu timeout": sub('if (outcome !== "errors")', 'if (outcome === "ok")'),
  "ghi cả mẫu lỗi": sub('if (outcome !== "errors") ', ""),
  "trả lời muộn đếm lần hai": sub('send(i).then(() => "ok", () => "errors"),', 'send(i).then(() => { setTimeoutLate(); return "ok"; }, () => "errors"),').replace("setTimeoutLate(); ", "if (now() - due > timeoutMs) r.ok++; "),
  "timeout tính từ giờ dự kiến": sub("sleep(timeoutMs)", "sleep(Math.max(0, due + timeoutMs - now()))"),
  "trả về trước khi xong": sub("await Promise.all(jobs);", ""),
  "trễ giờ thì bỏ lượt": sub("if (due > now()) await sleep(due - now());", "if (due > now()) await sleep(due - now());\n    else if (now() - due > 1000 / rate) continue;"),
  "biên <= durationMs": sub("i * 1000 / rate < durationMs", "i * 1000 / rate <= durationMs"),
  "không timeout": sub('      sleep(timeoutMs).then(() => "timeouts"),\n', ""),
  "maxLag không cập nhật": sub("r.maxLag = Math.max(r.maxLag, now() - due);", ""),
  "maxLag lấy lần cuối": sub("r.maxLag = Math.max(r.maxLag, now() - due);", "r.maxLag = now() - due;"),
};
let fail = 0;
const t = Date.now();
const s = await run(sol);
console.log("LỜI GIẢI", s.fatal || s.results.map((r, i) => r.ok ? "✓" : "\n  ✕ " + (i + 1) + " " + r.name + ": " + r.msg).join(""), (Date.now() - t) + " ms");
if (s.fatal || s.results.some(r => !r.ok)) fail++; else console.log("  meta:", s.results[8].meta);
for (const [n, code] of Object.entries(BAD)) {
  const d = await run(code);
  const f = d.fatal ? d.fatal : d.results.map((r, i) => r.ok ? null : i + 1).filter(Boolean);
  console.log((f.length ? "trượt " : "LỌT   ") + n + " → " + f);
  if (!f.length) fail++;
}

/* số liệu trong bài */
const pct = (a, p) => [...a].sort((x, y) => x - y)[Math.ceil(p * a.length - 1e-9) - 1];
const stat = a => `n=${a.length} avg=${(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1)} p50=${pct(a, .5)} p99=${pct(a, .99)} max=${Math.max(...a)}`;
const closed = []; for (let t = 0; t < 100000;) { const l = t >= 40000 && t < 50000 ? 50000 - t + 10 : 10; closed.push(l); t += l; }
const open = [...Array(10000).keys()].map(i => { const t = i * 10; return t >= 40000 && t < 50000 ? 50000 - t + 10 : 10; });
const vus = []; let dropped = 0; { let busy = []; for (let i = 0; i < 10000; i++) { const t = i * 10; busy = busy.filter(x => x > t); if (busy.length >= 50) { dropped++; continue; } const l = t >= 40000 && t < 50000 ? 50000 - t + 10 : 10; busy.push(t + l); vus.push(l); } }
const corr = iv => closed.flatMap(v => { const o = [v]; if (v > iv) for (let m = v - iv; m >= iv; m -= iv) o.push(m); return o; });
console.log("closed", stat(closed)); console.log("open  ", stat(open)); console.log("50 VU ", stat(vus), "dropped", dropped);
for (const iv of [100, 10, 1]) console.log("bù", iv, stat(corr(iv)));
process.exit(fail ? 1 : 0);

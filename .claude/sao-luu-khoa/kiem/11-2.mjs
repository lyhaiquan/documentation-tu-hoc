// Kiểm bài 11.2: lab (nạp từ trang đã dựng, HARNESS thật) và mọi bước animation (g giả)
import fs from "fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const html = fs.readFileSync(KH + "/bai/11-2-retry-storm.html", "utf8");
const body = f => { const s = f.toString(); return s.slice(s.indexOf("{") + 1, s.lastIndexOf("}")); };
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const harness = lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf")).trim();
let cfg;
const labScript = html.split("<script>").pop().split("</script>")[0];
new Function("TC", labScript)({ mountLab: o => (cfg = o) });
const src = body(new Function("return (" + harness + ")")()) + "\n" + body(cfg.worker);
async function run(code) {
  return await new Promise((res, rej) => {
    let h;
    const postMessage = d => res(d);
    const self = new Function("postMessage", "MessageChannel", "let onmessage;\n" + src + "\n;return onmessage;")(postMessage, MessageChannel);
    self({ data: code }).catch(rej);
  });
}
const sol = cfg.solution;
const sub = (a, b) => { if (!sol.includes(a)) throw new Error("không thấy đoạn: " + a); return sol.replace(a, () => b); };
const MUT = {
  "thùng riêng cho mỗi call": sub("    async call(fn) {\n", "    async call(fn) {\n      let tokens = maxTokens;\n"),
  "jitter, không budget": sub("if (tokens < 1 - 1e-9) throw e;", ""),
  "budget, không jitter": sub("random() * Math.min", "Math.min"),
  "không có trần cap": sub("Math.min(cap, base * 2 ** (n - 1))", "base * 2 ** (n - 1)"),
  "lấy token cả ở lần cuối": sub("if (!RETRYABLE.includes(e.code) || n >= maxAttempts) throw e;\n          if (tokens < 1 - 1e-9) throw e;                  // hết budget: trả lỗi, không ngủ\n          tokens -= 1;", "if (!RETRYABLE.includes(e.code)) throw e;\n          if (tokens < 1 - 1e-9) throw e;\n          tokens -= 1;\n          if (n >= maxAttempts) throw e;"),
  "lấy token cho lỗi vĩnh viễn": sub("if (!RETRYABLE.includes(e.code) || n >= maxAttempts) throw e;\n          if (tokens < 1 - 1e-9) throw e;                  // hết budget: trả lỗi, không ngủ\n          tokens -= 1;", "if (tokens < 1 - 1e-9) throw e;\n          tokens -= 1;\n          if (!RETRYABLE.includes(e.code) || n >= maxAttempts) throw e;"),
  "bỏ qua Retry-After": sub("(e.retryAfter || 0) + backoff", "backoff"),
  "Retry-After không jitter": sub("(e.retryAfter || 0) + backoff", "e.retryAfter || backoff"),
  "max(retryAfter, backoff)": sub("(e.retryAfter || 0) + backoff", "Math.max(e.retryAfter || 0, backoff)"),
  "thùng không trần": sub("Math.min(maxTokens, tokens + ratio)", "tokens + ratio"),
  "số mũ lệch một": sub("2 ** (n - 1)", "2 ** n"),
  "quên epsilon": sub("tokens < 1 - 1e-9", "tokens < 1"),
  "trừ token sau khi ngủ": sub("          tokens -= 1;                                     // lấy trước khi ngủ\n", "").replace("backoff);\n", "backoff);\n          tokens -= 1;\n"),
  "nạp cả lần thử lại": sub("        try {\n", "        if (n > 1) tokens = Math.min(maxTokens, tokens + ratio);\n        try {\n"),
  "chỉ nạp khi thành công": sub("      tokens = Math.min(maxTokens, tokens + ratio);        // chỉ request gốc mới nạp\n", "").replace("return await fn(n);", "const v = await fn(n); tokens = Math.min(maxTokens, tokens + ratio); return v;"),
  "nạp sau khi xong (finally)": sub("      tokens = Math.min(maxTokens, tokens + ratio);        // chỉ request gốc mới nạp\n      for", "      try {\n      for").replace("      }\n    },\n  };", "      }\n      } finally { tokens = Math.min(maxTokens, tokens + ratio); }\n    },\n  };"),
  "một số random cho mọi lần": sub("let tokens = maxTokens;", "let tokens = maxTokens; let R;").replace("random() * Math.min", "(R ??= random()) * Math.min"),
  "thùng rỗng lúc đầu": sub("let tokens = maxTokens;", "let tokens = 0;"),
  "hết budget vẫn chờ rồi mới ném": sub("if (tokens < 1 - 1e-9) throw e;                  // hết budget: trả lỗi, không ngủ\n          tokens -= 1;", "const has = tokens >= 1 - 1e-9; if (has) tokens -= 1;").replace("backoff);\n", "backoff);\n          if (!has) throw e;\n"),
};
let fail = 0; const T0 = Date.now();
for (const [name, code, want] of [["lời giải", sol, true], ["code ban đầu", cfg.start, false], ...Object.entries(MUT).map(([n, c]) => [n, c, false])]) {
  const t = Date.now(); const d = await run(code);
  if (d.fatal) { console.log(name, d.fatal); fail++; continue; }
  const bad = d.results.map((r, i) => r.ok ? null : i + 1).filter(Boolean);
  const good = want ? !bad.length : bad.length > 0;
  if (!good) fail++;
  console.log(good ? "OK " : "SAI", name, "→ trượt:", bad.join(",") || "không", `(${Date.now() - t} ms)`);
  if (want) d.results.forEach((r, i) => console.log("    ", i + 1, r.name, r.ok ? "" : r.msg, i === 12 ? r.meta : ""));
}
console.log("tổng", Date.now() - T0, "ms; ntests", cfg.ntests);

/* animation */
const anim = html.split("<script>").slice(-2)[0].split("</script>")[0];
let opt; new Function("TC", anim)({ stepper: o => (opt = o) });
const problems = [];
opt.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const at = `${M.name} bước ${i + 1}`;
  const num = (...a) => a.forEach(v => { if (!Number.isFinite(v)) problems.push(at + ": toạ độ NaN"); });
  const g = {
    box(x, y, w, h, o = {}) { num(x, y, w, h); if (x < 3 || x + w > 897 || y + h > opt.vb[1]) problems.push(at + " ô ra mép " + o.title);
      if (o.sub && h < 56) problems.push(at + " ô hai dòng thấp");
      for (const [s, k] of [[o.title, 11.3], [o.sub, 10.7]]) if (s && String(s).length * k > w - 4) problems.push(at + " chữ tràn ô: " + s); },
    text(x, y, s, o = {}) { num(x, y); const w = String(s).length * (o.weight >= 600 ? 11.3 : 10.7); const l = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x; if (l < 0 || l + w > 900 || y > opt.vb[1]) problems.push(at + " chữ tràn khung: " + s); },
    line(a, b) { num(...a, ...b); }, arrow(a, b) { num(...a, ...b); }, dot() {},
  };
  try { opt.draw(g, S, M, i, m); } catch (e) { problems.push(at + ": " + e.message); }
  if (!S.n) problems.push(at + " thiếu n");
}));
console.log("animation:", problems.length ? problems.join("\n") : "ổn");

/* số trong bài so với mô phỏng của animation */
const simulate = new Function("TC", anim + "\nreturn simulate;")({ stepper() {} });
for (const [n, a, at] of [["3 lần", [3, 0], [9, 11, 14, 16, 30, 44]], ["1 lần", [1, 0], [14, 20, 25, 28, 30, 44]], ["budget", [3, 0.1], [9, 11, 14, 30, 35, 36, 38, 44]]]) {
  const S = simulate(...a);
  console.log(n, at.map(t => `${t}: ${S[t].sent}/${S[t].ok}/${S[t].wait.toFixed(1)}`).join(" | "));
}
process.exit(fail ? 1 : 0);

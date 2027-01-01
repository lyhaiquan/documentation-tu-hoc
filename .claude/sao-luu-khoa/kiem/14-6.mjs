import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = readFileSync(KH + "/bai/14-6-strangler-fig.html", "utf8").replace(/\r\n/g, "\n");
process.on("unhandledRejection", e => console.log("  (unhandled:", e && e.message, ")"));

const scripts = [...page.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map(m => m[1]);
const [anim, lab] = scripts;
let opt; new Function("TC", lab)({ mountLab: o => (opt = o) });
const libs = readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r\n/g, "\n");
const body = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const H = libs.slice(libs.indexOf("function HARNESS"), libs.indexOf("const bodyOf"));
const src = body(H) + "\n" + body(opt.worker.toString());
const run = code => new Promise(res => {
  const kill = setTimeout(() => res({ fatal: "timeout" }), 5000);
  const f = new Function("postMessage", "let onmessage;\n" + src + "\nreturn onmessage;");
  f(d => { clearTimeout(kill); res(d); })({ data: code });
});
const summary = d => d.fatal || d.results.filter(r => !r.ok).map(r => r.name);
const show = d => d.fatal || d.results.filter(r => !r.ok).map(r => "\n      - " + r.name + ": " + r.msg.slice(0, 110)).join("");
let bad = 0;
const sol = await run(opt.solution);
console.log("LỜI GIẢI:", sol.results.filter(r => r.ok).length + "/" + sol.results.length, show(sol)); if (summary(sol).length) bad++;
const st = await run(opt.start);
console.log("CODE BAN ĐẦU trượt", summary(st).length); if (!summary(st).length) bad++;

const S = opt.solution;
const V = {
  "random theo request": ['hash(r.unit + ":" + req.customerId) % 100 < r.percent', 'Math.random() * 100 < r.percent'],
  "new mode vẫn gọi cũ trước": ['        try {\n          const res = await within', '        const o = await oldSvc(req);\n        try {\n          const res = await within'],
  "bên mới thành công không tính mẫu": ['          record(r, st, "ok");\n          return res;', '          return res;'],
  "không trộn tên mảnh": ['hash(r.unit + ":" + req.customerId)', 'hash(String(req.customerId))'],
  "<= percent": ['% 100 < r.percent', '% 100 <= r.percent'],
  "chờ shadow mới trả": ['      shadow(r, st, req, res);', '      await shadow(r, st, req, res);'],
  "shadow cả lệnh ghi": ['if (r.owner !== "new") return oldSvc(req);', 'if (r.owner !== "new") { const x = await oldSvc(req); if (r.mode === "shadow") newSvc(req).catch(() => {}); return x; }'],
  "ghi lỗi thì gọi bên cũ": ['      throw e;', '      return oldSvc(req);'],
  "ghi theo percent": ['if (r.owner !== "new") return', 'if (r.owner !== "new" || !(r.percent >= 100 || r.mode === "new")) return'],
  "so bằng JSON.stringify": ['JSON.stringify(canon(a, r)) === JSON.stringify(canon(b, r))', 'JSON.stringify(a) === JSON.stringify(b)'],
  "không sắp khóa": ['Object.keys(v).sort()', 'Object.keys(v)'],
  "sắp cả mảng": ['return v.map(x => canon(x, r));', 'return v.map(x => canon(x, r)).sort();'],
  "chỉ bỏ trường tầng ngoài": ['const same = (a, b, r) => JSON.stringify(canon(a, r)) === JSON.stringify(canon(b, r));', 'const top = v => Object.fromEntries(Object.keys(v).sort().filter(k => !r0.ignore.includes(k)).map(k => [k, Object.hasOwn(r0.norm, k) ? r0.norm[k](v[k]) : v[k]])); let r0; const same = (a, b, r) => (r0 = r, JSON.stringify(top(a)) === JSON.stringify(top(b)));'],
  "chuẩn hóa sửa tại chỗ": ['const res = await oldSvc(req);\n      shadow', 'const res = await oldSvc(req);\n      for (const k in r.norm) if (k in res) res[k] = r.norm[k](res[k]);\n      shadow'],
  "ném ngay làm hỏng shadow": ['      shadow(r, st, req, res);', '      Promise.race([newSvc(req), sleep(r.timeoutMs).then(() => { throw 0; })]).then(x => record(r, st, same(res, x, r) ? "ok" : "mismatch"), () => record(r, st, "error"));'],
  "không giới hạn thời gian": ['return Promise.race([run, sleep(ms).then(() => { throw new Error("quá giờ"); })]);', 'return run;'],
  "không xét minSamples": ['if (r.write || n < r.minSamples) return;', 'if (r.write) return;'],
  "đếm cả đời": ['if (st.list.length > r.window) st.list.shift();', ''],
  ">= ngưỡng lỗi": ['> r.maxError', '>= r.maxError'],
  ">= ngưỡng lệch": ['> r.maxMismatch', '>= r.maxMismatch'],
  "lỗi không tính": ['record(r, st, "error");\n          return oldSvc(req);', 'return oldSvc(req);'],
  "quá giờ về muộn đếm thêm": ['const res = await within(r.timeoutMs, () => newSvc(req));\n      record(r, st, same(oldRes, res, r) ? "ok" : "mismatch");', 'const p = (async () => newSvc(req))(); p.then(res => record(r, st, same(oldRes, res, r) ? "ok" : "mismatch"), () => {});\n      await within(r.timeoutMs, () => p);'],
  "dùng chung bộ đếm": ['for (const name in routes) state[name] = fresh();', 'const one = fresh(); for (const name in routes) state[name] = one;'],
  "lùi cả route ghi": ['if (r.write || n < r.minSamples) return;', 'if (n < r.minSamples) return;\n    if (r.write && count(st.list, "error") / n > r.maxError) r.owner = "old";'],
  "so cả khi bên cũ lỗi": ['const res = await oldSvc(req);\n      shadow', 'let res; try { res = await oldSvc(req); } catch (e) { shadow(r, st, req, null); throw e; }\n      shadow'],
  "tự mở lại sau một lúc": ['if (r.mode === "old") return oldSvc(req);', 'if (st.trip && ++st.skipped > 50) { r.mode = "shadow"; state[req.route] = fresh(); }\n      if (!st.skipped) st.skipped = 0;\n      if (r.mode === "old") return oldSvc(req);'],
  "vẫn nhận mẫu sau trip": ['    if (st.trip) return;\n', ''],
  "set không xóa mẫu": ['      state[name] = fresh();\n    },', '      state[name].trip = null;\n    },'],
  "kết quả muộn ghi vào trạng thái mới": ['    if (st.trip) return;\n', '    st = state[Object.keys(routes).find(k => routes[k] === r)];\n    if (st.trip) return;\n'],
  "ngoài percent không shadow": ['      const res = await oldSvc(req);\n      shadow', '      const res = await oldSvc(req);\n      if (r.mode === "shadow") shadow'],
};
for (const [name, [a, b]] of Object.entries(V)) {
  if (!S.includes(a)) { console.log("!! không thay được:", name); bad++; continue; }
  const f = summary(await run(S.replace(a, () => b)));
  if (!f.length) bad++;
  console.log((f.length ? "trượt " : "LỌT  ") + name + " → " + (typeof f === "string" ? f : f.join(" | ")));
}

/* ---------- animation: kiểm hình học ---------- */
let A; const big = 19.5, issues = [];
new Function("TC", anim)({ stepper: o => (A = o) });
const tw = (s, w) => [...s].length * big * w;
A.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const at = `${M.name} bước ${i + 1}`, boxes = [], texts = [];
  if (!S.term || !S.n) issues.push(at + ": thiếu term/n");
  const g = {
    box(x, y, w, h, o = {}) {
      if (x < 3 || x + w > 897 || y < 0 || y + h > 440) issues.push(at + ": ô sát mép " + o.title);
      if (o.title && o.sub && h < 60) issues.push(at + ": ô hai dòng thấp " + o.title);
      if (o.title && tw(o.title, .58) > w - 4) issues.push(at + ": title tràn " + o.title);
      if (o.sub && tw(o.sub, .55) > w - 4) issues.push(at + ": sub tràn " + o.sub);
      if (/hl|ok|bad|warn|ghost/.test((o.key || "").slice(0, 0))) issues.push("key");
      boxes.push([x, y, w, h, o.title]);
    },
    text(x, y, s, o = {}) { const w = tw(s, .58), l = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x; if (l < 0 || l + w > 900) issues.push(at + ": chữ tràn " + s); texts.push([l, y, w, s]); },
    arrow(a, b, lab, o = {}) { if (lab) { const w = tw(lab, .58), x = o.lx ?? (a[0] + b[0]) / 2, y = o.ly ?? (a[1] + b[1]) / 2 - 10; texts.push([x - w / 2, y, w, lab]); } },
    line() {}, dot() {},
  };
  A.draw(g, S, M, i, m);
  for (const [l, y, w, s] of texts) for (const [bx, by, bw, bh, t] of boxes) if (l < bx + bw && l + w > bx && y - 16 < by + bh && y + 5 > by) issues.push(`${at}: chữ "${s}" đè ô ${t}`);
  for (let a = 0; a < texts.length; a++) for (let b = a + 1; b < texts.length; b++) { const p = texts[a], q = texts[b]; if (Math.abs(p[1] - q[1]) < 30 && p[0] < q[0] + q[2] && q[0] < p[0] + p[2]) issues.push(`${at}: nhãn "${p[3]}" đè "${q[3]}"`); }
}));
console.log("ANIMATION:", A.modes.length, "chế độ,", A.modes.reduce((s, m) => s + m.steps.length, 0), "bước,", issues.length ? "\n" + [...new Set(issues)].join("\n") : "0 vấn đề");
if (issues.length) bad++;

/* ---------- demo.mjs chạy với server thật ---------- */
const pre = [...page.matchAll(/<div class="file">demo\.mjs[^<]*<\/div>\n<pre>([\s\S]*?)<\/pre>/g)][0][1];
const demo = pre.replace(/<\/?(span|b)[^>]*>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const dir = mkdtempSync(join(process.env.DEMO_DIR || tmpdir(), "s146-"));
writeFileSync(join(dir, "router.js"), opt.solution); writeFileSync(join(dir, "demo.mjs"), demo);
for (const [label, text] of [["demo", demo], ["demo không norm", demo.replace(/, norm: \{ phone:.*\},\n/, ", norm: {},\n")]]) {
  writeFileSync(join(dir, "demo.mjs"), text);
  console.log("--- " + label + "\n" + execFileSync("node", ["demo.mjs"], { cwd: dir, encoding: "utf8", timeout: 60000 }));
}
rmSync(dir, { recursive: true, force: true });
const words = readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/14-6.txt", "utf8").replace(/\r\n/g, "\n").split("===html")[1].split("===sach")[0].replace(/```[\s\S]*?```/g, " ").replace(/<pre>[\s\S]*?<\/pre>|<div id=[^>]*><\/div>|<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
console.log("số từ ===html (không tính code):", words);
console.log(bad ? "CÒN " + bad + " VẤN ĐỀ" : "OK");
process.exit(bad ? 1 : 0);

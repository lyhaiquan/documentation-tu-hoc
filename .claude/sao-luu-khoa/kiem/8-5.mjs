// Kiểm bài 8.5: lab (lời giải, code đầu, bản sai) chạy bằng HARNESS thật của tc-lab.js; animation vẽ thử bằng g giả.
import fs from "node:fs";
import { Worker } from "node:worker_threads";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/8-5.txt", "utf8").replace(/\r/g, "");
const parts = src.split(/^===(\w+)\n/m); const M = {};
for (let i = 1; i < parts.length; i += 2) M[parts[i]] = parts[i + 1];
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r/g, "");
const H = lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf"));
const harness = H.slice(H.indexOf("{") + 1, H.lastIndexOf("}"));
const boot = `const { parentPort, workerData } = require("node:worker_threads");
globalThis.postMessage = m => { parentPort.postMessage(m); process.exit(0); };
let onmessage;\n${harness}\n${M.worker}\nonmessage({ data: workerData });`;
const run = code => new Promise(res => {
  const w = new Worker(boot, { eval: true, workerData: code });
  const t = setTimeout(() => { w.terminate(); res({ fatal: "timeout" }); }, 5000);
  w.on("message", m => { clearTimeout(t); res(m); });
  w.on("error", e => { clearTimeout(t); res({ fatal: e.message }); });
});
const sol = M.sol;
const sub = (a, b) => { if (!sol.includes(a)) throw new Error("không thấy đoạn: " + a); return sol.replace(a, () => b); };
const bad = {
  "cộng jitter thay vì trừ": sub("return base - Math.floor", "return base + Math.floor"),
  "không làm tròn": sub("Math.floor(rand() * ratio * base)", "rand() * ratio * base"),
  "một số jitter dùng chung cho mọi lần": sub("function ttlCoJitter(base, ratio, rand) {\n  return base - Math.floor(rand() * ratio * base);", "let J;\nfunction ttlCoJitter(base, ratio, rand) {\n  if (J === undefined) J = rand();\n  return base - Math.floor(J * ratio * base);"),
  "jitter cố định 10 s": sub("rand() * ratio * base", "rand() * 10000"),
  "rộng gấp đôi quanh base": sub("base - Math.floor(rand() * ratio * base)", "base - Math.floor(rand() * 2 * ratio * base)"),
  "ln(rand()) thay vì ln(1-rand())": sub("const u = 1 - rand();", "const u = rand();"),
  "log10": sub("Math.log(u)", "Math.log10(u)"),
  "sai dấu": sub("now - muc.delta", "now + muc.delta"),
  "phân phối đều": sub("now - muc.delta * beta * Math.log(u)", "now + muc.delta * beta * (1 - u)"),
  "quên beta": sub("muc.delta * beta * Math.log", "muc.delta * Math.log"),
  "dùng > thay vì >=": sub("Math.log(u) >= muc.hetHan", "Math.log(u) > muc.hetHan"),
  "delta tính bằng giây": sub("env.now() - start;", "(env.now() - start) / 1000;"),
  "delta gồm cả đọc cache": sub("const muc = await env.kho.get(key);", "const t0 = env.now();\n  const muc = await env.kho.get(key);").replace("env.now() - start;", "env.now() - t0;"),
  "delta giữ của lần trước": sub("const delta = env.now() - start;", "const delta = muc ? muc.delta : env.now() - start;"),
  "TTL vật lý rút riêng với hetHan": sub("await env.kho.set(key, { value, delta, hetHan: env.now() + ttl }, ttl);", "await env.kho.set(key, { value, delta, hetHan: env.now() + ttl }, ttlCoJitter(env.ttl, env.ratio, env.rand));"),
  "viết cứng beta 1": sub("env.now(), env.beta, env.rand", "env.now(), 1, env.rand"),
  "viết cứng ratio 0.25": sub("ttlCoJitter(env.ttl, env.ratio, env.rand)", "ttlCoJitter(env.ttl, 0.25, env.rand)"),
  "viết cứng ttl 60000": sub("ttlCoJitter(env.ttl, env.ratio, env.rand)", "ttlCoJitter(60000, env.ratio, env.rand)"),
  "xét hạn theo lúc bắt đầu nạp": sub("env.now() < muc.hetHan", "start < muc.hetHan"),
  "không xử lý lỗi": sub("if (muc && env.now() < muc.hetHan) return muc.value;", ""),
  "trả bản cũ cả khi quá hạn": sub("muc && env.now() < muc.hetHan", "muc"),
  "làm mới nhưng trả bản cũ": sub("return value;\n}", "return muc ? muc.value : value;\n}"),
  "hetHan không jitter": sub("hetHan: env.now() + ttl }", "hetHan: env.now() + env.ttl }"),
  "bỏ qua hạn đã qua (chỉ !muc)": sub("if (muc && !canLamMoi(muc, env.now(), env.beta, env.rand))", "if (muc)"),
  "chonDoRong quên thời gian nạp": sub("if (soKey <= sucChua * giayNap) return 0;", ""),
  "chonDoRong làm tròn xuống": sub("Math.ceil", "Math.floor"),
  "chonBeta quên đuôi": sub("return deltaDuoi /", "return deltaThuong /"),
  "chonBeta nhân ln": sub("deltaDuoi / (deltaThuong * Math.log(soTrung))", "deltaDuoi * Math.log(soTrung) / deltaThuong"),
  "chonBeta không chặn k<=1": sub("if (soTrung <= 1) return null;", ""),
};
let fail = 0;
const t0 = Date.now();
const s = await run(sol);
console.log("thời gian lời giải:", Date.now() - t0, "ms");
const sp = s.results?.filter(r => r.ok).length;
console.log("lời giải:", s.fatal || sp + "/" + s.results.length);
s.results?.forEach(r => (!r.ok || r.meta) && console.log("  ", r.ok ? "✓" : "✕", r.name, r.msg || "", r.meta));
if (s.fatal || sp !== s.results.length) fail++;
// lời giải viết kiểu khác cũng phải qua
for (const [name, code] of Object.entries({
  "kiểu khác: nhân trước, round": sub("base - Math.floor(rand() * ratio * base)", "Math.round(base * (1 - ratio * rand()))"),
  "kiểu khác: rút rand trước khi xét muc": sub("if (!muc) return true;\n  const u = 1 - rand();", "const u = 1 - rand();\n  if (!muc) return true;"),
})) { const r = await run(code); const f = r.results?.filter(x => !x.ok); console.log(name + ":", r.fatal || (f.length ? "TRƯỢT " + f.map(x => x.name + " " + x.msg) : "qua hết")); if (r.fatal || f.length) fail++; }
for (const [name, code] of [["code ban đầu", M.start], ...Object.entries(bad)]) {
  const r = await run(code);
  const f = r.results ? r.results.filter(x => !x.ok) : [];
  console.log(name + ":", r.fatal ? "FATAL " + r.fatal : "trượt " + f.length + "  [" + f.map(x => r.results.indexOf(x) + 1).join(",") + "]");
  if (r.fatal || !f.length) fail++;
}
// animation: vẽ thử mọi bước bằng g giả, ước chữ tràn ở cỡ phóng to
let opt; const TC = { stepper: o => { opt = o; } }, T = (t, c) => [t, c];
new Function("TC", "T", M.anim)(TC, T);
const issues = [];
for (const m of opt.modes) for (const [si, S] of m.steps.entries()) {
  const texts = [];
  const g = {
    text(x, y, str, o = {}) { const w = String(str).length * (o.weight >= 600 ? 11.3 : 10.7); const x0 = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x; texts.push({ x0, x1: x0 + w, y, str }); },
    box(x, y, w, h, o = {}) { if ([x, y, w, h].some(v => !Number.isFinite(v)) || h < 0 || w < 0) issues.push(m.name + " " + si + " ô hỏng " + [x, y, w, h]); if (o.title && o.title.length * 11.3 > w - 4) issues.push(m.name + " " + si + " tràn ô: " + o.title); },
    line(a, b) { if ([...a, ...b].some(v => !Number.isFinite(v))) issues.push(m.name + " line NaN"); }, dot() {}, arrow() {},
  };
  opt.draw(g, S, m, si);
  for (const t of texts) if (t.x0 < 0 || t.x1 > 900 || /NaN|undefined|Infinity/.test(t.str)) issues.push(`${m.name} ${si}: tràn/hỏng "${t.str}" ${Math.round(t.x0)}..${Math.round(t.x1)}`);
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) { const a = texts[i], b = texts[j]; if (Math.abs(a.y - b.y) < 19 && a.x0 < b.x1 && b.x0 < a.x1) issues.push(`${m.name} ${si}: đè "${a.str}" / "${b.str}"`); }
}
console.log("animation:", opt.modes.map(m => m.name + " " + m.steps.length).join(", "), issues.length ? "\n  " + issues.join("\n  ") : "không lỗi");
// tính lại số trong bài
const e2 = x => +x.toPrecision(4);
const P = (y, a) => Math.exp(-y / a), T1 = (r, a) => a * (Math.log(r * a) + 0.5772);
console.log("P(2,1,0.2):", [2, 1, 0.2].map(y => e2(P(y, 0.2))));
console.log("e^(1/b):", [0.5, 1, 2, 4, 8].map(b => e2(Math.exp(1 / b))), "cận bài báo b=1:", e2((Math.E - 1) * (1 + 1 / Math.E)), "P(đúng 1 lần) b=1:", e2(Math.exp(-1)));
console.log("T r=1000, b:", [0.5, 1, 2, 4, 8].map(b => [b, e2(T1(1000, 0.2 * b)), e2(Math.exp(1 / b) / (60 + 0.2 - T1(1000, 0.2 * b)))]));
console.log("T r=10000:", e2(T1(10000, 0.2)), "hiệu:", e2(T1(10000, 0.2) - T1(1000, 0.2)));
const bt = 0.6 / (0.2 * Math.log(2)); console.log("beta:", e2(bt), "T:", e2(T1(1000, bt * 0.2)), "e^3:", e2(Math.exp(3)));
console.log("kịp trước hạn:", [[0.02, 0.2, 1], [5, 0.2, 1], [1, 5, 1], [1, 5, 3], [1000, 0.2, 1]].map(([r, d, b]) => +(100 * -Math.expm1(-r * d * b * Math.exp(-1 / b))).toPrecision(5)));
console.log("không ai đọc trong 10 s:", e2(Math.exp(-0.2)), "sd:", e2(Math.PI / Math.sqrt(6)));
console.log("jitter: J", 1e6 / 1000, "K/900", e2(1e6 / 900), "thêm nạp", e2(3650 / 3200), "tỉ số đỉnh", e2(19688 / 1235));
console.log("không jitter đợt 1-3:", [20000, 20000 * Math.exp(-1), 20000 * 2 * Math.exp(-2)].map(Math.round), "@100s", Math.round(20000 * Math.exp(-2)), "@300s", Math.round(20000 * Math.exp(-6)));
console.log("J=100,450,900:", [100, 450, 900].map(J => Math.round(1e6 / J * (1 - Math.exp(-0.02 * J)))));
// mo-phong.js đăng trong bài phải ra đúng đầu ra đã in ở mục 1
const code = M.html.match(/```js mo-phong\.js[^\n]*\n([\s\S]*?)```/)[1];
const out = []; new Function("console", code)({ log: x => out.push(x) });
const shown = M.html.match(/\$ node mo-phong\.js\n([\s\S]*?)```/)[1].split("\n").filter(Boolean).map(l => l.split("[[")[0].trimEnd());
const same = JSON.stringify(out) === JSON.stringify(shown);
console.log("mo-phong.js khớp đầu ra trong bài:", same ? "có" : "KHÔNG\n" + out.join("\n"));
// bảng đều/mũ và bảng β trong bài
const uni = r => { const d = 0.2, T = T1(r, d), xi = ((Math.sqrt(Math.PI / (2 * r)) + Math.sqrt(Math.PI / (2 * r) + 4 * T)) / 2) ** 2; return { T, dup: 1 + r * d * d / (2 * xi) + d * Math.sqrt(Math.PI * r / (2 * xi)) }; };
const vn = (x, n) => x.toFixed(n).replace(".", ",");
for (const [r, label] of [[50, "50"], [200, "200"], [1000, "1.000"], [5000, "5.000"]]) {
  const u = uni(r), row = `| ${label} | ${vn(u.T, 2)} s | 2,7 | ${vn(u.dup, u.dup >= 10 ? 0 : 1)} |`;
  if (!M.html.includes(row)) { fail++; console.log("bảng đều/mũ lệch:", row); }
}
const qps = b => Math.exp(1 / b) / (60.2 - T1(1000, 0.2 * b));
for (const b of [0.5, 1, 2, 4, 8]) { const cell = `| ${vn(qps(b), 3)} |`; if (!M.html.split("\n").some(l => l.startsWith(`| ${String(b).replace(".", ",")} |`) && l.endsWith(cell))) { fail++; console.log("bảng β lệch:", b, cell); } }
const sweep = []; for (let b = 3; b <= 9; b += 0.5) sweep.push([b, +qps(b).toFixed(4)]);
console.log("quét β:", JSON.stringify(sweep), "thấp nhất ở", sweep.reduce((a, c) => c[1] < a[1] ? c : a)[0]);
if (!same || issues.length) fail++;
console.log(fail ? "CÒN LỖI " + fail : "ĐẠT");

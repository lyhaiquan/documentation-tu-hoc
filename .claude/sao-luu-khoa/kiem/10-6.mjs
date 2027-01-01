// Kiểm bài 10.6: lab (lời giải, code ban đầu, các bản sai) và animation (stub vẽ, đo khung)
import fs from "node:fs";
import vm from "node:vm";
import { Worker } from "node:worker_threads";

const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/10-6-use-red.html", "utf8").replace(/\r\n/g, "\n");
const [anim, lab] = [...page.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map(m => m[1]);
let failed = 0;
const bad = m => { failed++; console.log("  LỖI: " + m); };

// ---------- LAB ----------
let opt;
vm.runInNewContext(lab, { TC: { mountLab: o => (opt = o) } });
const bodyOf = f => { const s = f.toString(); return s.slice(s.indexOf("{") + 1, s.lastIndexOf("}")); };
const tcLab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const a = tcLab.indexOf("function HARNESS()"), b = tcLab.indexOf("const bodyOf");
const harness = bodyOf(tcLab.slice(a, b).trim());
const src = `const { parentPort } = require("node:worker_threads");
const postMessage = m => parentPort.postMessage(m);
let onmessage;
${harness}
${bodyOf(opt.worker)}
parentPort.once("message", async c => { await onmessage({ data: c }); process.exit(0); });`;
const run = code => new Promise(res => {
  const w = new Worker(src, { eval: true });
  const t = setTimeout(() => { w.terminate(); res({ timeout: true }); }, 5000);
  w.on("message", d => { clearTimeout(t); res(d); w.terminate(); });
  w.on("error", e => { clearTimeout(t); res({ fatal: e.message }); });
  w.postMessage(code);
});
const sol = opt.solution;
const mut = (from, to) => { if (!sol.includes(from)) throw new Error("không thấy đoạn: " + from); return sol.replace(from, to); };
const BAD = {
  "code ban đầu": opt.start,
  "đi theo lời gọi lâu nhất, không phải tăng nhiều nhất": mut("inc: times(c, c.ms, c.base) }", "inc: (c.n ?? 1) * c.ms }"),
  "bỏ qua số lần gọi": mut("const times = (c, now, before) => (c.n ?? 1) * now - (c.baseN ?? c.n ?? 1) * before;", "const times = (c, now, before) => now - before;"),
  "baseN thiếu coi là 1": mut("(c.baseN ?? c.n ?? 1) * before", "(c.baseN ?? 1) * before"),
  "null coi như 0": mut("const has = x => x.ms != null && x.base != null;", "const has = x => x.ms !== undefined;"),
  "thiếu số liệu vẫn dừng kết luận": mut("if (blind.length) return", "if (false) return"),
  "có lời gọi mù là bỏ cuộc ngay": mut("const top = known[0];", "const top = calls.some(c => !has(c)) ? null : known[0];"),
  "không xét phía server": mut("if (times(top.c, child.ms, child.base) < top.inc / 2) break;", ""),
  "ngưỡng nửa dùng <=": mut("if (!top || top.inc < delta / 2)", "if (!top || top.inc <= delta / 2)"),
  "ngưỡng server dùng <=": mut("< top.inc / 2) break;", "<= top.inc / 2) break;"),
  "ngưỡng chậm dùng <=": mut("service.ms < 1.5 * service.base", "service.ms <= 1.5 * service.base"),
  "không phân xử khi bằng nhau": mut(" || a.c.to.name.localeCompare(b.c.to.name)", ""),
  "không chặn gọi vòng": mut("if (path.includes(child.name)) break;", ""),
  "util cao cũng là bão hòa": mut("|| (r.errors != null && r.errors > 0);", "|| (r.errors != null && r.errors > 0) || r.util >= 90;"),
  "bỏ qua satOk": mut("r.sat > (r.satOk ?? 0)", "r.sat > 0"),
  "bỏ qua errors": mut("|| (r.errors != null && r.errors > 0);", ";"),
  "lấy tài nguyên bão hòa đầu tiên": mut('return out("found", path, causes,', 'return out("found", path, causes.slice(0, 1),'),
  "trả cả triệu chứng làm nguyên nhân": mut("if (target && saturated(target)) symptoms.push(r.name);\n    else if", "if (false) ;\n    else if"),
  "không xét waitsOn tới chỗ mù": mut("else if (target && unknown(target)) blocked = true;", ""),
  "thiếu một tài nguyên là unknown": mut("if (blocked || !causes.length)", "if (blocked || missing.length || !causes.length)"),
  "waitsOn tới tài nguyên khỏe cũng là triệu chứng": mut("if (target && saturated(target))", "if (target && !unknown(target))"),
  "không kiểm ngưỡng chậm": mut('if (service.ms < 1.5 * service.base) return out("ok", [service.name]);', ""),
  "sắp xếp tại chỗ dữ liệu vào": mut("const list = node.resources || [];", "const list = (node.resources || []).reverse();"),
};
BAD["chọn theo tỉ lệ ms/base"] = mut("b.inc - a.inc", "b.c.ms / b.c.base - a.c.ms / a.c.base");
BAD["dùng delta của đầu vào ở mọi tầng"] = mut("const delta = node.ms - node.base;", "const delta = service.ms - service.base;");
// bản sai phải trượt đúng bài nhắm vào nó
const AIM = { "đi theo lời gọi lâu nhất, không phải tăng nhiều nhất": "Tăng nhiều nhất, không phải lâu nhất", "chọn theo tỉ lệ ms/base": "Tăng nhiều nhất, không phải lâu nhất", "dùng delta của đầu vào ở mọi tầng": "Chậm ở người gọi và chậm trong thân" };
const good = await run(sol);
const fails = d => d.results ? d.results.filter(r => !r.ok) : [];
console.log("lời giải:", good.results ? `${good.results.length - fails(good).length}/${good.results.length}` : JSON.stringify(good));
if (!good.results || fails(good).length || good.results.length !== opt.ntests) { bad("lời giải không qua hết"); fails(good).forEach(r => console.log("   ", r.name, r.msg)); }
for (const [name, code] of Object.entries(BAD)) {
  const d = await run(code);
  const f = d.timeout ? "treo" : d.fatal ? "fatal " + d.fatal : fails(d).map(r => r.name).join("; ");
  console.log(` ${name} → trượt: ${f || "KHÔNG"}`);
  if (AIM[name] && !f.includes(AIM[name])) bad(`"${name}" không trượt bài ${AIM[name]}`);
  if (!f || d.fatal) bad("bản sai lọt hoặc lỗi nạp: " + name);
}

// ---------- ANIMATION ----------
let st;
const T = undefined;
vm.runInNewContext(anim, { TC: { stepper: o => (st = o) } });
const [W, H] = st.vb;
const need = (s, per) => String(s).length * per;
st.modes.forEach(M => M.steps.forEach((S, i) => {
  const boxes = [], at = `${M.name} bước ${i + 1}`;
  const g = {
    box(x, y, w, h, o = {}) {
      boxes.push({ x, y, w, h });
      if (x < 3 || x + w > W - 3 || y < 0 || y + h > H) bad(`${at}: ô ra ngoài khung ${o.title}`);
      if (o.title && o.sub && h < 56) bad(`${at}: ô hai dòng thấp ${o.title}`);
      for (const [s, per] of [[o.title, o.mono ? 11.7 : 11.3], [o.sub, 10.7]])
        if (s != null && need(s, per) > w - 4) bad(`${at}: chữ tràn ô (${w}) "${s}"`);
    },
    text(x, y, s, o = {}) {
      const len = need(s, o.weight ? 11.3 : 10.7), l = o.anchor === "middle" ? x - len / 2 : o.anchor === "end" ? x - len : x;
      if (l < 0 || l + len > W || y > H) bad(`${at}: chữ tràn khung "${s}"`);
    },
    line() {}, arrow() {}, dot() {},
  };
  st.draw(g, S, st.modes.indexOf(M), i, st.modes.indexOf(M));
  boxes.forEach((p, k) => boxes.slice(k + 1).forEach(q => { if (p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h) bad(`${at}: hai ô đè nhau`); }));
  if (!S.n) bad(at + ": thiếu lời dẫn");
}));
console.log("animation:", st.modes.map(m => `${m.name}(${m.steps.length})`).join(", "));

// ---------- SỐ TRONG BÀI ----------
const erlangC = (c, a) => { let s = 0, t = 1; for (let k = 0; k < c; k++) { s += t; t *= a / (k + 1); } const l = t * c / (c - a); return l / (s + l); };
const rate = 125, hold = 0.078, P = erlangC(10, rate * hold), mu = 10 / hold - rate;
console.log(`M/M/10: bận ${(rate * hold).toFixed(2)}, P(chờ) ${P.toFixed(3)}, chờ TB ${(P / mu * 1000).toFixed(0)} ms, p99 ${(Math.log(P / 0.01) / mu * 1000).toFixed(0)} ms, hàng ${(rate * P / mu).toFixed(1)}, lượt chờ/s ${(rate * P).toFixed(0)}`);
console.log(failed ? `HỎNG: ${failed}` : "ĐẠT");

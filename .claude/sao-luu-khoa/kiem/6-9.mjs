// Kiểm lab và animation bài 6.9. Chạy: node 6-9.mjs
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync(path.join(HERE, "../bai/6-9.txt"), "utf8").replace(/\r/g, "");
const parts = src.split(/^===(\w+)\n/m);
const S = {}; for (let i = 1; i < parts.length; i += 2) S[parts[i]] = parts[i + 1];

/* ---------- lab: dùng đúng HARNESS của tc-lab.js ---------- */
const tc = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r/g, "");
const h = tc.slice(tc.indexOf("function HARNESS()"), tc.indexOf("const bodyOf"));
const body = f => f.slice(f.indexOf("{") + 1, f.lastIndexOf("}"));
const workerSrc = body(h) + "\n" + S.worker;

function run(code) {
  return new Promise(res => {
    let done = false;
    const ctx = vm.createContext({ MessageChannel, BigInt });
    const finish = v => { if (!done) { done = true; clearTimeout(t); res(v); } };
    const t = setTimeout(() => finish({ fatal: "treo quá 5 giây" }), 5000);
    ctx.postMessage = finish;
    vm.runInContext(workerSrc, ctx);
    ctx.onmessage({ data: code });
  });
}
const sol = S.sol, sub = (a, b) => { if (!sol.includes(a)) throw new Error("không thấy đoạn: " + a); return sol.replace(a, () => b); };
const bad = {
  "so chuỗi LSN": sub("toNum(at) >= toNum(target)", "at >= target"),
  "chỉ so nửa thấp": sub('return BigInt("0x" + hi) * 4294967296n + BigInt("0x" + lo);', 'return BigInt("0x" + lo);'),
  "dùng > thay vì >=": sub("toNum(at) >= toNum(target)", "toNum(at) > toNum(target)"),
  "không chờ": sub("if (left <= 0) return null;", "return null;"),
  "chỉ hỏi replica đầu": sub("for (const r of replicas) {", "for (const r of replicas.slice(0, 1)) {"),
  "lấy LSN trước khi ghi": sub("const value = await primary.exec(fn);       // commit trước\n      advance(session, await primary.lsn());      // rồi mới lấy LSN", "const l = await primary.lsn(); const value = await primary.exec(fn); advance(session, l);"),
  "không nhớ sau khi đọc": sub("advance(session, await (r ? r.replayLsn() : primary.lsn()));  // lấy SAU khi đọc", ""),
  "chỉ nhớ khi đọc replica": sub("await (r ? r.replayLsn() : primary.lsn())", "await (r ? r.replayLsn() : session.lsn || \"0/0\")"),
  "nhớ mức lúc kiểm (trước đọc)": sub("const value = await node.exec(fn);\n      advance(session, await (r ? r.replayLsn() : primary.lsn()));", "const before = await (r ? r.replayLsn() : primary.lsn());\n      const value = await node.exec(fn);\n      advance(session, before);"),
  "gán đè, không lấy max": sub("if (!session.lsn || toNum(lsn) > toNum(session.lsn)) session.lsn = lsn;", "session.lsn = lsn;"),
  "max với giá trị đọc trước await (đọc)": sub("advance(session, await (r ? r.replayLsn() : primary.lsn()));", "const old = session.lsn; const seen = await (r ? r.replayLsn() : primary.lsn()); session.lsn = !old || toNum(seen) > toNum(old) ? seen : old;"),
  "max với giá trị đọc trước await (ghi)": sub("advance(session, await primary.lsn());      // rồi mới lấy LSN", "const old = session.lsn; const l = await primary.lsn(); session.lsn = !old || toNum(l) > toNum(old) ? l : old;"),
  "ngủ tròn pollMs, quá hạn": sub("await sleep(Math.min(pollMs, left));", "await sleep(pollMs);"),
  "không hỏi lần cuối": sub("await sleep(Math.min(pollMs, left));", "await sleep(Math.min(pollMs, left)); if (now() >= deadline) return null;"),
  "hạn riêng cho từng replica": sub("const deadline = now() + waitMs;\n    for (;;) {\n      for (const r of replicas) {", "for (const r of replicas) {\n      const deadline = now() + waitMs;\n      for (;;) {").replace("const left = deadline - now();\n      if (left <= 0) return null;\n      await sleep(Math.min(pollMs, left));\n    }\n  }", "const left = deadline - now();\n      if (left <= 0) break;\n      await sleep(Math.min(pollMs, left));\n    }\n    }\n    return null;\n  }").replace("} catch (e) { /* replica chết: thử cái khác */ }\n      }", "} catch (e) {}"),
  "replica chết làm hỏng cả lần đọc": sub("} catch (e) { /* replica chết: thử cái khác */ }", "} catch (e) { throw e; }"),
  "mốc dùng chung mọi phiên": sub("function makeRouter({ primary, replicas, sleep, now, waitMs, pollMs }) {", "function makeRouter({ primary, replicas, sleep, now, waitMs, pollMs }) {\n  const shared = {};").replace("advance(session, await primary.lsn());", "advance(shared, await primary.lsn()); session.lsn = shared.lsn;").replace("await pick(session.lsn)", "await pick(shared.lsn)"),
  "đọc replica mà nhớ LSN primary": sub("advance(session, await (r ? r.replayLsn() : primary.lsn()));", "advance(session, await primary.lsn());"),
  "luôn đọc primary": sub("const r = await pick(session.lsn);", "const r = null;"),
};

let fail = 0;
const show = async (name, code, wantPass) => {
  const out = await run(code);
  if (out.fatal) { console.log((wantPass ? "SAI " : "ok  ") + name + ": " + out.fatal); if (wantPass) fail++; return; }
  const red = out.results.filter(r => !r.ok);
  const good = wantPass ? red.length === 0 : red.length > 0;
  if (!good) fail++;
  console.log((good ? "ok  " : "SAI ") + name + ": qua " + (out.results.length - red.length) + "/" + out.results.length + (red.length ? " · trượt: " + red.map(r => r.name).join("; ") : ""));
  if (wantPass) red.forEach(r => console.log("     ", r.name, r.msg));
};
await show("LỜI GIẢI", sol, true);
await show("code ban đầu", S.start, false);
for (const [n, c] of Object.entries(bad)) await show(n, c, false);

/* ---------- animation: g giả, ước lượng chữ ở khung hẹp ---------- */
const built = fs.readFileSync(KH + "/bai/6-9-replica-lag.html", "utf8");
const script = built.split("<script>")[1].split("</script>")[0];
let opt; const window = {};
vm.runInNewContext(script, { TC: { stepper: o => (opt = o) }, window });
const [W, H] = opt.vb, width = (s, mono, bold) => s.length * (mono ? 11.7 : bold ? 11.3 : 10.7);
const issues = [];
opt.modes.forEach((M, mi) => M.steps.forEach((st, i) => {
  const boxes = [], texts = [], where = `${M.name} b${i + 1}`;
  const g = {
    box(x, y, w, h, o = {}) {
      boxes.push([x, y, w, h, o.title]);
      for (const [t, bold] of [[o.title, true], [o.sub, false]]) if (t && width(t, o.mono, bold) > w - 4) issues.push(`${where}: "${t}" rộng quá ô ${w}`);
      if (o.title && o.sub && h < 56) issues.push(`${where}: ô hai dòng thấp ${o.title}`);
    },
    text(x, y, s, o = {}) {
      const w = width(s, o.mono, o.weight >= 600), a = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x;
      if (a < 0 || a + w > W || y > H - 2) issues.push(`${where}: chữ tràn khung "${s}"`);
      texts.push([a, y - 15, w, 19, s]);
    },
    arrow(a, b, label) {
      if (!label) return;
      const w = width(label, false, true), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - 10;
      if (mx - w / 2 < 0 || mx + w / 2 > W) issues.push(`${where}: nhãn mũi tên tràn "${label}"`);
      if (w > Math.abs(b[0] - a[0]) - 8) issues.push(`${where}: nhãn dài hơn mũi tên "${label}"`);
      texts.push([mx - w / 2, my - 15, w, 19, label]);
    },
    line() {}, dot() {}, c: n => n,
  };
  opt.draw(g, st, M, i, mi);
  const hit = (p, q) => p[0] < q[0] + q[2] && q[0] < p[0] + p[2] && p[1] < q[1] + q[3] && q[1] < p[1] + p[3];
  boxes.forEach((p, k) => boxes.slice(k + 1).forEach(q => hit(p, q) && issues.push(`${where}: ô đè ô ${p[4]} / ${q[4]}`)));
  texts.forEach((p, k) => {
    texts.slice(k + 1).forEach(q => hit(p, q) && issues.push(`${where}: chữ đè chữ "${p[4]}" / "${q[4]}"`));
    boxes.forEach(b => hit(p, b) && issues.push(`${where}: chữ đè ô "${p[4]}" / ${b[4]}`));
  });
  if ((st.msgs || []).length > 7) issues.push(`${where}: quá nhiều mũi tên`);
}));
console.log("animation:", opt.modes.map(m => m.name + " " + m.steps.length).join(", "));
console.log(issues.length ? issues.join("\n") : "animation: không có lỗi bố cục theo ước lượng");
process.exit(fail || issues.length ? 1 : 0);

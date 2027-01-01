// node 11-6.mjs  : kiểm lab (lời giải, code ban đầu, bản sai) và animation
import fs from "fs";
const R = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/11-6.txt", "utf8");
const X = {}; const parts = src.split(/^===(\w+)\n/m); for (let i = 1; i < parts.length; i += 2) X[parts[i]] = parts[i + 1];
const lab = fs.readFileSync(R + "/assets/tc-lab.js", "utf8");
const body = f => f.slice(f.indexOf("{") + 1, f.lastIndexOf("}"));
const a = lab.indexOf("function HARNESS()"), b = lab.indexOf("const bodyOf");
const all = body(lab.slice(a, b).trim()) + "\n" + X.worker;
const run = code => new Promise(res => {
  const self = { postMessage: d => { res(d); port.close(); } };
  let port;
  class MC extends MessageChannel { constructor() { super(); port = this.port1; } }
  new Function("MessageChannel", "self", "let onmessage; const postMessage = self.postMessage;\n" + all + "\nself.on = onmessage;")(MC, self);
  self.on({ data: code });
});
const sol = X.sol;
const bad = {
  "code ban đầu": null,
  "không chờ lan truyền": ["await Promise.race([env.sleep(opt.waitMs), voi]);", ""],
  "rảnh thì bỏ chờ": ["await Promise.race([env.sleep(opt.waitMs), voi]);", "await Promise.race([env.sleep(opt.waitMs), ...(dangChay ? [] : [env.sleep(0)]), voi]);"],
  "từ chối ngay khi bắt đầu tắt": ["if (dongCong) throw", "if (ketQua !== null) throw"],
  "không bao giờ từ chối": ['if (dongCong) throw Object.assign(new Error("đã đóng"), { code: "CLOSED" });', ""],
  "close xét lúc việc bắt đầu": ["dangChay++;\n    try {\n      const value = await fn(huy.signal);\n      return { value, close: ketQua !== null };", "dangChay++;\n    const dong = ketQua !== null;\n    try {\n      const value = await fn(huy.signal);\n      return { value, close: dong };"],
  "lỗi không giảm bộ đếm": ["const value = await fn(huy.signal);\n      return { value, close: ketQua !== null };         // xét lúc việc XONG\n    } finally {", "const value = await fn(huy.signal);\n      if (--dangChay === 0) choHet.splice(0).forEach(r => r());\n      return { value, close: ketQua !== null };\n    } catch (e) { throw e; } if (0) {"],
  "không chờ việc đang chạy": ["await Promise.race([hetViec(), env.sleep(han), voi]);", ""],
  "luôn chờ hết hạn": ["await Promise.race([hetViec(), env.sleep(han), voi]);", "await Promise.race([env.sleep(han), voi]);"],
  "không trần totalMs": ["Math.min(opt.drainMs, t0 + opt.totalMs - deDanh - env.now())", "opt.drainMs"],
  "drainMs tính từ t0": ["Math.min(opt.drainMs, t0 + opt.totalMs - deDanh - env.now())", "Math.min(t0 + opt.drainMs - env.now(), t0 + opt.totalMs - deDanh - env.now())"],
  "chỉ để dành một closeMs": ["opt.closeMs * env.resources.length", "opt.closeMs"],
  "không hủy": ["huy.abort();", ""],
  "hủy xong đóng luôn": ["await Promise.race([hetViec(), env.sleep(opt.abortMs)]);", ""],
  "chờ việc bị hủy vô hạn": ["await Promise.race([hetViec(), env.sleep(opt.abortMs)]);", "await hetViec();"],
  "aborted đếm sau khi hủy": ["return { aborted, stuck, failed };", "return { aborted: stuck, stuck, failed };"],
  "đóng theo thứ tự mở": ["[...env.resources].reverse()", "env.resources"],
  "đóng song song": ["for (const r of [...env.resources].reverse()) {", "await Promise.all([...env.resources].reverse().map(async r => {"],
  "một cái lỗi là dừng": ["if (!xong) failed.push(r.name);", "if (!xong) { failed.push(r.name); break; }"],
  "không có hạn đóng": ["env.sleep(opt.closeMs).then(() => false),", ""],
  "lỗi ném ngay không bắt": ["new Promise(res => res(r.close())).then", "r.close().then"],
  "lần hai chạy lại từ đầu": ["if (ketQua) { lanHai(); return ketQua; }", ""],
  "lần hai không làm gì": ["if (ketQua) { lanHai(); return ketQua; }", "if (ketQua) return ketQua;"],
  "lần hai chỉ bỏ pha chờ": ["await Promise.race([hetViec(), env.sleep(han), voi]);", "await Promise.race([hetViec(), env.sleep(han)]);"],
  "lần hai trả kết quả khác": ["if (ketQua) { lanHai(); return ketQua; }", "if (ketQua) { lanHai(); return Promise.resolve({ aborted: 0, stuck: 0, failed: [] }); }"],
  "không đóng kết nối rảnh": ["env.closeIdle();", ""],
  "đóng kết nối rảnh ngay": ["env.stopFetching();\n", "env.stopFetching();\n    env.closeIdle();\n"],
  "ngừng kéo tin muộn": ["env.stopFetching();\n    await Promise.race([env.sleep(opt.waitMs), voi]);", "await Promise.race([env.sleep(opt.waitMs), voi]);\n    env.stopFetching();"],
};
if (bad["đóng song song"]) bad["đóng song song"] = [sol.slice(sol.indexOf("for (const r of"), sol.indexOf("return { aborted, stuck, failed };")),
  "await Promise.all([...env.resources].reverse().map(async r => { const xong = await Promise.race([new Promise(res => res(r.close())).then(() => true, () => false), env.sleep(opt.closeMs).then(() => false)]); if (!xong) failed.push(r.name); }));\n    "];
// lời giải đúng thứ hai, viết kiểu khác: hỏi vòng 50 ms thay vì Promise.race
const sol2 = `function createShutdown(env, opt) {
  const ctl = new AbortController();
  const s = { n: 0, shut: false, started: null, force: false };
  const handle = fn => {
    if (s.shut) { const e = new Error("x"); e.code = "CLOSED"; return Promise.reject(e); }
    s.n++;
    return new Promise(r => r(fn(ctl.signal))).then(v => { s.n--; return { value: v, close: !!s.started }; }, e => { s.n--; throw e; });
  };
  const until = async (cond, end) => { while (!cond() && env.now() < end) await env.sleep(Math.min(50, end - env.now())); };
  async function run(t0) {
    env.setReady(false); env.stopFetching();
    await until(() => s.force, t0 + opt.waitMs);
    s.shut = true; env.stopAccepting(); env.closeIdle();
    const end = Math.min(env.now() + opt.drainMs, t0 + opt.totalMs - opt.abortMs - env.resources.length * opt.closeMs);
    await until(() => s.force || s.n === 0, end);
    const aborted = s.n;
    if (aborted) { ctl.abort(); await until(() => s.n === 0, env.now() + opt.abortMs); }
    const stuck = s.n, failed = [];
    for (let i = env.resources.length - 1; i >= 0; i--) {
      const r = env.resources[i]; let state = 0;
      try { Promise.resolve(r.close()).then(() => state = 1, () => state = 2); } catch (e) { state = 2; }
      await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
      await until(() => state !== 0, env.now() + opt.closeMs);
      if (state !== 1) failed.push(r.name);
    }
    return { aborted, stuck, failed };
  }
  return { handle, shutdown() { if (s.started) s.force = true; else s.started = run(env.now()); return s.started; } };
}`;
let fail = 0;
for (const [ten, code] of [["lời giải", sol], ["lời giải thứ hai (hỏi vòng)", sol2]]) {
  const s = await run(code);
  if (!s.results) { console.log(ten, s.fatal); fail++; continue; }
  console.log(ten + ":", s.results.filter(r => r.ok).length + "/" + s.results.length);
  for (const r of s.results) if (!r.ok) { console.log("  ✕", r.name, r.msg); fail++; }
}
for (const [name, m] of Object.entries(bad)) {
  if (m && !sol.includes(m[0])) { console.log("KHÔNG TÌM THẤY đoạn cho", name); fail++; continue; }
  const d = await run(m ? sol.replace(m[0], () => m[1]) : X.start);
  const f = d.results ? d.results.filter(r => !r.ok) : [{ name: "FATAL " + d.fatal }];
  console.log(name + ": trượt " + f.length + (f.length ? " (" + f.map(r => r.name).join("; ") + ")" : "  ← LỌT"));
  if (!f.length || !d.results) fail++;
}
// ---- animation: chạy draw của mọi chế độ, mọi bước với g giả
let opt;
new Function("TC", "T", X.anim)({ stepper: o => (opt = o) }, (t, c) => [t, c]);
const [W, H] = opt.vb; let soBuoc = 0; const loi = [];
for (const M of opt.modes) M.steps.forEach((S, i) => {
  soBuoc++;
  const at = M.name + " bước " + (i + 1) + ": ", boxes = [], lines = [];
  const rong = (s, k) => [...String(s)].length * k;
  const g = {
    box(x, y, w, h, o = {}) {
      boxes.push([x, y, w, h]);
      if (x < 3 || x + w > W - 3 || y < 0 || y + h > H) loi.push(at + "ô ra ngoài " + o.title);
      if (o.title && o.sub && h < 56) loi.push(at + "ô hai dòng thấp");
      for (const [t, k] of [[o.title, 11.3], [o.sub, 10.7]]) if (t && rong(t, k) > w - 4) loi.push(at + "chữ dài: " + t);
    },
    text(x, y, s, o = {}) { const w = rong(s, 10.7); const l = o.anchor === "end" ? x - w : x; if (l < 0 || l + w > W || y > H) loi.push(at + "text ra ngoài: " + s); },
    line(a, b) { lines.push([a, b]); }, arrow(a, b, lab) { if (lab && rong(lab, 11.3) > Math.abs(b[0] - a[0])) loi.push(at + "nhãn mũi tên dài " + lab); }, dot() {},
  };
  opt.draw(g, S, M, i, opt.modes.indexOf(M));
  for (const [a, b] of lines) for (const [x, y, w, h] of boxes) if (Math.min(a[0], b[0]) < x + w && Math.max(a[0], b[0]) > x && Math.min(a[1], b[1]) < y + h && Math.max(a[1], b[1]) > y) loi.push(at + "đường cắt ô");
  if (!S.n || !S.term) loi.push(at + "thiếu n/term");
  boxes.forEach((a, p) => boxes.slice(p + 1).forEach(b => { if (a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]) loi.push(at + "hai ô đè nhau"); }));
});
console.log("animation:", opt.modes.length, "chế độ,", soBuoc, "bước; lỗi:", loi.length ? loi : "không");
console.log(fail || loi.length ? "CÓ VẤN ĐỀ" : "ĐẠT");

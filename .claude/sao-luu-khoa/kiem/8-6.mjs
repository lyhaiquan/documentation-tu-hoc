// Kiểm bài 8.6 từ TRANG ĐÃ DỰNG: lab (lời giải, code ban đầu, các bản sai) và cảnh animation.
import fs from "fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/";
const page = fs.readFileSync(KH + "bai/8-6-redis-ben-trong.html", "utf8").replace(/\r\n/g, "\n");
const scripts = [...page.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map(m => m[1]);

/* ---------- lab ---------- */
let opt; new Function("TC", scripts[1])({ mountLab: o => (opt = o) });
const lab = fs.readFileSync(KH + "assets/tc-lab.js", "utf8");
const bodyOf = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const harness = bodyOf(lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf")));
const src = harness + "\n" + bodyOf(opt.worker.toString());
class MC { constructor() { this.port1 = {}; this.port2 = { postMessage: () => setImmediate(() => this.port1.onmessage()) }; } }
async function run(code) {
  let out;
  const h = new Function("postMessage", "MessageChannel", "let onmessage;\n" + src + "\nreturn onmessage;")(m => (out = m), MC);
  await h({ data: code });
  if (out.fatal) throw new Error(out.fatal);
  return out.results;
}
let fail = 0;
const t0 = Date.now();
const sol = await run(opt.solution);
console.log(`lời giải: ${sol.filter(r => r.ok).length}/${sol.length} (${Date.now() - t0} ms)  ${sol.at(-1).meta}`);
for (const r of sol) if (!r.ok) { fail++; console.log("   X", r.name, r.msg); }
if (sol.length !== opt.ntests) { fail++; console.log("lệch số bài kiểm", sol.length, opt.ntests); }
const st = await run(opt.start);
console.log(`code ban đầu: ${st.filter(r => r.ok).length}/${st.length}`);
if (st.every(r => r.ok)) fail++;

const BAD = {
  "get không làm mới (FIFO)": [["e.seen = ++clock;\n", "\n"]],
  "không hết hạn lười": [["if (expireIfDue(key)) return undefined;", ""]],
  "hết hạn khi > thay vì >=": [["now() >= expires.get(key)", "now() > expires.get(key)"]],
  "SET giữ TTL cũ": [["      remove(key);\n      data.set", "      if (data.has(key)) used -= data.get(key).value.length;\n      data.set"]],
  "ghi đè không trừ bản cũ": [["      remove(key);\n      data.set", "      expires.delete(key);\n      data.set"]],
  "chỉ đuổi một lần (if)": [["while (used > maxmemory)            // dọn chỗ TRƯỚC khi ghi\n        if", "if (used > maxmemory)\n        if"]],
  "đuổi khi >= maxmemory": [["while (used > maxmemory)", "while (used >= maxmemory)"]],
  "đuổi sau khi ghi": [["      while (used > maxmemory)            // dọn chỗ TRƯỚC khi ghi\n        if (!evictOne()) throw new Error(\"OOM command not allowed when used memory > 'maxmemory'.\");\n", ""], ["if (ttlMs !== undefined) expires.set(key, now() + ttlMs);", "if (ttlMs !== undefined) expires.set(key, now() + ttlMs);\n      while (used > maxmemory) if (!evictOne()) throw new Error('OOM');"]],
  "đuổi ngẫu nhiên (bỏ qua seen)": [["if (seen < oldest)", "if (victim === undefined)"]],
  "đuổi key mới nhất trong mẫu": [["oldest = Infinity", "oldest = -Infinity"], ["seen < oldest", "seen > oldest"]],
  "lấy samples+1 mẫu": [["i < samples;", "i <= samples;"]],
  "cố định 5 mẫu": [["i < samples;", "i < 5;"]],
  "LRU chính xác bằng Map riêng": [["let used = 0,", "const order = new Set();\n  let used = 0,"], ["const from = policy", "if (policy === 'allkeys-lru' && data.size) { const v = order.values().next().value; remove(v); evicted++; return true; }\n    const from = policy"], ["    used -= e.value.length;", "    used -= e.value.length; order.delete(key);"], ["used += value.length;\n", "used += value.length; order.add(key);\n"], ["e.seen = ++clock;", "e.seen = ++clock; order.delete(key); order.add(key);"]],
  "dùng now() làm độ mới": [["seen: ++clock", "seen: now()"], ["e.seen = ++clock;", "e.seen = now();"]],
  "noeviction im lặng bỏ qua": [["if (!evictOne()) throw new Error(\"OOM command not allowed when used memory > 'maxmemory'.\");", "if (!evictOne()) break;"]],
  "noeviction vẫn đuổi": [[": null;\n    if (!from", ": data;\n    if (!from"]],
  "volatile-lru lấy từ mọi key": [["policy === \"volatile-lru\" ? expires", "policy === \"volatile-lru\" ? data"]],
  "remove quên bảng TTL": [["data.delete(key);\n    expires.delete(key);", "data.delete(key);"]],
  "quét chỉ một vòng": [["round < 16", "round < 1"]],
  "quét không giới hạn vòng": [["round < 16", "round < 1000"]],
  "ngưỡng 25% thay vì 10%": [["hit * 10 <= sampled", "hit * 4 <= sampled"]],
  "ngưỡng >= 10% thì lặp": [["hit * 10 <= sampled", "hit * 10 < sampled"]],
  "dừng khi vòng không có key hết hạn": [["hit * 10 <= sampled", "hit === 0"]],
  "del key hết hạn trả true": [["if (expireIfDue(key)) return false;", ""]],
  "xóa bản cũ trước khi biết có OOM": [["      while (used > maxmemory)", "      remove(key);\n      while (used > maxmemory)"]],
  "quét không tăng expired": [["    remove(key);\n    expired++;", "    remove(key);\n    if (!quiet) expired++;"], ["function expireIfDue(key) {", "function expireIfDue(key, quiet) {"], ["if (expireIfDue(key)) hit++;", "if (expireIfDue(key, true)) hit++;"]],
  "get trả '' thành undefined": [["return e.value;", "return e.value || undefined;"]],
};
for (const [name, reps] of Object.entries(BAD)) {
  let code = opt.solution;
  for (const [a, b] of reps) { if (!code.includes(a)) { console.log("!! không thay được:", name, JSON.stringify(a)); fail++; } code = code.replace(a, () => b); }
  const res = await run(code);
  const lost = res.map((r, i) => r.ok ? null : i + 1).filter(Boolean);
  if (!lost.length) fail++;
  console.log(`${lost.length ? "trượt" : "LỌT "}  ${name}: bài ${lost.join(",")}`);
}

/* ---------- animation ---------- */
let an; new Function("TC", scripts[0])({ stepper: o => (an = o) });
const [W, H] = an.vb, issues = [];
for (let m = 0; m < an.modes.length; m++) {
  const M = an.modes[m];
  M.steps.forEach((S, i) => {
    const where = `${M.name} · bước ${i + 1}`, boxes = [], texts = [];
    const bad = s => issues.push(where + ": " + s);
    const g = {
      box(x, y, w, h, o = {}) {
        boxes.push([x, y, w, h]);
        if (x < 0 || y < 0 || x + w > W || y + h > H) bad("ô ra ngoài khung " + o.title);
        if (o.title && o.sub && h < 56) bad("ô hai dòng thấp " + o.title);
        for (const t of [o.title, o.sub]) if (t) { const cw = o.mono && t === o.title ? 11.7 : 11.3; if (t.length * cw + 4 > w) bad(`chữ tràn ô (${t.length} ký tự, rộng ${w}): ${t}`); }
        if (/(hl|ok|bad|warn|ghost)$/.test(o.key || "") && o.state) bad("key chứa trạng thái? " + o.key);
      },
      text(x, y, s, o = {}) {
        const len = s.length * (o.mono ? 11.7 : o.weight >= 600 ? 11.3 : 10.7), x0 = o.anchor === "middle" ? x - len / 2 : o.anchor === "end" ? x - len : x;
        if (x0 < 0 || x0 + len > W || y > H - 4 || y < 16) bad("chữ ra ngoài khung: " + s);
        texts.push([x0, y - 16, len, 20, s]);
      },
      line() {}, arrow() {}, dot() {},
    };
    try { an.draw(g, S, M, i, m); } catch (e) { bad("lỗi draw " + e.message); }
    const hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
    boxes.forEach((a, k) => boxes.slice(k + 1).forEach(b => hit(a, b) && bad("hai ô đè nhau " + a + " / " + b)));
    texts.forEach(t => boxes.forEach(b => hit(t, b) && bad("chữ đè ô: " + t[4])));
    if (!S.n) bad("thiếu lời dẫn");
  });
}
console.log(`animation: ${an.modes.length} chế độ, ${an.modes.reduce((s, m) => s + m.steps.length, 0)} bước, ${issues.length} lỗi`);
issues.forEach(s => console.log("   " + s));
fail += issues.length;
console.log(fail ? "CÒN LỖI: " + fail : "TẤT CẢ ĐẠT");

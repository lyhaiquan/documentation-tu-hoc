// Kiểm lab bài 15.6: chạy HARNESS thật + phần worker của trang đã dựng trên node.
import fs from "fs";
process.on("unhandledRejection", () => {}); // trong Worker của trang, lỗi này chỉ là cảnh báo
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/15-6-rate-limiting.html", "utf8");
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const bodyOf = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const hs = lab.indexOf("function HARNESS()"), he = lab.indexOf("const bodyOf");
let opt;
const script = page.slice(page.indexOf("/* ---------- LAB ---------- */"), page.lastIndexOf("</script>"));
new Function("TC", script)({ mountLab: o => (opt = o) });
const src = bodyOf(lab.slice(hs, he)) + "\n" + bodyOf(opt.worker.toString());
async function run(code) {
  return new Promise(res => {
    const self = {};
    const w = new Function("MessageChannel", "self", "postMessage", "var onmessage;\n" + src + "\nreturn onmessage;");
    const chans = [];
    class MC extends MessageChannel { constructor() { super(); chans.push(this); } }
    const on = w(MC, self, m => { chans.forEach(c => c.port1.close()); res(m); });
    on({ data: code });
  });
}
const sub = (a, b) => { const s = opt.solution; if (!s.includes(a)) throw new Error("không thấy: " + a); return s.replace(a, b); };
const bad = {
  "không chặn sức chứa": sub("Math.min(b, s.tokens + Math.max(0, now - s.ts) * r / 1000)", "s.tokens + Math.max(0, now - s.ts) * r / 1000"),
  "làm tròn xuống khi hồi": sub("Math.max(0, now - s.ts) * r / 1000)", "Math.floor(Math.max(0, now - s.ts) * r / 1000))"),
  "bỏ sai số 1e-9 (xô)": sub("tokens >= cost - EPS", "tokens >= cost"),
  "ts lùi theo đồng hồ": sub("ts: Math.max(s.ts, now)", "ts: now"),
  "cho token âm khi đồng hồ lùi": sub("Math.max(0, now - s.ts)", "(now - s.ts)"),
  "bỏ qua cost": sub("const allowed = tokens >= cost - EPS;", "cost = 1; const allowed = tokens >= cost - EPS;"),
  "retryAfter luôn 1/r": sub("Math.ceil((cost - tokens) * 1000 / r - 1e-6)", "Math.ceil(1000 / r)"),
  "cửa sổ cố định": sub("prev = state.cur;", "prev = 0;"),
  "không quên khi cách 2 cửa sổ": sub("state.win === win - 1", "state.win < win"),
  "đếm cả request bị từ chối": sub("cur: cur + (allowed ? 1 : 0)", "cur: cur + 1"),
  "bỏ sai số (cửa sổ)": sub("<= limit + EPS", "<= limit"),
  "retryAfter = hết cửa sổ": sub("retryAfter = Math.ceil(wait - 1e-6);", "retryAfter = W - elapsed;"),
  "retryAfter thiếu nhánh sang cửa sổ sau": sub(": W - elapsed + (1 - (limit - 1) / cur) * W;", ": W - elapsed;"),
  "đọc rồi ghi": sub("const call = store.eval(key, (old, storeNow) => {        // giờ của kho, không phải của máy\n        const res = bucketStep(old, storeNow, opt);\n        return [res.state, { allowed: res.allowed, retryAfter: res.retryAfter }];\n      });", "const call = (async () => { const old = await store.get(key); const res = bucketStep(old, now(), opt); await store.set(key, res.state); return res; })();"),
  "dùng giờ máy trong eval": sub("bucketStep(old, storeNow, opt)", "bucketStep(old, now(), opt)"),
  "khóa chung cho mọi khách": sub("store.eval(key,", "store.eval('k',"),
  "không timeout": sub("return await Promise.race([call, late]);", "return await call;"),
  "luôn mở": sub('opt.onError === "open"', "true"),
  "luôn đóng": sub('opt.onError === "open"', "false"),
  "timeout cố định 20": sub("sleep(opt.timeoutMs)", "sleep(20)"),
};
let fail = 0;
const show = async (name, code, wantPass) => {
  const m = await run(code);
  if (m.fatal) { console.log(name, "FATAL", m.fatal); fail++; return; }
  const bads = m.results.map((r, i) => r.ok ? null : i + 1).filter(Boolean);
  const good = wantPass ? !bads.length : bads.length > 0;
  if (!good) fail++;
  console.log(good ? "OK " : "SAI", name, `qua ${m.results.length - bads.length}/${m.results.length}`, bads.length ? "trượt " + bads.join(",") : "");
  if (wantPass) m.results.filter(r => !r.ok).forEach(r => console.log("   ", r.name, r.msg));
};
await show("lời giải", opt.solution, true);
await show("code ban đầu", opt.start, false);
for (const [n, c] of Object.entries(bad)) await show(n, c, false);
console.log(fail ? fail + " LỖI" : "TẤT CẢ ĐÚNG KỲ VỌNG");

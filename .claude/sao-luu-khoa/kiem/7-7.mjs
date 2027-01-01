import fs from "fs";
const DIR = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(DIR + "/bai/7-7.txt", "utf8").replace(/\r/g, "");
const parts = src.split(/^===(\w+)\n/m), X = {};
for (let i = 1; i < parts.length; i += 2) X[parts[i]] = parts[i + 1];
const lab = fs.readFileSync("D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/assets/tc-lab.js", "utf8");
const a = lab.indexOf("function HARNESS() {"), b = lab.indexOf("const bodyOf");
const harness = lab.slice(lab.indexOf("{", a) + 1, lab.lastIndexOf("}", b));
const body = harness + "\n" + X.worker + "\nreturn { run: () => onmessage };";
async function run(code) {
  let out, ch;
  const RealMC = MessageChannel;
  class MC extends RealMC { constructor() { super(); ch = this; } }
  const box = {};
  const fn = new Function("postMessage", "MessageChannel", "box", "var onmessage;\n" + harness + "\n" + X.worker + "\nbox.go = onmessage;");
  fn(m => out = m, MC, box);
  await box.go({ data: code });
  ch.port1.close();
  return out;
}
let fail = 0;
async function check(label, code, wantPass) {
  const t = Date.now(), r = await run(code);
  if (r.fatal) { console.log(label, "FATAL", r.fatal); fail++; return; }
  const bad = r.results.filter(x => !x.ok);
  const good = wantPass ? !bad.length : bad.length > 0;
  if (!good) fail++;
  console.log(good ? "OK  " : "SAI ", label, `qua ${r.results.length - bad.length}/${r.results.length}`, Date.now() - t + "ms", bad.map(x => r.results.indexOf(x) + 1).join(","));
  if (wantPass && bad.length) bad.forEach(x => console.log("    ", x.name, x.msg));
}
const S = X.sol;
const mut = (from, to) => { if (!S.includes(from)) throw new Error("không thấy: " + from); return S.replace(from, to); };
await check("lời giải", S, true);
await check("lời giải chia đôi", mut("/ 10);", "/ 2);"), true);
await check("lời giải chia 16", mut("/ 10);", "/ 16);"), true);
await check("code ban đầu", X.start, false);
const M = [
  ["chunk đóng nhãn high", "chunk.low, row", "chunk.high, row"],
  ["xóa hẳn, không bia mộ", "await ghi(store, ev.id, ev.pos, ev.row);", "if (ev.row === null) { const c = await store.get(ev.id); if (!c || ev.pos > c.pos) await store.remove(ev.id); } else await ghi(store, ev.id, ev.pos, ev.row);"],
  ["không so vị trí", "!cur || pos > cur.pos", "true"],
  ["get rồi put", "return store.update(id, cur => (!cur || pos > cur.pos ? { pos, row } : undefined));", "return store.get(id).then(cur => (!cur || pos > cur.pos) ? store.put(id, { pos, row }) : undefined);"],
  ["xóa bỏ qua vị trí", "!cur || pos > cur.pos", "!cur || row === null || pos > cur.pos"],
  ["bia mộ chặn mãi", "!cur || pos > cur.pos", "!cur || (cur.row !== null && pos > cur.pos)"],
  ["xóa chỉ khi đã có dòng", "!cur || pos > cur.pos", "(!cur && row !== null) || (cur && pos > cur.pos)"],
  ["chỉ so số dòng", " && x.hash === y.hash", ""],
  ["chỉ duyệt id của A", "[...left.keys(), ...right.keys()]", "[...left.keys()]"],
  ["dừng ở khoảng lệch đầu", "out.push(...await reconcile(a, b, s, Math.min(s + step, hi)));", "{ out.push(...await reconcile(a, b, s, Math.min(s + step, hi))); if (out.length) break; }"],
  ["sort theo chữ", ".sort((p, q) => p - q)", ".sort()"],
  ["step làm tròn xuống, rơi phần dư", "const step = Math.ceil((hi - lo) / 10);\n  for (let s = lo; s < hi; s += step) out.push(...await reconcile(a, b, s, Math.min(s + step, hi)));", "const step = Math.floor((hi - lo) / 10);\n  for (let k = 0; k < 10; k++) out.push(...await reconcile(a, b, lo + k * step, lo + (k + 1) * step));"],
  ["khoảng con hở biên", "reconcile(a, b, s, Math.min(s + step, hi))", "reconcile(a, b, s, Math.min(s + step - 1, hi))"],
  ["khoảng con chồng biên", "reconcile(a, b, s, Math.min(s + step, hi))", "reconcile(a, b, s, Math.min(s + step + 1, hi))"],
  ["quét tuyến tính 1000", "Math.ceil((hi - lo) / 10)", "1000"],
  ["so theo total bỏ status", "r.status + \"|\" + r.total", "r.total"],
  ["so theo status bỏ total", "r.status + \"|\" + r.total", "r.status"],
];
for (const [l, f, t] of M) await check(l, mut(f, t), false);
console.log(fail ? "CÒN " + fail + " LỖI" : "TẤT CẢ ĐÚNG");
// animation: chạy draw mọi bước, và kiểm cú pháp các script của trang đã dựng
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/7-7-dual-write-cdc.html", "utf8");
const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
scripts.forEach(s => new Function(s));
let opt; const g = { box(){}, text(){}, arrow(){}, line(){}, dot(){} };
new Function("TC", scripts[0])({ stepper: o => opt = o });
let n = 0; opt.modes.forEach((M, m) => M.steps.forEach((S, i) => { opt.draw(g, S, M, i, m); n++; if (!S.n) throw new Error("thiếu n"); }));
console.log("animation:", opt.modes.length, "chế độ,", n, "bước, không lỗi");

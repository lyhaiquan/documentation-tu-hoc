// Kiểm bài 12.3: lab (HARNESS thật), bản sai, bố cục animation, chuỗi giống khóa thật
import fs from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/12-3-cau-hinh-secret.html", "utf8");
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const body = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const harness = body(lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf")));
const labScript = page.slice(page.indexOf("/* ---------- LAB ---------- */"), page.lastIndexOf("</script>"));
let opt; new Function("TC", labScript)({ mountLab: o => (opt = o) });
const src = harness + "\n" + body(opt.worker.toString());

async function run(code) {
  let out, done; const p = new Promise(r => (done = r));
  const api = new Function("postMessage", "var onmessage;\n" + src + "\nreturn d => onmessage({ data: d });")(m => done(m));
  api(code);
  const t = setTimeout(() => done({ fatal: "quá giờ" }), 5000);
  out = await p; clearTimeout(t); return out;
}
let bad = 0;
const summary = r => r.fatal ? "FATAL " + r.fatal : `${r.results.filter(x => x.ok).length}/${r.results.length}` +
  " · trượt: " + (r.results.map((x, i) => (x.ok ? null : i + 1)).filter(Boolean).join(",") || "không");
const S = opt.solution;
const sol = await run(S); console.log("lời giải:", summary(sol));
if (sol.fatal || sol.results.some(r => !r.ok)) { bad++; console.log(sol.results?.filter(r => !r.ok)); }
const st = await run(opt.start); console.log("ban đầu:", summary(st));
if (!st.fatal && st.results.every(r => r.ok)) bad++;

const MUT = {
  "gộp bằng || (0/false/rỗng)": [['!blank(s.values[key])', 's.values[key] !== undefined']],
  "default dùng ||": [['if (rule.default !== undefined)', 'if (rule.default)']],
  "parseInt dễ dãi": [['if (!/^-?\\d+$/.test(raw)) return', 'if (Number.isNaN(parseInt(raw))) return'], ['const n = Number(raw);', 'const n = parseInt(raw);']],
  "Number dễ dãi": [['if (!/^-?\\d+$/.test(raw)) return', 'if (!Number.isInteger(Number(raw))) return']],
  "bool Boolean()": [['raw === "true" || raw === "false" ? [raw === "true"] : [, "phải là true hoặc false"]', '[Boolean(raw) && raw !== "false"]']],
  "dừng ở lỗi đầu": [['errors.push(key + ": thiếu");', 'throw new Error(key + ": thiếu");'], ['errors.push(key + ": " + shown', 'throw new Error(key + ": " + shown']],
  "lỗi in secret": [['rule.secret ? "" :', 'false ? "" :']],
  "khóa lạ in giá trị": [['errors.push(k + ": khóa lạ', 'errors.push(k + "=" + s.values[k] + ": khóa lạ']],
  "bỏ qua khóa lạ": [['if (!s.strict) continue;', 'continue;']],
  "chỉ che ở toJSON": [['enumerable: !schema[key].secret', 'enumerable: true']],
  "không freeze mảng": [['if (Array.isArray(value)) Object.freeze(value);', '']],
  "không freeze object": [['return Object.freeze(cfg);', 'return cfg;'], ['{ value, enumerable: !schema[key].secret }', '{ value, writable: true, enumerable: !schema[key].secret }']],
  "reload gán từng phần": [['try { values = resolve(schema, sources); }\n    catch (e) { return fail(e.message); }', 'try { values = resolve(schema, sources); }\n    catch (e) { const half = {}; for (const [k] of Object.entries(schema)) half[k] = current[k]; if (sources[0].values.POOL) half.POOL = Number(sources[0].values.POOL); current = seal(schema, JSON.parse(JSON.stringify(half))); return fail(e.message); }']],
  "chép lỗi đọc nguồn": [['catch { return fail("không đọc được nguồn cấu hình"); }', 'catch (e) { return fail(e.message); }']],
  "áp cả PORT": [['{ restart.push(key); values[key] = current[key]; }', '{ restart.push(key); changed.push(key); }']],
  "PORT giữ cũ nhưng không báo": [['{ restart.push(key); values[key] = current[key]; }', '{ values[key] = current[key]; }']],
  "bỏ chống đua": [['if (mine < applied) return', 'if (false) return']],
  "accepts cất sẵn cfg": [['return key => {\n    const cfg = store.get();', 'const cfg = store.get();\n  return key => {']],
  "nhận khóa rỗng/undefined": [['return !blank(key) && (', 'return (']],
  "previous || rỗng": [['return !blank(key) && (key === cfg.API_KEY_CURRENT || key === cfg.API_KEY_PREVIOUS);', 'return [cfg.API_KEY_CURRENT, cfg.API_KEY_PREVIOUS || ""].includes(key);']],
  "changed so tham chiếu": [['JSON.stringify(values[key]) === JSON.stringify(current[key])', 'values[key] === current[key]']],
  "ORIGINS không trim/lọc": [['raw.split(",").map(s => s.trim()).filter(Boolean)', 'raw.split(",")']],
  "biên min/max lệch": [['n < (rule.min ?? -Infinity) || n > (rule.max ?? Infinity)', 'n <= (rule.min ?? -Infinity) || n >= (rule.max ?? Infinity)']],
  "sửa sources (reverse tại chỗ)": [['[...sources].reverse()', 'sources.reverse()']],
};
for (const [name, reps] of Object.entries(MUT)) {
  let code = S;
  for (const [a, b] of reps) { if (!code.includes(a)) { console.log("KHÔNG KHỚP:", name, a); bad++; } code = code.replace(a, () => b); }
  const r = await run(code); const s = summary(r); console.log(name + ":", s);
  if (!r.fatal && r.results.every(x => x.ok)) { bad++; console.log("  LỌT:", name); }
  if (r.fatal) { bad++; }
}

/* ---- animation: bố cục ở cỡ chữ 19,5 ---- */
const anim = page.slice(page.indexOf("/* ---------- animation ---------- */"), page.indexOf("/* ---------- LAB ---------- */")).replace(/<\/script>\s*<script>\s*$/, "");
let A; new Function("TC", anim)({ stepper: o => (A = o) });
const [W, H] = A.vb; const issues = new Set();
A.modes.forEach((M, m) => M.steps.forEach((step, i) => {
  const texts = [], boxes = [], arrows = [];
  const text = (x, y, s, o = {}) => {
    const w = String(s).length * (o.mono ? 11.7 : (o.weight || 400) >= 600 ? 11.3 : 10.7);
    const a = o.anchor || "start", x0 = a === "middle" ? x - w / 2 : a === "end" ? x - w : x;
    texts.push({ s, x0, x1: x0 + w, y });
  };
  A.draw({ text, box: (x, y, w, h, o = {}) => { boxes.push({ x, y, w, h }); if (o.title) text(x + w / 2, y + h / 2 + 6, o.title, { anchor: "middle" }); },
    line() {}, dot() {}, arrow: (a, b, l) => arrows.push(b) && l && text((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10, l, { anchor: "middle", weight: 700 }) }, step, M, i, m);
  const at = `${M.name} b${i + 1}`;
  if (!step.n) issues.add(at + " thiếu lời dẫn");
  texts.forEach((t, k) => {
    if (t.x0 < 0 || t.x1 > W || t.y < 16 || t.y > H - 4) issues.add(`${at} tràn khung: ${t.s} [${t.x0 | 0},${t.x1 | 0}]`);
    texts.slice(k + 1).forEach(u => { if (Math.abs(t.y - u.y) < 30 && t.x0 < u.x1 && u.x0 < t.x1) issues.add(`${at} chữ đè: ${t.s} / ${u.s}`); });
    const cx = (t.x0 + t.x1) / 2;
    const inside = boxes.find(b => cx > b.x && cx < b.x + b.w && t.y > b.y && t.y < b.y + b.h);
    if (inside && (t.x0 < inside.x + 2 || t.x1 > inside.x + inside.w - 2)) issues.add(`${at} tràn ô: ${t.s} (${t.x1 - t.x0 | 0} > ${inside.w})`);
    boxes.forEach(b => { if (b !== inside && t.x0 < b.x + b.w && b.x < t.x1 && t.y > b.y && t.y - 16 < b.y + b.h) issues.add(`${at} chữ đè ô ngoài: ${t.s}`); });
  });
  arrows.forEach(([x, y], k) => {
    if (!boxes.some(b => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h)) <= 8)) issues.add(`${at} mũi tên không tới ô nào (${x},${y})`);
    arrows.slice(k + 1).forEach(([u, v]) => { if (Math.hypot(x - u, y - v) < 20) issues.add(`${at} hai mũi tên trùng đích (${x},${y})`); });
  });
  boxes.forEach((b, k) => {
    if (b.x < 3 || b.x + b.w > W - 3) issues.add(at + " ô sát mép");
    boxes.slice(k + 1).forEach(c => { if (b.x < c.x + c.w && c.x < b.x + b.w && b.y < c.y + c.h && c.y < b.y + b.h) issues.add(`${at} ô đè ô (${b.x},${b.y})/(${c.x},${c.y})`); });
  });
}));
console.log("bố cục:", issues.size ? [...issues] : "sạch");
const source = fs.readFileSync(new URL("../bai/12-3.txt", import.meta.url), "utf8");
const keys = source.match(/AKIA[0-9A-Z]{8}|ghp_\w+|\bsk-[A-Za-z0-9]{8}|eyJ[\w-]{10}|BEGIN [A-Z ]*KEY|npm_[A-Za-z0-9]{30}/g);
console.log("chuỗi giống khóa thật:", keys || "không");
console.log("số từ mục html:", source.split("===html")[1].split("===sach")[0].split(/\s+/).length);
console.log(bad + issues.size + (keys ? 1 : 0) ? "CÓ LỖI" : "ĐẠT");
process.exit(0);

// Kiểm bài 7.5: lab (chạy HARNESS như Web Worker) + bố cục animation (stub TC.stepper)
import fs from "node:fs";
import vm from "node:vm";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const html = fs.readFileSync(KH + "/bai/7-5-tuong-thich-schema.html", "utf8").replace(/\r\n/g, "\n");
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r\n/g, "\n");
const bodyOf = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const HARNESS = bodyOf(lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf")));
const tpl = n => vm.runInNewContext(html.match(new RegExp("const " + n + " = (`(?:\\\\[\\s\\S]|[^`\\\\])*`);"))[1]);
const START = tpl("LAB_START"), SOL = tpl("LAB_SOL");
const ws = html.indexOf("worker: function () {"), we = html.indexOf("\n  },\n});", ws);
const src = HARNESS + "\n" + html.slice(ws + "worker: function () {".length, we);
const run = code => new Promise(res => {
  let chan; const ctx = { MessageChannel: class extends MessageChannel { constructor() { super(); chan = this; } }, setTimeout, postMessage: d => { res(d); chan.port1.close(); } };
  vm.createContext(ctx); vm.runInContext(src, ctx); ctx.onmessage({ data: code });
});
const sub = (a, b) => { if (!SOL.includes(a)) throw new Error("không tìm thấy: " + a); return SOL.replace(a, () => b); };
const OLDS = 'const olds = mode.endsWith("_TRANSITIVE") ? history : history.slice(-1);';
const BAD = {
  "default kiểm truthy (read)": sub('if (!("default" in f)) throw', "if (!f.default) throw"),
  "default kiểm truthy (check)": sub('if (i < 0) return "default" in f;', "if (i < 0) return !!f.default;"),
  "giá trị falsy bị thay default": sub("let v = values[i];", "let v = values[i] || f.default;"),
  "ghép theo vị trí": sub("const i = match(writer, f);\n    if (i < 0) {", "const i = reader.fields.indexOf(f) < writer.fields.length ? reader.fields.indexOf(f) : -1;\n    if (i < 0) {"),
  "bỏ qua alias": sub("[f.name, ...(f.aliases || [])]", "[f.name]"),
  "alias lấy từ writer": sub("writer.fields.findIndex(w => w.name === name)", "writer.fields.findIndex(w => w.name === name || (w.aliases || []).includes(name))"),
  "nâng kiểu ngược": sub("(PROMOTE[w] || []).includes(r)", "(PROMOTE[r] || []).includes(w)"),
  "nâng kiểu hai chiều": sub("(PROMOTE[w] || []).includes(r)", "(PROMOTE[w] || []).includes(r) || (PROMOTE[r] || []).includes(w)"),
  "sai kiểu thì lấy default": sub('if (!sameKind(writer.fields[i].type, f.type)) throw new Error("sai kiểu " + f.name);', 'if (!sameKind(writer.fields[i].type, f.type)) { if (!("default" in f)) throw new Error("x"); out[f.name] = f.default; continue; }'),
  "enum lạ lấy default của trường": sub('if (!("default" in f.type)) throw new Error("ký hiệu lạ " + v);\n      v = f.type.default;', 'if (!("default" in f)) throw new Error("x");\n      v = f.default;'),
  "enum lạ giữ nguyên": sub('if (!("default" in f.type)) throw new Error("ký hiệu lạ " + v);\n      v = f.type.default;', 'if ("default" in f.type) v = f.type.default;'),
  "read từ chối theo schema": sub("function read(writer, reader, values) {\n", 'function read(writer, reader, values) {\n  if (!canRead(writer, reader)) throw new Error("x");\n'),
  "check bỏ qua enum": sub('return !isEnum(w) || "default" in f.type || w.enum.every(s => f.type.enum.includes(s));', "return true;"),
  "check enum bỏ qua default": sub('return !isEnum(w) || "default" in f.type || w.enum', "return !isEnum(w) || w.enum"),
  "check bỏ qua kiểu": sub("if (!sameKind(w, f.type)) return false;", ""),
  "đảo ngược/xuôi": sub('(kind === "FORWARD" || canRead(old, next))', '(kind === "BACKWARD" || canRead(old, next))').replace('(kind === "BACKWARD" || canRead(next, old)));', '(kind === "FORWARD" || canRead(next, old)));'),
  "FULL chỉ ngược": sub('(kind === "BACKWARD" || canRead(next, old)));', '(kind === "BACKWARD" || kind === "FULL" || canRead(next, old)));'),
  "FULL chỉ xuôi": sub('(kind === "FORWARD" || canRead(old, next)) &&', '(kind === "FORWARD" || kind === "FULL" || canRead(old, next)) &&'),
  "TRANSITIVE chỉ so bản cuối": sub(OLDS, "const olds = history.slice(-1);"),
  "luôn so mọi bản": sub(OLDS, "const olds = history;"),
  "lấy history[0] làm bản cuối": sub(OLDS, 'const olds = mode.endsWith("_TRANSITIVE") ? history : history.slice(0, 1);'),
  "crash khi history rỗng": sub(OLDS, 'const olds = mode.endsWith("_TRANSITIVE") ? history : [history[history.length - 1]];'),
  "TRANSITIVE chỉ so history[0]": sub(OLDS, 'const olds = mode.endsWith("_TRANSITIVE") ? history.slice(0, 1) : history.slice(-1);'),
  "TRANSITIVE so đầu và cuối": sub(OLDS, 'const olds = mode.endsWith("_TRANSITIVE") ? [...history.slice(0, 1), ...history.slice(-1)] : history.slice(-1);'),
  "check chỉ cho int→long": sub("if (!sameKind(w, f.type)) return false;", 'if (!(isEnum(w) || isEnum(f.type) ? isEnum(w) && isEnum(f.type) : w === f.type || (w === "int" && f.type === "long"))) return false;'),
  "check bỏ qua lệch enum/string": sub("if (!sameKind(w, f.type)) return false;\n    return !isEnum(w) ||", "if (!isEnum(w) && !isEnum(f.type) && !sameKind(w, f.type)) return false;\n    return !isEnum(w) || !isEnum(f.type) ||"),
  "sửa history": sub(OLDS, 'const olds = mode.endsWith("_TRANSITIVE") ? history.reverse() : history.slice(-1);'),
};
const show = async (name, code) => { const d = await run(code); if (d.fatal) return { name, pass: -1, info: d.fatal }; const f = d.results.filter(r => !r.ok); return { name, pass: d.results.length - f.length, total: d.results.length, failed: f.map(r => r.name), msg: f[0]?.msg }; };
let problems = 0;
const s = await show("LỜI GIẢI", SOL); console.log(s.name, s.pass + "/" + s.total, s.failed.join("; "), s.msg || ""); if (s.failed.length) problems++;
const st = await show("BAN ĐẦU", START); console.log(st.name, st.pass + "/" + st.total); if (st.pass === st.total) problems++;
for (const [n, c] of Object.entries(BAD)) { const r = await show(n, c); console.log(r.pass === r.total ? "LỌT" : "bắt", n, r.pass + "/" + r.total, (r.failed || []).join("; ") || r.info, (r.msg || "").slice(0, 90)); if (r.pass === r.total || r.pass < 0) problems++; }

/* ---- animation ---- */
const anim = html.slice(html.indexOf("/* ---------- animation ---------- */"), html.indexOf("/* ---------- LAB ---------- */")).replace(/<\/script>[\s\S]*$/, "");
let opt; const actx = { TC: { stepper: o => { opt = o; } } }; vm.createContext(actx); vm.runInContext(anim, actx);
const [VW, VH] = opt.vb; let steps = 0;
opt.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  steps++; const boxes = [], texts = [], arrows = [], where = `${M.name} bước ${i + 1}`;
  const bad = t => { console.log("BỐ CỤC", where, t); problems++; };
  const g = {
    box(x, y, w, h, o) { boxes.push({ x, y, w, h, o }); if (x < 0 || y < 0 || x + w > VW || y + h > VH) bad("ô ra ngoài " + o.title); if (o.sub && h < 56) bad("ô thấp " + o.title);
      for (const t of [o.title, o.sub]) if (t && t.length > (o.center ? (w - 4) / 11.3 : (w - 28) / 10.7)) bad(`chữ tràn "${t}" (ô ${w})`); },
    text(x, y, t, o = {}) { const w = t.length * 11.3, x0 = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x; texts.push({ x0, y0: y - 17, w, h: 22, t }); if (x0 < 0 || x0 + w > VW || y > VH - 4) bad("text ra ngoài: " + t); },
    arrow(a, b) { arrows.push([a, b]); for (const [x, y] of [a, b]) if (x < 0 || y < 0 || x > VW || y > VH) bad("mũi tên ra ngoài"); }, line() {}, dot() {}, c: n => n,
  };
  opt.draw(g, S, M, i, m);
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  boxes.forEach((a, k) => boxes.slice(k + 1).forEach(b => hit(a, b) && bad(`ô đè ô: ${a.o.title} / ${b.o.title}`)));
  texts.forEach((t, k) => { boxes.forEach(b => hit({ x: t.x0, y: t.y0, w: t.w, h: t.h }, b) && bad(`chữ đè ô: ${t.t} / ${b.o.title}`)); });
  for (const [a, b] of arrows) for (let k = 0; k <= 100; k++) {
    const x = a[0] + (b[0] - a[0]) * k / 100, y = a[1] + (b[1] - a[1]) * k / 100, p = { x, y, w: 0.1, h: 0.1 };
    const t = texts.find(t => hit(p, { x: t.x0, y: t.y0, w: t.w, h: t.h })); if (t) { bad("mũi tên cắt chữ: " + t.t); break; }
    const bx = k > 4 && k < 96 && boxes.find(z => hit(p, z)); if (bx) { bad("mũi tên xuyên ô: " + bx.o.title); break; }
  }
  if (!S.n) bad("thiếu lời dẫn");
}));
console.log(`animation: ${opt.modes.length} chế độ, ${steps} bước · vấn đề tổng: ${problems}`);
process.exit(problems ? 1 : 0);

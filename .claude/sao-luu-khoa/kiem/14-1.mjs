// Kiểm bài 14.1: nạp start/sol/worker/anim từ HTML đã dựng.
import { readFileSync } from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const html = readFileSync(KH + "/bai/14-1-monolith-hay-microservice.html", "utf8");
const lit = n => new Function("return " + html.match(new RegExp("const " + n + " = (`[\\s\\S]*?`);\\r?\\n"))[1])();
const start = lit("LAB_START"), sol = lit("LAB_SOL");
const wk = html.match(/worker: function \(\) \{\r?\n([\s\S]*?)\r?\n {2}\},\r?\n\}\);/)[1];
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => `${n}: typeof ${n} === "function" ? ${n} : null`) + "};")();
const TESTS = new Function("load", "ok", wk + "\nreturn { TESTS, makeEnv };")(load, ok);
const run = code => TESTS.TESTS.map(t => { try { t.run(TESTS.makeEnv(code)); return null; } catch (e) { return t.name + " → " + (e.fail || e.message); } }).filter(Boolean);
let hong = 0;
const s = run(sol); console.log("lời giải trượt:", s.length, s); hong += s.length;
const b = run(start); console.log("code ban đầu trượt:", b.length + "/" + TESTS.TESTS.length); if (!b.length) hong++;
const bad = [
  ["mọi lời gọi đều qua mạng", "if (s2 !== s) {", "if (true) {"],
  ["song song cộng dồn", "lauNhat = Math.max(lauNhat, n * mot);", "lauNhat += n * mot;"],
  ["chỉ một proxy (độ trễ)", "cfg.mang.ms + 2 * mesh.ms", "cfg.mang.ms + mesh.ms"],
  ["chỉ một proxy (CPU)", "cfg.mang.cpu + 2 * mesh.cpu", "cfg.mang.cpu + mesh.cpu"],
  ["bỏ n trong độ trễ", "n * mot);", "mot);"],
  ["không nhân số lần cha chạy", "di(con, soLan * n)", "di(con, n)"],
  ["đếm lời gọi quên soLan", "goiMang += soLan * n;", "goiMang += n;"],
  ["CPU mạng dồn hết bên gọi", "cpu[s] += soLan * n * cpuGoi / 2;\n          cpu[s2] += soLan * n * cpuGoi / 2;", "cpu[s] += soLan * n * cpuGoi;"],
  ["không có minPod", "Math.max(cfg.minPod, Math.ceil(core / cfg.corePerPod - 1e-9))", "Math.ceil(core / cfg.corePerPod - 1e-9)"],
  ["ceil không trừ epsilon", "core / cfg.corePerPod - 1e-9", "core / cfg.corePerPod"],
  ["pod theo tổng CPU", "pod += p; ramMB += p * mb; cpuMs += cpu[s];", "cpuMs += cpu[s]; pod = Math.max(cfg.minPod * Object.keys(cpu).length, Math.ceil(cfg.rps * cpuMs / 1000 / cfg.corePerPod - 1e-9)); ramMB += p * mb;"],
  ["quên RAM sidecar", "cfg.runtimeMB + mesh.mb", "cfg.runtimeMB"],
  ["pCham theo độ sâu, không theo số lời gọi", "(1 - cfg.pCham) ** goiMang", "(1 - cfg.pCham) ** Math.min(goiMang, 8)"],
  ["pCham cộng thẳng", "1 - (1 - cfg.pCham) ** goiMang }", "cfg.pCham * goiMang }"],
  ["dịch vụ chỉ tính nếu được gọi", "for (const s of Object.values(nhom)) cpu[s] = 0;", "for (const s of [nhom[cay.mod]]) cpu[s] = 0;\n  const _them = 0;"],
  ["sửa đầu vào", "const n = con.n ?? 1,", "const n = (con.n = con.n ?? 1),"],
  ["deploy theo module", "const dv = new Set(t.cham.map(m => nhom[m]));  // mỗi dịch vụ deploy một lần\n    deploy += dv.size;", "const dv = new Set(t.cham.map(m => nhom[m]));\n    deploy += t.cham.length;"],
  ["phối hợp theo số module", "if (dv.size >= 2) canPhoiHop++;", "if (t.cham.length >= 2) canPhoiHop++;"],
  ["pipeline theo dịch vụ có thay đổi", "new Set(Object.values(nhom)).size", "new Set(thayDoi.flatMap(t => t.cham.map(m => nhom[m]))).size"],
  ["phút quên phối hợp", "+ canPhoiHop * gia.phutPhoiHop", ""],
];
for (const [ten, a, c] of bad) {
  if (!sol.includes(a)) { console.log("KHÔNG thay được:", ten); hong++; continue; }
  const f = run(sol.replace(a, c)); console.log(f.length ? "✓" : "✗ LỌT", ten, f.length, f[0] || ""); if (!f.length) hong++;
}
// --- animation: g giả, chữ rộng ở cỡ phóng to 19,5 ---
const anim = html.split("/* ---------- animation ---------- */")[1].split("</script>")[0];
let opt; new Function("TC", anim)({ stepper: o => (opt = o) });
const F = 19.5, rong = (s, bold, mono) => s.length * F * (mono ? 0.6 : bold ? 0.58 : 0.55);
const loi = new Set();
opt.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const chu = [], at = `${M.name} bước ${i + 1}`;
  const add = (x, y, s, an, bold, mono) => { const w = rong(String(s), bold, mono), x0 = an === "middle" ? x - w / 2 : an === "end" ? x - w : x; if (x0 < 2 || x0 + w > 898) loi.add(`${at}: chữ tràn khung “${s}”`); chu.push({ x0, x1: x0 + w, y, s }); };
  const g = {
    text: (x, y, s, o = {}) => add(x, y, s, o.anchor, o.weight >= 600, o.mono),
    box: (x, y, w, h, o = {}) => {
      if (x < 3 || x + w > 897 || y < 0 || y + h > 400) loi.add(`${at}: ô sát mép ${x},${y},${w},${h} ${o.title || ""}`);
      for (const [t, bold] of [[o.title, 1], [o.sub, 0]]) if (t) { if (rong(t, bold) > w - (o.center ? 4 : 28)) loi.add(`${at}: chữ dài hơn ô “${t}” (${w})`); }
      if (o.title && o.sub) { if (h < 60) loi.add(`${at}: ô hai dòng thấp ${h}`); add(x + w / 2, y + h / 2 - 6, o.title, "middle", 1); add(x + w / 2, y + h / 2 + 24, o.sub, "middle"); }
      else if (o.title) add(o.center ? x + w / 2 : x + 14, y + h / 2 + 6, o.title, o.center ? "middle" : "start", 1);
    },
    arrow: (a, b, lab) => { if (lab) add((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10, lab, "middle", 1); },
    line: () => {}, dot: () => {},
  };
  try { opt.draw(g, S, M, i, m); } catch (e) { loi.add(at + ": " + e.message); }
  chu.forEach((a, k) => chu.slice(k + 1).forEach(b => { if (Math.abs(a.y - b.y) < 30 && a.x0 < b.x1 && b.x0 < a.x1) loi.add(`${at}: chữ gần nhau “${a.s}” / “${b.s}”`); }));
  if (i === 0 && !(S.term && S.term.length)) loi.add(at + ": thiếu term");
  if (!S.n) loi.add(at + ": thiếu lời dẫn");
}));
console.log("animation:", opt.modes.length, "chế độ;", loi.size, "vấn đề"); [...loi].forEach(x => console.log("  ", x)); hong += loi.size;
// --- số từ của ===html không tính code ---
const src = readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/14-1.txt", "utf8").split("===html")[1].split("===sach")[0].replace(/```[\s\S]*?\n```/g, "");
console.log("số từ html (không code):", src.split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)).length);
console.log(hong ? "CÒN LỖI " + hong : "ĐẠT");

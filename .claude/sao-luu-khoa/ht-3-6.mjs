import fs from "node:fs";
import vm from "node:vm";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-3-6.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const HARN = `const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\\n' + code + "\\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
${sec.worker}
globalThis.T = TESTS; globalThis.mk = makeEnv;`;
const ctx = vm.createContext({ console });
vm.runInContext(HARN, ctx);
const run = code => ctx.T.flatMap((t, i) => { ctx.i = i; ctx.code = code; try { vm.runInContext("T[i].run(mk(code))", ctx, { timeout: 4000 }); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const lan = "for (let o = m.owner; o && o.prio < t.prio; o = o.waiting && o.waiting.owner)\n    o.prio = t.prio;";
const vong = "for (let o = m.owner; o; o = o.waiting && o.waiting.owner)\n    if (o === t) return \"deadlock\";";
const bad = {
  "nhả là về gốc ngay": ["tinhLai(t);                                       //", "t.prio = t.base;                                  //"],
  "không lan (chỉ chủ trực tiếp)": [lan, "if (m.owner.prio < t.prio) m.owner.prio = t.prio;"],
  "gán thẳng prio, kéo chủ xuống": [lan, "for (let o = m.owner; o; o = o.waiting && o.waiting.owner)\n    o.prio = t.prio;"],
  "lan bằng base": [lan, "for (let o = m.owner; o && o.prio < t.base; o = o.waiting && o.waiting.owner)\n    o.prio = t.base;"],
  "không phát hiện vòng": [vong, ""],
  "chỉ bắt tự khóa": [vong, "if (m.owner === t) return \"deadlock\";"],
  "chỉ bắt vòng hai": [vong, "if (m.owner === t || (m.owner.waiting && m.owner.waiting.owner === t)) return \"deadlock\";"],
  "lan trong vòng vô hạn (không kiểm vòng, không dừng)": [vong + "\n  m.waiters.push(t);\n  t.waiting = m;\n  // lan ưu tiên tới cuối chuỗi; chủ nào đã đủ cao thì phía sau cũng đủ cao\n  " + lan, "m.waiters.push(t);\n  t.waiting = m;\n  for (let o = m.owner; o; o = o.waiting && o.waiting.owner)\n    o.prio = Math.max(o.prio, t.prio);"],
  "vòng: đã vào hàng mới trả deadlock": [vong + "\n  m.waiters.push(t);\n  t.waiting = m;", "m.waiters.push(t);\n  " + vong + "\n  t.waiting = m;"],
  "trao FIFO": ["if (m.waiters[i].prio > m.waiters[b].prio) b = i;", ";"],
  "trao theo base": ["m.waiters[i].prio > m.waiters[b].prio", "m.waiters[i].base > m.waiters[b].base"],
  "bằng nhau lấy người sau": ["m.waiters[i].prio > m.waiters[b].prio", "m.waiters[i].prio >= m.waiters[b].prio"],
  "chủ mới về gốc": ["  tinhLai(w);\n", "  w.prio = w.base;\n"],
  "chủ mới chỉ tính khóa vừa nhận": ["  tinhLai(w);\n", "  w.prio = Math.max(w.base, ...m.waiters.map(x => x.prio));\n"],
  "tính lại chỉ xét người chờ đầu": ["for (const w of m.waiters) p = Math.max(p, w.prio);", "if (m.waiters[0]) p = Math.max(p, m.waiters[0].prio);"],
  "tính lại chỉ xét khóa lấy sau cùng": ["for (const m of t.holds)", "for (const m of t.holds.slice(-1))"],
  "không kiểm chủ khi nhả": ["if (m.owner !== t) return \"eperm\";", ""],
  "nhả mà không trao": ["  w.waiting = null;\n  m.owner = w;\n  w.holds.push(m);", "  w.waiting = null;"],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + ctx.T.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + ctx.T.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);

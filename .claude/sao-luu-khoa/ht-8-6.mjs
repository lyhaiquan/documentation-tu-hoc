import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.existsSync(S + "/bai/ht-8-6.txt") && !process.env.RAW ? fs.readFileSync(S + "/bai/ht-8-6.txt", "utf8").replace(/\r/g, "") : null;
const rd = f => fs.readFileSync(S + "/thu-ht-8-6/" + f, "utf8").replace(/\r/g, "");
const sec = src ? Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []))
  : { sol: rd("sol.js"), start: rd("start.js"), worker: rd("worker.js") };
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const M = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS, gen, refVerify, run, shrink };")(ok, load);
const { makeEnv, TESTS } = M;
const runAll = (code, only) => TESTS.flatMap((t, i) => { if (only && !only(i)) return []; try { t.run(makeEnv(code)); return []; } catch (x) { return [{ i: i + 1, m: (i + 1) + ". " + t.name + " — " + (x.fail || x.message) }]; } });
const sol = sec.sol;
const bad = {
  "log2: làm tròn lên ở mốc (>)": ["if (v >= 2 ** k)", "if (v > 2 ** k)"],
  "log2: thiếu bậc 16": ["[16, 8, 4, 2, 1]", "[8, 4, 2, 1]"],
  "histogram: bỏ mẫu 0": ["for (const v of values) h[bucket(v)]++;", "for (const v of values) if (v) h[bucket(v)]++;"],
  "biên stack: quên size": ["o + size > 0", "o >= 0"],
  "biên stack: lệch một ở đáy": ["o < -STACK", "o < -STACK - 1"],
  "biên stack: chỉ kiểm byte đầu đã ghi": ["for (let i = o; i < o + size; i++) if", "for (let i = o; i < o + 1; i++) if"],
  "map: bỏ qua size": ["p.hi + off + size > VSIZE", "p.hi + off >= VSIZE"],
  "map: dùng lo thay hi ở biên trên": ["p.hi + off + size > VSIZE", "p.lo + off + size > VSIZE"],
  "map: không kiểm biên dưới": ["p.lo + off < 0 || ", ""],
  "refine: jlt nhầm <= ": ["Math.min(hi, imm - 1)", "Math.min(hi, imm)"],
  "refine: jge nhầm >": ["r(Math.max(lo, imm), hi)", "r(Math.max(lo, imm + 1), hi)"],
  "refine: chỉ hẹp nhánh nhảy": ['return [ge(), lt()];', 'return [ge(), [lo, hi]];'],
  "refine: jlt nhánh đi tiếp không hẹp": ['if (op === "jlt") return [lt(), ge()];', 'if (op === "jlt") return [lt(), [lo, hi]];'],
  "refine: jne không co hai đầu": ["r(lo === imm ? lo + 1 : lo, hi === imm ? hi - 1 : hi)", "r(lo, hi)"],
  "refine: eq ngoài khoảng vẫn xảy ra": ["(imm >= lo && imm <= hi ? [imm, imm] : null)", "[imm, imm]"],
  "NULL: không lan sang bản chép": ['st.r = st.r.map(v => (v.t === "mapn" && v.id === x.id ?', 'st.r = st.r.map((v, k) => (k === +a.slice(1) ?'],
  "NULL: mọi lookup cùng id": ["id: newId()", "id: 1"],
  "NULL: đảo jne": ['settle(copy(), op === "jeq");', "settle(copy(), true);"],
  "NULL: cho phép cộng trước khi kiểm": ['else if (x.t === "map") set', 'else if (x.t === "mapn") set(a, x); else if (x.t === "map") set'],
  "lookup: không xóa r1..r5": ["for (let i = 1; i <= 5; i++) R[i]", "for (let i = 1; i < 1; i++) R[i]"],
  "lookup: xóa thiếu r5": ["i <= 5; i++", "i < 5; i++"],
  "nhánh: dùng chung Set stack": ["init: new Set(s.init)", "init: s.init"],
  "nhánh: dùng chung thanh ghi": ["r: s.r.map(v => ({ ...v })), init", "r: s.r, init"],
  "nhánh: chỉ đi nhánh đi tiếp": ["out.push([target, t]);", ""],
  "exit: không kiểm r0": ['return R[0].t === "num" ? [] : "r0";', "return [];"],
  "exit: cho trả con trỏ": ['return R[0].t === "num" ? [] : "r0";', 'return R[0].t !== "none" ? [] : "r0";'],
  "rơi khỏi cuối được nhận": ['return { ok: false, pc, why: "pc" };', "continue;"],
  "giới hạn: quá lỏng": ["if (++n > BUDGET)", "if (++n > BUDGET * 100)"],
  "giới hạn: quá chặt": ["if (++n > BUDGET)", "if (++n > BUDGET / 2)"],
  "stack: cộng scalar chưa biết": ['x.t === "fp" && y.lo === y.hi', 'x.t === "fp"'],
  "con trỏ: cất vào bộ nhớ": ['if (v.t !== "num") return "type";\n    if (p.t', 'if (p.t'],
  "and: con trỏ cũng được": ['if (x.t === "none") return "uninit";\n    if (x.t !== "num") return "type";', 'if (x.t === "none") return "uninit";\n    if (x.t !== "num") return next;'],
  "add: tràn thì giữ khoảng": ["lo < 0 || hi > MAXU ? num(0, MAXU) : num(lo, hi)", "num(Math.max(lo, 0), Math.min(hi, MAXU))"],
  "rsh: chỉ dịch cận trên": ["num(Math.floor(x.lo / 2 ** b), Math.floor", "num(x.lo, Math.floor"],
  "and: giữ cận cũ": ["num(0, Math.min(x.hi, b))", "num(0, x.hi)"],
  "and: tin rằng ra đúng mặt nạ": ["num(0, Math.min(x.hi, b))", "num(Math.min(x.lo, b), Math.min(x.hi, b))"],
  "r10 ghi được": ['&& a === "r10") return "type";', '&& a === "r11") return "type";'],
  "stack: đọc chưa ghi được nhận": ["if (isLoad)", "if (false)"],
};
let fail = 0;
let t0 = Date.now();
const s = runAll(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.map(x => x.m).join(" | ") : "qua " + TESTS.length, (Date.now() - t0) + " ms"); if (s.length) fail++;
const st = runAll(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) fail++;
let n = 0;
for (const [name, [a, b]] of Object.entries(bad)) {
  const code = sol.replace(a, b);
  if (code === sol) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = runAll(code), det = r.filter(x => x.i <= 10); n++;
  console.log(det.length ? "bắt " : r.length ? "chỉ ngẫu nhiên " : "LỌT ", name, r.map(x => x.i).join(",")); if (!det.length) fail++;
}
console.log("số bản sai:", n);
/* thống kê bộ sinh và từng hạt giống */
let acc = 0, tong = 0;
for (const seed of [1, 2, 3, 4, 5]) for (let i = 0; i < 300; i++) { tong++; if (M.refVerify(M.gen(seed * 104729 + i))) acc++; }
console.log("bộ sinh: nhận", acc, "/", tong);
if (process.env.XEM) { const [a, b] = bad[process.env.XEM]; runAll(sol.replace(a, b)).forEach(x => console.log(x.m)); }
console.log(fail ? "CÓ LỖI " + fail : "đạt");

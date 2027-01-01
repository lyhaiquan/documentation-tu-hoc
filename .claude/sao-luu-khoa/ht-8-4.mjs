import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.existsSync(S + "/bai/ht-8-4.txt") && !process.env.RAW ? fs.readFileSync(S + "/bai/ht-8-4.txt", "utf8").replace(/\r/g, "") : null;
const rd = f => fs.readFileSync(S + "/thu-ht-8-4/" + f, "utf8").replace(/\r/g, "");
const sec = src ? Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []))
  : { sol: rd("sol.js"), start: rd("start.js"), worker: rd("worker.js") };
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [{ i: i + 1, m: (i + 1) + ". " + t.name + " — " + (x.fail || x.message) }]; } });
const sol = sec.sol;
const bad = {
  "PID: chỉ cấp số ở tầng riêng": ["for (let n = ns; n; n = n.parent) t.nums[n.level]", "for (let n = ns; n; n = null) t.nums[n.level]"],
  "PID: pidIn chỉ so tầng, không so namespace": ["return u && u.ns === ns ? u.nr : 0;", "return u ? u.nr : 0;"],
  "kill: tra theo số ở tầng gốc": ["pidIn(x, from.ns) === nr", "x.nums[0].nr === nr"],
  "kill: PID 1 được SIGKILL từ trong": ['if (!(fromAncestor && sig === "SIGKILL")) return "ignored";', 'if (sig !== "SIGKILL") return "ignored";'],
  "kill: tổ tiên gửi gì PID 1 cũng chết": ['if (!(fromAncestor && sig === "SIGKILL")) return "ignored";', 'if (!fromAncestor) return "ignored";'],
  "kill: zombie coi như không có": ['if (t.state !== "song") return "ok";', 'if (t.state !== "song") return "esrch";'],
  "exit: chỉ dọn namespace của PID 1, sót tầng lồng": ["t === task || pidIn(t, ns) === 0", "t === task || t.ns !== ns"],
  "exit: mồ côi về init của máy": ["c.parent = ns.reaper;", "c.parent = k.init;"],
  "exit: mồ côi về init namespace của con": ["c.parent = ns.reaper;", "c.parent = c.ns.reaper;"],
  "exit: mồ côi về ông": ["c.parent = ns.reaper;", "c.parent = task.parent;"],
  "toKuid: chỉ đi một tầng": ["for (; ns.parent; ns = ns.parent) {", "for (let one = 0; ns.parent && !one; one++, ns = ns.parent) {"],
  "toKuid: dư một ô (<=)": ["uid < inside + count);", "uid <= inside + count);"],
  "showUid: chỉ tầng cuối": ["const v = down(n.parent);", "const v = kuid;"],
  "showUid: không thấy thì trả nguyên": ["return v < 0 ? 65534 : v;", "return v < 0 ? kuid : v;"],
  "showUid: 65534 của tầng trên được ánh xạ tiếp": ["const v = down(n.parent);", "let v = down(n.parent); if (v < 0) v = 65534;"],
  "capable: không lan xuống con": ["if (ns.level <= cred.ns.level) return false;", "return false;"],
  "capable: chủ sở hữu ở bất kỳ đâu": ["if (ns.parent === cred.ns && ns.owner === cred.euid) return true;", "if (ns.owner === cred.euid) return true;"],
  "capable: bỏ luật chủ sở hữu": ["if (ns.parent === cred.ns && ns.owner === cred.euid) return true;", ""],
  "capable: chỉ xét chủ sở hữu ở đích": ["ns.parent === cred.ns && ns.owner", "ns === target && ns.parent === cred.ns && ns.owner"],
  "capable: quyền đi lên cha": ["if (ns.level <= cred.ns.level) return false;", "if (ns.level <= cred.ns.level) return cred.caps.includes(cap);"],
  "capable: euid 0 là đủ": ["for (let ns = target; ; ns = ns.parent) {", "if (cred.euid === 0) return true;\n  for (let ns = target; ; ns = ns.parent) {"],
  "pivot: quên nối gốc mới vào chỗ gốc cũ": ["nu.parent = old.parent; nu.at = old.at;", "nu.parent = old.parent;"],
  "pivot: gốc cũ treo vào cha cũ của gốc mới": ["old.parent = nu.id;", "old.parent = nu.parent;"],
  "pivot: chỉ đổi root của mình": ["for (const p of sys.procs) if (p.root === old.id) p.root = nu.id;", "me.root = nu.id;"],
  "pivot: đổi root của mọi tiến trình": ["for (const p of sys.procs) if (p.root === old.id) p.root = nu.id;", "for (const p of sys.procs) p.root = nu.id;"],
  "pivot: không chuyển khóa": ["if (old.locked) { nu.locked = true; old.locked = false; }", ""],
  "pivot: cho gốc mới bị khóa": [" || nu.locked) return", ") return"],
  "pivot: không kiểm nằm dưới gốc": ["!under(sys.mounts, newId, old.id) || ", ""],
  "umount: chỉ gỡ một mount": ["for (const id of gone) sys.mounts.delete(id);", "sys.mounts.delete(top.id);"],
  "umount: gỡ cả mount bị khóa": ["!top || top.locked", "!top"],
};
let fail = 0;
let t0 = Date.now();
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.map(x => x.m).join(" | ") : "qua " + TESTS.length, (Date.now() - t0) + " ms"); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  const code = sol.replace(a, b);
  if (code === sol) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(code); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.i).join(",")); if (!r.length) fail++;
}
if (process.env.XEM) { const [a, b] = bad[process.env.XEM]; run(sol.replace(a, b)).forEach(x => console.log(x.m)); }
console.log(fail ? "CÓ LỖI " + fail : "đạt");
process.exit(fail ? 1 : 0);

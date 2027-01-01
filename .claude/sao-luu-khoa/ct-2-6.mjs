import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-2-6.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
// Dùng đúng HARNESS (đồng hồ ảo + bộ chạy) của tc-lab.js, như trình duyệt
const lab = fs.readFileSync("D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/assets/tc-lab.js", "utf8").replace(/\r/g, "");
const h = lab.slice(lab.indexOf("function HARNESS() {") + 20, lab.indexOf("const bodyOf")).replace(/\}\s*$/, "");
const run = code => new Promise(res => {
  const t = setTimeout(() => res({ fatal: "treo" }), 4000);
  const ctx = vm.createContext({ MessageChannel, postMessage: m => { clearTimeout(t); res(m); } });
  vm.runInContext("let onmessage;" + h + "\n" + sec.worker + ";globalThis.go=c=>onmessage({data:c})", ctx); ctx.go(code);
});
const truot = async c => { const m = await run(c); return m.fatal ? [m.fatal] : m.results.map((r, i) => r.ok ? null : `${i + 1}. ${r.msg}`).filter(Boolean); };
const tong = (await run(sec.sol)).results.length; const L = await truot(sec.sol); console.log("lời giải:", L.length ? L : "qua hết " + tong); const S = await truot(sec.start); console.log("ban đầu trượt:", S.length, "/", tong);
const bad = {
  "nhóm nhầm PID init": ["sys.killGroup(chinh, ev.sig);", "sys.killGroup(chinh + 1, ev.sig);"],
  "luôn gửi SIGTERM": ["sys.killGroup(chinh, ev.sig);", 'sys.killGroup(chinh, "SIGTERM");'],
  "gửi killAll thay vì nhóm": ["sys.killGroup(chinh, ev.sig);", "sys.killAll(ev.sig);"],
  "gặt một lần": ["while ((w = sys.waitAny()))", "if ((w = sys.waitAny()))"],
  "không chờ nốt": ["(!dangTat || sys.alive() === 0)", "true"],
  "luôn chờ hết": ["(!dangTat || sys.alive() === 0)", "sys.alive() === 0"],
  "SIGHUP cũng đặt hạn": ["if (dung) { dangTat = true; sys.hen(hanMs); }", "dangTat = true; sys.hen(hanMs);"],
  "không đặt hạn": ["sys.hen(hanMs);", ""],
  "hạn thì SIGTERM lại": ['} else if (ev.type === "TIMEOUT") {\n      sys.killAll("SIGKILL");', '} else if (ev.type === "TIMEOUT") {\n      sys.killAll("SIGTERM");'],
  "hết hạn chỉ giết nhóm": ['} else if (ev.type === "TIMEOUT") {\n      sys.killAll("SIGKILL");', '} else if (ev.type === "TIMEOUT") {\n      sys.killGroup(chinh, "SIGKILL");'],
  "không xét lần hai": ["if (dung && dangTat)", "if (false)"],
  "lần hai phải cùng loại": ["if (dung && dangTat)", "if (dung && dangTat === ev.sig)"],
  "mã tín hiệu thiếu 128": ["128 + SIGNO[w.signal]", "SIGNO[w.signal]"],
  "mồ côi đổi mã": ["if (w.pid === chinh) ma =", "if (w.pid === chinh || ma === null && w.signal) ma ="],
  "tín hiệu giết thì 137": ["128 + SIGNO[w.signal]", "137"],
  "SIGINT không tính là dừng": ['ev.sig === "SIGTERM" || ev.sig === "SIGINT"', 'ev.sig === "SIGTERM"'],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = await truot(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 120)); } console.log("bỏ sót:", sot); process.exit(0);

import fs from "fs";
import vm from "vm";
const root = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/10-8.txt", "utf8").replace(/\r/g, "");
const sec = n => src.split(new RegExp("^===" + n + "\\n", "m"))[1].split(/^===\w+\n/m)[0];
const lab = fs.readFileSync(root + "/assets/tc-lab.js", "utf8").replace(/\r/g, "");
const h = lab.slice(lab.indexOf("function HARNESS() {"), lab.indexOf("const bodyOf"));
const body = h.slice(h.indexOf("{") + 1, h.lastIndexOf("}"));
let fail = 0;
const check = (c, m) => { if (!c) { fail++; console.log("SAI: " + m); } };
function run(code) {
  return new Promise(res => {
    const chans = [];
    class MC extends MessageChannel { constructor() { super(); chans.push(this); } }
    const ctx = { MessageChannel: MC, console, onmessage: null, postMessage: d => { res(d); chans.forEach(c => c.port1.close()); } };
    vm.createContext(ctx);
    vm.runInContext(body + "\n" + sec("worker") + "\n;globalThis.__go = onmessage;", ctx);
    ctx.__go({ data: code });
  });
}
const sol = sec("sol"), start = sec("start");
const sub = (a, b) => { if (!sol.includes(a)) throw new Error("không thấy đoạn: " + a); return sol.replace(a, b); };
const BAD = {
  "code ban đầu": start,
  "từ chối khoảng không có request": sub("dCpu < 0 || dReq < 0", "dCpu < 0 || dReq <= 0"),
  "dùng tải trung bình": sub("load.perDay * load.peakHourShare / 3600 * load.burst * load.growth", "load.perDay / 86400 * load.growth"),
  "bỏ burst": sub("* load.burst ", ""),
  "quên growth": sub("* load.growth;", ";"),
  "trung bình các tỉ số pod": sub("const perReq = work / requests;", "const rs = series.map(s => { const a = s[0], b = s[s.length-1]; return ((b.cpuUsec-a.cpuUsec)/1e6 - idleCores*(b.t-a.t)) / (b.requests-a.requests); }); const perReq = rs.reduce((x, y) => x + y, 0) / rs.length;"),
  "không trừ nền": sub("cpu - idleCores * seconds", "cpu"),
  "trừ nền nhưng không cộng lại": sub("pod.vcpu * target.cpu - idleCores;", "pod.vcpu * target.cpu;"),
  "nền cộng ngoài 60%": sub("pod.vcpu * target.cpu - idleCores;", "(pod.vcpu - idleCores) * target.cpu;"),
  "bỏ qua restart": sub("const restarted = b.startedAt !== a.startedAt;", "const restarted = false;"),
  "restart nhận theo giá trị": sub("const restarted = b.startedAt !== a.startedAt;", "const restarted = b.cpuUsec < a.cpuUsec || b.requests < a.requests;"),
  "restart: trừ nền cả cửa sổ": sub("restarted ? b.t - b.startedAt : b.t - a.t", "b.t - a.t"),
  "restart: bỏ cả khoảng": sub("const restarted = b.startedAt !== a.startedAt;", "const restarted = false; if (b.startedAt !== a.startedAt) continue;"),
  "chỉ lấy đầu và cuối": sub("for (let i = 1; i < samples.length; i++) {\n      const a = samples[i - 1], b = samples[i];", "for (let i = samples.length - 1; i > 0 && i === samples.length - 1; i++) {\n      const a = samples[0], b = samples[i];"),
  "không kiểm thời gian": sub('if (b.t <= a.t) return { error: "thời gian của mẫu không tăng" };', ""),
  "không kiểm bộ đếm giảm": sub('if (dCpu < 0 || dReq < 0) return { error: "bộ đếm giảm mà không restart" };', ""),
  "dự phòng +1 pod": sub("pods = perZone * zones;\n    nodes = up(perZone / perNode) * zones;", "pods = needPods + 1;\n    nodes = up(pods / perNode);"),
  "xếp máy chung mọi zone": sub("nodes = up(perZone / perNode) * zones;", "nodes = up(pods / perNode);"),
  "máy tính theo tổng vCPU": sub("nodes = up(perZone / perNode) * zones;", "nodes = up(perZone * pod.vcpu / node.vcpu) * zones;"),
  "zone lẻ, tổng x z/(z-1)": sub("pods = perZone * zones;", "pods = up(needPods * zones / (zones - 1));"),
  "1 zone không dự phòng": sub("pods = needPods + perNode;\n    nodes = up(needPods / perNode) + 1;", "pods = needPods;\n    nodes = up(needPods / perNode);"),
  "bỏ RAM máy": sub(",\n                           down((node.memMB - node.reservedMemMB) / pod.memMB)", ""),
  "bỏ phần hệ thống giữ": sub("(node.vcpu - node.reservedVcpu) / pod.vcpu", "node.vcpu / pod.vcpu"),
  "bỏ RAM pod": sub("Math.max(cpuPods, ramPods)", "cpuPods"),
  "luôn nói cpu": sub('ramPods > cpuPods ? "ram" : "cpu"', '"cpu"'),
  "hòa thì ram": sub("ramPods > cpuPods", "ramPods >= cpuPods"),
  "không floor request mỗi pod": sub("down((pod.memMB * target.mem - mem.baseMB) / mem.perReqMB)", "(pod.memMB * target.mem - mem.baseMB) / mem.perReqMB"),
  "không guard ceil": sub("const up = x => Math.ceil(x - 1e-9);", "const up = x => Math.ceil(x);"),
  "db tính theo needPods": sub("pods * shared.db.poolPerPod", "needPods * shared.db.poolPerPod"),
  "trần dùng >=": sub("> shared.db.maxConns", ">= shared.db.maxConns"),
  "egress nhân growth": sub("monthlyReq * shared.net.respKB", "monthlyReq * load.growth * shared.net.respKB"),
  "egress KiB": sub("respKB * 1000 / 1e9", "respKB * 1024 / 1e9"),
  "tháng 30 ngày": sub("load.perDay * 365 / 12", "load.perDay * 30"),
  "compute theo pod": sub("nodes * node.vcpu * 730", "pods * pod.vcpu * 730"),
  "perMillion chỉ compute": sub("(compute + egress) / (monthlyReq / 1e6)", "compute / (monthlyReq / 1e6)"),
};
const s = await run(sol);
console.log("LỜI GIẢI", s.fatal || s.results.map((r, i) => r.ok ? "✓" : "\n  ✕ " + (i + 1) + " " + r.name + ": " + r.msg).join(""));
check(!s.fatal && s.results.every(r => r.ok), "lời giải trượt");
console.log("số bài kiểm", s.results && s.results.length);
for (const [n, code] of Object.entries(BAD)) {
  const d = await run(code);
  const f = d.fatal ? d.fatal : d.results.map((r, i) => r.ok ? null : i + 1).filter(Boolean);
  console.log((f.length ? "trượt " : "LỌT   ") + n + " → " + f);
  if (!f.length) fail++;
}

/* đối chiếu độc lập: tìm vét số pod/máy, không dùng công thức của lời giải */
const brute = ({ rps = 1500, ms = 20, util = 0.6, idle = 0.05, lat = 0.2, z = 3, perNode = 3 }) => {
  let cpu = 1; while (rps / cpu * ms / 1000 + idle > 2 * util + 1e-9) cpu++;
  let ram = 1; while (400 + 4 * Math.ceil(rps * lat / ram - 1e-9) > 819.2) ram++;
  const need = Math.max(cpu, ram);
  let per = 1; while (per * (z - 1) < need) per++;
  let m = 1; while (m * perNode < per) m++;
  return { cpu, ram, need, pods: per * z, nodes: m * z, usd: m * z * 8 * 730 * 0.04 };
};
const eq = (a, b, m) => check(Math.abs(a - b) < 1e-6, m + ": " + a + " ≠ " + b);
let b = brute({}); eq(b.need, 27, "need"); eq(b.pods, 42, "pods"); eq(b.nodes, 15, "máy"); eq(b.usd, 3504, "usd"); eq(b.ram, 3, "ram");
b = brute({ lat: 3 }); eq(b.ram, 44, "ram chậm"); eq(b.pods, 66, "pods chậm"); eq(b.nodes, 24, "máy chậm");
console.log("\nbảng 1 ms:"); for (const ms of [22, 20, 19, 18, 13]) { const r = brute({ ms }); console.log(ms, r.need, r.pods, r.nodes, r.usd.toFixed(2)); }
console.log("độ nhạy:");
for (const [n, lo, hi] of [["dự báo", { rps: 1200 }, { rps: 2250 }], ["util", { util: 0.7 }, { util: 0.5 }], ["burst", { rps: 1200 * 1.15 }, { rps: 1800 }], ["cpu", { ms: 18 }, { ms: 22 }], ["phần giờ đỉnh", { rps: 1350 }, { rps: 1650 }]]) {
  const a = brute(lo), c = brute(hi); console.log(n, a.nodes, c.nodes, a.usd.toFixed(2), c.usd.toFixed(2));
}
const monthly = 43.2e6 * 365 / 12; eq(monthly, 1314e6, "request/tháng");
const gb = monthly * 50000 / 1e9; eq(gb, 65700, "GB"); eq(gb * 0.05, 3285, "egress"); eq(monthly * 10000 / 1e9 * 0.05, 657, "egress nén");
console.log("per triệu", (3504 / 1314).toFixed(3), (3285 / 1314).toFixed(3), (6789 / 1314).toFixed(3), "cam kết", 3504 * 0.6, "tiết kiệm", 3504 - 2803.2, "hoàn vốn", (2000 / 700.8).toFixed(2));
eq((750 - 0.05 * 600) / 36000 * 1000, 20, "đo"); eq((24 + 30) / 1200 * 1000, 45, "đêm"); console.log("không trừ nền", (750 / 36).toFixed(2));
console.log("CPU pod: 28 →", ((1500 / 28 * 0.02 + 0.05) / 2).toFixed(3), "42 →", ((1500 / 42 * 0.02 + 0.05) / 2).toFixed(3), "18 →", ((1500 / 18 * 0.02 + 0.05) / 2).toFixed(3), "trần 9 pod", 9 * 1.95 / 0.02, "70% →", ((0.7 * 2 - 0.05) / (1500 / 28) * 1000).toFixed(1));
console.log("lưu trữ", 4.32 * 3, (4.32 * 3 * 365).toFixed(1));

/* animation: vẽ mọi bước bằng kit giả, kiểm khung và bề rộng chữ ở khung hẹp */
let opt; const issues = [];
const actx = { TC: { stepper: o => { opt = o; } }, T: (t, c) => [t, c], console };
vm.createContext(actx); vm.runInContext(sec("anim"), actx);
let steps = 0;
for (const [mi, M] of opt.modes.entries()) M.steps.forEach((S, i) => {
  const texts = [], boxes = []; const where = `chế độ ${mi + 1} bước ${i + 1}`; steps++;
  const tw = (t, size, w) => t.length * Math.max(size, 19.5) * (w >= 700 ? 0.58 : 0.55);
  const addText = (t, x, y, size, anchor, w) => {
    const W = tw(t, size, w), x0 = anchor === "middle" ? x - W / 2 : anchor === "end" ? x - W : x;
    if (x0 < 0 || x0 + W > 900 || y > 440 || y < 10) issues.push(where + " tràn khung: " + t);
    texts.push({ t, x0, x1: x0 + W, y0: y - Math.max(size, 19.5) * 0.75, y1: y + 3 });
  };
  const g = {
    box(x, y, w, h, o = {}) {
      if (x < 3 || x + w > 897 || y < 0 || y + h > 440) issues.push(where + " ô sát mép " + (o.title || ""));
      if (o.title && o.sub && h < 56) issues.push(where + " ô 2 dòng thấp " + o.title);
      boxes.push({ x, y, w, h, title: o.title });
      for (const [t, size] of [[o.title, o.ts || (o.sub ? 15 : 16)], [o.sub, o.ss || 13.5]]) if (t && tw(t, size, t === o.title ? 700 : 400) > w - 4) issues.push(where + ` chữ tràn ô (${w}): ${t} ~${Math.round(tw(t, size, t === o.title ? 700 : 400))}`);
    },
    text(x, y, t, o = {}) { addText(t, x, y, o.size || 16, o.anchor, o.weight || 400); },
    line() {}, arrow() {}, dot() {},
  };
  opt.draw(g, S, M, i, mi);
  texts.forEach((a, k) => {
    texts.slice(k + 1).forEach(c => { if (a.x0 < c.x1 && c.x0 < a.x1 && a.y0 < c.y1 && c.y0 < a.y1) issues.push(where + " chữ đè chữ: " + a.t + " / " + c.t); });
    boxes.forEach(q => { if (a.x0 < q.x + q.w && q.x < a.x1 && a.y0 < q.y + q.h && q.y < a.y1) issues.push(where + " chữ đè ô: " + a.t + " / " + (q.title || "(ô)")); });
  });
});
console.log("\nanimation:", steps, "bước,", issues.length, "vấn đề"); [...new Set(issues)].slice(0, 30).forEach(x => console.log("  " + x));
const HOURS = vm.runInContext("HOURS", actx); eq(HOURS.reduce((a, c) => a + c, 0), 100, "tổng HOURS"); eq(Math.max(...HOURS), 10, "max HOURS");
fail += issues.length;
console.log(fail ? "CÒN LỖI: " + fail : "TẤT CẢ ĐẠT");
process.exit(fail ? 1 : 0);

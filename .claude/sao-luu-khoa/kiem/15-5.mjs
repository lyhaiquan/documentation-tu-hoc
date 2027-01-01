// Chạy lab (lời giải, code ban đầu, các bản sai) và kiểm bố cục animation bài 15.5.
import fs from "node:fs"; import vm from "node:vm";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const html = fs.readFileSync(KH + "/bai/15-5-sqli-ssrf-idor.html", "utf8").replace(/\r\n/g, "\n");
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const scripts = [...html.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map(m => m[1]);

let opt; new Function("TC", scripts[1] + "\n;")({ mountLab: o => opt = o });
const body = f => { const s = f.toString(); return s.slice(s.indexOf("{") + 1, s.lastIndexOf("}")); };
const harness = lab.slice(lab.indexOf("function HARNESS() {"), lab.indexOf("const bodyOf"));
const src = body({ toString: () => harness }) + "\n" + body(opt.worker);

function run(code) {
  return new Promise(res => {
    const ctx = { MessageChannel, URL, setTimeout, console, onmessage: null };
    ctx.postMessage = d => res(d);
    vm.createContext(ctx); vm.runInContext(src, ctx);
    ctx.onmessage({ data: code });
  });
}
let hong = 0;
const failed = d => d.fatal ? ["FATAL " + d.fatal] : d.results.map((r, i) => r.ok ? null : i + 1 + ". " + r.name + " — " + r.msg).filter(Boolean);
const sol = await run(opt.solution);
console.log("Lời giải:", sol.results.length - failed(sol).length + "/" + sol.results.length, failed(sol)); if (failed(sol).length || sol.results.length !== opt.ntests) hong++;
const st = await run(opt.start);
console.log("Code đầu: trượt", failed(st).length); if (!failed(st).length || st.fatal) hong++;
const BAD = {
  "chỉ kiểm bản ghi DNS đầu": ["!ds.every(ipCongKhai)", "!ipCongKhai(ds[0])"],
  "trả tên thay vì IP": ["ip: ds[0] };", "ip: host };"],
  "phân giải hai lần": ["ip: ds[0] };", "ip: (await phanGiai(host))[0] };"],
  "không kiểm lại sau chuyển hướng": ["const dich = await urlAnToan(url, phanGiai);", "const dich = lan ? { url, ip: \"93.184.216.34\" } : await urlAnToan(url, phanGiai);"],
  "thiếu 100.64/10": ["[\"100.64.0.0\", 10], ", ""],
  "172.16/16 thay vì /12": ["[\"172.16.0.0\", 12]", "[\"172.16.0.0\", 16]"],
  "IPv6 chỉ cấm vài địa chỉ": ["return trongDai(ip.b, [\"2000::\", 3]) && !CAM6.some(d => trongDai(ip.b, d));", "return ![\"::1\", \"::\"].includes(chuoiIP) && !/^(fe80|fc|fd)/i.test(chuoiIP);"],
  "quên cấm 6to4": [", [\"2002::\", 16]", ""],
  "không thoát LIKE": ["tim.replace(/[\\\\%_]/g, \"\\\\$&\")", "tim"],
  "quên thoát dấu \\": ["/[\\\\%_]/g", "/[%_]/g"],
  "danh sách cột dùng in": ["!Object.hasOwn(COT, sapXep)", "!(sapXep in COT)"],
  "không kẹp soDong": ["Math.min(100, Math.max(1, boLoc.soDong))", "boLoc.soDong"],
  "ép chuỗi thay vì từ chối": ["if (typeof v !== \"string\") throw new Error(\"phải là chuỗi\");\n  return v;", "return String(v);"],
  "vai lạ coi như nhân viên": ["if (!VAI.includes(phien.vai)) throw", "if (false) throw"],
  "lấy đơn rồi mới kiểm": ["return dk ? db.tim(\"orders\", dk) : null;", "if (!dk) return null; const d = await db.tim(\"orders\", { id }); return d && d.shop_id === phien.shopId && (phien.vai !== \"khach\" || d.khach_id === phien.userId) ? d : null;"],
  "ghi quên khach_id": ["(await db.capNhat(\"orders\", dk, thayDoi))", "(await db.capNhat(\"orders\", { id, shop_id: phien.shopId }, thayDoi))"],
  "lặng lẽ bỏ cột cấm": ["if (!cot.length || !cot.every", "for (const c of cot) if (!DUOC_SUA[phien.vai].includes(c)) delete thayDoi[c]; if (!Object.keys(thayDoi).length || !Object.keys(thayDoi).every"],
  "cho 4 lần chuyển": ["lan <= 3", "lan <= 4"],
  "cho 2 lần chuyển": ["lan <= 3", "lan < 3"],
  "bỏ qua status": ["if (r.status === 200) return r.body;", "if (r.body !== undefined) return r.body;"],
  "không kiểm cổng": ["if (u.port || u.username", "if (u.username"],
  "chỉ đi theo 302": ["![301, 302, 303, 307, 308].includes(r.status)", "r.status !== 302"],
  "chỉ kiểm bản ghi IPv4": ["!ds.every(ipCongKhai)", "!ds.filter(x => docIP(x)?.v !== 6).every(ipCongKhai)"],
  "bỏ dải 240/4": ["[\"224.0.0.0\", 3]", "[\"224.0.0.0\", 4]"],
  "thoát LIKE sai thứ tự": ["tim.replace(/[\\\\%_]/g, \"\\\\$&\")", "tim.replace(/[%_]/g, \"\\\\$&\").replace(/\\\\/g, \"\\\\\\\\\")"],
  "soDong ép Number": ["Number.isInteger(boLoc.soDong) ? Math.min(100, Math.max(1, boLoc.soDong)) : 20", "Math.min(100, Math.max(1, Number(boLoc.soDong) || 20))"],
  "id chuỗi được nhận": ["!Number.isInteger(id) || id <= 0", "!id"],
};
for (const [ten, [a, b]] of Object.entries(BAD)) {
  if (!opt.solution.includes(a)) { console.log("KHÔNG THẤY ĐOẠN:", ten); hong++; continue; }
  const f = failed(await run(opt.solution.replace(a, () => b)));
  console.log(f.length ? "✓" : "✗ LỌT", ten, "→", f.map(x => x.split(".")[0]).join(",")); if (!f.length) hong++;
}

// ---- bố cục animation: ước lượng chữ ở cỡ phóng to (19,5 đơn vị) ----
let an; new Function("TC", scripts[0])({ stepper: o => an = o });
const issues = [];
for (const [mi, M] of an.modes.entries()) M.steps.forEach((S, i) => {
  const boxes = [], texts = [], at = `chế độ ${mi + 1} bước ${i + 1}`;
  const F = 19.5, W = (s, k) => s.length * F * k;
  const txt = (cx, y, s, k, mid, where) => { const w = W(s, k), x = mid ? cx - w / 2 : cx; texts.push({ x, y: y - F * .8, w, h: F, s }); if (x < 3 || x + w > 897) issues.push(`${at}: tràn khung "${s}"`); };
  const g = {
    box(x, y, w, h, o = {}) { boxes.push({ x, y, w, h, t: o.title }); if (x < 3 || x + w > 897) issues.push(`${at}: ô sát mép ${o.title}`);
      for (const [s, k] of [[o.title, o.mono ? .6 : .58], [o.sub, .55]]) if (s && W(s, k) > w - 4) issues.push(`${at}: chữ tràn ô "${s}" ${Math.round(W(s, k))}>${w}`);
      if (o.sub && h < 56) issues.push(`${at}: ô hai dòng thấp ${o.title}`); },
    text(x, y, s, o = {}) { txt(x, y, s, .58, o.anchor === "middle"); },
    arrow(a, b, l) { if (l) txt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10, l, .58, true); if (l && W(l, .58) > Math.abs(b[0] - a[0]) + 4) issues.push(`${at}: nhãn mũi tên dài "${l}"`); },
    line() {},
  };
  an.draw(g, S, M, i, mi);
  const cat = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  texts.forEach((a, k) => { texts.slice(k + 1).forEach(b => cat(a, b) && issues.push(`${at}: chữ đè chữ "${a.s}" / "${b.s}"`)); boxes.forEach(b => cat(a, b) && issues.push(`${at}: chữ "${a.s}" đè ô ${b.t}`)); });
  boxes.forEach((a, k) => boxes.slice(k + 1).forEach(b => cat(a, b) && issues.push(`${at}: ô đè ô ${a.t} / ${b.t}`)));
  if (!i && !S.term) issues.push(at + ": bước đầu thiếu term");
});
console.log("Animation:", an.modes.map(m => m.steps.length), "bước ·", issues.length, "vấn đề"); issues.forEach(x => console.log("  " + x));
if (issues.length) hong++;
const chu = html.slice(html.indexOf("<h1>"), html.indexOf("<script")).replace(/<pre>[\s\S]*?<\/pre>/g, "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
console.log("Số từ (không tính code):", chu);
process.exit(hong ? 1 : 0);

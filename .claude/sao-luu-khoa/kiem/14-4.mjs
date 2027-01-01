// Kiểm bài 14.4: nạp lab từ trang đã dựng, chạy bản sai; kiểm số trong bài; dựng thử mọi bước animation.
import fs from "node:fs";
import vm from "node:vm";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const html = fs.readFileSync(KH + "/bai/14-4-dinh-luat-conway.html", "utf8").replace(/\r/g, "");
const lit = name => vm.runInNewContext(html.match(new RegExp("const " + name + " = (`[\\s\\S]*?`);\\n"))[1]);
const START = lit("LAB_START"), SOL = lit("LAB_SOL");
const WORKER = html.match(/worker: function \(\) \{\n([\s\S]*?)\n {2}\},\n\}\);/)[1];
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r/g, "");
const HARNESS = lab.slice(lab.indexOf("function HARNESS() {") + 20, lab.indexOf("const bodyOf")).replace(/\}\s*$/, "");
const run = code => new Promise(res => {
  const ctx = vm.createContext({ MessageChannel, postMessage: m => { ctx.done = true; res(m); }, console });
  vm.runInContext("var onmessage;\n" + HARNESS + "\n" + WORKER, ctx);
  ctx.onmessage({ data: code });
});
let fail = 0;
const check = (c, msg) => { if (!c) { fail++; console.log("✕", msg); } };
const failed = r => r.fatal ? [r.fatal] : r.results.filter(t => !t.ok).map(t => t.name);

const sol = await run(SOL);
check(!failed(sol).length, "lời giải trượt: " + JSON.stringify(sol.results?.filter(t => !t.ok)));
console.log("lời giải:", sol.results.filter(t => t.ok).length + "/" + sol.results.length);
console.log("code ban đầu trượt:", failed(await run(START)).length);

const BAD = {
  "dòng khớp đầu thắng": ["for (const r of rules) if (matches(r.pattern, path)) owners = r.owners;", "for (const r of rules) if (matches(r.pattern, path)) return r.owners;"],
  "mẫu dài nhất thắng": ["for (const r of rules) if", "for (const r of [...rules].sort((a, b) => a.pattern.length - b.pattern.length)) if"],
  "bỏ qua dòng không chủ": ["owners = r.owners;   //", "owners = r.owners.length ? r.owners : owners;   //"],
  "thư mục khớp lố cart-v2": ['path.startsWith(p) :', 'path.startsWith(p.slice(0, -1)) :'],
  "file cụ thể so bằng startsWith": [": path === p;", ": path.startsWith(p);"],
  "thư mục khớp ở giữa đường dẫn": ['path.startsWith(p) :', 'path.includes(p) :'],
  "*.sql không có dấu chấm": ["path.endsWith(pattern.slice(1))", "path.endsWith(pattern.slice(2))"],
  "đội hiện nay": ["if (h.from <= day) team = h.team;", "team = h.team;"],
  "lệch ngày chuyển": ["h.from <= day", "h.from < day"],
  "đếm theo commit": ["tickets.has(c.ticket)) tickets.set(c.ticket, new Set());", "tickets.has(c)) tickets.set(c, new Set());"],
  "cặp đếm theo file": ["for (const team of owners) { d.owners.add(team); tickets.get(c.ticket).add(team); }", "for (const team of owners) { d.owners.add(team); tickets.get(c.ticket).add(team); }\n      (d.f ||= 0);"],
  "cặp không sắp tên": ["const teams = [...set].sort();", "const teams = [...set];"],
  "cặp chỉ sắp theo tên": ["(a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)", "(a, b) => (a[0] < b[0] ? -1 : 1)"],
  "cặp chỉ sắp theo số": ["b[1] - a[1] || (a[0] < b[0] ? -1 : 1)", "b[1] - a[1]"],
  "cắt ngang khi > 2": ["if (teams.length >= 2) cross++;", "if (teams.length > 2) cross++;"],
  "chia cho số commit": ["tickets.size ? cross / tickets.size : 0", "commits.length ? cross / commits.length : 0"],
  "rỗng ra NaN": ["tickets.size ? cross / tickets.size : 0", "cross / tickets.size"],
  "file không chủ tính là một đội": ["if (!owners.length) d.orphan = true;", 'if (!owners.length) { d.orphan = true; tickets.get(c.ticket).add("?"); }'],
  "mồ côi = không file nào có chủ": ["if (d.orphan) orphans.push(name);", "if (!d.owners.size) orphans.push(name);"],
  "lệch khi hòa": ["d.edits.get(team) > most) { editor", "d.edits.get(team) >= most && team !== owner) { editor"],
  "không so với đội chủ": ["most = d.edits.get(owner) || 0;", "most = 0;"],
  "đếm sửa theo file": ["touched.add(d);\n", "touched.add(d);\n      const t = teamOf(people[c.author], c.day); if (t) d.edits.set(t, (d.edits.get(t) || 0) + 1);\n"],
  "hai đội ngoài lấy tên lớn": ["[...d.edits.keys()].sort()", "[...d.edits.keys()].sort().reverse()"],
  "lấy đội ngoài đầu tiên": ["{ editor = team; most = d.edits.get(team); }", "{ editor ??= team; }"],
  "thư mục một cấp": ["const name = componentOf(file);", 'const name = file.split("/")[0];'],
  "không sắp thư mục": ["[...dirs.keys()].sort()", "[...dirs.keys()]"],
};
delete BAD["cặp đếm theo file"];
for (const [name, [a, b]] of Object.entries(BAD)) {
  check(SOL.includes(a), "đoạn thay không có trong lời giải: " + name);
  const f = failed(await run(SOL.replace(a, () => b)));
  check(f.length, "bản sai lọt: " + name);
  console.log((f.length ? "trượt " : "LỌT   ") + f.length + "  " + name + (f.length ? "  [" + f[0] + "]" : ""));
}

// số trong bài (mô hình hàng chờ)
const wq = (S, r) => r * S / (1 - r), T = [[10, .75, 30], [10, .8, 40], [8, .8, 32], [8, .75, 24]];
T.forEach(([S, r, w]) => check(Math.abs(wq(S, r) - w) < 1e-9, "Wq " + w));
const meet = T.map(([S, r]) => wq(S / .925, r / .925));
console.log("chờ sau họp:", meet.map(x => x.toFixed(1)), "tổng", meet.reduce((a, b) => a + b).toFixed(1), "| một đội:", wq(18, .75), wq(18, .9).toFixed(1), "| hòa vốn ρ =", 126 / (126 + 18));

// dữ liệu animation "Hai bản đồ chủ" phải khớp với bộ 10 ticket của lab
const code = SOL + "\n" + WORKER.slice(WORKER.indexOf("const R ="), WORKER.indexOf("function makeEnv")) + "\n;({SHOP,TIER,BIZ,PEOPLE,ownersOf})";
const D = vm.runInNewContext(code);
const short = { db: "D", backend: "B", frontend: "F", ops: "V", "mua-hang": "mua", "danh-muc": "danh" };
const per = rules => [...new Set(D.SHOP.map(c => c.ticket))].map(t => [...new Set(D.SHOP.filter(c => c.ticket === t).flatMap(c => c.files.flatMap(f => D.ownersOf(f, rules))))].map(x => short[x]));

// animation: chạy draw mọi chế độ, mọi bước với g giả, đo bề rộng chữ ở cỡ 19,5
const anim = html.slice(html.indexOf("/* ---------- animation ---------- */"), html.indexOf("/* ---------- LAB ---------- */")).replace(/<\/script>[\s\S]*$/, "");
let opt; vm.runInNewContext(anim, { TC: { stepper: o => opt = o } });
const tmap = opt.modes[2].steps;
for (const [k, rules] of [[1, D.TIER], [2, D.BIZ]]) {
  const want = per(rules), got = tmap[k].t.map(s => s === "cả hai" ? ["danh", "mua"] : s.split(" "));
  want.forEach((w, j) => check(JSON.stringify([...w].sort()) === JSON.stringify([...got[j]].sort()), `animation ticket ${101 + j} bản đồ ${k}: ${w} ≠ ${got[j]}`));
}
const width = (s, bold, mono) => s.length * (mono ? 11.7 : bold ? 11.3 : 10.7);
opt.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  check(S.term?.length && S.n, `thiếu term/n ${m}.${i}`);
  S.term.forEach(([t]) => check(t.length <= 48, "term dài: " + t));
  const texts = [], boxes = [], tag = `chế độ ${m} bước ${i}`;
  const put = (x, y, s, anchor, bold, inBox) => { const w = width(s, bold); const x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x; texts.push({ x0, x1: x0 + w, y, s, inBox }); check(x0 >= 0 && x0 + w <= 900, `${tag}: chữ tràn khung: ${s}`); };
  const g = {
    text: (x, y, s, o = {}) => put(x, y, s, o.anchor, o.weight >= 600),
    box: (x, y, w, h, o = {}) => {
      check(x >= 3 && x + w <= 897 && y + h <= 400, `${tag}: ô sát mép ${o.title}`); boxes.push({ x, y, w, h });
      const c = o.center, lines = o.sub ? [[o.title, y + h / 2 - 6, true], [o.sub, y + h / 2 + 20, false]] : o.title ? [[o.title, y + h / 2 + 6, true]] : [];
      if (o.sub) check(h >= 60, `${tag}: ô hai dòng thấp ${o.title}`);
      lines.forEach(([s, ty, b]) => { check(width(s, b) <= w - (c ? 4 : 28), `${tag}: chữ tràn ô: ${s}`); put(c ? x + w / 2 : x + 14, ty, s, c ? "middle" : "start", b, true); });
    },
    line: () => {}, arrow: () => {}, dot: () => {},
  };
  opt.draw(g, S, M, i, m);
  texts.forEach((a, p) => texts.slice(p + 1).forEach(b => { if (!(a.inBox && b.inBox) && a.x0 < b.x1 && b.x0 < a.x1) check(Math.abs(a.y - b.y) >= 30, `${tag}: chữ gần nhau: "${a.s}" / "${b.s}"`); }));
  texts.filter(t => !t.inBox).forEach(t => boxes.forEach(b => check(!(t.x0 < b.x + b.w && b.x < t.x1 && t.y > b.y - 4 && t.y - 18 < b.y + b.h), `${tag}: chữ đè ô: ${t.s}`)));
}));
const prose = html.slice(html.indexOf('<p class="lede">'), html.indexOf('<h2><span class="no">📚')).replace(/<pre>[\s\S]*?<\/pre>/g, " ").replace(/<[^>]+>/g, " ");
console.log("số từ ngoài code:", prose.split(/\s+/).filter(Boolean).length);
console.log(fail ? fail + " LỖI" : "không lỗi");
process.exit(fail ? 1 : 0);   // MessageChannel trong vm giữ tiến trình sống

// Kiểm lab 17.6: lời giải qua hết, code ban đầu và mỗi bản sai trượt ít nhất một bài; số trong chữ/animation khớp dữ liệu lab
import fs from "node:fs";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/17-6.txt", "utf8").replace(/\r/g, "");
const sec = n => src.split(new RegExp("^===" + n + "\\n", "m"))[1].split(/^===\w+\n/m)[0];
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const harness = lab.slice(lab.indexOf("function HARNESS() {") + "function HARNESS() {".length, lab.indexOf("const bodyOf"));
const body = harness.slice(0, harness.lastIndexOf("}"));
async function run(code) {
  return new Promise((res, rej) => {
    const fn = new Function("postMessage", body.replace("onmessage = async", "const __h = async") + "\n" + sec("worker") + "\nreturn __h;");
    fn(m => res(m))({ data: code }).catch(rej);
  });
}
const sol = sec("sol"), start = sec("start");
const sai = [
  ["offset đảo dấu", "sec(e.at) - at.get(e.id)", "at.get(e.id) - sec(e.at)"],
  ["trung bình thay trung vị", "med(diffs) : null", "diffs.reduce((a, b) => a + b) / diffs.length : null"],
  ["trung vị chẵn lấy một phần tử", "(s[h - 1] + s[h]) / 2", "s[h]"],
  ["sắp theo chữ", "[...a].sort((x, y) => x - y)", "[...a].sort()"],
  ["không neo trả 0", "med(diffs) : null", "med(diffs) : 0"],
  ["so đồng hồ trước khi đổi múi giờ", "const est = estimateOffset(list, ref);", "const est = estimateOffset(s.events, ref);"],
  ["quên đổi múi giờ", "sec(e.at) - s.tzMin * 60", "sec(e.at)"],
  ["quên trừ độ lệch", "t: sec(e.at) - off", "t: sec(e.at)"],
  ["checked luôn true", "checked = false; else", "checked = true; else"],
  ["không sắp", "all.sort((a, b) => a.t - b.t);", ""],
  ["phút tốt đầu tiên", "i + cfg.goodStreak <= minutes.length", "i < minutes.length && (cfg = { ...cfg, goodStreak: 1 })"],
  ["ngưỡng >= thay vì >", "x.err / x.req > cfg.badRatio", "x.err / x.req >= cfg.badRatio"],
  ["req=0 coi là tốt", "x => x.req > 0 && !isBad(x)", "x => !isBad(x)"],
  ["bad chỉ cộng phút xấu", ".reduce((s, x) => s + x.err, 0);\n  const since", ".filter(isBad).reduce((s, x) => s + x.err, 0);\n  const since"],
  ["bad cộng cả sau hồi phục", "back < 0 ? minutes.length : back", "minutes.length"],
  ["ngân sách không làm tròn", "Math.round(bad / ((1 - cfg.slo) * cfg.windowReq) * 1000) / 10", "bad / ((1 - cfg.slo) * cfg.windowReq) * 100"],
  ["chọn sớm nhất bất kể", "khoiPhat: left.length ? left[0].id : null", "khoiPhat: [...hyps].sort((a, b) => sec(a.at) - sec(b.at))[0].id"],
  ["không xét thứ tự", "late > unc ? \"sau_trieu_chung\"", "false ? \"sau_trieu_chung\""],
  ["sai số dùng >=", "late > unc ?", "late >= unc ?"],
  ["bỏ qua sai số", "late > unc ?", "late > 0 ?"],
  ["chưa rõ dùng <", "Math.abs(late) <= unc", "Math.abs(late) < unc"],
  ["chưa rõ xét trước phép gỡ", ": h.removedAt && stillThere(h.removedAt) ? \"go_khong_het\"\n      : Math.abs(late) <= unc ? \"chua_ro_thu_tu\"", ": Math.abs(late) <= unc ? \"chua_ro_thu_tu\"\n      : h.removedAt && stillThere(h.removedAt) ? \"go_khong_het\""],
  ["trung bình các tỉ lệ", "return req ? w.reduce((s, x) => s + x.err, 0) / req : null;", "return req ? w.reduce((s, x) => s + (x.req ? x.err / x.req : 0), 0) / w.length : null;"],
  ["tính cả phút gỡ", "ratio(m + 60, m + 180)", "ratio(m, m + 120)"],
  ["cửa sổ 4 phút", "ratio(m - 180, m - 60), after = ratio(m + 60, m + 180)", "ratio(m - 240, m - 60), after = ratio(m + 60, m + 240)"],
  ["80% dùng >", "after >= 0.8 * before", "after > 0.8 * before"],
  ["thiếu dữ liệu coi là không hết", "before !== null && after !== null && after >= 0.8 * before", "after === null || after >= 0.8 * before"],
  ["không trim", "|| !v.trim()", "|| !v"],
  ["mảng rỗng coi là có", "!Array.isArray(pm[k]) || !pm[k].length", "!pm[k]"],
  ["ngày không tồn tại lọt", "&& d.toISOString().slice(0, 10) === s", ""],
  ["hạn bằng ngày sự cố lọt", "a.han > pm.ngay", "a.han >= pm.ngay"],
  ["ngưỡng 0 bị coi là thiếu", "!Number.isFinite(a.kiem.nguong)", "!a.kiem.nguong || !Number.isFinite(a.kiem.nguong)"],
  ["ngưỡng chỉ cần khác undefined", "!Number.isFinite(a.kiem.nguong)", "a.kiem.nguong === undefined"],
  ["không kiểm yếu tố", "...(pm.yeuTo || [])])", "])"],
  ["chỉ đòi việc phòng", "[\"phong\", \"phat_hien\"]) if", "[\"phong\"]) if"],
];
const fails = r => r.fatal ? ["FATAL " + r.fatal] : r.results.filter(x => !x.ok).map(x => x.name + ": " + x.msg);
let bad = 0;
const s = await run(sol); console.log("lời giải:", s.results.length, "bài, trượt", fails(s)); if (fails(s).length) bad++;
const st = await run(start); console.log("ban đầu: trượt", fails(st).length); if (!fails(st).length || st.fatal) bad++;
for (const [name, a, b] of sai) {
  if (!sol.includes(a)) { console.log("KHÔNG TÌM THẤY:", name); bad++; continue; }
  const f = fails(await run(sol.replace(a, () => b)));
  console.log(f.length ? "trượt" : "LỌT ", name, "→", f.map(x => x.split(":")[0]).join(" | "), f[0]?.startsWith("FATAL") ? f[0] : "");
  if (!f.length || f[0].startsWith("FATAL")) bad++;
}
// ---- số liệu: tính lại từ dữ liệu lab, rồi dò trong chữ và animation
const W = sec("worker");
const data = new Function(W.slice(W.indexOf("const E ="), W.indexOf("const codes =")) + "return { APP, DB, SRC, MIN, CFG, H, PM };")();
const F = new Function(sol + ";return { estimateOffset, mergeTimeline, impact, judge, checkPostmortem };")();
const im = F.impact(data.MIN, data.CFG);
const span = data.MIN.filter(x => x.m >= im.start && x.m < im.recover);
const sum = (a, b) => data.MIN.filter(x => x.m >= a && x.m <= b).reduce((o, x) => [o[0] + x.err, o[1] + x.req], [0, 0]);
const pct = (a, b) => { const [e, r] = sum(a, b); return (e / r * 100).toFixed(1); };
const diffs = data.DB.filter(e => e.id).map(e => { const a = data.APP.find(x => x.id === e.id); const t = z => z.split(":").reduce((p, q) => p * 60 + +q, 0); return t(e.at) - t(a.at); });
console.log("impact", im, "lỗi trong khoảng", span.length, "phút");
console.log("diffs", diffs, "mean", diffs.reduce((a, b) => a + b) / diffs.length);
console.log("trước gỡ cờ", pct("14:05", "14:07"), "sau", pct("14:09", "14:11"), "| trước hủy job", pct("14:09", "14:11"), "sau", pct("14:13", "14:15"));
console.log("judge", F.judge(data.H, "14:02:19", data.MIN, 2));
const anim = sec("anim"), html = sec("html");
const animMin = new Function("return " + anim.match(/const MIN = (\[\[.*?\]\]);/)[1])();
const same = JSON.stringify(animMin) === JSON.stringify(data.MIN.map(x => [x.m, x.req, x.err]));
console.log("MIN animation khớp lab:", same); if (!same) bad++;
for (const [where, text, needles] of [
  ["html", html, ["18.532", "61,8%", "3 phút", "10 phút", "16 phút", "95 giây", "102,4", "14:18", "19 giây", "73%", "14%"]],
  ["anim", anim, ["18.532", "61,8%", "131, 95, 95, 95, 96", "19 giây", "73%", "14%", "410/1240", "12/1500", "300/1800"]],
]) for (const n of needles) if (!text.includes(n)) { console.log("thiếu trong", where, n); bad++; }
// ---- nhất quán trong bài: mọi mốc giờ ở mục ① và postmortem mẫu phải có trong dữ liệu; việc trong mẫu khớp PM()
const merged = F.mergeTimeline(data.SRC, "app").events.map(x => x.at);
const known = new Set([...merged, ...data.MIN.map(x => x.m + ":00")]);
const hook = [...html.matchAll(/gộp sau khi chỉnh đồng hồ\n([\s\S]*?)```/g)][0][1];
const sample = html.slice(html.indexOf("Dòng thời gian (UTC"), html.indexOf("Việc cần làm (chữa"));
for (const [where, text] of [["①", hook], ["mẫu", sample]])
  for (const [t] of text.matchAll(/\b1[34]:\d\d:\d\d\b/g)) if (!known.has(t)) { console.log("mốc", t, "ở", where, "không có trong dữ liệu"); bad++; }
const listed = [...html.matchAll(/^ {4}([GY0-9,]+) · (phòng|phát hiện|giảm nhẹ) · [^·]+ · (\d{4}-\d\d-\d\d) · /gm)].map(m => [m[1], m[2], m[3]].join("|"));
const loai = { phong: "phòng", phat_hien: "phát hiện", giam_nhe: "giảm nhẹ" };
const want = data.PM().hanhDong.map(a => [a.chan.join(","), loai[a.loai], a.han].join("|"));
console.log("việc trong mẫu:", listed.length, "khớp PM():", JSON.stringify(listed) === JSON.stringify(want));
if (JSON.stringify(listed) !== JSON.stringify(want)) { console.log(listed, want); bad++; }
for (const n of ["8.452", "Bỏ request thử lại"]) if (html.includes(n)) { console.log("còn", n); bad++; }
// ---- phần chữ: đếm từ, không tính code
console.log("số từ html (bỏ khối code):", html.replace(/```[\s\S]*?```/g, "").split(/\s+/).filter(Boolean).length);
console.log(bad ? "CÒN " + bad + " LỖI" : "OK");
process.exit(bad ? 1 : 0);

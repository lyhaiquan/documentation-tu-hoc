// Kiểm lab bài 7.1: lấy code từ HTML đã dựng và HARNESS từ tc-lab.js, chạy y như Web Worker
import fs from "node:fs";
import vm from "node:vm";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const html = fs.readFileSync(KH + "/bai/7-1-expand-contract.html", "utf8").replace(/\r\n/g, "\n");
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r\n/g, "\n");
const bodyOf = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const hs = lab.indexOf("function HARNESS()"), he = lab.indexOf("const bodyOf");
const HARNESS = bodyOf(lab.slice(hs, he));
const tpl = name => { const m = html.match(new RegExp("const " + name + " = (`(?:\\\\[\\s\\S]|[^`\\\\])*`);")); return vm.runInNewContext(m[1]); };
const START = tpl("LAB_START"), SOL = tpl("LAB_SOL");
const ws = html.indexOf("worker: function () {"), we = html.indexOf("\n  },\n});", ws);
const WORKER = html.slice(ws + "worker: function () {".length, we);
const src = HARNESS + "\n" + WORKER;

const run = code => new Promise(res => {
  const ctx = { MessageChannel, setTimeout, postMessage: d => { res(d); port(); } };
  let chan; ctx.MessageChannel = class extends MessageChannel { constructor() { super(); chan = this; } };
  const port = () => { chan.port1.close(); };
  vm.createContext(ctx); vm.runInContext(src, ctx);
  ctx.onmessage({ data: code });
});
const sub = (from, to) => { if (!SOL.includes(from)) throw new Error("không tìm thấy đoạn: " + from); return SOL.replace(from, () => to); };
const PLAN = /return \["add_state"[\s\S]*?\];/;
const plan = list => { if (!PLAN.test(SOL)) throw new Error("plan"); return SOL.replace(PLAN, "return " + JSON.stringify(list.split(" ")) + ";"); };
const BF = "await db.update(id, row => ({ state: NAMES[row.status] }));   // tính lúc ghi";

const BAD = {
  "backfill chỉ lấp dòng NULL": sub(BF, "await db.update(id, row => row.state === null ? { state: NAMES[row.status] } : {});"),
  "backfill đọc rồi ghi": sub(BF, '{ const r = await db.get(id, ["status"]); await db.update(id, { state: NAMES[r.status] }); }'),
  "backfill bỏ qua status 0 (truthiness)": sub(BF, "await db.update(id, row => row.status ? { state: NAMES[row.status] } : {});"),
  "v2 đọc cột mới": sub("read: readOld(db),", "read: readNew(db),"),
  "v2 đọc state, thiếu thì lấy status": sub("read: readOld(db),", 'read: async id => { const r = await db.get(id, ["status","state"]); return r.state ?? NAMES[r.status]; },'),
  "v3 chỉ ghi cột mới": sub("return { ...v2(db), read: readNew(db) };", "return { ...v4(db) };"),
  "v3 vẫn đọc cột cũ": sub("return { ...v2(db), read: readNew(db) };", "return { ...v2(db) };"),
  "v2 ghi hai câu": sub("set: (id, state) => db.update(id, both(state)),", "set: async (id, state) => { await db.update(id, { status: NAMES.indexOf(state) }); await db.update(id, { state }); },"),
  "v2 chỉ ghi kép khi tạo": sub("set: (id, state) => db.update(id, both(state)),", "set: (id, state) => db.update(id, { status: NAMES.indexOf(state) }),"),
  "v4 vẫn ghi cột cũ": sub("set: (id, state) => db.update(id, { state }),\n    read: readNew(db),", "set: (id, state) => db.update(id, both(state)),\n    read: readNew(db),"),
  "kiểm chỉ đếm NULL": sub("if (r.state !== NAMES[r.status]) bad.push(id);", "if (r.state === null) bad.push(id);"),
  "kiểm bỏ qua NULL (kiểu <>)": sub("if (r.state !== NAMES[r.status]) bad.push(id);", "if (r.state !== null && r.state !== NAMES[r.status]) bad.push(id);"),
  "kiểm bỏ qua status 0": sub("if (r.state !== NAMES[r.status]) bad.push(id);", "if (r.status && r.state !== NAMES[r.status]) bad.push(id);"),
  "kiểm chỉ xem giá trị hợp lệ": sub("if (r.state !== NAMES[r.status]) bad.push(id);", "if (!NAMES.includes(r.state)) bad.push(id);"),
  "kế hoạch: backfill trước khi v1 tắt": plan("add_state backfill deploy_v2 check deploy_v3 drop_not_null deploy_v4 drop_status"),
  "kế hoạch: thiếu bỏ NOT NULL": plan("add_state deploy_v2 backfill check deploy_v3 deploy_v4 drop_status"),
  "kế hoạch: bỏ NOT NULL sau v4": plan("add_state deploy_v2 backfill check deploy_v3 deploy_v4 drop_not_null drop_status"),
  "kế hoạch: xóa cột khi v3 còn sống": plan("add_state deploy_v2 backfill check deploy_v3 drop_not_null drop_status deploy_v4"),
  "kế hoạch: kiểm sau khi chuyển đọc": plan("add_state deploy_v2 backfill deploy_v3 check drop_not_null deploy_v4 drop_status"),
  "kế hoạch: deploy code trước schema": plan("deploy_v2 add_state backfill check deploy_v3 drop_not_null deploy_v4 drop_status"),
  "kế hoạch: nhảy v2 → v4": plan("add_state deploy_v2 backfill check drop_not_null deploy_v4 deploy_v3 drop_status"),
};
// Các cách làm đúng khác phải qua hết
const GOOD = {
  "lời giải": SOL,
  "backfill đọc trước, ghi có điều kiện": sub(BF, '{ const r = await db.get(id, ["status","state"]); if (r.state !== NAMES[r.status]) await db.update(id, row => ({ state: NAMES[row.status] })); }'),
  "backfill song song": sub("for (const id of await db.ids())\n    " + BF, "await Promise.all((await db.ids()).map(id => db.update(id, row => ({ state: NAMES[row.status] }))));"),
  "kế hoạch: bỏ NOT NULL ngay đầu": plan("drop_not_null add_state deploy_v2 backfill check deploy_v3 deploy_v4 drop_status"),
};

let fail = false;
const show = async (label, code, want) => {
  const d = await run(code);
  if (d.fatal) { console.log(label, "FATAL", d.fatal); fail = true; return; }
  const bad = d.results.map((r, i) => r.ok ? null : i + 1).filter(Boolean);
  const okk = want ? !bad.length : bad.length > 0;
  if (!okk) fail = true;
  console.log((okk ? "  ok " : "  !! ") + label + " → trượt [" + bad.join(",") + "]" + (want && bad.length ? " " + d.results.filter(r => !r.ok).map(r => r.msg).join(" | ") : ""));
  return d;
};
console.log("ĐÚNG:"); for (const [k, v] of Object.entries(GOOD)) await show(k, v, true);
console.log("BAN ĐẦU:"); const d = await show("code ban đầu", START, false); d.results.forEach(r => console.log("     ", r.ok ? "✓" : "✕", r.name, r.ok ? "" : "— " + r.msg));
console.log("SAI:"); for (const [k, v] of Object.entries(BAD)) await show(k, v, false);
// script animation phải phân tích được
for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(m[1]);
// animation: vẽ mọi chế độ, mọi bước với bộ vẽ giả, ước lượng bề rộng chữ ở khung hẹp (quy tắc trong hướng dẫn)
let opt; const animSrc = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];
vm.runInNewContext(animSrc, { TC: { stepper: o => { opt = o; } } });
let nStep = 0;
opt.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  nStep++; const at = `chế độ ${m + 1} bước ${i + 1}`, boxes = [], keys = new Set();
  const warn = t => { fail = true; console.log("  !! " + at + ": " + t); };
  const long = (s, w, per, what) => { if (String(s).length > w / per) warn(what + " dài: " + s); };
  opt.draw({
    box(x, y, w, h, o = {}) { boxes.push([x, y, w, h]); if (x + w > 900 || y + h > opt.vb[1]) warn("ô tràn khung " + o.title);
      if (o.title) long(o.title, w - 4, o.mono ? 11.7 : 11.3, "tên ô"); if (o.sub) { long(o.sub, w - 4, 10.7, "dòng phụ"); if (h < 56) warn("ô hai dòng thấp"); }
      if (o.key) { if (keys.has(o.key)) warn("trùng key " + o.key); keys.add(o.key); } },
    text(x, y, t, o = {}) { long(t, 896, 11.3, "chữ"); if (y > opt.vb[1] - 4) warn("chữ sát đáy"); }, line() {}, arrow() {}, dot() {}, c: n => n,
  }, S, M, i, m);
  boxes.forEach((a, p) => boxes.slice(p + 1).forEach(b => { if (a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]) warn("ô đè ô"); }));
}));
console.log("animation:", opt.modes.length, "chế độ,", nStep, "bước");
console.log(fail ? "CÓ LỖI" : "TẤT CẢ ĐẠT");
process.exit(fail ? 1 : 0);

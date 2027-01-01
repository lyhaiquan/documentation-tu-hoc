import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const file = process.argv[2] || S + "/bai/ht-4-8.txt";
const src = fs.readFileSync(file, "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, env = {}) => new Function(...Object.keys(env), '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...Object.values(env));
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const NGU = "if (duocNgu && (nc.ngat || nc.spinlock)) return { loi: \"BUG\" };";
const DL = "if (duocNgu && ((nc.giuFS && gfp & __GFP_FS) || (nc.giuIO && gfp & __GFP_IO)))";
const TH = "sys.thuHoi({ io: !!(gfp & __GFP_IO), fs: !!(gfp & __GFP_FS) })";
const bad = {
  "thiếu class 96 và 192": ['if (size > 64 && size <= 96) return { loai: "slab", co: 96 };\n  if (size > 128 && size <= 192) return { loai: "slab", co: 192 };', ""],
  "đúng biên thì nhảy class": ["while (co < size) co *= 2;", "while (co <= size) co *= 2;"],
  "ranh giới buddy là 4096": ["if (size > 8192) {", "if (size > 4096) {"],
  "bậc làm tròn xuống": ["while (4096 * 2 ** bac < size) bac++;", "while (4096 * 2 ** (bac + 1) <= size) bac++;"],
  "không có trần 4 MB": ["if (size > 4 * 1024 * 1024) return truot();", ""],
  "trần dùng >=": ["if (size > 4 * 1024 * 1024)", "if (size >= 4 * 1024 * 1024)"],
  "quên spinlock": [NGU, 'if (duocNgu && nc.ngat) return { loi: "BUG" };'],
  "cấm cả cờ không ngủ trong ngắt": [NGU, 'if (nc.ngat || nc.spinlock && duocNgu) return { loi: "BUG" };'],
  "NOFS vẫn coi là được trong spinlock": [NGU, 'if (duocNgu && gfp & __GFP_FS && (nc.ngat || nc.spinlock)) return { loi: "BUG" };'],
  "khóa IO xét nhầm cờ FS": [DL, "if (duocNgu && (nc.giuFS || nc.giuIO) && gfp & __GFP_FS)"],
  "không xét khóa": [DL, "if (false)"],
  "chỉ kiểm ngữ cảnh khi thiếu RAM": [NGU, ""],
  "không đánh thức kswapd": ["if (gfp & __GFP_KSWAPD_RECLAIM) sys.danhThucKswapd();", ""],
  "luôn đánh thức kswapd": ["if (gfp & __GFP_KSWAPD_RECLAIM) sys", "sys"],
  "đường nhanh dùng min": ["let k = sys.lay(cap, sys.low);", "let k = sys.lay(cap, sys.min);"],
  "bỏ qua HIGH": ["if (gfp & __GFP_HIGH) {", "if (false) {"],
  "mọi cờ không ngủ đều được quỹ": ["if (gfp & __GFP_HIGH) {", "if (gfp & __GFP_HIGH || !duocNgu) {"],
  "ATOMIC chỉ được một nửa": ["if (!duocNgu) muc -= Math.floor(muc / 4);", ""],
  "ATOMIC được trừ tới 1/4": ["if (!duocNgu) muc -= Math.floor(muc / 4);", "if (!duocNgu) muc = Math.floor(sys.min / 4);"],
  "ATOMIC vét tới 0": ["k = sys.lay(cap, muc);\n  if (k) return xong(k);\n  if (!duocNgu)", "k = sys.lay(cap, gfp & __GFP_HIGH ? 0 : muc);\n  if (k) return xong(k);\n  if (!duocNgu)"],
  "thu hồi cả khi không được ngủ": ["if (!duocNgu) return truot();", ""],
  "thu hồi luôn được FS": [TH, "sys.thuHoi({ io: !!(gfp & __GFP_IO), fs: true })"],
  "IO lấy theo cờ FS": [TH, "sys.thuHoi({ io: !!(gfp & __GFP_FS), fs: !!(gfp & __GFP_FS) })"],
  "NORETRY bị lờ": ["if (gfp & __GFP_NORETRY) return truot();", ""],
  "bậc cao cũng lặp mãi": ["if (cap.bac > 3 && !(gfp & __GFP_RETRY_MAYFAIL)) return truot();", ""],
  "bậc 3 bị coi là đắt": ["cap.bac > 3", "cap.bac >= 3"],
  "không thử lại lần nào": ["if (duoc === 0) return truot();", "return truot();"],
  "NOFAIL bị lờ": ["if (gfp & __GFP_NOFAIL) { sys.cho(); continue; }", ""],
  "NOFAIL thắng cả việc không được ngủ": ["if (!duocNgu) return truot();", "if (!duocNgu && !(gfp & __GFP_NOFAIL)) return truot();"],
  "NOWARN bị lờ": ["if (!(gfp & __GFP_NOWARN)) sys.canhBao();", "sys.canhBao();"],
  "quên xóa khi ZERO": ["if (gfp & __GFP_ZERO) sys.xoa(k); ", ""],
  "không kiểm tràn": ["if (n * size > 0xFFFFFFFF) return null;", "if (false) return null;"],
  "kiểm tràn sau khi cuộn": ["if (n * size > 0xFFFFFFFF) return null;", "if (((n * size) >>> 0) / size !== n && false) return null;"],
  "kv rơi vmalloc cả cỡ nhỏ": ["if (r || size <= 4096) return r;", "if (r) return r;"],
  "kv rơi vmalloc khi cấm ngủ": ["if (!(gfp & __GFP_DIRECT_RECLAIM)) return null;", ""],
  "kv giữ NOFAIL cho kmalloc": ["g &= ~__GFP_NOFAIL;", ""],
  "kv quên NOWARN": ["g |= __GFP_NOWARN;", ""],
  "kv luôn NORETRY": ["if (!(g & __GFP_RETRY_MAYFAIL)) g |= __GFP_NORETRY;", "g |= __GFP_NORETRY;"],
  "kv không gắn NORETRY": ["if (!(g & __GFP_RETRY_MAYFAIL)) g |= __GFP_NORETRY;", ""],
  "kv đưa cờ đã sửa cho vmalloc": ["return sys.vmalloc(size, gfp);", "return sys.vmalloc(size, g);"],
  "kv thấy BUG vẫn vmalloc": ["if (r || size <= 4096) return r;", "if (r && !r.loi || size <= 4096) return r;"],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
console.log(fail ? "CÓ LỖI " + fail : "đạt (" + Object.keys(bad).length + " bản sai)");
process.exit(fail ? 1 : 0);

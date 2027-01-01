import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-6-5.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [i + 1]; } });
const SAI = {
  "thiếu flush trước commit": ["  dia.flush();                                        // (1) mô tả và bản sao đã bền\n", ""],
  "thiếu flush sau commit": ["  dia.flush();                                        // (2) commit đã bền: được trả về\n", ""],
  "ghi về nhà trước khi commit": ["  dia.flush();                                        // (1)", "  for (const a of dich) dia.ghi(a, tx.ghi[a]);\n  dia.flush();                                        // (1)"],
  "checkpoint: dời đuôi trước khi nhà xuống đĩa": ["  dia.flush();                                        // nhà phải bền TRƯỚC khi dời đuôi\n", ""],
  "checkpoint: đuôi mới không flush": ["  dia.flush();                                        // đuôi mới phải bền trước khi ghi đè chỗ cũ\n", ""],
  "checkpoint: dời đuôi trước, chép nhà sau": ["  for (const [a, v] of j.cho) dia.ghi(a, v);          // chép về nhà\n  dia.flush();                                        // nhà phải bền TRƯỚC khi dời đuôi\n  dia.ghi(\"SB\", { duoi: j.dau, seq: j.seq });\n  dia.flush();", "  dia.ghi(\"SB\", { duoi: j.dau, seq: j.seq });\n  dia.flush();\n  for (const [a, v] of j.cho) dia.ghi(a, v);\n  dia.flush();"],
  "không kiểm chỗ trống": ["if (j.dung + can > dia.soO) checkpoint(dia, j);", ""],
  "kiểm chỗ trống lệch một ô": ["if (j.dung + can > dia.soO)", "if (j.dung + can > dia.soO + 1)"],
  "không kiểm seq của commit": ["|| c.seq !== seq) break;", ") break;"],
  "không kiểm seq của mô tả": ["|| mo.seq !== seq) break;", ") break;\n    seq = mo.seq;"],
  "không cần commit": ["if (!c || c.loai !== \"commit\" || c.seq !== seq) break;", ""],
  "không xét thu hồi": ["if (!(huy[a] >= t.seq)) dia.ghi(a, v);", "dia.ghi(a, v);"],
  "thu hồi áp cho mọi transaction": ["if (!(huy[a] >= t.seq))", "if (!(a in huy))"],
  "lấy thu hồi trước khi thấy commit": ["    const n = mo.dich.length;\n", "    const n = mo.dich.length;\n    for (const a of mo.thuHoi) huy[a] = seq;\n"],
  "vừa quét vừa phát lại (một lượt)": ["    gd.push({ seq,", "    for (let i = 0; i < n; i++) if (!mo.thuHoi.includes(mo.dich[i])) dia.ghi(mo.dich[i], dia.doc(\"J\" + (p + 1 + i) % N));\n    if (0) gd.push({ seq,"],
  "checkpoint quên bỏ block đã thu hồi": ["for (const a of thuHoi) j.cho.delete(a);            // đừng checkpoint block đã trả", ""],
  "bỏ block khỏi hàng chờ trước khi commit": ["if (j.dung + can > dia.soO) checkpoint", "for (const a of thuHoi) j.cho.delete(a);\n  if (j.dung + can > dia.soO) checkpoint"],
  "phục hồi: dời đuôi trước khi nhà xuống đĩa": ["  dia.flush();                                        // nhà xuống đĩa rồi mới được bỏ journal\n", ""],
  "phục hồi: không ghi lại SB": ["  dia.ghi(\"SB\", { duoi: p, seq });\n", ""],
  "phục hồi: đuôi mới không flush": ["  dia.ghi(\"SB\", { duoi: p, seq });\n  dia.flush();", "  dia.ghi(\"SB\", { duoi: p, seq });"],
  "phục hồi: đặt lại seq = 1": ["  dia.ghi(\"SB\", { duoi: p, seq });\n  dia.flush();\n  return { dau: p, seq,", "  dia.ghi(\"SB\", { duoi: 0, seq: 1 });\n  dia.flush();\n  return { dau: 0, seq: 1,"],
  "phục hồi: không dời SB, trả seq cũ": ["return { dau: p, seq,", "return { dau: sb.duoi, seq: sb.seq,"],
  "phát lại mới trước cũ sau": ["for (const t of gd)  ", "for (const t of gd.reverse())  "],
  "chỉ phát lại transaction cuối": ["for (const t of gd)  ", "for (const t of gd.slice(-1))  "],
};
let fail = 0; const sol = sec.sol, t0 = performance.now(), s = run(sol);
console.log("lời giải:", s.length ? "TRƯỢT " + s : "qua " + TESTS.length, Math.round(performance.now() - t0) + " ms"); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.join(",")); if (!st.length) fail++;
for (const [ten, [a, b]] of Object.entries(SAI)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", ten); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", ten, r.join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);

import fs from 'node:fs';
const KH = 'D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien';
const html = fs.readFileSync(KH + '/bai/15-2-session-va-jwt.html', 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
let lab, anim;
const TC = { mountLab: o => (lab = o), stepper: o => (anim = o) };
for (const s of scripts) new Function('TC', s)(TC);
const tcLab = fs.readFileSync(KH + '/assets/tc-lab.js', 'utf8');
const bodyOf = s => s.slice(s.indexOf('{') + 1, s.lastIndexOf('}'));
const hs = tcLab.slice(tcLab.indexOf('  function HARNESS()'), tcLab.indexOf('  const bodyOf'));
const src = bodyOf(hs) + '\n' + bodyOf(lab.worker.toString());
const run = code => new Promise(res => {
  let onm;
  const post = d => res(d);
  new Function('postMessage', 'let onmessage;\n' + src.replace('onmessage = async', 'globalThis.__om = onmessage = async'))(post);
  onm = globalThis.__om; onm({ data: code });
});
let bad = 0;
const sum = d => d.fatal ? d.fatal : d.results.filter(r => !r.ok).map(r => r.name + ' [' + r.msg.slice(0, 90) + ']');
const sol = await run(lab.solution);
console.log('LỜI GIẢI trượt:', sum(sol), 'qua', sol.results.filter(r => r.ok).length, '/', sol.results.length); if (sum(sol).length) bad++;
const st = await run(lab.start);
console.log('BAN ĐẦU trượt:', sum(st).length); if (!sum(st).length) bad++;
const S = lab.solution;
const V = {
  'tin alg trong header': [['ky(khoa.alg, p[0]', 'ky(header.alg, p[0]'], ['if (header.alg !== khoa.alg) return sai("alg");', '']],
  'không kiểm chữ ký': [['return sai("chu_ky");', ';']],
  'tra khóa không hasOwn': [['!co(CAUHINH.khoa, header.kid)', '!CAUHINH.khoa[header.kid]']],
  'thiếu exp vẫn nhận': [['typeof claims.exp !== "number" || ', '']],
  'exp dùng > thay >=': [['gio() >= claims.exp', 'gio() > claims.exp']],
  'quên độ lệch': [['claims.exp + CAUHINH.lech', 'claims.exp']],
  'không kiểm aud': [['return sai("aud");', ';']],
  'aud includes chuỗi con': [['![].concat(claims.aud).includes(CAUHINH.aud)', '!claims.aud || !claims.aud.includes(CAUHINH.aud)']],
  'không kiểm iss': [['return sai("iss");', ';']],
  'không tra jti': [['if (thuHoi.daHuy(claims.jti))', 'if (false)']],
  'ver dùng !==': [['claims.ver < thuHoi', 'thuHoi.phienBan(claims.sub) > 0 ? claims.ver !== thuHoi.phienBan(claims.sub) : claims.ver < thuHoi']],
  'thiếu ver vẫn nhận': [['typeof claims.ver !== "number" || ', '']],
  'exp trước chữ ký': [['  if (p[2] !== ky', '  if (claims.exp < gio()) return sai("het_han");\n  if (p[2] !== ky']],
  'không xoay vòng': [['refresh: taoRefresh() };', 'refresh: rt };'], ['await kho.ghi(ketQua.refresh', '0 && kho.ghi(ketQua.refresh'], ['if (await kho.doiNeuChuaDung(rt, { luc: gio(), ketQua })) return ketQua;', 'return ketQua;']],
  'đọc rồi ghi, bỏ qua CAS': [['if (await kho.doiNeuChuaDung(rt, { luc: gio(), ketQua })) return ketQua;\n  return dungLai(await kho.tim(rt));', 'await kho.doiNeuChuaDung(rt, { luc: gio(), ketQua }); return ketQua;\n']],
  'khóa trong một tiến trình': [['async function lamMoi(rt) {', 'const dang = new Map();\nfunction lamMoi(rt) { if (!dang.has(rt)) dang.set(rt, lam1(rt).finally(() => dang.delete(rt))); return dang.get(rt); }\nasync function lam1(rt) {'], ['if (await kho.doiNeuChuaDung(rt, { luc: gio(), ketQua })) return ketQua;\n  return dungLai(await kho.tim(rt));', 'await kho.doiNeuChuaDung(rt, { luc: gio(), ketQua }); return ketQua;\n']],
  'thua CAS thì coi là đánh cắp': [['return dungLai(await kho.tim(rt));', 'await kho.huyHo(r.ho); return sai("dung_lai");']],
  'đánh dấu trước, ghi con sau': [['  await kho.ghi(ketQua.refresh, { user: r.user, ho: r.ho, hetHan: r.hetHan });\n  if (await kho.doiNeuChuaDung(rt, { luc: gio(), ketQua })) return ketQua;', '  if (await kho.doiNeuChuaDung(rt, { luc: gio(), ketQua })) { await kho.ghi(ketQua.refresh, { user: r.user, ho: r.ho, hetHan: r.hetHan }); return ketQua; }']],
  'không ân hạn': [['<= CAUHINH.anHan', '< 0']],
  'ân hạn dùng <': [['<= CAUHINH.anHan', '< CAUHINH.anHan']],
  'ân hạn vô hạn': [['gio() - luc <= CAUHINH.anHan', 'true']],
  'ân hạn không xét con đã dùng': [['if (con && !con.dung) return ketQua;', 'return ketQua;']],
  'ân hạn cấp cặp mới': [['if (con && !con.dung) return ketQua;', 'if (con && !con.dung) return { ok: true, access: ketQua.access, refresh: taoRefresh() };']],
  'dùng lại chỉ từ chối, không hủy họ': [['  await kho.huyHo(r.ho);\n', '']],
  'không kiểm họ đã hủy': [['if (await kho.hoBiHuy(r.ho)) return sai("da_huy");', '']],
  'không kiểm user bị khóa': [['if (u.biKhoa) return sai("bi_khoa");', '']],
  'khóa chỉ kiểm khi chưa dùng': [['if (u.biKhoa) return sai("bi_khoa");\n  if (r.dung) return dungLai(r);', 'if (r.dung) return dungLai(r);\n  if (u.biKhoa) return sai("bi_khoa");']],
  'bỏ qua hạn refresh': [['if (gio() >= r.hetHan) return sai("het_han");', '']],
  'con được gia hạn': [['hetHan: r.hetHan', 'hetHan: gio() + 1209600']],
  'ver cố định': [['taoAccess(r.user, u.phienBan)', 'taoAccess(r.user, 1)']],
};
for (const [name, reps] of Object.entries(V)) {
  let c = S;
  for (const [a, b] of reps) { if (!c.includes(a)) { console.log('!! không tìm thấy đoạn:', name, a); bad++; } c = c.replace(a, () => b); }
  const f = sum(await run(c));
  console.log((f.length ? 'trượt ' : 'LỌT   ') + name + ': ' + (Array.isArray(f) ? f.map(x => x.split(' [')[0]).join(' | ') : f)); if (!f.length || !Array.isArray(f)) bad++;
}

/* hình học animation: vẽ mọi chế độ, mọi bước bằng bộ vẽ giả, chữ phóng to 19,5 */
const issues = [];
for (const [mi, M] of anim.modes.entries()) for (const [si, step] of M.steps.entries()) {
  const T = [], B = [];
  const wid = (s, o) => s.length * (o.mono ? 11.7 : o.bold ? 11.3 : 10.7);
  const text = (x, y, s, anchor, o = {}) => { const w = wid(s, o); const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x; T.push({ s, x0, x1: x0 + w, y }); };
  const g = {
    text: (x, y, s, o = {}) => text(x, y, s, o.anchor, { bold: (o.weight || 400) >= 600, mono: o.mono }),
    box: (x, y, w, h, o = {}) => {
      B.push({ x, y, w, h });
      for (const [t, b] of [[o.title, true], [o.sub, false]]) if (t && wid(t, { bold: b }) > w - (o.center ? 4 : 28)) issues.push(`${mi}.${si} tràn ô: ${t} ${Math.round(wid(t, { bold: b }))} > ${w}`);
      if (o.title && o.sub) { if (h < 60) issues.push(`${mi}.${si} ô thấp ${o.title}`); text(x + w / 2, y + h / 2 - 6, o.title, 'middle', { bold: true }); text(x + w / 2, y + h / 2 + 20, o.sub, 'middle'); }
      else if (o.title) text(x + w / 2, y + h / 2 + 6, o.title, 'middle', { bold: true });
    },
    line: () => {},
    arrow: (a, b, lab, o = {}) => lab && text(o.lx ?? (a[0] + b[0]) / 2, o.ly ?? (a[1] + b[1]) / 2 - 10, lab, 'middle', { bold: true }),
    dot: () => {},
  };
  anim.draw(g, step, M, si, mi);
  const [W, H] = anim.vb;
  for (const b of B) if (b.x < 3 || b.x + b.w > W - 3 || b.y < 0 || b.y + b.h > H) issues.push(`${mi}.${si} ô ra mép ${JSON.stringify(b)}`);
  for (const t of T) if (t.x0 < 0 || t.x1 > W || t.y > H || t.y < 17) issues.push(`${mi}.${si} chữ ra ngoài: ${t.s}`);
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], b = T[j]; if (Math.abs(a.y - b.y) < 24 && a.x0 < b.x1 && b.x0 < a.x1) issues.push(`${mi}.${si} chữ đè: "${a.s}" / "${b.s}" dy=${Math.abs(a.y - b.y)}`); }
  for (const t of T) for (const b of B) { const own = t.x0 >= b.x - 1 && t.x1 <= b.x + b.w + 1 && t.y > b.y && t.y < b.y + b.h; if (!own && t.x0 < b.x + b.w && t.x1 > b.x && t.y - 15 < b.y + b.h && t.y + 5 > b.y) issues.push(`${mi}.${si} chữ đè ô: "${t.s}"`); }
  if (!step.term?.length || !step.n) issues.push(`${mi}.${si} thiếu term/n`);
}
console.log('animation:', anim.modes.length, 'chế độ,', anim.modes.reduce((s, m) => s + m.steps.length, 0), 'bước; lỗi:', issues.length ? issues : 0);
const body = html.slice(html.indexOf('<main>'), html.indexOf('</main>')).replace(/<pre>[\s\S]*?<\/pre>/g, ' ').replace(/<[^>]+>/g, ' ');
console.log('số từ (không tính code):', body.split(/\s+/).filter(Boolean).length);
console.log(bad || issues.length ? 'CÒN VẤN ĐỀ' : 'ĐẠT');
process.exit(bad || issues.length ? 1 : 0);

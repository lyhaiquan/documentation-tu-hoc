// Tờ giấy nháp: tả một hệ thống bằng vài dòng, tính nhẩm sức của nó, rồi cho chạy thử để xem giấy đúng tới đâu.

/* Một hệ thống gồm các khối và các bước của một lần gọi.
   khoi: { tên: { may: số máy, tho: số việc làm cùng lúc mỗi máy, ms: mỗi việc mất bao lâu, song: tỷ lệ thời gian còn sống } }
   buoc: danh sách theo thứ tự. "app" là gọi rồi CHỜ. ["cache", "db"] là gọi cùng lúc, chờ cái chậm nhất.
         { gui: "hàng" } là gửi rồi ĐI LUÔN. { goi: "db", ti: 0.1 } là chỉ một phần số lần gọi mới tới đây */
const tach = b => typeof b === "string" ? { ds: [b], ti: 1 } : Array.isArray(b) ? { ds: b, ti: 1 } : b.gui ? { ds: [b.gui], ti: b.ti ?? 1, diLuon: true } : { ds: [b.goi].flat(), ti: b.ti ?? 1 }

/* 1. Từ người dùng ra số lần gọi mỗi giây */
export const moiGiay = ({ nguoi, lan, dinh = 3 }) => { const tb = nguoi * lan / 86400; return { tb, cao: tb * dinh } }
/* Làm tròn còn một chữ số có nghĩa: 86.400 thành 90.000 */
export const tron1 = x => { const m = 10 ** Math.floor(Math.log10(x)); return Math.round(x / m) * m }

/* 2. Tính nhẩm trên giấy, không chạy gì cả */
export function trenGiay({ khoi, buoc }, goi) {
  const toi = {}; let cho = 0, song = 1
  for (const b of buoc.map(tach)) {
    for (const t of b.ds) toi[t] = (toi[t] ?? 0) + b.ti                                                     // mỗi lần gọi ghé khối này mấy lần
    if (b.diLuon) { song *= 1 - b.ti + b.ti * (khoi[b.ds[0]].hang ?? 1); continue }                          // gửi rồi đi luôn: chỉ cần cái hàng còn sống
    cho += b.ti * Math.max(...b.ds.map(t => khoi[t].ms)); song *= b.ds.reduce((a, t) => a * (1 - b.ti + b.ti * conSong(khoi[t])), 1)
  }
  const suc = Object.entries(toi).map(([t, n]) => ({ t, suc: khoi[t].may * khoi[t].tho * 1000 / khoi[t].ms / n })).sort((a, b) => a.suc - b.suc)   // chịu được bao nhiêu lần gọi
  return { cho, song, suc, nghen: suc[0], ban: Object.fromEntries(suc.map(x => [x.t, goi / x.suc])) }
}
/* Nhiều máy thì chỉ sập khi mọi máy cùng sập, nếu chúng thật sự không dính nhau */
export const conSong = k => 1 - (1 - (k.song ?? 1)) ** k.may

/* 3. Chạy thử: từng lần gọi một, có xếp hàng, có lúc nhanh lúc chậm */
class Dong { a = []; them(x) { const a = this.a; a.push(x); let i = a.length - 1; while (i) { const p = i - 1 >> 1; if (a[p][0] <= x[0]) break; a[i] = a[p]; i = p } a[i] = x } lay() { const a = this.a, r = a[0], x = a.pop(); if (a.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++; if (a[c][0] >= x[0]) break; a[i] = a[c]; i = c } a[i] = x } return r } }
export function chayThu({ khoi, buoc }, goi, soLan, rnd) {
  const viec = new Dong(), B = buoc.map(tach), K = {}, xong = [], mu = tb => -Math.log(1 - rnd()) * tb; let gio = 0, nhanh = 0; const sau = {}
  for (const [t, k] of Object.entries(khoi)) K[t] = { ranh: k.may * k.tho, cho: [], dau: 0, ms: k.ms, dinh: 0, xong: 0 }
  const vao = (t, f) => { const k = K[t]; if (k.ranh) { k.ranh--; viec.them([gio + mu(k.ms), () => ra(t, f)]) } else { k.cho.push(f); k.dinh = Math.max(k.dinh, k.cho.length - k.dau) } }
  const ra = (t, f) => { const k = K[t]; k.xong++; if (k.dau < k.cho.length) { const g = k.cho[k.dau++]; viec.them([gio + mu(k.ms), () => ra(t, g)]) } else k.ranh++; f?.() }
  const buocToi = (i, tu) => {
    if (i === B.length) { xong.push([tu, gio - tu]); return } const b = B[i]; if (b.ti < 1 && rnd() >= b.ti) return buocToi(i + 1, tu)
    if (b.diLuon) { vao(b.ds[0]); return buocToi(i + 1, tu) } let con = b.ds.length; for (const t of b.ds) vao(t, () => { if (!--con) buocToi(i + 1, tu) })
  }
  let n = 0; const den = () => { buocToi(0, gio); if (++n < soLan) viec.them([gio + mu(1000 / goi), den]) }; viec.them([0, den]); let het = 0
  while (viec.a.length) { const [t, f] = viec.lay(); gio = t; f(); if (n < soLan) { het = gio; nhanh = xong.length } }
  const d = xong.map(x => x[1]).sort((a, b) => a - b), q = p => d[Math.min(d.length - 1, Math.floor(d.length * p))]
  return { tb: d.reduce((a, x) => a + x, 0) / d.length, p50: q(.5), p99: q(.99), moiGiay: nhanh / het * 1000, dinh: Object.fromEntries(Object.entries(K).map(([t, k]) => [t, k.dinh])) }
}

/* 4. Tự phản biện: bẻ từng chỗ một rồi nhìn lại */
export function phanBien(he, goi) {
  const ra = []; const doi = (t, d) => ({ ...he, khoi: { ...he.khoi, [t]: { ...he.khoi[t], ...d } } })
  const mot = (ten, h, g) => { const r = trenGiay(h, g); ra.push({ ten, ban: r.ban[r.nghen.t], nghen: r.nghen.t }) }
  mot("như đề bài", he, goi); mot("tải gấp 10", he, goi * 10)
  for (const [t, k] of Object.entries(he.khoi)) { if (k.may > 1) mot(`${t} mất một máy`, doi(t, { may: k.may - 1 }), goi); else ra.push({ ten: `${t} mất một máy`, ban: Infinity, nghen: t }); mot(`${t} chậm gấp 3`, doi(t, { ms: k.ms * 3 }), goi) }
  return ra
}

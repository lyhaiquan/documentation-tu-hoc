import { CachePhieu, CuaSo, chonMay, hoiDau, Canh } from './cache.mjs';
let hat = 5; const rnd = () => { let t = hat = (hat + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const so = (x, k = 0) => x.toLocaleString('vi-VN', { minimumFractionDigits: k, maximumFractionDigits: k }), pt = (a, b, k = 1) => so(100 * a / b, k) + '%';
const mu = tb => -Math.log(1 - rnd()) * tb, ms = () => Number(process.hrtime.bigint()) / 1e6;
const zipf = (n, s = .99) => { const c = new Float64Array(n); let t = 0; for (let i = 0; i < n; i++) c[i] = t += 1 / (i + 1) ** s; return () => { const x = rnd() * t; let a = 0, b = n; while (a < b) { const g = (a + b) >> 1; c[g] < x ? a = g + 1 : b = g } return a } };
const bam = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0 };
// hàng việc theo giờ: [giờ, việc]
class Lich { constructor() { this.h = [] } them(t, f) { const h = this.h; let i = h.push([t, f]) - 1; while (i) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p } } chay() { const h = this.h; while (h.length) { const [t, f] = h[0], c = h.pop(); if (h.length) { h[0] = c; let i = 0; for (;;) { let m = i, l = 2 * i + 1; if (l < h.length && h[l][0] < h[m][0]) m = l; if (l + 1 < h.length && h[l + 1][0] < h[m][0]) m = l + 1; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m } } f(t) } } }

const phep = {
  doc() {
    const N = 1000000, L = 3000000, z = zipf(N);
    console.log(`${so(L)} lượt đọc trên ${so(N)} món, món hot bị đọc nhiều hơn hẳn. Cứ 30 lượt đọc có 1 lượt ghi, ghi thì xóa khỏi cache:`);
    for (const suc of [10000, 100000, 500000]) { const vt = new Int32Array(N).fill(-1), o = new Int32Array(suc).fill(-1), moi = new Uint8Array(suc); let kim = 0, db = 0;
      const dat = k => { while (o[kim] >= 0 && moi[kim]) { moi[kim] = 0; kim = (kim + 1) % suc } if (o[kim] >= 0) vt[o[kim]] = -1; o[kim] = k; vt[k] = kim; kim = (kim + 1) % suc };   // kim đồng hồ: món vừa được đọc thì tha một vòng
      for (let i = 0; i < L; i++) { const k = z(); if (vt[k] >= 0) moi[vt[k]] = 1; else { db++; dat(k) } if (i % 30 === 0) { const x = z(); if (vt[x] >= 0) { o[vt[x]] = -1; moi[vt[x]] = 0; vt[x] = -1 } } } console.log(`  cache giữ được ${pt(suc, N, 0)} số món: database nhận ${pt(db, L)} số lượt đọc`) }
  },
  thutu() {
    const KH = 20000; console.log(`${so(KH)} món, mỗi món có hai người sửa cách nhau vài ms, và nhiều người đọc. Tin nhắn tới cache trễ ngẫu nhiên, trung bình 1 ms:`);
    for (const cach of ['ghi giá trị mới vào cache', 'xóa khỏi cache']) { let sai = 0;
      for (let k = 0; k < KH; k++) { const l = new Lich(); let db = 0, c = null; const ghi = (t, v) => l.them(t, t => { db = v; l.them(t + mu(1), () => c = cach[0] === 'g' ? v : null) }); ghi(5, 1); ghi(5 + mu(3), 2);
        for (let i = 0; i < 6; i++) l.them(rnd() * 25, t => { if (c === null) l.them(t + mu(1), t => { const v = db; l.them(t + mu(1), () => c = v) }) }); l.chay(); if (c !== null && c !== db) sai++ }
      console.log(`  ${cach}: ${pt(sai, KH, 2)} số món nằm lại trong cache với giá trị cũ, cho tới lần sửa sau`) }
  },
  phieu() {
    const KH = 20000; let sai = 0, cau = 0;
    for (let k = 0; k < KH; k++) { const l = new Lich(), c = new CachePhieu(); let db = 0; const ghi = (t, v) => l.them(t, t => { db = v; l.them(t + mu(1), () => c.xoa(k)) }); ghi(5, 1); ghi(5 + mu(3), 2);
      for (let i = 0; i < 6; i++) { const hoi = (t, lan) => { const r = c.lay(k, t); if (r.phieu) l.them(t + mu(1), t => { const v = db; cau++; l.them(t + mu(1), () => c.dat(k, v, r.phieu)) }); else if (r.cho && lan < 20) l.them(t + 3, t => hoi(t, lan + 1)) }; l.them(rnd() * 25, t => hoi(t, 0)) } l.chay(); const r = c.lay(k, 1e6); if ('co' in r && r.co !== db) sai++ }
    console.log(`Cùng ${so(KH)} món như phép đo trên, có phiếu: ${pt(sai, KH, 2)} số món bị cũ`);
    const LUOT = 5000, GHI = 2; console.log(`Một món hot: ${so(LUOT)} lượt đọc mỗi giây, bị sửa ${GHI} lần mỗi giây, database trả lời sau trung bình 20 ms. Chạy 60 giây:`);
    for (const co of [false, true]) { const l = new Lich(), c = new CachePhieu(); let g = null, n = 0, doi = 0, theo = new Map(); for (let t = 0; t < 60000; t += 1000 / GHI) l.them(t + rnd() * 200, () => { g = null; c.xoa('k') });
      const ghiNhan = t => { n++; const s = Math.floor(t / 100); theo.set(s, (theo.get(s) ?? 0) + 1) };
      for (let t = 0; t < 60000; t += 1000 / LUOT) { const hoi = (t, dau) => { if (!co) { if (g === null) { ghiNhan(t); l.them(t + mu(20), () => g = 1) } return } const r = c.lay('k', t); if (r.phieu) { ghiNhan(t); l.them(t + mu(20), () => c.dat('k', 1, r.phieu)) } else if (r.cho) { if (dau) doi++; l.them(t + 10, t => hoi(t, false)) } }; l.them(t, t => hoi(t, true)) }
      l.chay(); console.log(`  ${co ? 'có phiếu  ' : 'không phiếu'}: ${so(n)} câu vào database, lúc đông nhất ${so(Math.max(...theo.values()) * 10)} câu mỗi giây${co ? `; ${pt(doi, LUOT * 60)} lượt đọc phải đợi một chút` : ''}`) }
  },
  trang() {
    const MON = 521, MOT = .333, DAI = 5; console.log(`Một trang cần ${MON} món, mỗi lần đi về ${so(MOT, 3)} ms (trung vị Facebook công bố). Món này phụ thuộc món kia thành ${DAI} tầng:`);
    console.log(`  hỏi từng món: ${so(MON * MOT, 1)} ms`); console.log(`  hỏi song song theo tầng, gộp 24 món một lần: ${so(DAI * MOT, 1)} ms, ${Math.ceil(MON / 24)} gói hỏi`);
    // mọi câu trả lời về cùng lúc, tủ mạng chỉ chứa được B gói; rơi thì 20 ms sau mới biết
    const B = 60, thu = w => { let con = MON, t = 0, roi = 0; while (con > 0) { const bay = Math.min(w, con), qua = Math.min(bay, B); t += MOT + bay * .005; if (bay > qua) { roi += bay - qua; t += 20 } con -= qua } return [t, roi] };
    console.log(`  tủ mạng chỉ chứa được ${B} gói trả lời cùng lúc. Số câu được bay cùng lúc:`); for (const w of [5, 20, 60, 120, 521]) { const [t, r] = thu(w); console.log(`    ${w}: ${so(t, 1)} ms, rơi ${r} gói`) }
    const c = new CuaSo(); let bay = 0, rot = 0; for (let v = 0; v < 400; v++) { const w = Math.floor(c.w); for (let i = 0; i < w; i++) c.nhan(); if (w > B) { c.roi(); rot++ } if (v >= 100) bay += Math.min(w, B) } console.log(`    tự dò, nới dần và cắt nửa khi rơi: trung bình ${so(bay / 300)} câu, ${rot} lần rơi trong 400 vòng`);
  },
  hong() {
    const MAY = 100, N = 200000, L = 1000000, z = zipf(N), SUC = 1.01; const luot = Array.from({ length: L }, z), tai = new Float64Array(MAY); const noi = new Uint16Array(N); for (let k = 0; k < N; k++) noi[k] = bam(k) % MAY; for (const k of luot) tai[noi[k]]++;
    const tb = L / MAY, nong = tai.indexOf(tai.reduce((a, b) => Math.max(a, b))); console.log(`${MAY} máy cache, ${so(L)} lượt đọc. Máy bận nhất gánh gấp ${so(tai[nong] / tb, 1)} lần trung bình vì giữ món hot nhất. Giả sử nó đang chạy sát trần, và máy nào cũng chịu được chừng đó. Máy đó chết:`);
    const chet = new Set([nong]); let dot = 0; for (;; dot++) { const t = new Float64Array(MAY), song = [...Array(MAY).keys()].filter(i => !chet.has(i)); if (!song.length) break; for (const k of luot) { let m = noi[k]; if (chet.has(m)) m = song[bam(k + 'x' + chet.size) % song.length]; t[m]++ } const qua = song.filter(i => t[i] > SUC * tai[nong]); if (!qua.length) { console.log(`  chia lại khóa cho máy còn sống: dừng sau ${dot} đợt, ${chet.size} máy chết, máy bận nhất gấp ${so(Math.max(...t) / tb, 1)} lần, ${so(luot.filter(k => chet.has(noi[k])).length)} lượt bị đổi chỗ`); break } qua.forEach(i => chet.add(i)) }
    const mot = new Set([nong]), c = new Set(); let du = 0, trung = 0; for (const k of luot) if (chonMay(k, MAY, mot, x => bam(x)) === 'du-phong') { du++; if (c.has(k)) trung++; else c.add(k) }
    console.log(`  không có gì đỡ: ${so(du)} lượt rơi thẳng vào database`); console.log(`  có máy dự phòng ngồi không: ${so(du)} lượt sang đó, ${pt(trung, du)} trúng, database chỉ nhận ${so(du - trung)}`);
  },
  cum() {
    const WEB = 1000, DB = 50, CUM = 6, MAY = 200, XOA = 200000; const goi = nguon => { const s = new Map(); for (let i = 0; i < XOA; i++) { const a = Math.floor(rnd() * nguon) + ':' + Math.floor(i / XOA * 10); s.set(a, (s.get(a) ?? 0) + 1) } return s };
    console.log(`${so(XOA)} lệnh xóa trong 1 giây, ${CUM} cụm, mỗi cụm ${MAY} máy cache. Gom tối đa 100 ms:`);
    const w = new Set(); for (let i = 0; i < XOA; i++) w.add(Math.floor(rnd() * WEB) + ':' + Math.floor(rnd() * MAY) + ':' + Math.floor(i / XOA * 10)); console.log(`  web server tự báo cho từng máy cache: ${so(w.size * CUM)} gói, ${so(XOA * CUM / (w.size * CUM), 1)} lệnh mỗi gói`);
    const d = goi(DB); console.log(`  ${DB} database gom rồi gửi cho một trạm ở mỗi cụm: ${so(d.size * CUM)} gói, ${so(XOA / d.size)} lệnh mỗi gói`);
    let mat = 0; for (let i = 0; i < XOA * CUM; i++) if (rnd() < .0001) mat++; console.log(`  1 phần vạn lệnh xóa bị rơi: web server gửi thì ${mat} chỗ cũ mãi; đọc lại từ nhật ký của database thì gửi bù được, còn 0`);
  },
  vung() {
    const L = 200000, LAG = 200, kq = { khong: [0, 0], dau: [0, 0] }; for (let i = 0; i < L; i++) { const ghi = 0, treBanSao = 40 + mu(LAG), doc = mu(1000), trung = new Set(['k']); if (doc < treBanSao) kq.khong[0]++; if (hoiDau('k', doc < treBanSao + 5 ? trung : new Set()) === 'vung-chinh') kq.dau[1]++; else if (doc < treBanSao) kq.dau[0]++ }
    console.log(`${so(L)} người ở vùng xa vừa sửa hồ sơ rồi tải lại trang sau trung bình 1 giây. Bản sao trễ 40 ms cộng trung bình ${LAG} ms:`);
    console.log(`  đọc bản sao gần nhất: ${pt(kq.khong[0], L)} không thấy thứ mình vừa sửa, và bản cũ còn bị nhét vào cache`); console.log(`  có dấu: ${pt(kq.dau[0], L)} bị cũ, ${pt(kq.dau[1], L)} phải đi hỏi vùng chính, chậm thêm chừng 80 ms`);
  },
  canh() {
    const BAN = 5000, L = 2000; let chuoi = JSON.stringify(Array.from({ length: BAN }, (_, i) => ({ toi: 1e9 + i, luc: 1.7e9 - i * 60 }))); const b0 = Buffer.byteLength(chuoi);
    console.log(`Một người có ${so(BAN)} bạn, thêm một bạn mới, rồi đọc 10 bạn mới nhất:`); let t = ms(); for (let i = 0; i < L / 10; i++) { const d = JSON.parse(chuoi); d.unshift({ toi: i, luc: 2e9 + i }); d.pop(); chuoi = JSON.stringify(d) } const g = (ms() - t) / (L / 10);
    t = ms(); for (let i = 0; i < L / 10; i++) JSON.parse(chuoi).slice(0, 10); const dg = (ms() - t) / (L / 10); console.log(`  cất cả danh sách trong một ô: thêm phải tải về và gửi lại ${so(b0 * 2 / 1024)} KB, ${so(g * 1000)} micro giây; đọc phải tải ${so(b0 / 1024)} KB, ${so(dg * 1000)} micro giây`);
    const c = new Canh(); for (let i = BAN; i > 0; i--) c.them(1, 'ban', 1e9 + i, 1.7e9 - i * 60); for (let i = 0; i < 20000; i++) c.khoang(1, 'ban', Infinity, 10); t = ms(); for (let i = 0; i < L; i++) c.them(1, 'ban', i, 2e9 + i, 'ban'); const g2 = (ms() - t) / L; t = ms(); for (let i = 0; i < L; i++) c.khoang(1, 'ban', Infinity, 10); const d2 = (ms() - t) / L;
    console.log(`  kho hiểu cạnh: thêm gửi ${Buffer.byteLength(JSON.stringify({ tu: 1, loai: 'ban', toi: 5, luc: 2e9 }))} byte, ${so(g2 * 1000, 1)} micro giây, cả chiều ngược lại; đọc nhận ${Buffer.byteLength(JSON.stringify(c.khoang(1, 'ban', Infinity, 10)))} byte, ${so(d2 * 1000, 1)} micro giây`); console.log(`  đếm số bạn: ${so(c.so(1, 'ban'))} (gồm 2.000 người phép đo vừa thêm), không phải mở danh sách`);
    let mat = 0; const V = 20000; for (let v = 0; v < V; v++) { const a = rnd() * 10, b = rnd() * 10; if (Math.abs(a - b) < 2) mat++ } console.log(`  hai người sửa cùng danh sách trong 10 ms, mỗi lần đọc-sửa-ghi mất 2 ms: ${pt(mat, V)} số lần mất một người bạn`);
  },
  dan() {
    const TANG = 8, MAY = 500, DB = 10, HET = 400; console.log(`Một bài viết đang nóng bị xóa khỏi cache. ${so(20000)} lượt đọc mỗi giây, database trả lời sau ${DB} ms:`);
    const LUOT = 20000, chay = (so1, lop2) => { let db = 0; const day = new Float64Array(so1).fill(Infinity); let dan = Infinity; for (let t = 0; t < HET; t += 1000 / LUOT) { const m = Math.floor(rnd() * so1); if (t < day[m]) { if (day[m] === Infinity) { if (lop2) { if (dan === Infinity) { db++; dan = t + DB } day[m] = Math.max(dan, t) + 1 } else { db++; day[m] = t + DB } } } } return db };
    let n = 0, xong = new Float64Array(MAY).fill(Infinity), dat = Infinity; for (let t = 0; t < HET; t += 1000 / LUOT) if (t < dat) { n++; dat = Math.min(dat, t + DB) } console.log(`  app tự lo, không phiếu: ${so(n)} câu vào database`);
    console.log(`  ${TANG} lớp cache đọc, lớp nào cũng tự gọi database, mỗi lớp chỉ cho một câu đi: ${chay(TANG, false)} câu`); console.log(`  ${TANG} lớp đọc đều hỏi qua một lớp dẫn đầu: ${chay(TANG, true)} câu`);
    let sai = 0, V = 50000; for (let i = 0; i < V; i++) { const a = mu(5), b = 3 + mu(5); if (b < a) sai++ } console.log(`  hai lệnh báo đổi tới lớp đọc sai thứ tự: ${pt(sai, V)} số lần. Có số phiên bản thì bỏ cái cũ, còn 0`);
  }
};
const ten = process.argv[2]; if (phep[ten]) phep[ten](); else console.log('node do.mjs ' + Object.keys(phep).join('|'));

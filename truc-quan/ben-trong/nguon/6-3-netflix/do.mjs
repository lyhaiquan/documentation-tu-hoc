import { spawnSync } from 'node:child_process'; import crypto from 'node:crypto';
import { mayGiu, xepPhim, chonMay, NgatMach, duPhong } from './phat.mjs';
let hat = 9; const rnd = () => { let t = hat = (hat + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const so = (x, k = 0) => x.toLocaleString('vi-VN', { minimumFractionDigits: k, maximumFractionDigits: k }), pt = (a, b, k = 1) => so(100 * a / b, k) + '%', mu = tb => -Math.log(1 - rnd()) * tb;
// kho phim giả: độ hot theo thứ hạng, mỗi ngày vài phim mới nhảy lên đầu rồi nguội dần
function kho(N, ngay) { const nen = Array.from({ length: N }, (_, i) => 1 / (i + 5) ** .9), moi = new Map(); return { N, sang() { ngay++; for (let j = 0; j < 8; j++) moi.set(N + ngay * 8 + j, { ra: ngay, suc: .15 * rnd() }); for (const [k, v] of moi) if (ngay - v.ra > 20) moi.delete(k) }, xem() { const t = nen.map((w, i) => ({ id: i, xem: w * (.8 + .4 * rnd()) })); for (const [id, v] of moi) t.push({ id, xem: v.suc * .8 ** (ngay - v.ra), moi: ngay === v.ra }); return t } } }
const boc = t => { const c = new Float64Array(t.length); let s = 0; t.forEach((p, i) => c[i] = s += p.xem); return () => { const x = rnd() * s; let a = 0, b = c.length - 1; while (a < b) { const m = a + b >> 1; if (c[m] < x) a = m + 1; else b = m } return t[a].id } };

const phep = {
  nguon() {
    const NG = 200000, MB = 5; console.log(`Một nhà mạng, giờ cao điểm có ${so(NG)} người cùng xem, mỗi người ${MB} Mbit/giây:`); console.log(`  lấy từ ngoài vào: ${so(NG * MB / 1e6, 1)} Tbit/giây qua cửa khẩu, suốt buổi tối`); const TB = 8; console.log(`  máy đặt bên trong, mỗi đêm nạp ${TB} TB phim mới trong 6 giờ: ${so(TB * 8e6 / (6 * 3600), 0)} Mbit/giây, và vào lúc vắng`);
  },
  napdem() {
    const K = kho(6000, 0), SUC = 900, NG = 200000; let lru = new Map(), truoc = null; const r = { keo: [0, 0], nap: [0, 0], chep: 0, n: 0 }; for (let d = 0; d < 30; d++) { K.sang(); const t = K.xem(), lay = boc(t);
      // đoán: biết hôm qua ai xem gì, và biết lịch phim sắp ra nhưng không biết chắc nó hot cỡ nào
      const doan = (truoc ?? t).filter(p => !p.moi || truoc).map(p => ({ id: p.id, xem: p.xem })).concat(t.filter(p => p.moi).map(p => ({ id: p.id, xem: .05 }))).sort((a, b) => b.xem - a.xem).slice(0, SUC), co = new Set(doan.map(p => p.id));
      for (let i = 0; i < 40000; i++) { const p = lay(); if (d >= 10) { r.n++; if (!lru.has(p)) r.keo[0]++; if (!co.has(p)) r.nap[0]++ } if (lru.has(p)) lru.delete(p); else if (lru.size >= SUC) lru.delete(lru.keys().next().value); lru.set(p, 1) } truoc = t }
    console.log(`6.000 phim và 8 phim mới mỗi ngày, máy trong nhà mạng chứa được ${pt(SUC, 6000, 0)}, đo 20 ngày:`); for (const [ten, x] of [['trượt thì mới kéo về, kéo ngay giờ cao điểm', r.keo[0]], ['đoán rồi nạp sẵn ban đêm', r.nap[0]]]) console.log(`  ${ten}: ${pt(x, r.n)} lượt xem phải ra ngoài, tức ${so(x / r.n * NG * 5 / 1000)} Gbit/giây`);
  },
  xep() {
    const may = Array.from({ length: 20 }, (_, i) => i), SUC = 300, K = kho(6000, 0); for (let i = 0; i < 3; i++) K.sang(); const t = K.xem().sort((a, b) => b.xem - a.xem), lay = boc(t), L = 300000;
    const thu = (ten, noi) => { const tai = new Int32Array(20); let co = 0; for (let i = 0; i < L; i++) { const g = noi(lay()); if (!g?.length) continue; co++; tai[g[Math.floor(rnd() * g.length)]]++ } console.log(`  ${ten}: có sẵn ${pt(co, L)} lượt xem, máy nặng nhất gánh gấp ${so(Math.max(...tai) / (co / 20), 1)} lần trung bình`) };
    console.log(`Cụm 20 máy, mỗi máy chứa ${SUC} phim trên 6.000:`); const top = new Set(t.slice(0, SUC).map(p => p.id)); thu('máy nào cũng giữ 300 phim hot nhất', p => top.has(p) ? may : null); const hang = new Map(t.map((p, i) => [p.id, i])); thu('mỗi phim đúng một máy', p => hang.get(p) < 5700 ? mayGiu(p, may, 1) : null); const noi = xepPhim(t, may, SUC, .05); thu('phim hot nhiều bản, phim nguội một bản', p => noi.get(p));
    let doi = 0; for (let p = 0; p < 6000; p++) if (mayGiu(p, may, 1)[0] !== mayGiu(p, [...may, 20], 1)[0]) doi++; console.log(`  thêm máy thứ 21: chỉ ${pt(doi, 6000)} số phim phải dời chỗ`);
  },
  chon() {
    const V = 100000; let sai = 0; for (let i = 0; i < V; i++) if (rnd() < .12) sai++; console.log(`Chọn máy theo DNS, khi 12% người dùng DNS công cộng ở nước khác: ${pt(sai, V)} người bị chỉ tới máy xa`);
    const cho = f => { let s = 0; for (let i = 0; i < V; i++) s += f(); return s / V }; console.log(`Máy đang phát bỗng chết, người xem đứng hình bao lâu:`); console.log(`  đợi DNS hết hạn 300 giây và báo động 30 giây: trung bình ${so(cho(() => 30 + rnd() * 300))} giây`); console.log(`  máy khách có sẵn 3 link, chờ 2 giây rồi nhảy: ${so(cho(() => { let t = 0; for (let j = 0; j < 3; j++) { t += 2; if (rnd() > .02) return t } return t }), 1)} giây, mà trong máy đã có sẵn vài chục giây video`);
    const may = new Map([[1, { id: 1, khoe: true, tai: .95, chang: () => 1 }], [2, { id: 2, khoe: false, tai: .1, chang: () => 1 }], [3, { id: 3, khoe: true, tai: .5, chang: () => 2 }], [4, { id: 4, khoe: true, tai: .2, chang: () => 4 }]]); console.log(`  ví dụ: máy 1 gần nhưng đầy, máy 2 gần nhưng hỏng, chọn ra: máy ${chonMay(7, null, may, new Map([[7, [1, 2, 3, 4]]])).map(m => m.id).join(', rồi máy ')}`);
  },
  gui() {
    const r = spawnSync('python3', ['-I', 'gui.py'], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr); const [a, b] = r.stdout.trim().split(' ').map(Number); console.log(`Gửi 4 GB từ file đã nằm trong RAM qua TCP thật trên 127.0.0.1, CPU của bên gửi:`); console.log(`  đọc vào chương trình rồi ghi ra: ${so(a, 2)} giây`); console.log(`  sendfile, nhân tự đưa thẳng: ${so(b, 2)} giây, bớt ${pt(a - b, a, 0)}`);
    const k = crypto.randomBytes(16), buf = Buffer.alloc(16384), t0 = process.hrtime.bigint(); let n = 0; while (Number(process.hrtime.bigint() - t0) < 1e9) { for (let i = 0; i < 200; i++) { const c = crypto.createCipheriv('aes-128-gcm', k, crypto.randomBytes(12)); c.update(buf); c.final(); n += 16384 } } const gb = n / 1e9; console.log(`  mã hóa AES-128-GCM từng gói 16 KB: ${so(gb, 1)} GB mỗi giây mỗi nhân. Gửi 100 Gbit/giây cần ${so(12.5 / gb, 1)} nhân chỉ để mã hóa`);
  },
  lui() {
    const DV = 30, V = 200000; let a = 0, b = 0; for (let i = 0; i < V; i++) { let x = true, y = true; for (let j = 0; j < DV; j++) if (rnd() < .001) { x = false; if (j < 4) y = false } if (!x) a++; if (!y) b++ } console.log(`Mở trang chủ phải hỏi ${DV} service, mỗi cái hỏng 0,1% số lần:`); console.log(`  thiếu cái nào cũng báo lỗi: ${pt(a, V, 2)} lượt mở bị lỗi`); console.log(`  chỉ 4 cái là bắt buộc, còn lại có đường lui: ${pt(b, V, 2)}`);
    const chay = ngat => { const LUONG = 200, m = new NgatMach(); let ban = [], ok = 0, tu = 0, n = 0; for (let t = 0; t < 60000; t += 2) { ban = ban.filter(x => x > t); n++; if (ban.length >= LUONG) { tu++; continue } const treo = t > 10000 && t < 50000, goi = !ngat || m.choGoi(t), tg = 30 + (goi ? (treo ? 1000 : 20) : 0); if (goi) m.ghi(!treo, t); ban.push(t + tg); ok++ } return [tu, n] };
    console.log(`Service "xem tiếp" bị treo 40 giây, mỗi lần gọi chờ tới 1 giây. Máy gọi có 200 luồng, 500 câu mỗi giây:`); for (const g of [0, 1]) { const [tu, n] = chay(g); console.log(`  ${g ? 'có ngắt mạch' : 'cứ gọi, cứ chờ'}: ${pt(tu, n)} số câu bị từ chối vì hết luồng, kể cả câu không cần "xem tiếp"`) }
  },
  vung() {
    console.log(`Mỗi vùng phải mua dư bao nhiêu để gánh được khi một vùng khác chết:`); for (const n of [2, 3, 4]) console.log(`  ${n} vùng: dư ${so(duPhong(n) * 100)}%`); const P = 4 / 8760; console.log(`Mỗi vùng hỏng hẳn 4 giờ mỗi năm, không liên quan nhau:`); console.log(`  một vùng: mất 4 giờ mỗi năm`); console.log(`  nhiều vùng, dồn khách mất 7 phút: mất ${so(7)} phút cho phần khách của vùng đó`); console.log(`  hai vùng cùng hỏng một lúc: ${so(P * P * 8760 * 3600, 1)} giây mỗi năm cho mỗi cặp vùng`);
    const V = 200000, tre = 90; let mat = 0; for (let i = 0; i < V; i++) if (rnd() * 5000 < tre) mat++; console.log(`Chép dữ liệu sang vùng khác trễ ${tre} ms. Vùng chết đột ngột, trong 5 giây ghi cuối cùng: ${pt(mat, V)} số lần ghi chưa kịp sang`);
  },
  don() {
    const chay = (san, doanTG) => { let may = 100, can = 75, lo = 0, tong = 0; for (let s = 0; s < 3600; s++) { const phut = s / 60; can = 75 + 37.5 * Math.min(1, phut / doanTG); may = 100; if (san ? phut > san : 0) may = 125; if (!san && phut > 25) may = 125; const phucVu = Math.min(can, may); tong += can; lo += can - (can > may ? may * .8 : phucVu) } return lo / tong }; console.log(`Ba vùng, mỗi vùng chạy 75% sức. Một vùng chết, mỗi vùng còn lại phải nhận thêm 50% khách. Tính trong một giờ:`);
    console.log(`  dồn hết trong 1 phút, rồi mới mở máy, máy mới mất 25 phút: ${pt(chay(0, 1), 1)} số câu hỏi hỏng`); console.log(`  dồn hết trong 1 phút, có sẵn máy để dành, 3 phút vào việc: ${pt(chay(3, 1), 1)}`); console.log(`  máy để dành vào trước, dồn dần trong 6 phút: ${pt(chay(3, 6), 1, 2)}`);
  },
  pha() {
    const DV = 300, V = 3000; console.log(`${DV} service, mỗi tuần mỗi service có 0,05% khả năng lỡ tay thêm một chỗ phụ thuộc khiến việc dồn vùng hỏng. Khi vùng chết thật, vào một ngày bất kỳ:`); for (const [ten, tuan] of [['một năm thử một lần', 52], ['ba tháng thử một lần', 13], ['một tháng thử một lần', 4.3], ['mỗi tuần thử một lần', 1]]) { let ok = 0; for (let i = 0; i < V; i++) { const w = rnd() * tuan; if (rnd() < (1 - .0005) ** (DV * w)) ok++ } console.log(`  ${ten}: dồn được trơn tru ${pt(ok, V, 0)} số lần`) }
    let n = 0; for (let i = 0; i < 100000; i++) { let a = 0; for (let j = 0; j < 20; j++) if (rnd() < 1 / 20) a++; if (a) n++ } console.log(`Giết ngẫu nhiên: 20 máy, mỗi ngày mỗi máy có 1/20 khả năng bị tắt trong giờ làm. Ngày nào có ít nhất một máy chết: ${pt(n, 100000, 0)}`);
  }
};
const ten = process.argv[2]; if (phep[ten]) phep[ten](); else console.log('node do.mjs ' + Object.keys(phep).join('|'));

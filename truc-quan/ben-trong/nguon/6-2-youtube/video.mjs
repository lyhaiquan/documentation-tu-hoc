// Lõi của bài 6.2: tải lên nối lại được, chia việc mã hóa, chọn chất lượng theo bộ đệm, tìm đúng mảnh database.
import http from 'node:http';

// 1. Tải lên nối lại. Máy chủ nhớ đã có bao nhiêu byte; máy khách đứt thì hỏi rồi gửi tiếp từ đó.
export function mayNhan() {
  const phien = new Map();
  return http.createServer((q, r) => {
    const p = phien.get(q.url) ?? phien.set(q.url, { co: 0, tong: 0 }).get(q.url), m = /bytes (?:(\d+)-\d+|\*)\/(\d+)/.exec(q.headers['content-range']);
    p.tong = +m[2];
    const dap = () => { if (r.destroyed) return; if (p.co >= p.tong) { r.writeHead(200); return r.end() } r.writeHead(308, p.co ? { range: `bytes=0-${p.co - 1}` } : {}); r.end() };
    if (m[1] === undefined) return q.resume().on('end', dap);               // "bytes */tổng": chỉ hỏi đã có tới đâu
    if (+m[1] !== p.co) { q.resume(); return q.on('end', dap) }             // gửi lệch chỗ: không nhận, báo lại chỗ đúng
    q.on('data', b => p.co += b.length).on('end', dap).on('error', () => { });
  });
}

// 2. Chia việc: khúc nào xong thì ghi sổ; máy im quá hạn thì giao khúc đó cho máy khác. Khúc làm hai lần cũng không sao.
export function chiaViec(khuc, may, hanMs) {                                // khuc: [thời gian làm], may: [lúc chết hoặc Infinity]
  const hang = khuc.map((_, i) => i), xong = new Set(), su = may.map((chet, m) => ({ t: 0, m, chet })); let het = 0, lam = 0;
  const lo = [];                                                           // khúc đang bị ôm bởi máy đã chết: [lúc hết hạn, khúc]
  while (xong.size < khuc.length) {
    su.sort((a, b) => a.t - b.t); const s = su[0];
    while (lo.length && lo[0][0] <= s.t) hang.unshift(lo.shift()[1]);
    if (!hang.length) { if (!lo.length) break; s.t = Math.max(s.t, lo[0][0]); continue }
    const k = hang.shift(), toi = s.t + khuc[k]; lam++;
    if (toi > s.chet) { lo.push([s.t + hanMs, k]); lo.sort((a, b) => a[0] - b[0]); su.shift(); continue }
    s.t = toi; xong.add(k); het = Math.max(het, toi);
  }
  return { het, lam, xong: xong.size };
}

// 3. Chọn chất lượng. dem = số giây video đang có sẵn trong máy người xem.
export const theoTocDo = (BAC, tocDo) => BAC.findLastIndex(r => r <= tocDo);
export function theoBoDem(BAC, dem, dang, DAY = 8, DINH = 50) {
  if (dem <= DAY) return 0; if (dem >= DINH) return BAC.length - 1;         // gần cạn: thấp nhất. Đầy: cao nhất
  const f = BAC[0] + (BAC.at(-1) - BAC[0]) * (dem - DAY) / (DINH - DAY);    // ở giữa: kéo một đường thẳng
  if (dang < BAC.length - 1 && f >= BAC[dang + 1]) return theoTocDo(BAC, f);
  if (dang > 0 && f <= BAC[dang - 1]) return BAC.findIndex(r => r >= f);
  return dang;                                                             // chưa vượt hẳn một bậc thì đứng yên, khỏi nhấp nháy
}

// 4. Tìm mảnh database: băm khóa ra một số 32 bit, mỗi mảnh giữ một khoảng số. Chẻ mảnh là chẻ khoảng.
export const bam = k => { let h = k | 0; h = Math.imul(h ^ h >>> 16, 0x45d9f3b); h = Math.imul(h ^ h >>> 16, 0x45d9f3b); return (h ^ h >>> 16) >>> 0 };
export const manh = (k, n) => Math.floor(bam(k) / 2 ** 32 * n);

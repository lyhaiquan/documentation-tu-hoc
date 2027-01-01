// Lõi của bài 7.4: câu SQL giữ ghế, lịch phòng bằng bit, và phép tính bán lố có chủ ý.

// 1. Ghế theo số. Giữ được khi ghế còn trống, hoặc người giữ trước đã hết hạn. Một câu lệnh, không có khe hở nào ở giữa.
export const GIU_GHE = `UPDATE ghe SET nguoi = $NGUOI, han = now() + interval '10 minutes', lan = lan + 1
 WHERE id = $GHE AND NOT ban AND (han IS NULL OR han < now()) RETURNING lan`;
// Chốt phải đưa lại đúng số lần giữ. Ai đó đã giữ lại sau mình thì số này khác, và câu lệnh không sửa dòng nào.
export const CHOT = `UPDATE ghe SET ban = true WHERE id = $GHE AND nguoi = $NGUOI AND lan = $LAN AND NOT ban`;

// 2. Phòng theo ngày. Database tự từ chối hai khoảng ngày chồng nhau trong cùng một phòng. Nửa mở: trả phòng ngày 5 thì người khác nhận ngày 5.
export const BANG_PHONG = `CREATE TABLE dat (phong int, ngay daterange, EXCLUDE USING gist (phong WITH =, ngay WITH &&))`;

// 3. Nhiều ghế một lúc: luôn khóa theo thứ tự số ghế, và được hết hoặc không được gì.
export const sapXep = ds => [...ds].sort((a, b) => a - b);

// 4. Lịch trống: mỗi phòng 12 số 32 bit, mỗi đêm một bit. Hỏi "trống từ đêm a, n đêm" là vài phép AND.
export class Lich {
  constructor(soPhong) { this.b = new Uint32Array(soPhong * 12); this.n = soPhong }
  dat(p, a, n) { for (let d = a; d < a + n; d++) this.b[p * 12 + (d >> 5)] |= 1 << (d & 31) }
  tim(a, n, loc) { const w0 = a >> 5, w1 = (a + n - 1) >> 5, m = new Uint32Array(12), ra = []; for (let d = a; d < a + n; d++) m[d >> 5] |= 1 << (d & 31);
    for (let p = 0, o = 0; p < this.n; p++, o += 12) { let x = 0; for (let w = w0; w <= w1; w++) x |= this.b[o + w] & m[w]; if (x === 0 && (!loc || loc[p])) ra.push(p) } return ra }
}

// 5. Bán bao nhiêu thì vừa: cộng theo xác suất từng số khách thật sự tới.
export const lai = (phong, ban, pToi, gia, den) => { let t = 0, lp = ban * Math.log(1 - pToi); for (let k = 0; k <= ban; k++) { t += Math.exp(lp) * (Math.min(k, phong) * gia - Math.max(0, k - phong) * den); lp += Math.log((ban - k) / (k + 1)) + Math.log(pToi / (1 - pToi)) } return t };

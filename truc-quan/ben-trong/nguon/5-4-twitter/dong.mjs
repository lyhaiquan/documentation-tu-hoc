// Lõi của bài 5.4: mã số Snowflake, hộp dòng thời gian, trộn người nổi tiếng, chia khúc phát tin, phễu xếp hạng.

// 41 bit thời gian | 10 bit số máy | 12 bit số đếm. Không hỏi ai cả.
export class Snowflake {
  constructor(may, goc = 1288834974657, gio = Date.now) { this.may = BigInt(may) << 12n; this.goc = goc; this.gio = gio; this.truoc = -1; this.dem = 0 }
  tao() {
    let t = this.gio();
    if (t < this.truoc) throw Error('đồng hồ chạy lùi ' + (this.truoc - t) + ' ms, từ chối cấp mã');
    if (t === this.truoc) { this.dem = (this.dem + 1) & 4095; if (!this.dem) while ((t = this.gio()) <= this.truoc); }
    else this.dem = 0;
    this.truoc = t;
    return (BigInt(t - this.goc) << 22n) | this.may | BigInt(this.dem);
  }
}

// Hộp của một người: chỉ giữ mã tin, mới nhất nằm cuối, đầy thì đè lên cái cũ nhất.
export class Hop {
  constructor(suc = 800) { this.o = new BigUint64Array(suc); this.n = 0 }
  them(ma) { this.o[this.n++ % this.o.length] = ma }
  doc(bao = 20, truoc = 1n << 63n) {                  // lấy các tin có mã NHỎ HƠN con trỏ
    const kq = [], co = Math.min(this.n, this.o.length);
    for (let i = 1; i <= co && kq.length < bao; i++) { const ma = this.o[(this.n - i) % this.o.length]; if (ma < truoc) kq.push(ma) }
    return kq;
  }
}

// Trộn nhiều danh sách đã xếp mới trước, lấy đúng `bao` tin đầu.
export function tron(ds, bao = 20) {
  const tro = ds.map(() => 0), kq = [];
  while (kq.length < bao) {
    let chon = -1;
    for (let i = 0; i < ds.length; i++) if (tro[i] < ds[i].length && (chon < 0 || ds[i][tro[i]] > ds[chon][tro[chon]])) chon = i;
    if (chon < 0) break;
    kq.push(ds[chon][tro[chon]++]);
  }
  return kq;
}

// Một tin có triệu người theo dõi thì cắt thành khúc nhỏ, để tin của người khác chen vào giữa được.
export const catKhuc = (tong, khuc = 1000) => Array.from({ length: Math.ceil(tong / khuc) }, (_, i) => Math.min(khuc, tong - i * khuc));

// Chấm rẻ cho tất cả, chấm đắt cho số ít còn lại.
export function pheu(tin, nhe, nang, giu, lay) {
  const vong1 = tin.map(t => [nhe(t), t]).sort((a, b) => b[0] - a[0]).slice(0, giu);
  return vong1.map(([, t]) => [nang(t), t]).sort((a, b) => b[0] - a[0]).slice(0, lay).map(x => x[1]);
}

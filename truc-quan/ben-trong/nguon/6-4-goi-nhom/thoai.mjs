// Lõi của bài 6.4: máy chuyển tiếp, bộ đệm chống giật, gói dự phòng, bảng NAT, chọn lớp video, khóa chung cho cả phòng.

// 1. Máy chuyển tiếp (SFU): nhận một gói, gửi cho mọi người khác trong phòng. Không giải nén, không nghe.
export class MayChuyen {
  constructor() { this.phong = new Map() }
  vao(p, n, gui) { (this.phong.get(p) ?? this.phong.set(p, new Map()).get(p)).set(n, { gui, so: new Map() }) }
  goi(p, tu, seq, than) {
    for (const [n, k] of this.phong.get(p)) {
      if (n === tu) continue;
      const s = k.so.get(tu) ?? { truoc: seq - 1, ra: 0 }; let b = seq - s.truoc;
      if (b > 50) b = 1;                                    // người nói vừa im một lúc lâu: nối số lại cho liền, kẻo bên nghe tưởng mất gói
      s.ra += b; if (b > 0) s.truoc = seq; k.so.set(tu, s); k.gui(tu, s.ra, than);
    }
  }
}

// 2. Bộ đệm chống giật: giữ gói lại một chút rồi phát đều. Mức chờ tự co giãn theo độ trễ của 200 gói gần nhất.
export class BoDem {
  constructor(muc = .98) { this.tre = []; this.muc = muc; this.cho = 40 }
  den(treMs) { this.tre.push(treMs); if (this.tre.length > 200) this.tre.shift();
    const s = [...this.tre].sort((a, b) => a - b), can = s[Math.floor(s.length * this.muc)] - s[0]; this.cho = can > this.cho ? can : this.cho * .995 + can * .005 }  // dãn ra ngay, co lại từ từ
}

// 3. Gói dự phòng: gói số n mang thêm bản nén kém của gói n-1. Mất gói n-1 thì lấy từ gói n.
export const vaMat = co => co.map((c, i) => c ? 'ro' : co[i + 1] ? 'du phong' : (co[i - 1] ? 'doan' : 'im'));

// 4. Bảng NAT của bộ định tuyến ở nhà. Gói đi ra mở một lỗ; gói đi vào chỉ lọt nếu đúng lỗ, đúng người đã được gọi.
export class Nat {
  constructor(doiXung) { this.dx = doiXung; this.lo = new Map(); this.cong = 40000 }
  ra(trong, dich, gio) { const k = this.dx ? trong + '>' + dich : trong, l = this.lo.get(k) ?? this.lo.set(k, { cong: this.cong++, quen: new Set() }).get(k); l.quen.add(dich); l.gio = gio; return l.cong }
  vao(cong, tu, gio, han = 30000) { return [...this.lo.values()].some(l => l.cong === cong && gio - l.gio < han && l.quen.has(tu)) }
}

// 5. Người gửi đẩy lên ba lớp to nhỏ. Máy chuyển chọn cho từng người nghe lớp lớn nhất mà mạng họ chịu được.
export const chonLop = (LOP, bang) => LOP.findLast(l => l <= bang * .85) ?? 0;

// 6. Khóa chung theo cây: mỗi người biết mọi khóa trên đường từ lá của mình lên gốc. Một người rời đi, chỉ thay khóa trên một đường.
export const soKhoaThay = n => 2 * Math.ceil(Math.log2(n)), soKhoaTungNguoi = n => n - 1;

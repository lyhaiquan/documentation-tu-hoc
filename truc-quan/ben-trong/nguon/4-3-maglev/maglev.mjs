// Bộ cân bằng tải kiểu Maglev: bảng băm, bảng nối, chọn máy cho từng gói.
export const bam = (chu, hat = 0) => {                                 // FNV-1a rồi trộn lại, ra số 32 bit
  let h = 2166136261 ^ hat;
  for (let i = 0; i < chu.length; i++) h = Math.imul(h ^ chu.charCodeAt(i), 16777619);
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35);
  return (h ^ h >>> 16) >>> 0;
};

export function bangMaglev(may, M = 65537) {                           // M là số nguyên tố, lớn hơn 100 lần số máy
  const N = may.length, bang = new Int32Array(M).fill(-1);
  const cho = Float64Array.from(may, m => bam(m, 1) % M);              // offset: chỗ thích nhất
  const nhay = Float64Array.from(may, m => bam(m, 2) % (M - 1) + 1);   // skip: bước nhảy tới chỗ thích kế tiếp
  for (let n = 0; ;) for (let i = 0; i < N; i++) {                     // các máy lần lượt, mỗi lượt lấy đúng một ô
    while (bang[cho[i]] >= 0) cho[i] = (cho[i] + nhay[i]) % M;         // chỗ này có chủ rồi thì nhảy tiếp
    bang[cho[i]] = i;
    if (++n === M) return bang;
  }
}

export class CanBang {
  constructor(may, { coBang = 1e6, M = 65537 } = {}) {
    Object.assign(this, { coBang, M, noi: new Map() });
    this.doiMay(may);
  }
  doiMay(may) { this.may = may; this.song = new Set(may); this.bang = bangMaglev(may, this.M); }
  chon(goi) {                                                          // goi: "ip nguồn:cổng>ip đích:cổng/tcp"
    const h = bam(goi), cu = this.noi.get(h);
    if (cu && this.song.has(cu)) return cu;                            // đã gặp kết nối này, và máy đó còn sống
    const m = this.may[this.bang[h % this.M]];                         // chưa gặp: tra bảng băm, máy nào tra cũng ra như nhau
    if (this.noi.size < this.coBang) this.noi.set(h, m);               // bảng nối đầy thì thôi, vẫn chạy được
    return m;
  }
}

export const routerChon = (goi, maglev) => maglev[bam(goi, 9) % maglev.length];   // ECMP kiểu chia lấy dư

if (import.meta.main) {
  const may = Array.from({ length: 5 }, (_, i) => "web" + i), a = new CanBang(may), b = new CanBang(may);
  const goi = "203.0.113.7:50123>198.51.100.1:443/tcp";
  console.log("hai bộ cân bằng chưa hề nói chuyện với nhau:", a.chon(goi), b.chon(goi));
  const dem = {}; for (const i of a.bang) dem[may[i]] = (dem[may[i]] ?? 0) + 1;
  console.log("số ô mỗi máy giữ trong bảng 65.537 ô:", dem);
  b.doiMay(may.filter(m => m !== "web1"));
  let doi = 0, oan = 0; a.bang.forEach((i, o) => { const s = b.may[b.bang[o]]; if (may[i] !== s) { doi++; if (may[i] !== "web1") oan++; } });
  console.log(`bỏ web1: ${doi} ô đổi chủ, trong đó ${oan} ô vốn không phải của web1 (${(oan / 65537 * 100).toFixed(1)}%)`);
}

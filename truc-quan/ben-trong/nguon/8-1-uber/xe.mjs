// Lõi của bài 8.1: lưới lục giác, chỉ mục vị trí trong RAM, ghép theo đợt, chuyến đi có trạng thái. Bản đồ phẳng, đơn vị mét.

// 1. Điểm nào thuộc lục giác nào. Hai trục chéo q, r. Làm tròn rồi sửa trục lệch nhất.
export const oCua = (x, y, c) => { const q = (Math.sqrt(3) / 3 * x - y / 3) / c, r = 2 / 3 * y / c, s = -q - r; let a = Math.round(q), b = Math.round(r), d = Math.round(s); const u = Math.abs(a - q), v = Math.abs(b - r), w = Math.abs(d - s); if (u > v && u > w) a = -b - d; else if (v > w) b = -a - d; return [a, b] };
export const khoa = (q, r) => (q + 32768) * 65536 + (r + 32768);
// Mọi ô cách ô giữa không quá k bước: 1, 7, 19, 37 ô
export const vong = (q, r, k) => { const ra = []; for (let a = -k; a <= k; a++) for (let b = Math.max(-k, -a - k); b <= Math.min(k, -a + k); b++) ra.push([q + a, r + b]); return ra };

// 2. Chỉ mục: mỗi xe chỉ nhớ chỗ mới nhất. Xe đổi ô thì dời từ tập này sang tập kia.
export class ChiMuc {
  constructor(canh) { this.c = canh; this.xe = new Map(); this.o = new Map() }
  bao(id, x, y) { const [q, r] = oCua(x, y, this.c), k = khoa(q, r), cu = this.xe.get(id); if (cu) { cu.x = x; cu.y = y; if (cu.k === k) return; this.o.get(cu.k).delete(cu); cu.k = k } const e = cu ?? { id, x, y, k }; this.xe.set(id, e); let t = this.o.get(k); if (!t) this.o.set(k, t = new Set()); t.add(e) }
  gan(x, y, n) { const [q, r] = oCua(x, y, this.c); for (let k = 1; ; k++) { const ds = []; for (const [a, b] of vong(q, r, k)) for (const e of this.o.get(khoa(a, b)) ?? []) ds.push([Math.hypot(e.x - x, e.y - y), e.id]);
    const chac = this.c * Math.sqrt(3) * k * .8; ds.sort((a, b) => a[0] - b[0]); if ((ds.length >= n && ds[n - 1][0] <= chac) || k > 40) return ds.slice(0, n) } }
}

// 3. Ghép cả đợt sao cho tổng thời gian đón nhỏ nhất (thuật toán Hungary). gia[i][j]: khách i, xe j, số khách không nhiều hơn số xe.
export function ghep(gia) {
  const n = gia.length, m = gia[0].length, u = Array(n + 1).fill(0), v = Array(m + 1).fill(0), p = Array(m + 1).fill(0), way = Array(m + 1).fill(0);
  for (let i = 1; i <= n; i++) { p[0] = i; let j0 = 0; const min = Array(m + 1).fill(Infinity), da = Array(m + 1).fill(false);
    do { da[j0] = true; const i0 = p[j0]; let d = Infinity, j1 = 0; for (let j = 1; j <= m; j++) if (!da[j]) { const c = gia[i0 - 1][j - 1] - u[i0] - v[j]; if (c < min[j]) { min[j] = c; way[j] = j0 } if (min[j] < d) { d = min[j]; j1 = j } } for (let j = 0; j <= m; j++) if (da[j]) { u[p[j]] += d; v[j] -= d } else min[j] -= d; j0 = j1 } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1 } while (j0) }
  const ra = Array(n); for (let j = 1; j <= m; j++) if (p[j]) ra[p[j] - 1] = j - 1; return ra;
}

// 4. Chuyến đi chỉ được đi theo mũi tên có trong bảng. Tin đến muộn hay đến hai lần thì bị từ chối.
export const DUOC = { tim: ['moi', 'huy'], moi: ['tim', 'nhan', 'huy'], nhan: ['don', 'huy'], don: ['xong'], xong: [], huy: [] };
export const doi = (chuyen, sang, lan) => { if (lan !== chuyen.lan || !DUOC[chuyen.tt].includes(sang)) return false; chuyen.tt = sang; chuyen.lan++; return true };

// Lõi của một hệ gợi ý video, viết lại cho gọn.
//   node goi-y.mjs   chạy thử một ví dụ nhỏ

export const sig = x => 1 / (1 + Math.exp(-x));
export const nhan = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s };

// Mỗi người, mỗi video là một dãy số. Học từ từng cú vuốt: thích thì kéo lại gần, lướt qua thì đẩy ra
export class MoHinh {
  v = new Map(); cham = new Set();                         // cham: những khóa vừa bị sửa, để đồng bộ
  constructor(chieu = 8, buoc = .05, ngau = Math.random, khoa = x => x) { Object.assign(this, { chieu, buoc, ngau, khoa }) }
  lay(id) {
    const k = this.khoa(id); let x = this.v.get(k);
    if (!x) { x = Float32Array.from({ length: this.chieu + 1 }, () => (this.ngau() - .5) * .2); x[this.chieu] = 0; this.v.set(k, x) }
    return x;                                              // ô cuối là độ lệch riêng: video này nói chung hay cỡ nào
  }
  doan(ng, vd) { const u = this.lay(ng), v = this.lay(vd), n = this.chieu; let s = u[n] + v[n]; for (let i = 0; i < n; i++) s += u[i] * v[i]; return sig(s) }
  hoc(ng, vd, thich) {
    const u = this.lay(ng), v = this.lay(vd), n = this.chieu, e = (thich - this.doan(ng, vd)) * this.buoc;
    for (let i = 0; i < n; i++) { const a = u[i], b = v[i]; u[i] += e * b - 1e-4 * a; v[i] += e * a - 1e-4 * b }
    u[n] += e; v[n] += e; this.cham.add(this.khoa(ng)).add(this.khoa(vd));
  }
  // Gửi sang máy phục vụ: chỉ những khóa vừa chạm
  dongBo(sang) { const n = this.cham.size; for (const k of this.cham) sang.v.set(k, this.v.get(k).slice()); this.cham.clear(); return n }
}

// Bảng băm kiểu chim cu: mỗi khóa có đúng hai chỗ có thể ở. Chỗ có người thì đuổi người đó sang chỗ kia của họ
export class ChimCu {
  constructor(n) { this.n = n; this.T = [new Array(n), new Array(n)]; this.so = 0; this.duoi = 0 }
  h(t, k) { let x = Math.imul(k ^ (t ? 0x9e3779b9 : 0x85ebca6b), 0xcc9e2d51); x ^= x >>> 15; x = Math.imul(x, 0x1b873593); return ((x ^ x >>> 13) >>> 0) % this.n }
  tim(k) { for (const t of [0, 1]) { const o = this.T[t][this.h(t, k)]; if (o && o[0] === k) return o } return null }
  them(k, v) {
    const co = this.tim(k); if (co) { co[1] = v; return true }
    let o = [k, v], t = 0;
    for (let i = 0; i < 200; i++, t ^= 1) { const c = this.h(t, o[0]), cu = this.T[t][c]; this.T[t][c] = o; if (!cu) { this.so++; return true } o = cu; this.duoi++ }
    return o;                                              // kẹt: phải dựng bảng to hơn, và o chưa có chỗ
  }
}

// Tìm gần đúng: chia video thành cụm, lúc hỏi chỉ xem vài cụm gần nhất
export class Cum {
  constructor(V, k, ngau = Math.random, vong = 6) {
    this.V = V; this.tam = Array.from({ length: k }, () => V[Math.floor(ngau() * V.length)].slice());
    const gan = v => { let b = 0, m = -Infinity; for (let i = 0; i < k; i++) { const s = nhan(v, this.tam[i]) - nhan(this.tam[i], this.tam[i]) / 2; if (s > m) { m = s; b = i } } return b };
    for (let r = 0; r < vong; r++) {
      this.nhom = Array.from({ length: k }, () => []);
      for (let i = 0; i < V.length; i++) this.nhom[gan(V[i])].push(i);
      if (r < vong - 1) this.nhom.forEach((L, i) => { if (L.length) { const c = this.tam[i].fill(0); for (const j of L) for (let d = 0; d < c.length; d++) c[d] += V[j][d] / L.length } });
    }
  }
  tim(u, n, xem) {
    const c = this.tam.map((t, i) => [nhan(u, t), i]).sort((a, b) => b[0] - a[0]).slice(0, xem).flatMap(x => this.nhom[x[1]]);
    this.daXem = c.length; return c.map(i => [nhan(u, this.V[i]), i]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]);
  }
}

if (import.meta.main) {
  const m = new MoHinh(4, .1);
  for (let i = 0; i < 3000; i++) { m.hoc('Lan', i % 2 ? 'mèo ' + i % 5 : 'xe ' + i % 5, i % 2); m.hoc('Minh', i % 2 ? 'mèo ' + i % 5 : 'xe ' + i % 5, 1 - i % 2) }
  console.log('Lan với mèo:', m.doan('Lan', 'mèo 1').toFixed(2), '| Lan với xe:', m.doan('Lan', 'xe 2').toFixed(2), '| Minh với xe:', m.doan('Minh', 'xe 2').toFixed(2));
}

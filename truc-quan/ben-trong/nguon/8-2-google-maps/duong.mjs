// Lõi của bài 8.2: tìm đường trên đồ thị. ke[u] là danh sách [đỉnh kề, giây]. Đường hai chiều như nhau cho gọn.

// Hàng đợi ưu tiên: lấy ra số nhỏ nhất
export class Dong {
  constructor() { this.k = []; this.v = [] }
  get co() { return this.k.length }
  them(k, v) { const K = this.k, V = this.v; let i = K.length; K.push(k); V.push(v); while (i) { const p = (i - 1) >> 1; if (K[p] <= k) break; K[i] = K[p]; V[i] = V[p]; i = p } K[i] = k; V[i] = v }
  lay() { const K = this.k, V = this.v, r = [K[0], V[0]], k = K.pop(), v = V.pop(), n = K.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && K[c + 1] < K[c]) c++; if (K[c] >= k) break; K[i] = K[c]; V[i] = V[c]; i = c } K[i] = k; V[i] = v } return r }
}

// 1. Dijkstra: lan ra như giọt mực, tới đích thì dừng. doan(u) là lời đoán còn bao xa: có nó thì thành A*.
export function dijkstra(ke, s, t, doan = () => 0) {
  const d = new Map([[s, 0]]), xong = new Set(), h = new Dong(); h.them(doan(s), s);
  while (h.co) { const [, u] = h.lay(); if (xong.has(u)) continue; xong.add(u); if (u === t) break; const du = d.get(u); for (const [v, w] of ke[u]) { const n = du + w; if (n < (d.get(v) ?? Infinity)) { d.set(v, n); h.them(n + doan(v), v) } } }
  return { giay: d.get(t) ?? Infinity, xem: xong.size };
}

// 2. Hai đầu cùng lan, mỗi bên chỉ đi trên ke đã cho. len = true: chỉ được đi lên bậc cao hơn (lối tắt).
export function haiDau(ke, s, t, len = false) {
  const d = [new Map([[s, 0]]), new Map([[t, 0]])], xong = [new Set(), new Set()], h = [new Dong(), new Dong()]; h[0].them(0, s); h[1].them(0, t); let tot = s === t ? 0 : Infinity;
  for (;;) { const a = h[0].co ? h[0].k[0] : Infinity, b = h[1].co ? h[1].k[0] : Infinity; if (len ? Math.min(a, b) >= tot : a + b >= tot) break; if (a === Infinity && b === Infinity) break; const i = a <= b ? 0 : 1, [, u] = h[i].lay(); if (xong[i].has(u)) continue; xong[i].add(u); const du = d[i].get(u); tot = Math.min(tot, du + (d[1 - i].get(u) ?? Infinity));
    for (const [v, w] of ke[u]) { const n = du + w; if (n < (d[i].get(v) ?? Infinity)) { d[i].set(v, n); h[i].them(n, v); tot = Math.min(tot, n + (d[1 - i].get(v) ?? Infinity)) } } }
  return { giay: tot, xem: xong[0].size + xong[1].size };
}

// 3. Lối tắt: bỏ dần từng ngã tư, từ ít quan trọng tới quan trọng. Bỏ v mà làm đường u-v-w dài ra thì nối thẳng u với w.
// Một phần nhỏ quan trọng nhất thì giữ nguyên làm lõi, vì bỏ chúng tốn rất nhiều lối tắt.
export function loiTat(ke, loi = .02) {
  const N = ke.length, G = ke.map(l => new Map(l)), len = ke.map(() => []), sau = new Uint16Array(N), h = new Dong(); let them = 0;
  const vongKhac = (u, w, v, han) => { const d = new Map([[u, 0]]), q = new Dong(); q.them(0, u); for (let n = 0; q.co && n < 60; n++) { const [k, x] = q.lay(); if (k > han) return false; if (x === w) return true; if (k > d.get(x)) continue; for (const [y, c] of G[x]) if (y !== v && k + c <= han && k + c < (d.get(y) ?? Infinity)) { d.set(y, k + c); q.them(k + c, y) } } return false };
  const thu = v => { const L = [...G[v]], ra = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const c = L[i][1] + L[j][1]; if (!vongKhac(L[i][0], L[j][0], v, c)) ra.push([L[i][0], L[j][0], c]) } return ra }, diem = v => 2 * thu(v).length - G[v].size + sau[v];
  for (let v = 0; v < N; v++) h.them(diem(v), v); const bo = new Uint8Array(N); let con = N;
  while (con > N * loi) { const [, v] = h.lay(); const m = diem(v); if (h.co && m > h.k[0]) { h.them(m, v); continue } const t = thu(v); bo[v] = 1; con--; len[v] = [...G[v]]; for (const [u] of G[v]) { G[u].delete(v); sau[u] = Math.max(sau[u], sau[v] + 1) } for (const [a, b, c] of t) if (c < (G[a].get(b) ?? Infinity)) { G[a].set(b, c); G[b].set(a, c); them++ } }
  for (let v = 0; v < N; v++) if (!bo[v]) len[v] = [...G[v]];
  return { len, them };
}

// 4. Tách tĩnh và động. Cắt bản đồ thành vùng một lần. Đổi giờ kẹt xe thì chỉ tính lại bảng đi xuyên vùng nào có đổi.
export class HaiLop {
  constructor(n, vung) { this.n = n; this.g = vung; this.m = n / vung; this.mep = Array.from({ length: this.m ** 2 }, () => []); for (let u = 0; u < n * n; u++) { const x = u % n, y = (u - x) / n, a = x % vung, b = y % vung; if ((a === 0 && x) || (a === vung - 1 && x < n - 1) || (b === 0 && y) || (b === vung - 1 && y < n - 1)) this.mep[this.cua(u)].push(u) } this.tat = [] }
  cua(u) { const x = u % this.n, y = (u - x) / this.n; return Math.floor(y / this.g) * this.m + Math.floor(x / this.g) }
  tinh(ke, c) { const g = this.g, n = this.n, x0 = (c % this.m) * g, y0 = Math.floor(c / this.m) * g, d = new Float64Array(g * g), L = u => { const x = u % n - x0, y = (u - u % n) / n - y0; return x < 0 || y < 0 || x >= g || y >= g ? -1 : y * g + x }; for (const s of this.mep[c]) { d.fill(Infinity); d[L(s)] = 0; const h = new Dong(); h.them(0, s); while (h.co) { const [k, u] = h.lay(); if (k > d[L(u)]) continue; for (const [v, w] of ke[u]) { const i = L(v); if (i >= 0 && k + w < d[i]) { d[i] = k + w; h.them(k + w, v) } } } this.tat[s] = [...this.mep[c].filter(t => t !== s).map(t => [t, d[L(t)]]), ...ke[s].filter(([v]) => L(v) < 0)] } }
  hoi(ke, s, t) { const a = this.cua(s), b = this.cua(t), K = new Proxy([], { get: (_, u) => { u = +u; const c = this.cua(u); return c === a || c === b ? ke[u] : this.tat[u] } }); return haiDau(K, s, t) }
}

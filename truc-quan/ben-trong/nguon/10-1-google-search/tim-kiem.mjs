// Lõi của một máy tìm kiếm, viết lại cho gọn: index ngược, nén danh sách, PageRank, tìm.
//   node tim-kiem.mjs   chạy thử một ví dụ nhỏ

export const tach = chu => chu.toLowerCase().match(/[\p{L}\d]+/gu) ?? [];

// Nén: danh sách mã trang đã xếp tăng dần thì chỉ ghi khoảng cách, mỗi 7 bit một byte
export function nen(ds) {
  const b = []; let truoc = 0;
  for (const d of ds) { let k = d - truoc; truoc = d; while (k > 127) { b.push(k & 127 | 128); k >>>= 7 } b.push(k) }
  return Uint8Array.from(b);
}
export function gian(b) {
  const ds = []; let d = 0, k = 0, dich = 0;
  for (const x of b) { k |= (x & 127) << dich; if (x & 128) dich += 7; else { ds.push(d += k); k = dich = 0 } }
  return ds;
}

// Trang nào có mặt trong cả hai danh sách: hai ngón tay cùng trượt
export function giao(a, b) {
  const r = []; let i = 0, j = 0;
  while (i < a.length && j < b.length) a[i] === b[j] ? (r.push(a[i]), i++, j++) : a[i] < b[j] ? i++ : j++;
  return r;
}

// PageRank: một người bấm link ngẫu nhiên, thỉnh thoảng chán thì nhảy tới trang bất kỳ
export function pagerank(link, { d = .85, vong = 50 } = {}) {
  const n = link.length; let r = new Float64Array(n).fill(1 / n);
  for (let v = 0; v < vong; v++) {
    const m = new Float64Array(n); let cut = 0;                     // cut: điểm của trang không có link ra
    for (let i = 0; i < n; i++) { const L = link[i]; if (!L.length) cut += r[i]; else for (const j of L) m[j] += r[i] / L.length }
    let lech = 0;
    for (let i = 0; i < n; i++) { m[i] = (1 - d) / n + d * (m[i] + cut / n); lech += Math.abs(m[i] - r[i]) }
    r = m; if (lech < 1e-6) break;
  }
  return r;
}

export class ChiMuc {
  tu = new Map(); dai = new Map();                                  // từ -> Map(mã trang -> số lần), độ dài trang
  them(id, chu) {
    this.bot(id); const L = tach(chu); this.dai.set(id, [L.length, new Set(L)]);
    for (const t of L) { const m = this.tu.get(t) ?? this.tu.set(t, new Map()).get(t); m.set(id, (m.get(id) ?? 0) + 1) }
  }
  bot(id) { for (const t of this.dai.get(id)?.[1] ?? []) this.tu.get(t).delete(id); this.dai.delete(id) }
  tim(cau, hang = null, n = 10) {
    const M = tach(cau).map(t => this.tu.get(t) ?? new Map()).sort((a, b) => a.size - b.size), N = this.dai.size;
    const ra = [];
    for (const id of M[0].keys()) {                                 // bắt đầu từ từ hiếm nhất
      if (!M.every(m => m.has(id))) continue;
      let d = 0;
      for (const m of M) { const f = m.get(id); d += Math.log(1 + N / m.size) * f / (f + 1.5) }   // lặp lại nhiều thì lợi ít dần
      ra.push([id, hang ? d * Math.log(1 + hang[id] * hang.length) : d]);
    }
    return ra.sort((a, b) => b[1] - a[1]).slice(0, n);
  }
}

if (import.meta.main) {
  const trang = ['mèo ngủ trên ghế', 'mèo mèo mèo mèo mua mèo giá rẻ', 'chó đuổi mèo', 'cách nuôi mèo con'], link = [[3], [0], [3], [0]];
  const c = new ChiMuc(); trang.forEach((t, i) => c.them(i, t)); const r = pagerank(link);
  console.log('chỉ đếm từ:', c.tim('mèo').map(x => x[0]).join(' '), '| thêm PageRank:', c.tim('mèo', r).map(x => x[0]).join(' '));
  console.log(nen([3, 7, 1000]).length, 'byte,', gian(nen([3, 7, 1000])).join(' '), '|', giao([1, 3, 5, 9], [3, 4, 9]).join(' '));
}

// bao.js: mô phỏng 30.000 client nối lại sau khi gateway khởi động lại.   node bao.js <chế độ>
const N = 30000, C = 1000, HET_GIO = 5, TU_CHOI = 0.000025;   // C bắt tay/giây; TU_CHOI: CPU của một lần từ chối (giây, tính trên cả 4 core)
const CHE_DO = {
  ngay:    { rai: 0,  backoff: false, cua: 0 },     // rớt là nối ngay, hỏng thì 1 giây sau thử lại
  backoff: { rai: 0,  backoff: true,  cua: 0 },     // thêm exponential backoff + full jitter
  rai:     { rai: 60, backoff: true,  cua: 0 },     // thêm: lần nối ĐẦU TIÊN cũng chờ random(0, 60 s)
  cua:     { rai: 0,  backoff: false, cua: 1000 },  // chỉ sửa server: tối đa 1.000 bắt tay đang chờ
  cua2000: { rai: 0,  backoff: false, cua: 2000 },  // trần gấp đôi: xem nó hỏng thế nào
  cahai:   { rai: 60, backoff: true,  cua: 1000 },
};
function chay(ten) {
  const o = CHE_DO[ten];
  let seed = 1;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const heap = [];
  const push = e => { let i = heap.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].t <= e.t) break; heap[i] = heap[p]; i = p; } heap[i] = e; };
  const pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].t < heap[c].t) c++; if (l.t <= heap[c].t) break; heap[i] = heap[c]; i = c; } heap[i] = l; } return top; };
  const dong = [], o10 = t => (dong[Math.floor(t / 10)] ||= { thu: 0, xong: 0, phi: 0, tu_choi: 0, cho: 0 });
  // free: lúc server làm xong việc cuối hàng, CHƯA tính việc từ chối. tre: CPU đã mất cho từ chối, đẩy lùi mọi việc đang chờ
  let free = 0, tre = 0, cho_bat_tay = 0, xong = 0, t_het = null;
  for (let i = 0; i < N; i++) push({ t: rnd() * o.rai, n: 0 });
  const hong = (t, n) => push({ t: t + (o.backoff ? rnd() * Math.min(30, 2 ** n) : 1), n: n + 1 });
  while (heap.length) {
    const e = pop(), { t, n } = e; if (t >= 120) break;
    if (e.base !== undefined) {                     // tới hạn làm xong một bắt tay
      if (e.base + tre > t + 1e-9) { push({ ...e, t: e.base + tre }); continue; }   // bị việc từ chối đẩy lùi
      cho_bat_tay--;
      o10(e.den).cho = Math.max(o10(e.den).cho, t - e.den);
      if (t - e.den <= HET_GIO) { o10(t).xong++; if (++xong === N) t_het = t; }
      else { o10(t).phi++; if (!e.bo) hong(t, n); }
      continue;
    }
    const r = o10(t); r.thu++;
    if (o.cua && cho_bat_tay >= o.cua) { r.tu_choi++; tre += TU_CHOI; hong(t, n); continue; }
    free = Math.max(free, t - tre) + 1 / C;
    cho_bat_tay++;
    r.cho = Math.max(r.cho, free + tre - t);
    const bo = free + tre - t > HET_GIO;            // chắc chắn trễ: client bỏ đi ở giây thứ 5
    if (bo) hong(t + HET_GIO, n);
    push({ t: free + tre, base: free, den: t, n, bo });
  }
  return { dong: Array.from({ length: 12 }, (_, i) => dong[i] || { thu: 0, xong: 0, phi: 0, tu_choi: 0, cho: 0 }), xong, t_het };
}
if (typeof module !== "undefined") module.exports = chay;
if (typeof require !== "undefined" && require.main === module) {
  const ten = process.argv[2] || "ngay", S = chay(ten), c = (v, w) => String(v).padStart(w);
  console.log(`che_do=${ten}\ngiay        thu_noi   noi_xong   lam_phi   tu_choi   cho_lau_nhat`);
  let tong = 0;
  S.dong.forEach((r, i) => { tong += r.xong; console.log(`${c(i * 10, 3)}-${String(i * 10 + 10).padEnd(3)}  ${c(r.thu, 9)}  ${c(r.xong, 9)}  ${c(r.phi, 8)}  ${c(r.tu_choi, 8)}   ${c(r.cho.toFixed(1) + " s", 8)}   da_noi=${tong}`); });
  console.log(`sau 120 s: ${S.xong}/${N}` + (S.t_het ? `, xong hết ở giây ${S.t_het.toFixed(0)}` : ""));
}

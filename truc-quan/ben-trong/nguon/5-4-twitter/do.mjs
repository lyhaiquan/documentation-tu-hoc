import { Snowflake, Hop, tron, catKhuc, pheu } from './dong.mjs';
let hat = 7; const rnd = () => { let t = hat = (hat + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const so = (x, k = 0) => x.toLocaleString('vi-VN', { minimumFractionDigits: k, maximumFractionDigits: k });
const pt = (a, b) => so(100 * a / b, 1) + '%', ms = () => Number(process.hrtime.bigint()) / 1e6;
const pv = (a, p) => { a = Float64Array.from(a).sort(); return a[Math.min(a.length - 1, Math.floor(a.length * p))] };
// người theo dõi lệch kiểu Pareto: đa số vài chục, số rất ít hàng chục triệu
const theoDoi = (tran = 3e7) => Math.min(tran, Math.floor(18 * (1 - rnd()) ** (-1 / 1.16)));

const phep = {
  gop() {
    const NGUOI = 100000, theo = 200, TIN = 2000000;
    const cua = Array.from({ length: NGUOI }, () => []); for (let i = 1; i <= TIN; i++) cua[Math.floor(rnd() * NGUOI)].unshift(i);
    console.log(`${so(NGUOI)} người, ${so(TIN)} tin, mỗi người theo dõi ${theo} người. Đọc 20 tin mới nhất, tất cả đã nằm sẵn trong RAM:`);
    const ban = Array.from({ length: 2000 }, () => Array.from({ length: theo }, () => Math.floor(rnd() * NGUOI)));
    for (const b of ban.slice(0, 300)) tron(b.map(x => cua[x]));
    let t = ms(); for (const b of ban) tron(b.map(x => cua[x])); const g = (ms() - t) / ban.length * 1000;
    const hop = ban.map(() => { const h = new Hop(); for (let i = 1; i <= 800; i++) h.them(BigInt(i)); return h });
    for (let k = 0; k < 50; k++) for (const h of hop) h.doc();
    t = ms(); for (let k = 0; k < 20; k++) for (const h of hop) h.doc(); const d = (ms() - t) / hop.length / 20 * 1000;
    console.log(`  gộp lúc đọc: ${so(g, 1)} micro giây mỗi lần, mở ${theo} danh sách`);
    console.log(`  hộp chép sẵn: ${so(d, 2)} micro giây mỗi lần, mở 1 danh sách, nhanh hơn ${so(g / d)} lần`);
    console.log(`  tính ra với 300.000 lần đọc mỗi giây: ${so(3e5 * theo)} danh sách phải mở mỗi giây, so với 300.000`);
    console.log(`  phía ghi: 4.600 tin mỗi giây x 75 người theo dõi = ${so(4600 * 75)} lần chép mỗi giây`);
  },
  doi() {
    // dàn máy phát chép được SUC mã mỗi giây; tin thường tới đều, giây thứ 10 một ngôi sao đăng tin
    const SUC = 1000000, SAO = 3e7;
    console.log(`Dàn máy phát chép được ${so(SUC)} mã mỗi giây. Tin thường tới 3.000 mỗi giây. Giây thứ 10, một người có ${so(SAO)} người theo dõi đăng tin:`);
    const den = []; for (let i = 0; i < 3000 * 60; i++) den.push([i / 3000, 1 + Math.floor(-Math.log(1 - rnd()) * 74), 0]);
    console.log(`  làm ngay trong lúc bấm Đăng: ngôi sao nhìn vòng xoay ${so(SAO / SUC)} giây, kể cả khi cả dàn chỉ lo cho một người`);
    { const ds = [...den, [10, SAO, 1]].sort((a, b) => a[0] - b[0]); let ranh = 0, tre = [], sao = 0;
      for (const [t, n, s] of ds) { ranh = Math.max(ranh, t) + n / SUC; if (s) sao = ranh - t; else if (t >= 10) tre.push(ranh - t) }
      console.log(`  một hàng đợi, xong tin này mới tới tin kia: tin thường chờ P50 ${so(pv(tre, .5), 1)} giây, P99 ${so(pv(tre, .99), 1)} giây; ngôi sao ${so(sao)} giây`); }
    { // cắt khúc, hai hàng thay phiên nhau
      const khuc = catKhuc(SAO, 1000); let t = 0, i = 0, k = 0, tre = [], sao = 0;
      const SAU = [...den]; let phan = 0;                                 // mỗi bên được chia phần bằng nhau, tính theo số mã
      while (i < SAU.length || k < khuc.length) {
        const coT = i < SAU.length && SAU[i][0] <= t, coS = k < khuc.length && t >= 10;
        if (coT && (phan <= 0 || !coS)) { const [d, n] = SAU[i++]; t += n / SUC; phan += n; if (d >= 10) tre.push(t - d) }
        else if (coS) { phan = Math.max(-1000, Math.min(0, phan - khuc[k])); if (phan > 0) phan = 0; t += khuc[k++] / SUC; if (k === khuc.length) sao = t - 10 }
        else { t = Math.min(i < SAU.length ? SAU[i][0] : 1e9, k < khuc.length ? 10 : 1e9) }
      }
      console.log(`  cắt thành ${so(khuc.length)} khúc, chia đôi sức với tin thường: tin thường chờ P50 ${so(pv(tre, .5) * 1000, 1)} ms, P99 ${so(pv(tre, .99) * 1000, 1)} ms; ngôi sao ${so(sao)} giây`); }
  },
  hop() {
    const N = 2000, M = 800, chu = 'Hôm nay trời đẹp quá, ai đi cà phê không? ';
    console.log(`${so(N)} hộp, mỗi hộp ${M} tin. Đo RAM thật của Node:`);
    const ram = f => { globalThis.gc?.(); const a = process.memoryUsage(), x = f(); globalThis.gc?.(); const b = process.memoryUsage(); return [b.heapUsed + b.arrayBuffers - a.heapUsed - a.arrayBuffers, x] };
    const [a] = ram(() => Array.from({ length: N }, (_, i) => Array.from({ length: M }, (_, j) => Buffer.from(JSON.stringify({ id: String(i * M + j), ai: 'nguoi' + j, chu: chu + j, luc: j, thich: j, dang_lai: 0, anh: 'https://vi.du/a/' + j + '.jpg' })))));
    const [b] = ram(() => Array.from({ length: N }, () => new Hop(M)));
    console.log(`  chép cả tin: ${so(a / N / 1024, 1)} KB mỗi hộp`); console.log(`  chỉ chép mã: ${so(b / N / 1024, 1)} KB mỗi hộp, nhỏ hơn ${so(a / b)} lần`);
    console.log(`  nhân cho 150 triệu người, mỗi hộp ba bản: ${so(a / N * 150e6 * 3 / 1e12)} TB so với ${so(b / N * 150e6 * 3 / 1e12, 1)} TB`);
  },
  ngu() {
    const N = 400000, vao = new Float64Array(N);                       // số ngày kể từ lần mở cuối, đa số đã bỏ app
    for (let i = 0; i < N; i++) vao[i] = rnd() < .3 ? rnd() * 7 : rnd() < .2 ? 7 + rnd() * 23 : 30 + rnd() * 1500;
    console.log(`${so(N)} tài khoản giả, 30% mở app trong tuần, một số mở trong tháng, còn lại đã bỏ. 20.000 tin, mỗi tin tới 75 người:`);
    const dem = han => { let g = 0, phi = 0; for (let i = 0; i < 20000 * 75; i++) { const d = vao[Math.floor(rnd() * N)]; if (d <= han) { g++; if (d > 7) phi++ } } return [g, phi] };
    for (const [ten, h] of [['giữ hộp cho mọi tài khoản', 1e9], ['chỉ giữ hộp cho người mở app trong 30 ngày', 30]]) { const [g, p] = dem(h); const co = vao.reduce((s, d) => s + (d <= h), 0); console.log(`  ${ten}: ${so(g)} lần chép, ${pt(p, g)} vào hộp không ai mở trong tuần, ${so(co)} hộp nằm trong RAM`) }
  },
  sao() {
    const N = 2000000, nd = Array.from({ length: N }, () => theoDoi()); const dang = nd.map(f => Math.min(50, .2 + Math.log10(f + 1) * .8));
    let tong = 0; for (let i = 0; i < N; i++) tong += nd[i] * dang[i];
    console.log(`${so(N)} người đăng giả, số người theo dõi lệch mạnh: trung vị ${so(pv(nd, .5))}, lớn nhất ${so(nd.reduce((a, b) => Math.max(a, b)))}. Tổng số lần chép mỗi ngày:`);
    console.log(`  chép cho tất cả: ${so(tong / 1e6)} triệu lần`);
    for (const ng of [1e6, 1e5, 1e4]) { let g = 0, s = 0; for (let i = 0; i < N; i++) if (nd[i] >= ng) { s++ } else g += nd[i] * dang[i]; console.log(`  không chép cho ai có từ ${so(ng)} người theo dõi: còn ${so(g / 1e6)} triệu lần (${pt(g, tong)}), để riêng ${so(s)} người (${so(100 * s / N, 3)}%)`) }
    const h = new Hop(); for (let i = 1; i <= 800; i++) h.them(BigInt(i * 7));
    for (const k of [5, 20, 100]) { const ds = Array.from({ length: k }, () => Array.from({ length: 20 }, () => BigInt(Math.floor(rnd() * 5600))).sort((a, b) => a < b ? 1 : -1)); for (let i = 0; i < 3000; i++) tron([h.doc(), ...ds]); const t = ms(); for (let i = 0; i < 3000; i++) tron([h.doc(), ...ds]); console.log(`  lúc đọc, trộn thêm ${k} ngôi sao: ${so((ms() - t) / 3000 * 1000, 1)} micro giây`) }
  },
  maso() {
    const N = 2000000, s = new Snowflake(5); for (let i = 0; i < 2e5; i++) s.tao(); const t = ms(); let truoc = 0n, sai = 0; for (let i = 0; i < N; i++) { const m = s.tao(); if (m <= truoc) sai++; truoc = m }
    const g = ms() - t; console.log(`Một máy Snowflake: ${so(N)} mã trong ${so(g)} ms, ${so(N / g / 1000, 1)} triệu mã mỗi giây, ${sai} mã sai thứ tự`);
    console.log(`  trần theo thiết kế: 4.096 mã mỗi ms mỗi máy, 1.024 máy`);
    console.log(`  xin mã từ một database, mỗi lần đi về 1 ms, làm lần lượt: 1.000 mã mỗi giây`);
    const gio = 1767225600000, M = [0, 1, 2, 3].map(i => { const lech = i * 3; let g = gio; return { lech, buoc: x => g = x, s: new Snowflake(i, undefined, () => g + lech) } }), ra = [];
    for (let i = 0; i < 200000; i++) { const m = M[Math.floor(rnd() * 4)]; m.buoc(gio + Math.floor(i / 10)); ra.push([i, m.s.tao()]) }
    const xep = [...ra].sort((a, b) => a[1] < b[1] ? -1 : 1); let xa = 0, lech = 0; xep.forEach(([i], j) => { if (i !== j) lech++; xa = Math.max(xa, Math.abs(Math.floor(i / 10) - Math.floor(ra[j][0] / 10))) });
    console.log(`  4 máy, đồng hồ lệch nhau tối đa 9 ms, 10 tin mỗi ms: xếp theo mã thì ${pt(lech, ra.length)} tin nằm lệch chỗ, nhưng xa nhất chỉ ${xa} ms`);
    let hong = 0; for (const [, m] of ra) if (BigInt(Number(m)) !== m) hong++; const vd = ra.find(([, m]) => BigInt(Number(m)) !== m)[1];
    console.log(`  đọc mã bằng kiểu số của JavaScript: ${pt(hong, ra.length)} mã bị sai. Ví dụ ${vd} thành ${BigInt(Number(vd))}`);
    try { let g = 1000; const x = new Snowflake(1, 0, () => g); x.tao(); g = 990; x.tao() } catch (e) { console.log(`  chỉnh đồng hồ lùi 10 ms: ${e.message}`) }
  },
  trang() {
    let trungV = 0, sotC = 0, trungC = 0, xem = 0; const V = 3000;
    for (let v = 0; v < V; v++) { const ds = []; let id = 0; for (; id < 400; id++) ds.unshift(id); const thay = new Set(); let conTro = 1e9; const thayC = new Set();
      for (let tr = 0; tr < 5; tr++) { for (const x of ds.slice(tr * 20, tr * 20 + 20)) { xem++; if (thay.has(x)) trungV++; thay.add(x) } const c = ds.filter(x => x < conTro).slice(0, 20); for (const x of c) { if (thayC.has(x)) trungC++; thayC.add(x) } conTro = c.at(-1); const moi = Math.floor(rnd() * 13); for (let k = 0; k < moi; k++) ds.unshift(id++) }
      const mx = Math.max(...thayC), mn = Math.min(...thayC); for (let x = mn; x <= mx; x++) if (!thayC.has(x)) sotC++; }
    console.log(`${so(V)} người cuộn 5 trang, mỗi trang 20 tin. Giữa hai trang có 0 tới 12 tin mới chen vào đầu:`);
    console.log(`  "bỏ qua 20 tin, lấy 20 tin tiếp": ${pt(trungV, xem)} số tin hiện ra là tin đã thấy`); console.log(`  "lấy 20 tin cũ hơn tin này": ${trungC} tin trùng, ${sotC} tin sót`);
  },
  xoa() {
    const F = 3e7, SUC = 1e6;
    console.log(`Xóa một tin đã chép vào ${so(F)} hộp:`); console.log(`  đi gỡ từng hộp: ${so(F)} lần ghi, ${so(F / SUC)} giây với dàn chép 1 triệu mã mỗi giây. Trong lúc đó vẫn có người đọc thấy`);
    const N = 200000, xoa = new Set(); for (let i = 0; i < N * .03; i++) xoa.add(Math.floor(rnd() * N)); const nguoiChan = new Set(Array.from({ length: 50 }, () => Math.floor(rnd() * 5000)));
    let du = [], thieu = { 20: 0, 25: 0, 30: 0 }, L = 50000; for (let k = 0; k < L; k++) for (const lay of [20, 25, 30]) { let con = 0; for (let i = 0; i < lay; i++) { const t = Math.floor(rnd() * N); if (!xoa.has(t) && !nguoiChan.has(t % 5000)) con++ } if (con < 20) thieu[lay]++ }
    console.log(`  xóa bản gốc, lúc đọc thì lọc: 1 lần ghi`); console.log(`  ${so(L)} lần đọc, 3% tin đã xóa và 1% người đăng bị chặn. Muốn hiện đủ 20 tin:`);
    for (const l of [20, 25, 30]) console.log(`    lấy ${l} mã từ hộp: ${pt(thieu[l], L)} số lần bị thiếu, phải lấy thêm`);
  },
  hang() {
    const L = 400, UV = 1500; const gau = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2832 * rnd());
    const bo = Array.from({ length: L }, () => Array.from({ length: UV }, (_, i) => { const that = gau(); return { that, nhe: that + gau() * .8, luc: i } }));
    const diem = ds => ds.reduce((s, t) => s + t.that, 0); let dinh = 0, kq = { luc: 0, nhe: 0 }, ph = {};
    console.log(`${UV} tin ứng viên cho một lần mở app, chọn 20. Mô hình nặng chấm đúng, tốn 1 đơn vị. Mô hình nhẹ chấm lệch, tốn 0,01 đơn vị:`);
    for (const b of bo) { dinh += diem([...b].sort((a, c) => c.that - a.that).slice(0, 20)); kq.luc += diem(b.slice(0, 20)); kq.nhe += diem([...b].sort((a, c) => c.nhe - a.nhe).slice(0, 20)); for (const g of [50, 150, 400]) ph[g] = (ph[g] || 0) + diem(pheu(b, t => t.nhe, t => t.that, g, 20)) }
    console.log(`  mới nhất trước: được ${pt(Math.max(0, kq.luc), dinh)} độ hợp ý, tốn 0`); console.log(`  nặng cho tất cả: 100%, tốn ${so(UV)} đơn vị`); console.log(`  chỉ nhẹ: ${pt(kq.nhe, dinh)}, tốn ${so(UV * .01)}`);
    for (const g in ph) console.log(`  nhẹ giữ lại ${g}, nặng chọn 20: ${pt(ph[g], dinh)}, tốn ${so(UV * .01 + +g)}`);
  }
};
const ten = process.argv[2]; if (phep[ten]) phep[ten](); else console.log('node do.mjs ' + Object.keys(phep).join('|'));

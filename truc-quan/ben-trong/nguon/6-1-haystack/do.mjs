import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import zlib from 'node:zlib';
import { Kho, ChiMuc, maHoa, dungLai } from './kho.mjs';
let hat = 3; const rnd = () => { let t = hat = (hat + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const so = (x, k = 0) => x.toLocaleString('vi-VN', { minimumFractionDigits: k, maximumFractionDigits: k }), pt = (a, b, k = 1) => so(100 * a / b, k) + '%', ms = () => Number(process.hrtime.bigint()) / 1e6;
const tam = () => fs.mkdtempSync(path.join(os.tmpdir(), 'haystack-')), MB = 1048576;
const anh = n => { const b = Buffer.allocUnsafe(n); b.fill(Math.floor(rnd() * 256)); return b };

const phep = {
  motfile() {
    const d = tam(), N = 40000, co = 8000, a = anh(co); let t = ms(); for (let i = 0; i < N; i++) fs.writeFileSync(`${d}/${i}.jpg`, a); const g1 = ms() - t; const k = new Kho(d + '/tap', N); t = ms(); for (let i = 1; i <= N; i++) k.ghi(i, 0, 7, a); const g2 = ms() - t;
    const thu = Array.from({ length: N }, () => 1 + Math.floor(rnd() * N)); t = ms(); for (const i of thu) { const f = fs.openSync(`${d}/${i - 1}.jpg`); const b = Buffer.allocUnsafe(fs.fstatSync(f).size); fs.readSync(f, b); fs.closeSync(f) } const d1 = ms() - t; t = ms(); for (const i of thu) k.doc(i, 0, 7); const d2 = ms() - t;
    console.log(`${so(N)} ảnh ${so(co)} byte, file thật trên đĩa ext4, hệ điều hành đã nhớ sẵn trong RAM:`); console.log(`  mỗi ảnh một file: ghi ${so(g1)} ms, đọc ${so(d1)} ms, mỗi lần đọc là 4 lệnh gọi hệ thống`); console.log(`  gộp một file lớn: ghi ${so(g2)} ms, đọc ${so(d2)} ms (kể cả tính mã kiểm tra), 1 lệnh gọi hệ thống`); fs.rmSync(d, { recursive: true });
    console.log(`Khi RAM không đủ nhớ mục lục, tính số lần đĩa phải quay cho một ảnh (thư mục, inode, rồi dữ liệu):`); for (const p of [0, .1, .5, .9]) { let n = 0; for (let i = 0; i < 1e5; i++) n += 1 + (rnd() > p) + (rnd() > p); console.log(`  nhớ được ${so(p * 100)}% mục lục: ${so(n / 1e5, 1)} lần`) } console.log(`  ổ quay 7.200 vòng làm được chừng 100 lần mỗi giây: 33 ảnh, so với 100 ảnh nếu chỉ cần một lần`);
  },
  ram() {
    const N = 300000; const ram = f => { globalThis.gc?.(); const a = process.memoryUsage(), x = f(); globalThis.gc?.(); const b = process.memoryUsage(); return [b.heapUsed + b.arrayBuffers - a.heapUsed - a.arrayBuffers, x] };
    const [a, m] = ram(() => { const m = new Map(); for (let i = 0; i < N; i++) for (let l = 0; l < 4; l++) m.set(`/vol7/${i}_${'nast'[l]}.jpg`, { vt: i * 1e4 + l, co: 8000 + l, xoa: false }); return m }); const [b, c] = ram(() => { const c = new ChiMuc(N); for (let i = 1; i <= N; i++) for (let l = 0; l < 4; l++) c.dat(i, l, i * 64 + l * 8, 8000); return c });
    console.log(`Mục lục cho ${so(m.size)} ảnh (${so(N)} ảnh gốc, 4 cỡ). Đo RAM thật:`); console.log(`  bảng thường, khóa là tên file: ${so(a / m.size)} byte mỗi ảnh`); console.log(`  bảng gói chặt: ${so(b / m.size, 1)} byte mỗi ảnh`); console.log(`  nhân cho một tỷ ảnh: ${so(a / m.size)} GB so với ${so(b / m.size)} GB. Inode của XFS trong Linux là 536 byte mỗi file`); if (!c.tim(5, 2)) throw 1;
  },
  molai() {
    const d = tam(), N = 100000, k = new Kho(d + '/tap', N / 4); for (let i = 0; i < N; i++) k.ghi(1 + (i >> 2), i & 3, 7, anh([500, 2000, 8000, 20000][i & 3])); const ghiCM = s => { const b = Buffer.alloc(s.length * 20); s.forEach(([m, l, v, c], i) => { b.writeDoubleLE(m, i * 20); b.writeUInt32LE(l, i * 20 + 8); b.writeUInt32LE(v / 8, i * 20 + 12); b.writeUInt32LE(c, i * 20 + 16) }); fs.writeFileSync(d + '/muc', b) }; ghiCM(k.so.slice(0, -50));
    let t = ms(); const buf = Buffer.allocUnsafe(4 * MB); let crc = 0; for (let v = 0; v < k.cuoi; v += buf.length) { const n = fs.readSync(k.f, buf, 0, buf.length, v); crc = zlib.crc32(buf.subarray(0, n), crc) } const g0 = ms() - t; t = ms(); let n = 0; const c1 = new ChiMuc(N / 4); k.quet((m, l, v, c, x) => { if (!x) c1.dat(m, l, v, c); n++ }); const g1 = ms() - t;
    t = ms(); const b = fs.readFileSync(d + '/muc'), c2 = new ChiMuc(N / 4); let cuoi = 8; for (let i = 0; i < b.length; i += 20) { const v = b.readUInt32LE(i + 12) * 8, c = b.readUInt32LE(i + 16); c2.dat(b.readDoubleLE(i), b.readUInt32LE(i + 8), v, c); cuoi = v + c } let mo = 0; const h = Buffer.alloc(32); for (let v = cuoi; v < k.cuoi;) { fs.readSync(k.f, h, 0, 32, v); const c = (32 + h.readUInt32LE(4) + 15) & ~7; c2.dat(h.readDoubleLE(8), h.readUInt32LE(16), v, c); v += c; mo++ } const g2 = ms() - t;
    console.log(`Tập ${so(k.cuoi / MB)} MB, ${so(n)} ảnh. Máy vừa bật, mục lục trong RAM trống trơn:`); console.log(`  đọc hết cả tập: ${so(g0)} ms`); console.log(`  nhảy qua từng ảnh, chỉ đọc phần đầu: ${so(g1)} ms, ${so(n)} lần đọc rải rác`); console.log(`  đọc file mục lục ${so(b.length / MB, 1)} MB rồi vá phần đuôi: ${so(g2)} ms, có ${mo} ảnh mồ côi chưa kịp vào mục lục`);
    let sai = 0; for (let i = 1; i <= N / 4; i++) for (let l = 0; l < 4; l++) if (c1.tim(i, l).vt !== c2.tim(i, l).vt) sai++; console.log(`  hai mục lục khác nhau ở ${sai} chỗ`); console.log(`  nhân lên một máy 9 TB, ổ đọc tuần tự 1 GB/giây: đọc hết mất ${so(9e12 / 1e9 / 3600, 1)} giờ, đọc mục lục mất ${so(9e12 / (k.cuoi / n) * 20 / 1e9)} giây`); fs.rmSync(d, { recursive: true });
  },
  don() {
    const d = tam(), N = 40000, k = new Kho(d + '/tap', N); for (let i = 1; i <= N; i++) k.ghi(i, 0, 7, anh(4000 + Math.floor(rnd() * 8000))); const truoc = k.cuoi; let t = ms(); for (let i = 1; i <= N; i++) if (rnd() < .25) k.xoa(i, 0); const gx = ms() - t; for (let i = 1; i <= N; i += 50) if (k.cm.tim(i, 0)) k.ghi(i, 0, 7, anh(6000));
    const giua = k.cuoi; t = ms(); const m = new Kho(d + '/moi', N); let bo = 0; k.quet((ma, l, v, c, x) => { const o = k.cm.tim(ma, l); if (x || !o || o.vt !== v) { bo++; return } const b = Buffer.allocUnsafe(c); fs.readSync(k.f, b, 0, c, v); fs.writeSync(m.f, b); m.cm.dat(ma, l, m.cuoi, c); m.cuoi += c }); const gd = ms() - t;
    console.log(`Tập ${so(truoc / MB)} MB, ${so(N)} ảnh. Xóa 25% và sửa 2%:`); console.log(`  xóa: bật một byte tại chỗ, ${so(gx)} ms cho tất cả, file không nhỏ đi byte nào, còn phình tới ${so(giua / MB)} MB vì ảnh sửa`); console.log(`  dọn: chép ảnh còn sống sang file mới, bỏ ${so(bo)} ảnh, còn ${so(m.cuoi / MB)} MB, ${so(gd)} ms`); let sai = 0; for (let i = 1; i <= N; i++) if (!!k.doc(i, 0, 7) !== !!m.doc(i, 0, 7)) sai++; console.log(`  đọc lại toàn bộ sau khi dọn: ${sai} ảnh khác`); fs.rmSync(d, { recursive: true });
  },
  bansao() {
    const TAP = 10000, MAY = 300, HONG = .04; console.log(`${so(TAP)} tập, ${MAY} máy, mỗi máy có ${HONG * 100}% khả năng chết hẳn trong một năm. Chép lại 9 TB qua cáp 1 Gbit mất ${so(9e12 * 8 / 1e9 / 3600)} giờ:`); const gio = 20 / 8760;
    for (const b of [1, 2, 3]) { let p = HONG * b; for (let i = 1; i < b; i++) p *= HONG * gio * (b - i); const n = p * TAP; console.log(`  ${b} bản: trung bình mất ${n >= 1 ? so(n) + ' tập mỗi năm' : n > 1e-3 ? 'một tập sau ' + so(1 / n, 1) + ' năm' : 'một tập sau ' + so(1 / n / 1000) + ' nghìn năm'}`) }
    const dem = f => { const t = new Float64Array(100); for (let i = 0; i < 1e6; i++) t[f(i)]++; return Math.max(...t) / 1e4 }; console.log(`  1 triệu ảnh vào 100 tập: danh bạ bốc ngẫu nhiên thì tập đầy nhất gấp ${so(dem(() => Math.floor(rnd() * 100)), 2)} lần trung bình`); console.log(`  chia theo người đăng, người đăng nhiều ít khác nhau: gấp ${so(dem(() => Math.floor((1 - rnd()) ** 3 * 100)), 1)} lần`);
  },
  che() {
    const NGAY = 365, tuoi = () => Math.min(NGAY * 4, (1 - rnd()) ** (-1 / .55) - 1), L = 1000000, GHI = 30; let moi = 0, cu = 0, trung = 0; const c = new Map(), SUC = 30000; let trat = 0;
    for (let i = 0; i < L; i++) { const t = tuoi(); if (t > GHI) { cu++; continue } moi++; const ma = Math.floor(t * 4000 + rnd() ** 3 * 400); if (c.has(ma)) { trung++; c.delete(ma) } else if (c.size >= SUC) c.delete(c.keys().next().value); c.set(ma, 1) }
    console.log(`${so(L)} lượt đọc ở máy lưu, ảnh càng mới càng được xem nhiều. Máy còn nhận ảnh mới giữ ảnh dưới ${GHI} ngày, chiếm 1 phần 10 số máy:`); console.log(`  ${pt(moi, L)} lượt đọc dồn vào nhóm máy đang phải ghi, mỗi máy gánh gấp ${so(moi / .1 / (cu / .9), 1)} lần máy chỉ đọc`); console.log(`  có cache đứng trước riêng nhóm này: trúng ${pt(trung, moi)}, còn gấp ${so((moi - trung) / .1 / (cu / .9), 1)} lần`);
  },
  doan() {
    const N = 1000000, THU = 1000000, bm = new Map(); for (let i = 0; i < N; i++) bm.set(i, Math.floor(rnd() * 2 ** 32)); let a = 0, b = 0; for (let i = 0; i < THU; i++) { const m = Math.floor(rnd() * N * 1.2); if (bm.has(m)) a++; if (bm.get(m) === Math.floor(rnd() * 2 ** 32)) b++ }
    console.log(`${so(N)} ảnh có mã tăng dần. Kẻ tò mò thử ${so(THU)} link:`); console.log(`  link chỉ có mã: mở được ${so(a)} ảnh`); console.log(`  link có thêm số bí mật 32 bit: mở được ${b} ảnh. Muốn mở một ảnh phải thử trung bình ${so(2 ** 31 / 1e9, 1)} tỷ lần`);
  },
  ma() {
    const C = MB, du = Array.from({ length: 10 }, () => { const k = new Uint8Array(C); for (let i = 0; i < C; i += 7) k[i] = rnd() * 256; return k }); maHoa(du); let t = ms(); const kt = maHoa(du); const g = ms() - t; const nho = du.map(k => k.slice(0, 16)), tat = [...nho, ...maHoa(nho)]; let thu = 0, hong = 0;
    for (let a = 0; a < 14; a++) for (let b = a + 1; b < 14; b++) for (let c = b + 1; c < 14; c++) for (let e = c + 1; e < 14; e++) { thu++; const con = new Map(); tat.forEach((k, i) => { if (![a, b, c, e].includes(i)) con.set(i, k) }); if (!dungLai(con).every((k, i) => Buffer.compare(Buffer.from(k), Buffer.from(nho[i])) === 0)) hong++ }
    console.log(`Cắt dữ liệu thành 10 khối, tính thêm 4 khối kiểm, để ở 14 máy. Mã hóa ${so(10)} MB mất ${so(g)} ms:`); console.log(`  thử mất 4 khối bất kỳ: ${so(thu)} cách, ${hong} cách không dựng lại được`); console.log(`Mỗi 1 TB ảnh phải chiếm bao nhiêu đĩa:`); console.log(`  Haystack, 3 bản, mỗi bản trên RAID-6 (1,2): ${so(3 * 1.2, 1)} TB`); console.log(`  10+4 ở hai nơi: ${so(1.4 * 2, 1)} TB`); console.log(`  10+4 ở hai nơi, mỗi nơi một nửa dữ liệu, nơi thứ ba giữ XOR: ${so(1.4 * 1.5, 1)} TB`); console.log(`  với 65 PB: từ ${so(65 * 3.6)} PB xuống ${so(65 * 2.1, 1)} PB`); if (kt.length !== 4) throw 1;
  },
  dung() {
    const ANH = 65536, du = Array.from({ length: 10 }, () => { const k = new Uint8Array(ANH); for (let i = 0; i < ANH; i++) k[i] = rnd() * 256; return k }), tat = [...du, ...maHoa(du)]; const con = new Map(tat.map((k, i) => [i, k]).filter(([i]) => i !== 3)); for (let i = 0; i < 5; i++) dungLai(con); const t = ms(); const kq = dungLai(con); const g = ms() - t; if (Buffer.compare(Buffer.from(kq[3]), Buffer.from(du[3]))) throw 1;
    console.log(`Máy giữ một khối 1 GB vừa chết, có người muốn xem một ảnh 64 KB nằm trong đó:`); console.log(`  dựng lại cả khối rồi mới trả: đọc 10 GB từ 10 máy, qua cáp 10 Gbit mất ${so(80 / 10)} giây`); console.log(`  chỉ dựng lại đúng khúc của ảnh: đọc 640 KB, tính mất ${so(g, 1)} ms`);
    const V = 50000, hoi = () => 5 + -Math.log(1 - rnd()) * 8 + (rnd() < .03 ? 200 : 0); const A = [], B = []; for (let i = 0; i < V; i++) { const r = Array.from({ length: 13 }, hoi); A.push(Math.max(...r.slice(0, 10))); B.push(r.sort((a, b) => a - b)[9]) } const p = (a, q) => a.sort((x, y) => x - y)[Math.floor(a.length * q)];
    console.log(`  hỏi đúng 10 máy, đợi đủ: P50 ${so(p(A, .5))} ms, P99 ${so(p(A, .99))} ms. Hỏi cả 13, lấy 10 cái về trước: P50 ${so(p(B, .5))} ms, P99 ${so(p(B, .99))} ms`);
  }
};
const ten = process.argv[2]; if (phep[ten]) phep[ten](); else console.log('node do.mjs ' + Object.keys(phep).join('|'));

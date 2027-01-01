// Lõi của bài 6.1: kho ảnh kiểu Haystack trên file thật, và mã Reed-Solomon (10,4) cho ảnh nguội.
import fs from 'node:fs'; import zlib from 'node:zlib';

const DAU = 0x48415953, CUOI = 0x4e454544, DAU_DAI = 32;
const tron8 = n => (n + 7) & ~7;

// Chỉ mục trong RAM: mỗi ảnh 4 cỡ dùng chung một ô 32 byte = mã 8, bốn vị trí 4 byte, bốn cỡ 2 byte.
export class ChiMuc {
  constructor(suc) { this.n = Math.ceil(suc / .8); this.ma = new Float64Array(this.n); this.vt = new Uint32Array(this.n * 4); this.co = new Uint16Array(this.n * 4) }
  o(ma) { let i = (Math.imul(ma, 2654435761) >>> 0) % this.n; while (this.ma[i] && this.ma[i] !== ma) i = (i + 1) % this.n; return i }
  dat(ma, loai, vt, co) { const i = this.o(ma); this.ma[i] = ma; this.vt[i * 4 + loai] = vt / 8; this.co[i * 4 + loai] = Math.ceil(co / 8) }
  tim(ma, loai) { const i = this.o(ma) * 4 + loai; return this.vt[i] && { vt: this.vt[i] * 8, co: this.co[i] * 8 } }   // vị trí 0 nghĩa là không có, hoặc đã xóa
  byte() { return this.ma.byteLength + this.vt.byteLength + this.co.byteLength }
}

export class Kho {
  constructor(duong, suc) { this.f = fs.openSync(duong, 'a+'); this.fg = fs.openSync(duong, 'r+'); this.cm = new ChiMuc(suc); this.cuoi = fs.fstatSync(this.f).size; this.so = [];
    if (!this.cuoi) { fs.writeSync(this.f, Buffer.alloc(8)); this.cuoi = 8 } }
  ghi(ma, loai, bimat, anh) {                                          // chỉ nối vào cuối, không bao giờ sửa giữa file
    const dai = tron8(DAU_DAI + anh.length + 8), b = Buffer.alloc(dai);
    b.writeUInt32LE(DAU, 0); b.writeUInt32LE(anh.length, 4); b.writeDoubleLE(ma, 8); b.writeUInt32LE(loai, 16); b.writeUInt32LE(bimat, 20); b[24] = 0;
    anh.copy(b, DAU_DAI); b.writeUInt32LE(CUOI, DAU_DAI + anh.length); b.writeUInt32LE(zlib.crc32(anh), DAU_DAI + anh.length + 4);
    fs.writeSync(this.f, b); this.cm.dat(ma, loai, this.cuoi, dai); this.so.push([ma, loai, this.cuoi, dai]); this.cuoi += dai;
  }
  doc(ma, loai, bimat) {                                               // đúng một lần đọc đĩa
    const o = this.cm.tim(ma, loai); if (!o) return null;
    const b = Buffer.allocUnsafe(o.co); fs.readSync(this.f, b, 0, o.co, o.vt);
    const dai = b.readUInt32LE(4), anh = b.subarray(DAU_DAI, DAU_DAI + dai);
    if (b.readUInt32LE(0) !== DAU || b[24] || b.readUInt32LE(20) !== bimat || zlib.crc32(anh) !== b.readUInt32LE(DAU_DAI + dai + 4)) return null;
    return anh;
  }
  xoa(ma, loai) { const o = this.cm.tim(ma, loai); if (!o) return; fs.writeSync(this.fg, Buffer.from([1]), 0, 1, o.vt + 24); this.cm.dat(ma, loai, 0, 0) }
  quet(moi) {                                                          // dựng lại chỉ mục bằng cách đi qua từng ảnh
    const b = Buffer.alloc(DAU_DAI); for (let v = 8; v < this.cuoi;) { fs.readSync(this.f, b, 0, DAU_DAI, v); const d = tron8(DAU_DAI + b.readUInt32LE(4) + 8); moi(b.readDoubleLE(8), b.readUInt32LE(16), v, d, b[24]); v += d }
  }
}

// Số học trong trường GF(256): cộng là XOR, nhân tra bảng log.
const MU = new Uint8Array(512), LG = new Uint8Array(256); for (let i = 0, x = 1; i < 255; i++) { MU[i] = MU[i + 255] = x; LG[x] = i; x <<= 1; if (x & 256) x ^= 285 }
const nhan = (a, b) => a && b ? MU[LG[a] + LG[b]] : 0, dao = a => MU[255 - LG[a]];
const he = (i, j) => i < 10 ? +(i === j) : dao(i ^ (j + 32));           // hàng 0-9: dữ liệu gốc; hàng 10-13: bốn khối kiểm
const congNhan = (kq, k, c) => { if (!c) return; const L = LG[c]; for (let x = 0; x < k.length; x++) if (k[x]) kq[x] ^= MU[L + LG[k[x]]] };

export const maHoa = du => [10, 11, 12, 13].map(i => { const p = new Uint8Array(du[0].length); du.forEach((k, j) => congNhan(p, k, he(i, j))); return p });
export function dungLai(con) {                                          // con: Map số khối -> dữ liệu, cần đúng 10 khối bất kỳ
  const so = [...con.keys()].slice(0, 10), A = so.map(i => Array.from({ length: 10 }, (_, j) => he(i, j))), B = so.map((_, i) => so.map((_, j) => +(i === j)));
  for (let c = 0; c < 10; c++) {                                        // khử Gauss, mọi phép tính trong GF(256)
    const r = A.findIndex((h, i) => i >= c && h[c]); [A[c], A[r]] = [A[r], A[c]]; [B[c], B[r]] = [B[r], B[c]];
    const d = dao(A[c][c]); for (const M of [A, B]) M[c] = M[c].map(x => nhan(x, d));
    for (let i = 0; i < 10; i++) if (i !== c && A[i][c]) { const f = A[i][c]; for (const M of [A, B]) M[i] = M[i].map((x, j) => x ^ nhan(f, M[c][j])) }
  }
  return B.map(h => { const k = new Uint8Array(con.get(so[0]).length); h.forEach((c, j) => congNhan(k, con.get(so[j]), c)); return k });
}

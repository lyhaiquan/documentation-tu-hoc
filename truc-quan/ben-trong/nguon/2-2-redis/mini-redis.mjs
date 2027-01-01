// Một Redis bé xíu, nói đúng ngôn ngữ của Redis thật, viết lại cho gọn.
//   node mini-redis.mjs 7777     rồi ở cửa sổ khác: redis-cli -p 7777 set mèo 1
import net from 'node:net'; import fs from 'node:fs';

// Ngôn ngữ RESP: dữ liệu tới từng mẩu, có khi nửa lệnh, có khi mười lệnh dính nhau
export class DocRESP {
  b = Buffer.alloc(0); i = 0;
  them(m) { this.b = this.i < this.b.length ? Buffer.concat([this.b.subarray(this.i), m]) : m; this.i = 0 }
  dong() { const e = this.b.indexOf('\r\n', this.i); if (e < 0) throw 0; const s = this.b.toString('utf8', this.i, e); this.i = e + 2; return s }
  mot() {
    const s = this.dong(), n = +s.slice(1);
    switch (s[0]) {
      case '+': return s.slice(1);
      case '-': return new Error(s.slice(1));
      case ':': return n;
      case '$': if (n < 0) return null; if (this.b.length < this.i + n + 2) throw 0; { const r = this.b.toString('utf8', this.i, this.i + n); this.i += n + 2; return r }
      case '*': return Array.from({ length: n }, () => this.mot());
    }
  }
  *het() { while (this.i < this.b.length) { const cu = this.i; let x; try { x = this.mot() } catch { this.i = cu; return } yield x } }   // thiếu thì đợi mẩu sau
}
export const goi = a => `*${a.length}\r\n` + a.map(x => `$${Buffer.byteLength(String(x))}\r\n${x}\r\n`).join('');

export class MiniRedis {
  constructor({ toiDa = Infinity, mau = 5, so = null } = {}) { Object.assign(this, { toiDa, mau, so }); this.kho = new Map(); this.ds = []; this.gio = 0; this.cho = [] }
  // Bỏ bớt: bốc vài khóa bất kỳ, đuổi khóa lâu không ai đụng nhất trong số đó
  duoi() {
    let bo = null;
    for (let i = 0; i < this.mau; i++) { const k = this.ds[Math.floor(Math.random() * this.ds.length)]; if (!bo || this.kho.get(k).luc < this.kho.get(bo).luc) bo = k }
    this.xoa(bo);
  }
  xoa(k) { const o = this.kho.get(k); if (!o) return 0; const cuoi = this.ds.pop(); if (cuoi !== k) { this.ds[o.cho] = cuoi; this.kho.get(cuoi).cho = o.cho } this.kho.delete(k); return 1 }
  dat(k, v) { let o = this.kho.get(k); if (!o) { while (this.kho.size >= this.toiDa) this.duoi(); this.kho.set(k, o = { cho: this.ds.push(k) - 1 }) } o.v = v; o.luc = ++this.gio }
  lay(k) { const o = this.kho.get(k); if (!o) return null; o.luc = ++this.gio; return o.v }
  lam([ten, k, v]) {
    switch (ten.toUpperCase()) {
      case 'PING': return '+PONG\r\n';
      case 'GET': { const x = this.lay(k); return x === null ? '$-1\r\n' : `$${Buffer.byteLength(x)}\r\n${x}\r\n` }
      case 'SET': this.dat(k, v); this.cho.push(['SET', k, v]); return '+OK\r\n';
      case 'INCR': { const x = +(this.lay(k) ?? 0) + 1; this.dat(k, String(x)); this.cho.push(['SET', k, x]); return `:${x}\r\n` }
      case 'DEL': this.cho.push(['DEL', k]); return `:${this.xoa(k)}\r\n`;
      default: return `-ERR không biết lệnh ${ten}\r\n`;
    }
  }
  // Một luồng duy nhất. Ai có dữ liệu tới thì được gọi, làm hết lệnh của họ, ghi sổ, rồi trả lời một lần
  nghe(cong) {
    return net.createServer(s => {
      const d = new DocRESP(); s.setNoDelay(); s.on('error', () => { });
      s.on('data', m => { d.them(m); let ra = ''; for (const l of d.het()) ra += this.lam(l); this.xaSo(); s.write(ra) });
    }).listen(cong, '127.0.0.1');
  }
  xaSo() { if (this.so && this.cho.length) fs.appendFileSync(this.so, this.cho.map(goi).join('')); this.cho = [] }
  // Bật lại thì làm lại mọi lệnh trong sổ. Sổ dài quá thì viết lại: mỗi khóa đúng một dòng
  docSo() { if (!fs.existsSync(this.so)) return; const d = new DocRESP(); d.them(fs.readFileSync(this.so)); for (const l of d.het()) this.lam(l); this.cho = [] }
  vietLaiSo() { fs.writeFileSync(this.so + '.moi', [...this.kho].map(([k, o]) => goi(['SET', k, o.v])).join('')); fs.renameSync(this.so + '.moi', this.so) }
}

// Khóa nào ở máy nào: chia 16.384 ngăn. Phần trong {} nếu có thì chỉ tính phần đó
export const ngan = k => { const m = /\{([^}]+)\}/.exec(k), b = Buffer.from(m ? m[1] : k); let c = 0; for (const x of b) { c ^= x << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? (c << 1 ^ 0x1021) & 0xffff : c << 1 & 0xffff } return c % 16384 };

if (import.meta.main) { const c = +process.argv[2] || 7777; new MiniRedis().nghe(c); console.log('mini redis nghe ở cổng', c) }

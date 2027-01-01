import { argon2, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
const bam = promisify(argon2);                            // Node 24.7+, chạy ngoài event loop

const HIEN_HANH = { m: 19456, t: 2, p: 1 };               // mức tối thiểu OWASP lúc viết bài
const b64 = b => b.toString("base64").replace(/=+$/, "");
const chay = (mk, nonce, { m, t, p }, dai = 32) =>
  bam("argon2id", { message: mk, nonce, memory: m, passes: t, parallelism: p, tagLength: dai });

export async function tao(mk) {
  const muoi = randomBytes(16), { m, t, p } = HIEN_HANH;
  return `$argon2id$v=19$m=${m},t=${t},p=${p}$${b64(muoi)}$${b64(await chay(mk, muoi, HIEN_HANH))}`;
}

export async function kiemTra(mk, chuoi) {
  const x = /^\$argon2id\$v=19\$m=(\d+),t=(\d+),p=(\d+)\$([A-Za-z0-9+/]+)\$([A-Za-z0-9+/]+)$/.exec(chuoi);
  if (!x) return { dung: false, canNangCap: false };
  const ts = { m: +x[1], t: +x[2], p: +x[3] };            // tham số LẤY TỪ CHUỖI
  const luu = Buffer.from(x[5], "base64");
  const dung = timingSafeEqual(await chay(mk, Buffer.from(x[4], "base64"), ts, luu.length), luu);
  return { dung, canNangCap: dung && (ts.m < HIEN_HANH.m || ts.t < HIEN_HANH.t) };
}

const CHUOI_GIA = await tao(randomBytes(32).toString("hex"));   // một lần lúc khởi động

export async function dangNhap(db, email, mk) {
  const u = await db.tim(email);
  const kq = await kiemTra(mk, u?.hash ?? CHUOI_GIA);      // cả tài khoản không có mật khẩu (bài 15.3)
  if (!u || !kq.dung) return false;
  if (kq.canNangCap)                                       // ghi lỗi thì vẫn cho đăng nhập
    await tao(mk).then(moi => db.capNhat(u.id, u.hash, moi)).catch(console.error);
  return true;
}

// thử: hai lần tạo cùng một mật khẩu, và đo một lần kiểm
const a = await tao("123456"), b = await tao("123456");
console.log(a);
console.log(b);
const d = performance.now();
console.log(await kiemTra("123456", a));
console.log("argon2id", (performance.now() - d).toFixed(1), "ms");
const rows={u:{id:1,hash:null}};
const db={tim:async e=>rows[e]?{...rows[e]}:null,capNhat:async()=>{}};
let t=performance.now();console.log(await dangNhap(db,"u","x"),(performance.now()-t).toFixed(0),"ms");

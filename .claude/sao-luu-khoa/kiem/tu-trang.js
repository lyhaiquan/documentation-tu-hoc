// node hanmuc.js — đồng hồ ảo, hãng giả, không gọi mạng. Cần dieuphoi.js (lời giải lab) cùng thư mục.
const fs = require("fs");
let T = 0, STT = 0, hen = [];                               // hen: heap theo (t, s)
const truoc = (a, b) => a.t < b.t || (a.t === b.t && a.s < b.s);
const now = () => T;
const sleep = ms => new Promise(r => {
  let i = hen.push({ t: T + Math.max(0, ms), s: STT++, r }) - 1;
  for (let p; i && truoc(hen[i], hen[p = (i - 1) >> 1]); i = p) [hen[i], hen[p]] = [hen[p], hen[i]];
});
function layHen() {
  const dau = hen[0], cuoi = hen.pop();
  if (hen.length) {
    hen[0] = cuoi;
    for (let i = 0, c; (c = 2 * i + 1) < hen.length; i = c) {
      if (c + 1 < hen.length && truoc(hen[c + 1], hen[c])) c++;
      if (!truoc(hen[c], hen[i])) break;
      [hen[i], hen[c]] = [hen[c], hen[i]];
    }
  }
  return dau;
}
async function chay() {                                     // tua đồng hồ tới hẹn kế tiếp
  for (;;) {
    await new Promise(r => setImmediate(r));
    if (!hen.length) return;
    const x = layHen(); T = x.t; if (T > 3 * 3600000) return; x.r();
  }
}
const BoDieuPhoi = new Function("now", "sleep", fs.readFileSync(__dirname + "/dieuphoi.js", "utf8") + "\nreturn BoDieuPhoi;")(now, sleep);

// Số minh họa
const HAN = { request: 600, vao: 400000, ra: 80000 };       // mỗi phút
const CHAT = { tokenVao: 1500, tranRa: 800, ra: 300, lau: 4000 };
const NHAP = { tokenVao: 500, tranRa: 1000, ra: 600, lau: 10000 };
const SO_MO_TA = 5000;

// Hãng giả: mỗi hạn mức là một token bucket đầy là bằng một phút hạn mức; request bị từ chối vẫn trừ lượt request.
function hangGia() {
  const tran = {}, muc = {};
  for (const c in HAN) tran[c] = muc[c] = HAN[c];
  let cu = 0;
  const dem = { tu_choi: 0, het: { request: 0, vao: 0, ra: 0 } };
  async function goi(v) {
    for (const c in HAN) muc[c] = Math.min(tran[c], muc[c] + (T - cu) * HAN[c] / 60000);
    cu = T;
    const ton = { request: 1, vao: v.tokenVao, ra: v.ra };
    const thieu = Object.keys(HAN).filter(c => muc[c] < ton[c]);
    if (thieu.length) {
      thieu.forEach(c => dem.het[c]++);
      if (muc.request >= 1) muc.request -= 1;
      dem.tu_choi++;
      await sleep(50);
      return { ok: false, retryAfterMs: 1000 };
    }
    for (const c in HAN) muc[c] -= ton[c];
    await sleep(v.lau);
    return { ok: true, vao: v.tokenVao, ra: v.ra };
  }
  return { goi, dem };
}

async function mo_phong(kieu) {
  T = 0; STT = 0; hen = [];
  let hat = 1; const ngau = () => (hat = hat * 48271 % 2147483647) / 2147483647;
  const hang = hangGia();
  const kq = { chat: 0, chat_ok: 0, tre: [], nhap_10p: 0, nhap: 0, xong_luc: 0, tu_choi_10p: null };
  const xongMoTa = () => { kq.nhap++; if (T <= 600000) kq.nhap_10p++; if (kq.nhap === SO_MO_TA) kq.xong_luc = T; };
  const bo = (kieu === "dieu_phoi" || kieu === "khong_hoan") && new BoDieuPhoi({
    han: HAN,
    dongThoi: 100, quantum: 2000, duTru: { tuongTac: 0.25, nen: 0.1 }, hangToiDa: 10000,
  }, kieu === "khong_hoan"                                   // không hoàn: coi như dùng đúng mức trần
    ? v => hang.goi(v).then(r => r.ok ? { ...r, ra: v.tranRa } : r) : hang.goi);

  async function oChat(i) {
    await sleep(i * 1000 + 500);
    const bat = T; kq.chat++;
    const v = { ...CHAT, khach: "shop" + (i % 40), lan: "tuong_tac", hanChoMs: 5000 };
    if (bo) {
      if ((await bo.gui(v)).trangThai !== "xong") return;
    } else {
      let lan = 0;                                           // SDK: thử tối đa 3 lần
      while (!(await hang.goi(v)).ok) { if (++lan === 3) return; await sleep(500 * lan); }
    }
    kq.chat_ok++; kq.tre.push(T - bat);
  }
  for (let i = 0; i < 600; i++) oChat(i);

  const v = { ...NHAP, khach: "nhap-hang", lan: "nen" };
  if (bo) for (let i = 0; i < SO_MO_TA; i++) bo.gui(v).then(r => r.trangThai === "xong" && xongMoTa());
  else {
    let con = SO_MO_TA;
    for (let w = 0; w < 50; w++) (async () => {             // 50 luồng nhập hàng
      while (con > 0) {
        con--;
        for (let lan = 0; !(await hang.goi(v)).ok; lan++)
          await sleep(kieu === "retry_ngay" ? 100 : Math.min(32000, 1000 * 2 ** lan) * (0.5 + ngau() / 2));
        xongMoTa();
      }
    })();
  }
  sleep(600000).then(() => { kq.tu_choi_10p = hang.dem.tu_choi; kq.het = { ...hang.dem.het }; });
  await chay();
  kq.tre.sort((a, b) => a - b);
  console.log(`${kieu.padEnd(11)} chat_ok=${kq.chat_ok}/${kq.chat}  chat_p95=${((kq.tre[Math.floor(kq.tre.length * 0.95)] || 0) / 1000).toFixed(1)}s  ` +
    `mo_ta_10_phut=${kq.nhap_10p}  429_10_phut=${kq.tu_choi_10p} (het_request=${kq.het.request} het_token_ra=${kq.het.ra})  ` +
    (kq.xong_luc ? `nhap_xong_sau=${(kq.xong_luc / 60000).toFixed(1)}_phut` : `sau_3_gio_moi_xong=${kq.nhap}`));
}
(async () => { for (const k of process.argv[2] ? [process.argv[2]] : ["retry_ngay", "backoff", "dieu_phoi", "khong_hoan"]) await mo_phong(k); })();
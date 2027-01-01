// Mô phỏng nhỏ: cùng 60 thay đổi, cùng pipeline, cùng canary. Chỉ khác cỡ lô.
// Thay đổi #37 hỏng và chỉ lộ ra ở canary. Thời gian tính bằng phút, đều là số minh họa.
const P = { build: 5, test: 20, canary: 10, rollout: 5, rollback: 5 };
const N = 60, HONG = 37;
const xanh = list => !list.includes(HONG);          // bộ test tái hiện lỗi, sau khi đã biết nó là gì
const all = Array.from({ length: N }, (_, i) => i + 1);

console.log("doi_A: gom 60 thay đổi, 2 tuần phát hành một lần");
console.log("  canary đỏ -> rút canary: " + N + " thay đổi bị giữ lại, " + (N - 1) + " trong đó không lỗi");
let lo = 1, hi = N, lan = 0;
while (lo < hi) {
  const giua = Math.floor((lo + hi) / 2), ok = xanh(all.slice(0, giua));
  console.log(`  thử ${++lan}: build + test #1..#${giua} -> ${ok ? "xanh" : "đỏ  "}`);
  if (ok) lo = giua + 1; else hi = giua;
}
const tim = lan * (P.build + P.test), lai = P.build + P.test + P.canary + P.rollout;
console.log(`  thủ phạm #${lo} sau ${lan} lần thử = ${tim} phút`);
console.log(`  người dùng về bản tốt sau: ${P.rollback} phút`);
console.log(`  ${N - 1} thay đổi tốt phải chờ: ${P.rollback} + ${tim} + ${lai} = ${P.rollback + tim + lai} phút`);
console.log("doi_B: phát hành từng thay đổi");
console.log(`  #1..#${HONG - 1} đã ở production; canary của #${HONG} đỏ -> rút canary`);
console.log("  thay đổi bị giữ lại: 1, trong đó không lỗi: 0; lần thử để tìm thủ phạm: 0");
console.log(`  người dùng về bản tốt sau: ${P.rollback} phút`);
console.log(`  #1..#${HONG - 1} không bị đụng tới; các thay đổi xếp sau chờ revert: ${P.rollback} + ${lai} = ${P.rollback + lai} phút`);

// Phần dưới dùng cho mục ③: xác suất, không phải kịch bản ở trên
const p = 0.02;
console.log("\ncỡ_lô  P(lô có lỗi)  lần_phát_hành_hỏng/60  thay_đổi_tốt_bị_giữ/60");
for (const n of [1, 10, 60]) {
  const q = 1 - (1 - p) ** n;
  console.log(String(n).padStart(5), (100 * q).toFixed(1).padStart(12) + "%", ((N / n) * q).toFixed(2).padStart(18), (N * (q - p)).toFixed(1).padStart(22));
}
console.log("\n1000 test, mỗi test chập chờn 0,1%:");
const g = 0.999 ** 1000;
console.log("  cả bộ xanh một lượt      ", (100 * g).toFixed(1) + "%");
console.log("  chạy lại cả bộ, ≤ 3 lượt ", (100 * (1 - (1 - g) ** 3)).toFixed(1) + "%");
console.log("  chỉ chạy lại test đỏ, ≤ 3", (100 * (1 - 0.001 ** 3) ** 1000).toFixed(4) + "%");
console.log("  lỗi thật hỏng 50% số lần vẫn lọt sau 3 lượt:", (100 * (1 - 0.5 ** 3)).toFixed(1) + "%");

// số lượt test trung bình để xử lý một lô 8 bằng chia đôi (liệt kê đủ 2^8 trường hợp)
function luot(g) { if (g.every(x => !x)) return 1; if (g.length === 1) return 1; const m = g.length >> 1; return 1 + luot(g.slice(0, m)) + luot(g.slice(m)); }
console.log("\nlô 8, chia đôi, chưa tính chạy lại và thử trunk:");
for (const p of [0.02, 0.2]) {
  let E = 0;
  for (let mask = 0; mask < 256; mask++) {
    const g = Array.from({ length: 8 }, (_, i) => !!(mask >> i & 1)), k = g.filter(Boolean).length;
    E += p ** k * (1 - p) ** (8 - k) * luot(g);
  }
  console.log(`  p = ${p * 100}%: trung bình ${E.toFixed(1)} lượt (thử từng cái một: 8 lượt)`);
}
console.log("  đúng 1 thủ phạm:", luot([0, 0, 0, 0, 0, 1, 0, 0].map(Boolean)), "lượt");
console.log("\nđường deploy, ngày 480 phút:", [40, 25, 15].map(t => `${t} phút -> ${Math.floor(480 / t)} lần`).join("; "));

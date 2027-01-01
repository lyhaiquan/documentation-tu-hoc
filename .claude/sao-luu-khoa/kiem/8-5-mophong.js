// mo-phong.js — 1 triệu key nạp cùng lúc, TTL 3600 s, 20.000 lượt đọc/giây chia đều (Poisson)
const K = 1e6, r = 20000 / K, TTL = 3600;
let s = 1; const rand = () => (s = (s * 48271) % 2147483647) / 2147483647;

function chay(J) {                                   // J = độ rộng jitter (giây), trừ vào TTL
  const miss = [1, 2, 3].map(() => new Float64Array(20000));   // miss mỗi giây của 3 đợt
  for (let k = 0; k < K; k++) {
    let t = 0;                                       // lúc nạp
    for (let dot = 0; dot < 3; dot++) {
      const han = t + TTL - J * rand();
      t = han - Math.log(rand()) / r;                // request đầu tiên sau hạn: miss, nạp lại
      miss[dot][Math.floor(t)]++;
    }
  }
  console.log(`jitter ${J} s`);
  miss.forEach((m, i) => {
    let dinh = 0; for (const x of m) if (x > dinh) dinh = x;
    console.log(`  đợt ${i + 1}: đỉnh ${dinh} miss/giây`);
  });
}
chay(0); chay(900);

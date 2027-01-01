function wOverS(c, rho) {                  // W/S của M/M/c
  const a = c * rho;
  let b = 1;
  for (let k = 1; k <= c; k++) b = a * b / (k + a * b);
  return 1 + b / (1 - rho * (1 - b)) / (c * (1 - rho));
}
function maxRho(c, limit) {                // tìm nhị phân mức dùng lớn nhất còn W ≤ limit × S
  let lo = 0, hi = 1;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; wOverS(c, m) <= limit ? lo = m : hi = m; }
  return lo;
}
console.log("W ở 360 req/s, 4 worker, S = 10 ms:", (10 * wOverS(4, 360 * 0.010 / 4)).toFixed(1), "ms");
for (const c of [1, 2, 4, 8, 16, 32]) console.log(c, (100 * maxRho(c, 2)).toFixed(0) + "%");

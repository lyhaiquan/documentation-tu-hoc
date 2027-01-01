// murmur2 như Kafka (org.apache.kafka.common.utils.Utils), để biết khóa nào đổi partition
function murmur2(s) {
  const d = Buffer.from(s), n = d.length, m = 0x5bd1e995; let h = 0x9747b28c ^ n, i = 0;
  for (; i + 4 <= n; i += 4) { let k = d.readInt32LE(i); k = Math.imul(k, m); k ^= k >>> 24; k = Math.imul(k, m); h = Math.imul(h, m) ^ k; }
  const r = n - i;
  if (r >= 3) h ^= d[i + 2] << 16; if (r >= 2) h ^= d[i + 1] << 8; if (r >= 1) { h ^= d[i]; h = Math.imul(h, m); }
  h ^= h >>> 13; h = Math.imul(h, m); h ^= h >>> 15; return h | 0;
}
for (const [s, v] of [["21", -973932308], ["foobar", -790332482], ["a-little-bit-long-string", -985981536]]) console.log(s, murmur2(s), murmur2(s) === v ? "ok" : "SAI");
for (const k of ["8812", "8813", "8814", "8815"]) { const h = murmur2(k) & 0x7fffffff; console.log(k, "P" + h % 4, "->", "P" + h % 6); }

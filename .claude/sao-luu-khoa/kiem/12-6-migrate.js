const crypto = require("node:crypto");
const sha = s => crypto.createHash("sha256").update(s).digest("hex");
const sleep = ms => new Promise(r => setTimeout(r, ms));

// files: [{ version, sql, noTx }] đã sắp theo version. client: MỘT kết nối, nối thẳng.
async function migrate(client, files) {
  while (!(await client.query("SELECT pg_try_advisory_lock(727001) AS got")).rows[0].got) await sleep(1000);
  try {
    await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY,
      checksum text NOT NULL, done boolean NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())`);
    const { rows } = await client.query("SELECT * FROM schema_migrations");
    const seen = new Map(rows.map(r => [r.version, r]));
    for (const r of rows) if (!r.done) throw new Error("dở dang: " + r.version);
    for (const f of files)
      if (seen.has(f.version) && seen.get(f.version).checksum !== sha(f.sql))
        throw new Error("file đã chạy bị sửa: " + f.version);

    const add = "INSERT INTO schema_migrations (version, checksum, done) VALUES ($1, $2, $3)";
    for (const f of files.filter(f => !seen.has(f.version))) {     // hiệu hai tập, không so "lớn hơn max"
      if (f.noTx) {                                                // đúng một lệnh, ví dụ CREATE INDEX CONCURRENTLY
        await client.query(add, [f.version, sha(f.sql), false]);
        await client.query(f.sql);
        await client.query("UPDATE schema_migrations SET done = true WHERE version = $1", [f.version]);
        continue;
      }
      for (let attempt = 1; ; attempt++) {
        try {
          await client.query("BEGIN");
          await client.query("SET LOCAL lock_timeout = '2s'");     // bài 7.2
          await client.query(f.sql);
          await client.query(add, [f.version, sha(f.sql), true]);
          await client.query("COMMIT");
          break;
        } catch (e) {
          await client.query("ROLLBACK");
          if (e.code !== "55P03" || attempt === 5) throw e;        // dừng, không chạy file sau
          await sleep(Math.random() * 1000 * 2 ** attempt);        // hết giờ chờ khóa: lùi rồi thử lại
        }
      }
    }
  } finally {
    await client.query("SELECT pg_advisory_unlock(727001)");
  }
}
const fs = require("node:fs");
const { Client } = require("pg");

const files = fs.readdirSync("migrations").filter(n => n.endsWith(".sql")).sort().map(n => {
  const sql = fs.readFileSync("migrations/" + n, "utf8");
  return { version: n, sql, noTx: sql.startsWith("-- no-transaction") };   // dòng đầu file
});
const client = new Client({ connectionString: process.env.DATABASE_URL });
client.connect()
  .then(() => migrate(client, files))
  .then(() => client.end())
  .catch(e => { console.error(e.message); process.exit(1); });

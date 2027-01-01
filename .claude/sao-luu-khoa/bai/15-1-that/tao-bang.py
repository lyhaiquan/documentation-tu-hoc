# bảng users giả: 10.000 dòng, 300 người dùng "123456"
import sqlite3, hashlib, argon2, random
pop = ["123456"]*300 + ["123456789"]*120 + ["matkhau123"]*80
pws = pop + [f"rieng-{i}-{random.getrandbits(40):x}" for i in range(10000-len(pop))]
random.shuffle(pws)
ph = argon2.PasswordHasher(time_cost=2, memory_cost=19456, parallelism=1)
db = sqlite3.connect(":memory:")
db.execute("create table users(id integer primary key, sha text, a2 text)")
db.executemany("insert into users(sha,a2) values(?,?)", ((hashlib.sha256(p.encode()).hexdigest(), ph.hash(p)) for p in pws))
for col in ("sha","a2"):
    print(f"sqlite> select substr({col},1,..), count(*) from users group by {col} order by 2 desc limit 3;")
    for h,n in db.execute(f"select {col}, count(*) from users group by {col} order by 2 desc, {col} limit 3"): print(h[:64] if col=="sha" else h, n)
    print(db.execute(f"select count(distinct {col}) from users").fetchone())

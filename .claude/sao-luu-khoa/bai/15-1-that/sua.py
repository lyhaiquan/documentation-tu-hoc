p='bai/15-1.txt'; s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
r("2. Trên laptop viết bài này: `sha256` một lần gọi đầu mất dưới 1 ms, `argon2id` 19 MiB khoảng 36 ms. Máy bạn sẽ khác.","2. Trên laptop viết bài này, một lần kiểm `argon2id` 19 MiB mất khoảng 36 ms. Máy bạn sẽ khác.")
r("4. Trên bảng của chính bạn: `SELECT left(hash, 30), count(*) FROM users GROUP BY 1 ORDER BY 2 DESC LIMIT 10;` để xem còn dòng nào chưa phải kiểu mới. Xem cột có chuỗi trùng nhau không.","4. Trên bảng của chính bạn (PostgreSQL): `SELECT left(hash, 4), length(hash), count(*) FROM users GROUP BY 1, 2;` để xem còn kiểu cũ nào, và `SELECT count(*) - count(DISTINCT hash) FROM users;` để đếm chuỗi trùng. Số thứ hai phải là 0.")
r("100 lượt/s × 0,25 s = 25 lượt cùng lúc  × 64 MiB = 1,6 GiB","100 lượt/s × 0,25 s = 25 lượt cùng lúc  × 64 MiB = 1,6 GiB   (máy đủ core)")
r('["hàng có trần", "đầy: 503", "ok"]','["hàng chờ ≤ 16", "đầy thì 503", "ok"]')
r("Số lần băm chạy cùng lúc bằng số core, nên RAM là 8 × 64 MiB. Phần vượt sức","Số lần băm chạy cùng lúc bằng số core, nên RAM là 8 × 64 MiB. Hàng tối đa 16 việc thì người được nhận chờ không quá 0,5 giây rồi băm 0,25 giây. Phần vượt sức")
open(p,'w',encoding='utf8',newline='\n').write(s)

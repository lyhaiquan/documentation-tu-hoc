p='bai/15-1.txt'; s=open(p,encoding='utf8').read()
for a,b in [
 ("| `await bam(x, muoi, cost)` | Hàm chậm giả lập,","| `bam(x, muoi, cost)` | Phải `await`. Hàm chậm giả lập,"),
 ("| `db.tim(ten)` | Trả `{ id, ten, hash }` hoặc `null` (phải `await`) |","| `db.tim(ten)` | Phải `await`. Trả `{ id, ten, hash }` hoặc `null` |")]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(p,'w',encoding='utf8',newline='\n').write(s)

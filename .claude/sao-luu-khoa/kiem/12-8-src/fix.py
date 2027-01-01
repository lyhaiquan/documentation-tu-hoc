p='mophong.js';s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(p,a,s.count(a)); s=s.replace(a,b)
rep('console.log(`  ${N - 1} thay đổi tốt tới tay người dùng sau: ${P.rollback} + ${tim} + ${lai} = ${P.rollback + tim + lai} phút`);',
 'console.log(`  người dùng về bản tốt sau: ${P.rollback} phút`);\nconsole.log(`  ${N - 1} thay đổi tốt phải chờ: ${P.rollback} + ${tim} + ${lai} = ${P.rollback + tim + lai} phút`);')
rep('console.log("  thay đổi bị giữ lại: 1, trong đó không lỗi: 0; lần thử để tìm thủ phạm: 0");\nconsole.log(`  trở lại bản tốt sau: ${P.rollback} phút`);',
 'console.log("  thay đổi bị giữ lại: 1, trong đó không lỗi: 0; lần thử để tìm thủ phạm: 0");\nconsole.log(`  người dùng về bản tốt sau: ${P.rollback} phút`);\nconsole.log(`  #1..#${HONG - 1} không bị đụng tới; các thay đổi xếp sau chờ revert: ${P.rollback} + ${lai} = ${P.rollback + lai} phút`);')
open(p,'w',encoding='utf8',newline='\n').write(s)

p='than.txt';s=open(p,encoding='utf8').read()
# 1. cùng thước đo
a=s.index('lede: ');b=s.index('===html')
s=s[:a]+'lede: Cùng một lỗi, cùng pipeline, cùng canary, cả hai đội đều đưa người dùng về bản tốt sau 5 phút. Nhưng đội gom hai tuần mới phát hành để **59 thay đổi không lỗi** chờ thêm **195 phút**. Đội phát hành từng thay đổi không phải tìm thủ phạm, các thay đổi xếp sau chỉ chờ **45 phút**. Phát hành dày không làm code bớt lỗi. Nó làm mỗi lỗi rẻ đi.\n'+s[b:]
a=s.index('  59 thay đổi tốt tới tay'); b=s.index('<div id="demo"></div>')
s=s[:a]+'''  người dùng về bản tốt sau: 5 phút
  59 thay đổi tốt phải chờ: 5 + 150 + 40 = [[195 phút]]
doi_B: phát hành từng thay đổi
  #1..#36 đã ở production; canary của #37 đỏ -> rút canary
  thay đổi bị giữ lại: 1, trong đó không lỗi: 0; lần thử để tìm thủ phạm: 0
  người dùng về bản tốt sau: 5 phút
  #1..#36 không bị đụng tới; các thay đổi xếp sau chờ revert: 5 + 40 = [[45 phút]]
```
- **Về bản tốt: 5 phút, như nhau.** Canary che người dùng tốt ở cả hai đội. Khác nhau ở phần còn lại.
- **60 bị giữ lại, 59 không lỗi:** rút canary là gỡ một bản build, không gỡ được từng thay đổi. Gỡ bản build là gỡ cả lô.
- **6 lần thử:** tìm một thủ phạm trong 60 bằng chia đôi cần khoảng log₂60 ≈ 6 lần, mỗi lần build và test lại 25 phút. Con số này còn giả định đã có người viết được test tái hiện lỗi, và chỉ có một thủ phạm.
- **195 phút:** 5 phút rút canary, 150 phút tìm, rồi 40 phút đưa 59 thay đổi đi lại từ đầu. Chưa tính thời gian đọc log và hỏi nhau xem của ai.
- **Đội B: 0 lần thử,** vì canary đỏ ngay sau khi đúng một thay đổi được đưa lên. `main` còn chứa #37 nên các thay đổi xếp sau chờ một commit revert đi hết pipeline, 45 phút. Điều kiện: lỗi lộ ra **trước** khi thay đổi kế tiếp đi qua. Lỗi âm ỉ vài giờ mới thấy thì đội B cũng phải tìm.
'''+s[b:]
# animation
rep('s: ["59", "tới người dùng"], c: ["40 phút", "pipeline lần nữa"], m: ["195 phút", "trễ tổng cộng"]','s: ["59", "đi lại từ đầu"], c: ["40 phút", "pipeline lần nữa"], m: ["195 phút", "thay đổi tốt chờ"]')
rep('s: ["36", "đã chạy, giữ nguyên"], c: ["0", "lần thử"], m: ["5 phút", "về bản tốt"]','s: ["36", "đã chạy, giữ nguyên"], c: ["0", "lần thử"], m: ["45 phút", "thay đổi sau chờ"]')
rep('Canary đỏ ngay sau #37 nên không phải tìm. Các thay đổi sau chỉ chờ một commit revert.','Người dùng về bản tốt sau 5 phút như đội A. Canary đỏ ngay sau #37 nên không phải tìm, các thay đổi sau chỉ chờ một commit revert.')
rep('T("doi_B: canary của #37 đỏ, 5 phút", "ok")','T("doi_B: về bản tốt 5 phút, revert xong 45 phút", "ok")')
# 2. key không chứa trạng thái
rep('key: "c" + i + s','key: "c" + i'); rep('key: "q" + k + st','key: "q" + k'); rep('key: "t" + k + on','key: "t" + k'); rep('key: "w" + k + (S.stop || 0)','key: "w" + k')
# 3. trunk chập chờn đúng lúc sắp loại
rep('expect(r, ["c2"], ["c1"], ["c3", "c4"], true, "kết quả"); } },','expect(r, ["c2"], ["c1"], ["c3", "c4"], true, "kết quả"); r = await e.run(["c1"], { retries: 2 }, (l, calls) => !l.length && calls.filter(c => !c.l.length).length >= 2); expect(r, [], ["c1"], [], false, "trunk đỏ oan hai lượt rồi xanh"); } },')
# 4. một dịch vụ chung
rep('Một tổ chức 5 đội như trên có khoảng 30 thay đổi mỗi ngày. Pipeline ở mục ① mất 40 phút.','Giả sử 5 đội cùng đẩy vào **một** dịch vụ, qua **một** đường deploy, tổng khoảng 30 thay đổi mỗi ngày (tách đường deploy theo dịch vụ cũng là một cách nâng trần). Pipeline ở mục ① mất 40 phút.')
# 5. thử lại danh sách đã đỏ
rep('Bước 3 xử lý được cặp','Sau khi chia, nhóm bên trái cùng có thể trùng một danh sách vừa đỏ. Bản này cố ý thử lại, vì lần đỏ trước có thể là đỏ oan; dùng lại kết quả cũ thì đỡ tốn lượt nhưng dễ loại oan. Bước 3 xử lý được cặp') if False else None
rep('Bước 3 xử lý được cặp','Vài lượt trong đó thử lại đúng danh sách vừa đỏ (chế độ “Chia đôi lô 8”). Bản này cố ý không nhớ kết quả cũ, vì lần đỏ đó có thể là đỏ oan. Nhớ lại thì đỡ lượt nhưng dễ loại oan.\nBước 3 xử lý được cặp')
rep('chưa tính chạy lại và thử trunk (`mophong.js` liệt kê đủ 256 trường hợp):','chưa tính chạy lại và thử trunk, không dùng lại kết quả cũ (`mophong.js` liệt kê đủ 256 trường hợp):')
# 6. công cụ
rep('GitHub merge queue, GitLab merge trains và Bors là các công cụ làm việc này. Bản đơn giản nhất, cũng là bản bạn viết trong lab:','GitHub merge queue, GitLab merge trains và Bors giải cùng bài toán, còn cách gộp nhóm và xử lý khi đỏ thì khác nhau, xem tài liệu từng công cụ. Một cách đơn giản, cũng là bản bạn viết trong lab:')
# 7. cắt gọn
rep('- **Lô 60 hỏng 7 lần trong 10.** Đội A thấy phát hành đáng sợ là đúng, và cách họ chữa làm nó đáng sợ hơn.\n','')
a=s.index('Cấm phát hành chiều thứ Sáu'); b=s.index('@@ Bốn chỉ số DORA'); s=s[:a]+s[b:]
a=s.index('Nhớ bảng ở mục ②'); b=s.index('@@ Không phải ai cũng cần'); s=s[:a]+s[b:]
rep('Làm trên trunk, nhánh sống tối đa một hai ngày','Làm trên trunk, nhánh sống dưới một ngày')
rep('Ai cũng gộp vào `main` ít nhất mỗi ngày, qua pull request nhỏ.','Ai cũng gộp vào `main` ít nhất mỗi ngày, qua pull request nhỏ.') 
open(p,'w',encoding='utf8',newline='\n').write(s)

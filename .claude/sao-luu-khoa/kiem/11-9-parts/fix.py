import subprocess,re
p='D:/Temp/claude/s/808512082245/scratchpad/bai/11-9.txt'; s=open(p,encoding='utf8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
rep('Object.values(pods).flat().forEach(p => restart(p, 5000)); });   // 3. vứt hàng ứ','[...pods.product, ...pods.db].forEach(p => restart(p, 5000)); });   // 3. chỉ product và hàng ở DB')
rep('← bảy dịch vụ cạn trong 4 giây','← sáu dịch vụ cạn trong 4 giây')
# khối đầu ra dap-lua
js=re.search(r'```js daychuyen\.js[^\n]*\n([\s\S]*?)\n```',s)[1]
f='D:/Temp/claude/s/808512082245/scratchpad/kiem/11-9-parts/daychuyen.js'; open(f,'w',encoding='utf8').write(js+'\n')
out=subprocess.run(['node',f,'dap-lua'],capture_output=True,text=True,encoding='utf8').stdout.split('\n'); print('\n'.join(out))
row={l.split()[0]:l.rstrip() for l in out[2:] if l.strip()}
note={'100-110':'← chặn 70%, tắt thử lại, khởi động lại product','130-140':'← mở 50%','140-150':'← mở 75%','150-160':'[[← mở hết]]'}
keys=['90-100','100-110','110-120','130-140','140-150','150-160']
blk='\n'.join(out[:2]+[row[k].ljust(68)+note[k] if k in note else row[k] for k in keys])
a=s.index('```text\nche_do=dap-lua'); b=s.index('\n```',a+8); s=s[:a]+'```text\n'+blk+s[b:]
dl=[int(row[k].split()[1]) for k in ['90-100','100-110','110-120','120-130','130-140','140-150','150-160','160-170']]
s,n=re.subn(r'DL = \[[^\]]*\];','DL = '+str(dl)+';',s); assert n==1
rep('3. **Vứt việc ứ**: hủy truy vấn mồ côi ở database, khởi động lại **đúng** những tiến trình đang kẹt, lần lượt từng nhóm.',
    '3. **Vứt việc ứ**: hủy truy vấn mồ côi ở database, khởi động lại **đúng** những tiến trình đang kẹt. Mô phỏng chỉ khởi động lại `product` và xóa hàng ở `product-db`; các dịch vụ còn lại tự thoát. Ngoài đời nên làm lần lượt từng nhóm pod.')
# animation
rep('{ s: { ...full(6), "product-db": ["bad", "330/150 q/s"] }, v: "giây 32: thêm product-db quá tải", term: [T("32.1 s  product-db cạn chỗ", "err")],',
    '{ s: { ...full(6), product: ["bad", "cache trống"], "product-db": ["warn", "chưa ứ"] }, v: "giây 30–70: cache đã mất, DB chưa ngập", term: [T("20-70 s  db_hang 0", "warn")],')
rep('n: "Cache trống nên gần như mọi request xuống product-db: khoảng 330 truy vấn mỗi giây, sức nó 150. Ngoài đời còn thêm cảnh bốn pod cùng mở connection một lúc (bài 11.8), mô phỏng không tính phần đó." },',
    'n: "Pod lên lại với cache trống, nhưng DB chưa ngập: product còn đang giữ chỗ chờ recommend nên gửi xuống được ít. Quả bom đã cài mà chưa nổ. Ngoài đời còn thêm cảnh bốn pod cùng mở connection (bài 11.8), mô phỏng không tính." },')
rep('v: "giây 70: đã rollback recommend, vẫn không hồi phục", term: [T("70 s  recommend về 30 ms", "ok"),','v: "giây 80–90: đã rollback, DB mới ngập", term: [T("70 s  recommend về 30 ms", "ok"), T("80-90 s  db_hang 1230", "err"),')
rep('n: "Nguyên nhân đầu đã hết, recommend khỏe lại. Nhưng product-db ứ truy vấn, truy vấn nào cũng quá 500 ms nên bị bỏ, không ghi được vào cache. Một trăm giây sau tỉ lệ thành công vẫn là 0." },',
    'n: "Sửa xong recommend thì product được thả, và toàn bộ tải đổ qua cache trống xuống DB. Truy vấn nào cũng quá 500 ms nên bị bỏ, không ghi được vào cache. Một trăm giây sau tỉ lệ thành công vẫn là 0." },')
rep('home chờ product quá 2 giây rồi thử lại, còn đầy sớm hơn cả product. Bên gọi không cần bên kia sập, chỉ cần bên kia chậm.',
    'home đầy còn sớm hơn product, trước cả khi có timeout nào nổ: 100 chỗ ÷ 150 request mỗi giây ≈ 0,7 giây không ai trả lời là hết. Bên gọi không cần bên kia sập, chỉ cần bên kia chậm.')
rep('T("db_hang tăng khoảng 220 mỗi giây", "err")','T("db_hang tăng ~220/s: 370 vào, 150 ra", "err")')
rep('product bỏ đi, DB vẫn chạy cho xong, kết quả không ai ghi vào cache.','product bỏ đi, DB vẫn chạy cho xong, kết quả không ai ghi vào cache. Thử lại đẩy lượng vào từ 330 lên khoảng 370.')
rep('Cache lạnh: database nhận 330, truy vấn quá 500 ms','Cache lạnh: database nhận 330 (cộng thử lại thành khoảng 370), truy vấn quá 500 ms')
rep('v: "Bước 1–3: chặn 70%, tắt thử lại, rồi mới khởi động lại"','v: "Bước 1–3: giảm tải trước, rồi khởi động lại product"')
rep('T("100 s  chặn 70%, tắt thử lại, restart", "p")','T("100 s  chặn 70%, tắt thử lại", "p"), T("100 s  restart product, xóa hàng DB", "p")')
rep('{ r: 1, m: 5, v: "Bước 4','{ r: 1, m: 6, v: "Bước 4')
# lab, bài tập
rep('Thứ tự sáu dịch vụ đầu khớp nhau.','Sáu dịch vụ đầu khớp nhau, trừ một chỗ: lab cho `cart` và `search` cùng giây 1,91 nên xếp theo tên, mô phỏng thì `search` cạn trước.')
rep('rồi chạy lại. Trước khi chạy, tính 330 × 0,6 và đoán.','rồi chạy lại (các nấc mở sau giữ nguyên). Trước khi chạy, tính 330 × 0,6 và đoán `db_hang` đi đâu.')
rep('4. Đổi số pod `recommend` từ 2 thành 20. Có cứu được không? Tính `rps × thời gian giữ` để giải thích.','4. Đổi số pod `recommend` từ 2 thành 20 rồi chạy `de-nguyen`. Có cứu được không? Tính `rps × thời gian giữ` của `product` để giải thích.')
open(p,'w',encoding='utf8',newline='\n').write(s)

/* =====================================================================
   Chương 10 · Giao dịch: từ một nút tới nhiều nút
   10.1 ACID thật sự là gì
   ===================================================================== */
const MAILN = {U:[90, 60, "người đọc", 30], M:[300, 60, "hộp thư", 34], C:[300, 210, "số chưa đọc", 38], W:[90, 210, "người gửi", 30]};
const sceneACID = () => {
  const tx = V3("seq", {lanes:[["Ứng dụng"], ["CSDL"]], T:10, X0:130, gap:150});
  const acid = V3("grid", {rows:["A", "C", "I", "D"], cols:["nghĩa là", "ai lo"], X0:180, cw:140, ch:34, gy:10, Y0:120, size:13});
  const mail = V3("graph", {nodes: MAILN, edges:[["W", "M"], ["W", "C"], ["U", "M"], ["U", "C"]], directed: true});
  return mix3({
    idleTitle:"Một nhóm thao tác, một kết quả", tick: 3000,
    idle:"Giao dịch gom nhiều lần đọc và ghi thành một đơn vị: hoặc tất cả có hiệu lực, hoặc không gì cả. Nhờ vậy ứng dụng khỏi phải lo nửa chừng hỏng thì dọn thế nào.",
    acts:[
      {t:"Chuyển 100 đồng trong một giao dịch", view: tx, beats:[
        {msg:[[0, 1.8, 1, 2.6, "BEGIN", "accent"], [0, 3.4, 1, 4.2, "A −100", "accent"]],
         cap:`Ứng dụng mở giao dịch và trừ 100 đồng ở tài khoản A. Chưa ai khác thấy thay đổi này.`},
        {msg:[[0, 5, 1, 5.8, "B +100", "accent"], [0, 6.6, 1, 7.4, "COMMIT", "green"]],
         cap:`Cộng vào B rồi xác nhận. Chỉ ở COMMIT cả hai lần ghi mới có hiệu lực, cùng một lúc.`},
        {ev:[[1, 8.6, "cả hai, bền", "green", 0]],
         cap:`Kleppmann: giao dịch là cách đơn giản hoá mô hình lập trình. Lỗi giữa chừng thì giao dịch bị huỷ và <b>thử lại an toàn</b>, vì không có gì nửa vời ở lại.`}]},
      {t:"Bốn chữ của ACID, ai giữ chữ nào", view: acid, beats:[
        {c:{"0,0":["bỏ cả", "green"], "0,1":["CSDL"], "3,0":["không mất", "green"], "3,1":["CSDL"]},
         cap:`<b>Nguyên tử</b> thực ra là <i>huỷ được</i>: lỗi giữa chừng thì mọi lần ghi bị bỏ. <b>Bền</b>: đã xác nhận thì không mất, kể cả khi máy sập.`},
        {c:{"2,0":["như lần lượt", "green"], "2,1":["CSDL"]},
         cap:`<b>Cô lập</b>: các giao dịch chạy cùng lúc không giẫm lên nhau. Sách giáo khoa gọi là khả tuần tự; thực tế hiếm cơ sở dữ liệu bật mức này mặc định.`},
        {c:{"1,0":["bất biến", "amber"], "1,1":["ứng dụng", "amber"]}, cp:1,
         cap:`<b>Nhất quán</b> là bất biến của ứng dụng, như tổng có và nợ luôn cân. Cơ sở dữ liệu không tự biết bất biến đó. Kleppmann: chữ C "không thật sự thuộc về ACID", nó được thêm vào cho đủ chữ.`}]},
      {t:"Ghi một đối tượng và nhiều đối tượng", view: mail, beats:[
        {pk:[["W", "M", "", "accent", 0], ["W", "C", "", "accent", 1]],
         cap:`Ví dụ của Kleppmann: thư mới vào hộp thư, và bộ đếm thư chưa đọc tăng 1. Hai lần ghi vào hai chỗ.`},
        {pk:[["U", "M", "", "violet", 0], ["U", "C", "", "violet", 0]], n:{C:{tone:"amber"}}, tg:[["C", "đếm = 0?", "amber", 1]],
         cap:`Không có cô lập, người đọc có thể thấy thư mới mà bộ đếm vẫn 0. Không có nguyên tử, ghi thư xong mà tăng bộ đếm lỗi thì hai thứ lệch nhau mãi.`},
        {n:{M:{tone:"green"}, C:{tone:"green"}},
         cap:`Thao tác trên <b>một</b> đối tượng (một bản ghi) thì hầu như mọi bộ lưu trữ đều nguyên tử và cô lập, kể cả tăng nguyên tử hay so sánh rồi đặt. Giao dịch thật sự là nhóm thao tác trên <b>nhiều</b> đối tượng.`}]},
    ]});
};

const sceneACIDFail = () => {
  const dup = V3("seq", {lanes:[["Ứng dụng"], ["CSDL"]], T:10, X0:130, gap:150});
  const storm = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ tải", xt:[], yt:[]});
  const key = V3("seq", {lanes:[["Ứng dụng"], ["CSDL"]], T:10, X0:130, gap:150});
  const back = V3("chart", {x:[0, 10], y:[0, 10], xl:"lần thử →", yl:"↑ thời gian chờ", xt:[[1, "1"], [3, "2"], [5, "3"], [7, "4"], [9, "5"]], yt:[]});
  const kind = V3("grid", {rows:["deadlock", "mất mạng", "vi phạm UNIQUE", "gửi email"], cols:["thử lại?"], X0:220, cw:150, ch:34, gy:10, Y0:120, size:13});
  return mix3({
    idleTitle:"Huỷ rồi thử lại, nhưng thử sai cách", tick: 3100,
    idle:"Huỷ giao dịch là để thử lại an toàn. Nhưng nhiều khung ORM như ActiveRecord hay Django không tự thử lại, còn thử lại máy móc thì có bốn cái bẫy.",
    acts:[
      {fail:true, t:"Lỗi 1 · đã commit mà khách tưởng hỏng", view: dup, beats:[
        {msg:[[0, 1.8, 1, 2.8, "đặt hàng", "accent"]], ev:[[1, 3.6, "COMMIT xong", "green", 0]],
         cap:`Giao dịch đã thành công trên máy chủ.`},
        {msg:[[1, 4.4, 0, 5.4, "", "red", "lost"]], ev:[[0, 6, "hết giờ chờ", "red", 0]],
         cap:`Gói xác nhận bị mất trên đường về. Khách chỉ thấy hết giờ chờ.`},
        {msg:[[0, 6.8, 1, 7.8, "đặt lại", "red"]], ev:[[1, 8.6, "hai đơn", "red", 0]],
         cap:`Khách thử lại và đơn hàng chạy hai lần. Thử lại chỉ an toàn khi biết chắc lần trước chưa xong.`}]},
      {fail:true, t:"Lỗi 2 · quá tải mà còn thử lại", view: storm, beats:[
        {hl:{c:[6, "sức chịu", "amber"]}, ln:{a:[[[0, 3], [3, 4], [4, 7]], "accent", "", "", 1]},
         cap:`Máy chủ quá tải nên huỷ bớt giao dịch.`},
        {ln:{b:[[[4, 7], [5, 8.6], [7, 9.6], [10, 9.8]], "red", "", "", 1]},
         cap:`Mọi khách cùng thử lại ngay, tải tăng thêm, càng nhiều giao dịch bị huỷ. Thử lại làm quá tải <b>tệ hơn</b>, thành vòng phản hồi.`}]},
      {fix:true, t:"Cách 1 · mã chống lặp cho mỗi yêu cầu", view: key, beats:[
        {msg:[[0, 1.8, 1, 2.8, "đặt, mã 71", "accent"]], ev:[[1, 3.6, "lưu mã 71", "green", 0]],
         cap:`Khách gắn một mã duy nhất cho yêu cầu. Cơ sở dữ liệu ghi mã đó <b>trong cùng giao dịch</b> với đơn hàng.`},
        {msg:[[0, 6, 1, 7, "đặt, mã 71", "accent"]], ev:[[1, 7.8, "đã có 71", "green", 0]],
         cap:`Lần thử lại mang cùng mã, máy chủ thấy đã làm rồi nên trả lại kết quả cũ. Cái giá: thêm một bảng mã và phải dọn mã cũ.`}]},
      {fix:true, t:"Cách 2 · giới hạn số lần, chờ tăng dần", view: back, beats:[
        {bar:{a:[1, 1, "green", "", 40], b:[3, 2, "green", "", 40], c:[5, 4, "green", "", 40], d:[7, 8, "green", "", 40]},
         cap:`Thử lại sau 1, 2, 4, 8 đơn vị thời gian (lùi theo hàm mũ), cộng thêm chút ngẫu nhiên để khách không cùng thử một lúc.`},
        {pt:{s:[9, 2, "dừng", "red"]},
         cap:`Quá số lần thì dừng và báo lỗi. Cái giá: khách chờ lâu hơn khi lỗi chỉ thoáng qua.`}]},
      {fix:true, t:"Cách 3 · chỉ thử lại lỗi thoáng qua", view: kind, beats:[
        {c:{"0,0":["có", "green"], "1,0":["có", "green"]},
         cap:`Kleppmann: chỉ đáng thử lại lỗi tạm thời: deadlock, vi phạm cô lập, mạng ngắt chốc lát, chuyển đổi dự phòng.`},
        {c:{"2,0":["không", "red"], "3,0":["tách ra", "amber"]}, cp:1,
         cap:`Lỗi vĩnh viễn như vi phạm ràng buộc thì thử lại vô ích. Tác dụng phụ ngoài cơ sở dữ liệu (gửi email) vẫn xảy ra dù giao dịch bị huỷ, nên phải tách ra hoặc dùng cam kết hai pha (10.5).`}]},
    ]});
};

/* =====================================================================
   10.2 Read committed và snapshot isolation
   ===================================================================== */
const sceneRC = () => {
  const dr = V3("seq", {lanes:[["Bên ghi"], ["CSDL"], ["Bên đọc"]], T:10, X0:96, gap:92});
  const dw = V3("grid", {rows:["Alice", "Bob"], cols:["xe", "hoá đơn"], X0:180, cw:150, ch:42, gy:18, Y0:130, size:14});
  const imp = V3("grid", {rows:["giá trị cũ", "giá trị mới", "người đọc"], cols:["trong lúc ghi"], X0:220, cw:160, ch:40, gy:14, Y0:125, size:14});
  return mix3({
    idleTitle:"Chỉ đọc và ghi đè thứ đã commit", tick: 3000,
    idle:"Read committed là mức cô lập cơ bản nhất, mặc định của Oracle 11g, PostgreSQL, SQL Server 2012 và nhiều hệ khác. Nó hứa hai điều: không đọc bẩn và không ghi bẩn.",
    acts:[
      {t:"Không đọc bẩn", view: dr, beats:[
        {msg:[[0, 1.8, 1, 2.8, "x = 3", "accent"]], ev:[[1, 3.4, "chưa commit", "amber", 0]],
         cap:`Một giao dịch đã ghi x = 3 nhưng chưa commit.`},
        {msg:[[2, 4.4, 1, 5.2, "đọc x", "violet"], [1, 5.8, 2, 6.6, "x = 2", "violet"]],
         cap:`Giao dịch khác đọc x vẫn thấy giá trị cũ 2. Nếu thấy 3 mà sau đó bên ghi huỷ, nó đã dựa vào một giá trị <b>chưa từng tồn tại</b>.`},
        {msg:[[0, 7.2, 1, 8, "COMMIT", "green"]], ev:[[2, 8.8, "giờ thấy 3", "green", 0]],
         cap:`Chỉ khi commit xong giá trị mới hiện ra với mọi người, cùng lúc cho mọi đối tượng giao dịch đã ghi.`}]},
      {t:"Không ghi bẩn", view: dw, beats:[
        {c:{"0,0":["Alice", "accent"], "1,1":["Bob", "red"]},
         cap:`Ví dụ của Kleppmann: Alice và Bob cùng mua một chiếc xe; mỗi lần mua ghi hai chỗ: chủ xe và người nhận hoá đơn. Alice ghi chủ xe trước, Bob ghi hoá đơn trước; rồi mỗi người ghi đè chỗ kia trong lúc người kia chưa commit.`},
        {c:{"0,1":["Alice", "accent"], "1,0":["Bob", "red"]}, cp:1,
         cap:`Kết quả: xe về Bob mà hoá đơn gửi Alice. Read committed chặn việc này: ghi lên đối tượng đang bị giao dịch khác ghi dở thì phải chờ.`}]},
      {t:"Cài đặt: khoá dòng và giữ bản cũ", view: imp, beats:[
        {c:{"0,0":["giữ lại", "green"], "1,0":["khoá ghi", "accent"]},
         cap:`Chống ghi bẩn: khoá mức dòng, giữ tới lúc commit. Chống đọc bẩn: cơ sở dữ liệu nhớ cả giá trị cũ đã commit lẫn giá trị mới đang ghi.`},
        {c:{"2,0":["đọc bản cũ", "green"]}, cp:1,
         cap:`Người đọc được trả bản cũ cho tới khi bên ghi commit. Khoá đọc thì không ai dùng: một giao dịch ghi lâu sẽ chặn mọi người đọc.`}]},
    ]});
};

const MVN = {R:[250, 60, "gốc mới", 30], O:[90, 60, "gốc cũ", 30], A:[90, 210, "trang A", 28], B:[250, 210, "trang B", 28], B2:[410, 210, "trang B'", 30]};
const sceneRCFail = () => {
  const skew = V3("seq", {lanes:[["Alice"], ["TK 1"], ["TK 2"]], T:10, X0:96, gap:92});
  const bk = V3("grid", {rows:["bảng 1", "bảng 2"], cols:["lúc sao", "khớp?"], X0:180, cw:140, ch:42, gy:18, Y0:130, size:14});
  const mv = V3("grid", {rows:["TK2 = 500", "TK2 = 400"], cols:["tạo bởi", "xoá bởi"], X0:180, cw:140, ch:42, gy:18, Y0:130, size:14});
  const vis = V3("grid", {rows:["giao dịch 12", "giao dịch 14"], cols:["thấy TK2"], X0:220, cw:160, ch:42, gy:18, Y0:130, size:14});
  const cow = V3("graph", {nodes: MVN, edges:[["O", "A"], ["O", "B"], ["R", "A"], ["R", "B2"]], directed: true});
  return mix3({
    idleTitle:"Tiền biến mất khi xem số dư", tick: 3100,
    idle:"Read committed vẫn để lọt một bất thường: đọc lệch (read skew), còn gọi là đọc không lặp lại. Hai lần đọc trong cùng giao dịch thấy hai thời điểm khác nhau của dữ liệu.",
    acts:[
      {fail:true, t:"Lỗi 1 · Alice thấy mất 100 đồng", view: skew, beats:[
        {msg:[[0, 2.4, 1, 3.2, "đọc", "violet"], [1, 4.4, 0, 5.2, "500", "violet"]],
         cap:`Alice có 1000 đồng chia hai tài khoản, mỗi bên 500. Cô đọc tài khoản 1: 500.`},
        {ev:[[1, 5.8, "+100", "amber", 0], [2, 5.8, "−100", "amber", 0]],
         cap:`Đúng lúc đó một giao dịch chuyển 100 đồng từ tài khoản 2 sang tài khoản 1 rồi commit.`},
        {msg:[[0, 6.4, 2, 7.2, "đọc", "violet"], [2, 7.6, 0, 8.4, "400", "red"]], ev:[[0, 9.2, "tổng 900?", "red", 0]],
         cap:`Đọc tài khoản 2 thấy 400. Tổng là 900, như thể 100 đồng bốc hơi. Mọi giá trị đều đã commit, nên read committed không chặn.`}]},
      {fail:true, t:"Lỗi 2 · bản sao lưu ghép hai thời điểm", view: bk, beats:[
        {c:{"0,0":["9 giờ"], "1,0":["10 giờ", "amber"]},
         cap:`Sao lưu cả cơ sở dữ liệu mất hàng giờ, trong khi ghi vẫn chạy. Phần đầu chụp lúc 9 giờ, phần sau lúc 10 giờ.`},
        {c:{"0,1":["?"], "1,1":["lệch", "red"]}, cp:1,
         cap:`Khôi phục từ bản này thì sự lệch thành vĩnh viễn. Truy vấn phân tích lâu và kiểm tra toàn vẹn cũng gặp đúng chuyện này.`}]},
      {fix:true, t:"Cách 1 · nhiều phiên bản mỗi dòng", view: mv, beats:[
        {c:{"0,0":["GD 3"], "1,0":["GD 13", "accent"], "0,1":["GD 13", "amber"]},
         cap:`<b>Cô lập ảnh chụp</b> cài bằng MVCC (PostgreSQL): mỗi dòng mang mã giao dịch tạo ra nó và mã giao dịch xoá nó. Sửa là xoá dòng cũ và tạo dòng mới.`},
        {c:{"1,1":["–"]}, cp:1,
         cap:`Giao dịch 13 trừ 100 ở tài khoản 2: dòng 500 bị đánh dấu xoá bởi 13, dòng 400 do 13 tạo. Cả hai dòng cùng nằm trong bảng.`}]},
      {fix:true, t:"Cách 1 · mỗi giao dịch một ảnh chụp", view: vis, beats:[
        {c:{"0,0":["500", "green"]},
         cap:`Luật thấy: bỏ qua ghi của giao dịch còn dở lúc mình bắt đầu (dù sau đó nó commit), đã huỷ, hoặc bắt đầu sau mình. Giao dịch 12 bắt đầu trước 13 nên vẫn thấy 500, dù 13 đã commit.`},
        {c:{"1,0":["400", "green"]}, cp:1,
         cap:`Giao dịch 14 bắt đầu sau khi 13 commit nên thấy 400. Người đọc không chặn người ghi và ngược lại. Cái giá: bản cũ phải được dọn rác, và giao dịch chạy lâu giữ bản cũ lại.`}]},
      {fix:true, t:"Cách 2 · cây B chép khi ghi", view: cow, beats:[
        {pk:[["O", "A", "", "accent", 0], ["O", "B", "", "accent", 0]],
         cap:`CouchDB, Datomic, LMDB không ghi đè trang của cây B. Ghi tạo bản sao các trang bị sửa, ngược lên tới gốc.`},
        {n:{R:{tone:"green"}, B2:{tone:"green"}}, pk:[["R", "A", "", "green", 0], ["R", "B2", "", "green", 0]], tg:[["A", "dùng chung", "green", 1]],
         cap:`Mỗi gốc là một ảnh chụp nhất quán; trang không đổi được dùng chung. Không cần lọc theo mã giao dịch. Cái giá: cần tiến trình nền gom rác và nén.`}]},
      {fix:true, t:"Cách 3 · khoá đọc giữ tới cuối", view: bk, beats:[
        {c:{"0,0":["khoá"], "1,0":["khoá"], "0,1":["khớp", "green"], "1,1":["khớp", "green"]},
         cap:`Giữ khoá đọc trên mọi thứ đã đọc cho tới khi giao dịch xong: không ai sửa được nên lần đọc sau vẫn khớp.`},
        {c:{"0,0":["chặn ghi", "red"], "1,0":["chặn ghi", "red"]}, cp:1,
         cap:`Cái giá: một lần sao lưu dài chặn mọi lần ghi hàng giờ. Đó là lý do cơ sở dữ liệu thật dùng ảnh chụp cho sao lưu và phân tích.`}]},
    ]});
};
/* =====================================================================
   10.3 Lost update, write skew, phantom
   ===================================================================== */
const sceneAnom = () => {
  const lu = V3("seq", {lanes:[["GD 1"], ["Bộ đếm"], ["GD 2"]], T:10, X0:96, gap:92});
  const ws = V3("seq", {lanes:[["Alice"], ["Bảng trực"], ["Bob"]], T:10, X0:96, gap:92});
  const tb = V3("grid", {rows:["đọc bẩn", "đọc lệch", "mất cập nhật", "lệch ghi"], cols:["RC", "ảnh chụp"], X0:200, cw:120, ch:34, gy:10, Y0:120, size:13});
  return mix3({
    idleTitle:"Hai người cùng ghi, một người thua", tick: 3000,
    idle:"Read committed và ảnh chụp nói về chuyện người đọc thấy gì. Khi hai giao dịch cùng ghi, còn những bất thường khác: mất cập nhật, lệch ghi và bóng ma.",
    acts:[
      {t:"Mất cập nhật: hai lần tăng chỉ còn một", view: lu, beats:[
        {msg:[[0, 1.8, 1, 2.6, "đọc", "accent"], [2, 2.2, 1, 3, "đọc", "violet"]], ev:[[1, 3.6, "42", "", 0]],
         cap:`Hai giao dịch cùng tăng một bộ đếm. Mỗi bên đọc giá trị hiện tại: 42.`},
        {msg:[[0, 4.6, 1, 5.4, "ghi 43", "accent"], [2, 6.4, 1, 7.2, "ghi 43", "violet"]],
         cap:`Mỗi bên cộng 1 vào giá trị mình đọc rồi ghi lại 43. Đây là chu trình <b>đọc, sửa, ghi</b>.`},
        {ev:[[1, 8.4, "43, không phải 44", "red", 0]],
         cap:`Lần ghi sau đè mất lần ghi trước. Cùng kiểu: hai người sửa một trang wiki, cập nhật một tài liệu JSON phức tạp, ghi số dư sau khi tính.`}]},
      {t:"Lệch ghi: hai bác sĩ cùng nghỉ trực", view: ws, beats:[
        {msg:[[0, 1.8, 1, 2.6, "đếm", "accent"], [2, 3, 1, 3.8, "đếm", "violet"]], ev:[[1, 4.4, "2 người", "", 0]],
         cap:`Ví dụ của Kleppmann: luật là luôn có ít nhất một bác sĩ trực. Alice và Bob cùng mệt, cùng xin nghỉ, cùng lúc. Mỗi người kiểm tra: đang có 2 người trực.`},
        {msg:[[0, 5.6, 1, 6.4, "Alice nghỉ", "accent"], [2, 7, 1, 7.8, "Bob nghỉ", "violet"]],
         cap:`Thấy còn người khác nên mỗi người cập nhật <b>dòng của mình</b>. Hai lần ghi vào hai đối tượng khác nhau, nên không có xung đột ghi nào để phát hiện.`},
        {ev:[[1, 8.8, "0 người trực", "red", 0]],
         cap:`Cả hai commit, ca trực trống. Ảnh chụp không chặn được vì mỗi bên đọc một ảnh chụp đúng, chỉ là quyết định dựa trên một <b>tiền đề</b> đã hết đúng.`}]},
      {t:"Mức cô lập nào chặn bất thường nào", view: tb, beats:[
        {c:{"0,0":["chặn", "green"], "0,1":["chặn", "green"], "1,0":["lọt", "red"], "1,1":["chặn", "green"]},
         cap:`Read committed chặn đọc bẩn. Ảnh chụp chặn thêm đọc lệch.`},
        {c:{"2,0":["lọt", "red"], "2,1":["tuỳ hệ", "amber"], "3,0":["lọt", "red"], "3,1":["lọt", "red"]}, cp:1,
         cap:`Mất cập nhật: PostgreSQL repeatable read, Oracle serializable, SQL Server ảnh chụp tự phát hiện; MySQL InnoDB repeatable read thì không. Lệch ghi thì mọi mức yếu đều để lọt; chỉ khả tuần tự mới chặn.`}]},
    ]});
};

const sceneAnomFail = () => {
  const room = V3("grid", {rows:["phòng 123", "đặt của A", "đặt của B"], cols:["12:00", "12:30"], X0:180, cw:140, ch:40, gy:14, Y0:125, size:14});
  const at = V3("seq", {lanes:[["GD 1"], ["Bộ đếm"], ["GD 2"]], T:10, X0:96, gap:92});
  const lk = V3("seq", {lanes:[["Alice"], ["Bảng trực"], ["Bob"]], T:10, X0:96, gap:92});
  const mat = V3("grid", {rows:["phòng 123", "phòng 124"], cols:["12:00", "12:15", "12:30"], X0:180, cw:96, ch:40, gy:16, Y0:130, size:13});
  return mix3({
    idleTitle:"Kiểm tra rồi ghi, giữa chừng bị chen", tick: 3100,
    idle:"Mọi bất thường ở đây theo cùng một mẫu: đọc để kiểm tra một điều kiện, quyết định, rồi ghi. Giao dịch khác chen vào giữa làm điều kiện hết đúng.",
    acts:[
      {fail:true, t:"Lỗi · bóng ma khi đặt phòng", view: room, beats:[
        {c:{"0,0":["trống", "green"], "0,1":["trống", "green"]},
         cap:`Hai người cùng đặt phòng 123 từ 12:00 tới 13:00. Mỗi bên đếm các lượt đặt trùng giờ: 0.`},
        {c:{"1,0":["A", "accent"], "1,1":["A", "accent"], "2,0":["B", "red"], "2,1":["B", "red"]}, cp:1,
         cap:`Cả hai INSERT một lượt đặt mới và commit. Phòng bị đặt hai lần. Khác bác sĩ: dòng bị tranh chưa hề tồn tại lúc kiểm tra, nên không có gì để khoá. Kleppmann gọi đó là <b>bóng ma</b>.`}]},
      {fix:true, t:"Cách 1 · phép ghi nguyên tử", view: at, beats:[
        {msg:[[0, 1.8, 1, 2.8, "+1", "accent"], [2, 2.6, 1, 3.6, "+1", "violet"]], ev:[[1, 5, "44", "green", 0]],
         cap:`<code>UPDATE counters SET value = value + 1</code>: cơ sở dữ liệu tự khoá đối tượng khi đọc rồi ghi, hai lần tăng không đè nhau.`},
        {msg:[[2, 6.2, 1, 7, "đặt 44 nếu 43", "violet"]], ev:[[1, 8.2, "không khớp, thử lại", "amber", 0]],
         cap:`Không có phép nguyên tử hợp thì <b>so sánh rồi ghi</b>: chỉ ghi nếu giá trị chưa đổi. Cái giá: chỉ hợp với một đối tượng, và nếu điều kiện đọc từ ảnh chụp cũ thì vẫn không an toàn.`}]},
      {fix:true, t:"Cách 2 · khoá các dòng đã đọc", view: lk, beats:[
        {msg:[[0, 1.8, 1, 2.8, "FOR UPDATE", "accent"]],
         cap:`<code>SELECT ... WHERE on_call AND shift_id = 1234 FOR UPDATE</code>: Alice khoá mọi dòng mà quyết định của cô dựa vào.`},
        {msg:[[2, 4.4, 1, 5.4, "FOR UPDATE", "violet"]], ev:[[2, 6.2, "phải chờ", "amber", 0], [2, 8.4, "còn 1, ở lại", "green", 1]],
         cap:`Bob phải chờ Alice commit, rồi thấy chỉ còn mình trực. Cái giá: chỉ được khi các dòng cần khoá <b>đã có</b>; với bóng ma như đặt phòng thì không có dòng nào để khoá.`}]},
      {fix:true, t:"Cách 3 · tạo sẵn dòng để khoá", view: mat, beats:[
        {c:{"0,0":["ô"], "0,1":["ô"], "0,2":["ô"], "1,0":["ô"], "1,1":["ô"], "1,2":["ô"]},
         cap:`<b>Vật chất hoá xung đột</b>: tạo trước một bảng mọi cặp phòng và khung 15 phút trong sáu tháng tới.`},
        {c:{"0,0":["A khoá", "accent"], "0,1":["A khoá", "accent"]}, cp:1,
         cap:`Đặt phòng thì <code>FOR UPDATE</code> các ô của khung giờ, giờ đã có thứ để khoá. Cái giá: khó làm đúng và để cơ chế điều khiển tương tranh lọt vào mô hình dữ liệu. Kleppmann: chỉ dùng khi không có mức khả tuần tự.`}]},
    ]});
};

/* =====================================================================
   10.4 Khả tuần tự: chạy tuần tự, 2PL, SSI
   ===================================================================== */
const sceneSer = () => {
  const serial = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ giao dịch", xt:[], yt:[]});
  const tpl = V3("seq", {lanes:[["GD đọc"], ["Đối tượng"], ["GD ghi"]], T:10, X0:96, gap:92});
  const ssi = V3("seq", {lanes:[["Alice"], ["Bảng trực"], ["Bob"]], T:10, X0:96, gap:92});
  return mix3({
    idleTitle:"Ba cách cho kết quả như chạy lần lượt", tick: 3000,
    idle:"Khả tuần tự là mức cô lập mạnh nhất: kết quả như thể các giao dịch chạy lần lượt, không chồng nhau. Có ba cách cài: chạy thật sự lần lượt, khoá hai pha, và SSI.",
    acts:[
      {t:"Cách thứ nhất: chạy thật sự lần lượt", view: serial, beats:[
        {bar:{a:[1, 3, "accent", "", 40], b:[2.4, 3, "violet", "", 40], c:[3.8, 3, "green", "", 40], d:[5.2, 3, "accent", "", 40], e:[6.6, 3, "violet", "", 40]},
         cap:`Một luồng duy nhất chạy từng giao dịch. VoltDB/H-Store, Redis, Datomic làm vậy. Chạy được khi dữ liệu nằm trong RAM và giao dịch ngắn.`},
        {pt:{s:[5, 7.6, "thủ tục lưu sẵn", "violet"]},
         cap:`Không có chuyện chờ người dùng giữa chừng: cả giao dịch gửi lên một lần dưới dạng <b>thủ tục lưu sẵn</b> (VoltDB dùng Java hay Groovy, Redis dùng Lua). Thông lượng giới hạn bởi một nhân CPU, trừ khi chia phân vùng.`}]},
      {t:"Cách thứ hai: khoá hai pha (2PL)", view: tpl, beats:[
        {msg:[[0, 1.8, 1, 2.8, "khoá chia sẻ", "accent"]], ev:[[0, 3.4, "đọc", "accent", 0]],
         cap:`Đọc thì lấy khoá <b>chia sẻ</b>; nhiều người đọc giữ cùng lúc được. Ghi thì lấy khoá <b>độc quyền</b>.`},
        {msg:[[2, 4.2, 1, 5.2, "khoá độc quyền", "violet"]], ev:[[2, 6, "phải chờ", "red", 0]],
         cap:`Người ghi phải chờ mọi người đọc xong, và người đọc cũng phải chờ người ghi. Khác ảnh chụp, nơi đọc không chặn ghi.`},
        {ev:[[0, 7.4, "commit, nhả khoá", "green", 0], [2, 8.6, "ghi", "violet", 1]],
         cap:`Khoá giữ tới cuối giao dịch: pha một lấy khoá, pha hai nhả khoá. Thêm <b>khoá vị từ</b> hoặc khoá khoảng chỉ mục để chặn cả bóng ma. Cái giá ở mục lỗi ngay sau.`}]},
      {t:"Cách thứ ba: SSI phát hiện lúc commit", view: ssi, beats:[
        {msg:[[0, 1.8, 1, 2.6, "đọc: 2 người", "accent"], [2, 2.6, 1, 3.4, "đọc: 2 người", "violet"]],
         cap:`Ảnh chụp khả tuần tự: không ai chờ ai, mỗi bên đọc ảnh chụp của mình như thường. Cơ sở dữ liệu ghi nhận ai đã đọc gì.`},
        {msg:[[0, 4.4, 1, 5.2, "Alice nghỉ", "accent"], [0, 6, 1, 6.8, "COMMIT", "green"]],
         cap:`Alice ghi và commit trước. Lần ghi đó làm cho thứ Bob đã đọc trở nên cũ.`},
        {msg:[[2, 7.2, 1, 8, "COMMIT", "red"]], ev:[[2, 8.8, "huỷ, thử lại", "red", 0]],
         cap:`Khi Bob commit, cơ sở dữ liệu thấy <b>tiền đề</b> của Bob đã sai nên huỷ giao dịch của Bob. PostgreSQL dùng SSI từ bản 9.1; FoundationDB dùng thuật toán tương tự, trải việc kiểm tra xung đột ra nhiều máy.`}]},
    ]});
};

const DLN = {A:[110, 80, "GD A", 30], B:[390, 80, "GD B", 30], X:[110, 220, "dòng x", 28], Y:[390, 220, "dòng y", 28]};
const sceneSerFail = () => {
  const dl = V3("graph", {nodes: DLN, edges:[["A", "X"], ["B", "Y"], ["A", "Y"], ["B", "X"]], directed: true});
  const lat = V3("chart", {x:[0, 10], y:[0, 10], xl:"mức tranh chấp →", yl:"↑ độ trễ p99", xt:[], yt:[]});
  const ab = V3("chart", {x:[0, 10], y:[0, 10], xl:"mức tranh chấp →", yl:"↑ tỉ lệ huỷ", xt:[], yt:[]});
  const part = V3("grid", {rows:["một phân vùng", "nhiều phân vùng"], cols:["giao dịch/giây"], X0:220, cw:170, ch:42, gy:18, Y0:130, size:14});
  return mix3({
    idleTitle:"Khoá hai pha: kẹt và chậm ở đuôi", tick: 3100,
    idle:"Suốt khoảng 30 năm, 2PL là thuật toán khả tuần tự duy nhất được dùng rộng rãi. Nhiều người tránh nó vì hiệu năng: thông lượng thấp hơn hẳn, độ trễ đuôi bất ổn, và deadlock thường xuyên hơn.",
    acts:[
      {fail:true, t:"Lỗi 1 · hai giao dịch chờ nhau mãi", view: dl, beats:[
        {e:{"A-X":{tone:"accent", text:"giữ"}, "B-Y":{tone:"violet", text:"giữ"}},
         cap:`A giữ khoá dòng x, B giữ khoá dòng y.`},
        {e:{"A-Y":{tone:"red"}, "B-X":{tone:"red"}}, n:{A:{tone:"red"}, B:{tone:"red"}}, tg:[["A", "chờ y", "red", 0], ["B", "chờ x", "red", 0]],
         cap:`A cần y, B cần x. Không ai nhả khoá vì khoá giữ tới cuối giao dịch: <b>deadlock</b>. Với 2PL khả tuần tự, deadlock xảy ra thường hơn nhiều so với read committed dùng khoá.`}]},
      {fail:true, t:"Lỗi 2 · độ trễ đuôi nhảy vọt", view: lat, beats:[
        {ln:{a:[[[0, 1.5], [4, 2], [6, 3]], "accent", "", "", 1]},
         cap:`Ít tranh chấp thì độ trễ ổn.`},
        {ln:{b:[[[6, 3], [7.5, 6], [9, 9.4]], "red", "", "", 1]},
         cap:`Kleppmann: chỉ cần <b>một</b> giao dịch chậm, hay một giao dịch đọc nhiều dữ liệu và giữ nhiều khoá, là phần còn lại của hệ đứng chờ. Độ trễ ở phân vị cao rất xấu.`}]},
      {fix:true, t:"Cách 1 · tìm deadlock, huỷ một bên", view: dl, beats:[
        {e:{"A-X":{tone:"accent"}, "B-Y":{tone:"violet"}, "A-Y":{tone:"red"}, "B-X":{tone:"red", cut:true}}, n:{B:{tone:"red"}}, tg:[["B", "bị huỷ", "red", 0]],
         cap:`Cơ sở dữ liệu tìm chu trình trong đồ thị chờ, huỷ một giao dịch để bên kia đi tiếp.`},
        {e:{"B-Y":{hide:true}, "A-Y":{tone:"green", text:"giữ"}}, n:{A:{tone:"green"}},
         cap:`A lấy được y và commit. Cái giá: ứng dụng phải tự thử lại B, và công việc của B bị bỏ phí.`}]},
      {fix:true, t:"Cách 2 · không khoá, kiểm lúc commit", view: ab, beats:[
        {ln:{a:[[[0, 0.6], [5, 1.4], [7, 2.4]], "green", "SSI", "", 1]},
         cap:`SSI không chặn ai: người đọc không chặn người ghi, truy vấn chỉ đọc chạy trên ảnh chụp không cần khoá, độ trễ dễ đoán hơn.`},
        {ln:{b:[[[7, 2.4], [8.5, 5], [10, 8.6]], "red", "", "", 1]},
         cap:`Cái giá: khi tranh chấp cao, nhiều giao dịch bị huỷ ở lúc commit, và mọi công sức của chúng phí. Giao dịch đọc rồi ghi kéo dài dễ bị huỷ, nên SSI cần giao dịch ngắn.`}]},
      {fix:true, t:"Cách 3 · mỗi phân vùng một luồng", view: part, beats:[
        {c:{"0,0":["tăng theo nhân", "green"]},
         cap:`Không khoá gì cả: mỗi phân vùng một luồng, chạy lần lượt. Giao dịch nào nằm gọn trong một phân vùng thì thông lượng tăng theo số nhân CPU.`},
        {c:{"1,0":["chậm hẳn", "red"]}, cp:1,
         cap:`Cái giá: giao dịch chạm nhiều phân vùng phải khoá chung mọi phân vùng nó chạm. VoltDB báo khoảng 1000 lần ghi xuyên phân vùng mỗi giây, không tăng được bằng thêm máy, thấp hơn giao dịch một phân vùng nhiều bậc. Dữ liệu cũng phải vừa RAM.`}]},
    ]});
};
/* =====================================================================
   10.5 Cam kết nguyên tử và 2PC
   ===================================================================== */
const PRN = {C:[250, 60, "điều phối", 34], P1:[110, 215, "CSDL 1", 30], P2:[390, 215, "CSDL 2", 30]};
const sceneTPC = () => {
  const run = V3("seq", {lanes:[["CSDL 1"], ["Điều phối"], ["CSDL 2"]], T:10, X0:96, gap:92});
  const prom = V3("graph", {nodes: PRN, edges:[["C", "P1"], ["C", "P2"]], directed: true});
  const tbl = V3("grid", {rows:["Q đã COMMIT", "Q đã ABORT", "Q còn INIT", "Q cũng READY"], cols:["P làm gì"], X0:220, cw:150, ch:34, gy:10, Y0:120, size:13});
  return mix3({
    idleTitle:"Mọi nút cùng commit hoặc cùng huỷ", tick: 3000,
    idle:"Một giao dịch ghi vào nhiều phân vùng thì không đủ để mỗi nút tự commit: có nút commit được, có nút thì không. Cam kết hai pha (2PC) thêm một bên điều phối để mọi nút ra cùng một kết quả.",
    acts:[
      {t:"Hai pha khi mọi thứ suôn sẻ", view: run, beats:[
        {msg:[[1, 1.8, 0, 2.6, "chuẩn bị?", "accent"], [1, 1.8, 2, 2.6, "", "accent"]],
         cap:`Ứng dụng đã ghi vào cả hai cơ sở dữ liệu. Khi sẵn sàng commit, bên điều phối gửi <b>chuẩn bị</b> tới mọi bên tham gia.`},
        {msg:[[0, 3.6, 1, 4.4, "có", "green"], [2, 3.6, 1, 4.4, "có", "green"]],
         cap:`Mỗi bên kiểm tra mình chắc chắn commit được (ghi dữ liệu xuống đĩa, xét ràng buộc), rồi trả lời <b>có</b>.`},
        {ev:[[1, 5.4, "ghi nhật ký", "violet", 0]], msg:[[1, 6.2, 0, 7, "", "green"], [1, 6.2, 2, 7, "", "green"]],
         cap:`Đủ phiếu có, bên điều phối ghi quyết định xuống nhật ký của mình, đó là <b>điểm cam kết</b>, rồi gửi commit cho mọi bên. Một phiếu không hay hết giờ là huỷ hết.`}]},
      {t:"Một hệ thống của những lời hứa", view: prom, beats:[
        {e:{"C-P1":{tone:"green"}, "C-P2":{tone:"green"}}, tg:[["P1", "đã hứa", "green", 0], ["P2", "đã hứa", "green", 0]],
         cap:`Trả lời có là <b>hứa</b>: chắc chắn commit được khi được bảo, kể cả nếu sập rồi dậy. Từ đây bên tham gia mất quyền tự huỷ.`},
        {n:{C:{tone:"violet"}}, tg:[["C", "không quay lại", "violet", 1]],
         cap:`Bên điều phối đã quyết thì quyết định không đổi được: gửi mãi tới khi mọi bên nhận. Hai điểm không đường lui này làm 2PC nguyên tử. Kleppmann ví như đám cưới: đã nói "con đồng ý" thì không rút lại được.`}]},
      {t:"Hết giờ chờ ở READY: hỏi nút khác", view: tbl, beats:[
        {c:{"0,0":["commit", "green"], "1,0":["huỷ", "green"]},
         cap:`Tanenbaum và van Steen: bên tham gia P đã ở READY mà chờ quá lâu thì hỏi một bên Q khác. Q đã commit hay đã huỷ thì P làm theo.`},
        {c:{"2,0":["huỷ", "green"], "3,0":["phải chờ", "red"]}, cp:1,
         cap:`Q còn INIT nghĩa là điều phối chết khi đang gửi lời mời, huỷ an toàn. Nhưng nếu mọi bên đều READY thì không ai quyết được: phải chờ điều phối dậy. Vì vậy 2PC là giao thức <b>chặn</b>.`}]},
    ]});
};

const LKN = {C:[250, 50, "điều phối", 34], P1:[110, 150, "CSDL 1", 30], R:[110, 250, "dòng x", 26], T:[390, 250, "GD khác", 30], P2:[390, 150, "CSDL 2", 30]};
const sceneTPCFail = () => {
  const crash = V3("seq", {lanes:[["CSDL 1"], ["Điều phối"], ["CSDL 2"]], T:10, X0:96, gap:92});
  const lock = V3("graph", {nodes: LKN, edges:[["C", "P1"], ["C", "P2"], ["P1", "R"], ["T", "R"]], directed: true});
  const log = V3("seq", {lanes:[["CSDL 1"], ["Điều phối"], ["CSDL 2"]], T:10, X0:96, gap:92});
  const peer = V3("graph", {nodes: PRN, edges:[["C", "P1"], ["C", "P2"], ["P1", "P2"]], directed: false});
  const rep = V3("graph", {nodes:{C1:[110, 60, "ĐP 1", 26], C2:[250, 60, "ĐP 2", 26], C3:[390, 60, "ĐP 3", 26], P1:[160, 215, "CSDL 1", 30], P2:[340, 215, "CSDL 2", 30]},
                          edges:[["C1", "C2"], ["C2", "C3"], ["C2", "P1"], ["C2", "P2"]], directed: false});
  return mix3({
    idleTitle:"Điều phối chết, các nút kẹt nghi vấn", tick: 3100,
    idle:"Điểm yếu của 2PC: sau khi đã hứa, bên tham gia không tự quyết được nữa. Nếu bên điều phối sập đúng lúc đó, các bên tham gia kẹt ở trạng thái nghi vấn, có thể rất lâu.",
    acts:[
      {fail:true, t:"Lỗi 1 · sập sau khi đã thu phiếu", view: crash, beats:[
        {msg:[[1, 1.8, 0, 2.6, "chuẩn bị?", "accent"], [1, 1.8, 2, 2.6, "", "accent"]],
         cap:`Bình thường như trước: gửi chuẩn bị.`},
        {msg:[[0, 3.6, 1, 4.4, "có", "green"], [2, 3.6, 1, 4.4, "có", "green"], [1, 5.2, 2, 6, "commit", "green", "", 1]], ev:[[1, 6.6, "sập", "red", 2, 0]],
         cap:`Cả hai đã trả lời có. Bên điều phối quyết commit, gửi cho CSDL 2, rồi sập trước khi kịp gửi tới CSDL 1.`},
        {ev:[[0, 7.6, "commit hay huỷ?", "red", 0]],
         cap:`CSDL 2 đã commit. CSDL 1 thì không biết: tự huỷ sau khi hết giờ là lệch với CSDL 2, tự commit cũng không an toàn vì có thể một bên đã bỏ phiếu không.`}]},
      {fail:true, t:"Lỗi 2 · khoá bị giữ suốt lúc nghi vấn", view: lock, beats:[
        {e:{"P1-R":{tone:"red", text:"giữ khoá"}}, n:{C:{tone:"red", dash:true}}, tg:[["P1", "nghi vấn", "red", 0]],
         cap:`Giao dịch nghi vấn vẫn giữ khoá ghi (và khoá đọc nếu là khả tuần tự) trên mọi dòng nó đã chạm, vì commit hay huỷ cũng chưa biết.`},
        {e:{"T-R":{tone:"red", text:"chờ"}}, n:{T:{tone:"red"}},
         cap:`Giao dịch khác muốn sửa các dòng đó phải chờ. Bên điều phối mất 20 phút để dậy thì các dòng đó bị khoá 20 phút. Nhật ký điều phối mất hẳn thì khoá giữ mãi, và cả ứng dụng có thể đứng.`}]},
      {fix:true, t:"Cách 1 · ghi quyết định trước khi gửi", view: log, beats:[
        {ev:[[1, 1.8, "ghi: commit", "violet", 0], [1, 4, "sập", "red", 0, 0]],
         cap:`Bên điều phối phải ghi quyết định xuống đĩa <b>trước</b> khi gửi. Sập thì sập, quyết định vẫn còn.`},
        {ev:[[1, 6.4, "dậy, đọc lại", "green", 0, 0]], msg:[[1, 7.2, 0, 8, "commit", "green"], [1, 8.2, 2, 9, "commit", "green"]],
         cap:`Khi dậy nó đọc nhật ký và gửi lại cho mọi bên nghi vấn; giao dịch không có bản ghi commit thì huỷ. Cái giá: vẫn phải chờ điều phối dậy, mỗi giao dịch thêm một lần fsync và một vòng mạng.`}]},
      {fix:true, t:"Cách 2 · các bên tham gia hỏi nhau", view: peer, beats:[
        {e:{"C-P1":{tone:"red", cut:true}, "C-P2":{tone:"red", cut:true}}, n:{C:{tone:"red", dash:true}},
         cap:`Tanenbaum và van Steen: bên đang chờ gửi <code>DECISION_REQUEST</code> cho các bên khác. Bên nào đã biết kết quả thì trả lời.`},
        {e:{"P1-P2":{tone:"green", text:"đã commit"}}, n:{P1:{tone:"green"}, P2:{tone:"green"}},
         cap:`Ở đây CSDL 2 đã nhận commit nên CSDL 1 commit theo. Cái giá: không giải được trường hợp mọi bên cùng READY; Babaoglu và Toueg đề xuất mỗi bên chuyển tiếp ngay mọi tin nhận được, đổi lại nhiều tin hơn.`}]},
      {fix:true, t:"Cách 3 · sao chép bên điều phối", view: rep, beats:[
        {n:{C2:{tone:"red", dash:true}}, e:{"C2-P1":{tone:"red", cut:true}, "C2-P2":{tone:"red", cut:true}},
         cap:`Kleppmann: cách tốt hơn trong thực tế là thay bên điều phối đơn lẻ bằng một nhóm sao chép bằng đồng thuận (Chương 11, 12).`},
        {n:{C3:{tone:"green"}}, e:{"C2-C3":{tone:"green"}}, pk:[["C3", "P1", "", "green", 0], ["C3", "P2", "", "green", 0]], tg:[["C3", "đã có quyết định", "green", 1]],
         cap:`Một bản sao khác tiếp quản với đúng quyết định đã ghi. Spanner làm 2PC trên các <b>nhóm Paxos</b> thay vì từng nút. Cái giá: thêm vòng đồng thuận cho mỗi bước.`}]},
    ]});
};

/* =====================================================================
   10.6 Cam kết ba pha
   ===================================================================== */
const sceneTPC3 = () => {
  const run = V3("seq", {lanes:[["CSDL 1"], ["Điều phối"], ["CSDL 2"]], T:12, X0:96, gap:92});
  const cmp = V3("chart", {x:[0, 10], y:[0, 10], xl:"", yl:"↑ số tin cho 2 bên", xt:[[3, "2PC"], [7, "3PC"]], yt:[]});
  const rule = V3("grid", {rows:["chưa PREPARED", "đã PREPARED"], cols:["hết giờ thì"], X0:220, cw:150, ch:42, gy:18, Y0:130, size:14});
  return mix3({
    idleTitle:"Thêm một pha để khỏi chặn", tick: 3000,
    idle:"Ba pha (Skeen) thêm một bước giữa thu phiếu và commit, cùng với hết giờ ở cả hai phía, để bên tham gia tự đi tiếp khi điều phối chết.",
    acts:[
      {t:"Đề xuất, chuẩn bị, commit", view: run, beats:[
        {msg:[[1, 1.8, 0, 2.6, "đề xuất", "accent"], [1, 1.8, 2, 2.6, "", "accent"], [0, 3.6, 1, 4.4, "có", "green"], [2, 3.6, 1, 4.4, "có", "green"]],
         cap:`Pha 1 giống 2PC: gửi đề xuất, thu phiếu.`},
        {msg:[[1, 5.4, 0, 6.2, "", "violet"], [1, 5.4, 2, 6.2, "chuẩn bị", "violet"]], ev:[[0, 7, "PREPARED", "violet", 1], [2, 7, "PREPARED", "violet", 1]],
         cap:`Pha 2 mới: báo cho mọi bên rằng <b>ai cũng đã đồng ý</b>. Giờ mỗi bên biết trạng thái của mọi bên khác.`},
        {msg:[[1, 8.8, 0, 9.6, "", "green"], [1, 8.8, 2, 9.6, "commit", "green"]],
         cap:`Pha 3: commit. Petrov: từ khi mọi bên đã vào trạng thái chuẩn bị, giao dịch sẽ commit dù bên nào sập.`}]},
      {t:"Cái giá: thêm một vòng tin", view: cmp, beats:[
        {bar:{a:[3, 4, "accent", "4", 70]},
         cap:`2PC với hai bên tham gia: hai lời mời, hai phiếu, hai lệnh commit, chưa kể xác nhận.`},
        {bar:{b:[7, 6, "violet", "6", 70]},
         cap:`3PC thêm hai tin chuẩn bị (và xác nhận của chúng). Petrov: chi phí tin nhắn lớn hơn là một lý do 3PC ít được dùng.`}]},
      {t:"Luật hết giờ của bên tham gia", view: rule, beats:[
        {c:{"0,0":["huỷ", "amber"]},
         cap:`Chưa nhận lệnh chuẩn bị mà hết giờ thì huỷ: chưa ai có thể đã commit.`},
        {c:{"1,0":["commit", "green"]}, cp:1,
         cap:`Đã PREPARED mà hết giờ thì commit: mọi bên đã đồng ý. Tanenbaum và van Steen nêu hai điều kiện của Skeen: không có trạng thái nào đi thẳng được tới cả COMMIT lẫn ABORT, và không có trạng thái chưa quyết được mà lại đi tới COMMIT.`}]},
    ]});
};

const PTN = {C:[250, 50, "điều phối", 34], P1:[90, 210, "CSDL 1", 28], P2:[250, 210, "CSDL 2", 28], P3:[410, 210, "CSDL 3", 28]};
const sceneTPC3Fail = () => {
  const part = V3("graph", {nodes: PTN, edges:[["C", "P1"], ["C", "P2"], ["C", "P3"]], directed: true});
  const slow = V3("seq", {lanes:[["CSDL 1"], ["Điều phối"], ["CSDL 2"]], T:10, X0:96, gap:92});
  const back = V3("graph", {nodes:{C1:[110, 60, "ĐP 1", 26], C2:[250, 60, "ĐP 2", 26], C3:[390, 60, "ĐP 3", 26], P1:[90, 210, "CSDL 1", 28], P2:[250, 210, "CSDL 2", 28], P3:[410, 210, "CSDL 3", 28]},
                            edges:[["C1", "C2"], ["C2", "C3"], ["C2", "P1"], ["C2", "P2"], ["C2", "P3"]], directed: false});
  const mc = V3("graph", {nodes:{C:[250, 50, "điều phối", 34], P1:[90, 190, "CSDL 1", 28], P2:[250, 250, "CSDL 2", 28], P3:[410, 190, "CSDL 3", 28]}, edges:[["P1", "P2"], ["P2", "P3"], ["P1", "P3"], ["C", "P1"]], directed: false});
  return mix3({
    idleTitle:"Chia mạng: nửa commit, nửa huỷ", tick: 3100,
    idle:"3PC chỉ không chặn khi mạng không bị chia và độ trễ có giới hạn. Petrov: nó giả định mô hình đồng bộ, không có lỗi liên lạc. Hệ thật không như vậy.",
    acts:[
      {fail:true, t:"Lỗi 1 · chia mạng giữa pha hai", view: part, beats:[
        {pk:[["C", "P1", "", "violet", 0]], n:{P1:{tone:"violet"}}, tg:[["P1", "PREPARED", "violet", 1]],
         cap:`Điều phối gửi lệnh chuẩn bị. CSDL 1 nhận được và vào PREPARED.`},
        {e:{"C-P2":{tone:"red", cut:true}, "C-P3":{tone:"red", cut:true}}, n:{C:{tone:"red", dash:true}},
         cap:`Rồi mạng chia đôi và điều phối chết. CSDL 2 và 3 chưa nhận lệnh chuẩn bị.`},
        {n:{P1:{tone:"green"}, P2:{tone:"red"}, P3:{tone:"red"}}, tg:[["P1", "hết giờ: commit", "green", 0], ["P2", "huỷ", "red", 0], ["P3", "huỷ", "red", 0]],
         cap:`Hết giờ, mỗi bên làm đúng luật: CSDL 1 commit, hai bên kia huỷ. Petrov gọi đây là <b>chia đôi não</b>: mọi bên theo đúng giao thức mà kết quả mâu thuẫn.`}]},
      {fail:true, t:"Lỗi 2 · chậm bị tưởng là chết", view: slow, beats:[
        {msg:[[1, 1.8, 0, 2.6, "chuẩn bị", "violet"]], ev:[[2, 3, "chờ…", "amber", 0]],
         cap:`Kleppmann: 3PC giả định mạng có độ trễ giới hạn và nút trả lời trong thời gian giới hạn.`},
        {ev:[[2, 5, "hết giờ: huỷ", "red", 0]], msg:[[1, 6.4, 2, 7.6, "chuẩn bị", "violet"]],
         cap:`Gói tin chỉ trễ, hay điều phối chỉ bị dừng GC, là bên tham gia đã kết luận nhầm. Với độ trễ không giới hạn (Chương 4), 3PC không đảm bảo được tính nguyên tử.`}]},
      {fix:true, t:"Cách 1 · 2PC với điều phối có bản sao", view: back, beats:[
        {n:{C2:{tone:"red", dash:true}},
         cap:`Kleppmann (bản Việt tr.367): giải pháp tốt hơn trong thực tế là giữ 2PC nhưng thay điều phối đơn lẻ bằng giao thức đồng thuận chịu lỗi.`},
        {n:{C3:{tone:"green"}}, pk:[["C3", "P1", "", "green", 0], ["C3", "P2", "", "green", 0], ["C3", "P3", "", "green", 0]],
         cap:`Đồng thuận chỉ chọn một kết quả kể cả khi mạng chia, vì cần đa số. Phía thiểu số không quyết được thì chờ, không quyết bừa. Cái giá: phía thiểu số bị chặn tới khi nối lại.`}]},
      {fix:true, t:"Cách 2 · các bên chuyển tiếp mọi tin", view: mc, beats:[
        {pk:[["C", "P1", "", "green", 0], ["P1", "P2", "", "green", 1], ["P1", "P3", "", "green", 1]],
         cap:`Tanenbaum và van Steen dẫn Babaoglu và Toueg: bên nhận tin nào thì lập tức chuyển tiếp cho mọi bên khác. Chỉ một bên nhận được quyết định là cả nhóm biết.`},
        {n:{P1:{tone:"green"}, P2:{tone:"green"}, P3:{tone:"green"}},
         cap:`Cái giá: số tin tăng theo bình phương số bên, và vẫn cần các bên nối được với nhau. Tanenbaum và van Steen cũng nhận xét 3PC hiếm khi dùng vì điều kiện làm 2PC bị chặn ít xảy ra.`}]},
    ]});
};
/* =====================================================================
   10.7 Giao dịch phân tán trong thực tế: XA, giao dịch dị thể
   ===================================================================== */
const XAN = {A:[250, 60, "máy chủ ứng dụng", 44], D:[110, 215, "CSDL", 30], Q:[390, 215, "hàng đợi tin", 36], L:[250, 140, "nhật ký ĐP", 30]};
const sceneXA = () => {
  const two = V3("grid", {rows:["nội bộ", "dị thể"], cols:["ví dụ", "giao thức"], X0:170, cw:150, ch:42, gy:18, Y0:130, size:13});
  const xa = V3("graph", {nodes: XAN, edges:[["A", "D"], ["A", "Q"], ["A", "L"]], directed: true});
  const eo = V3("seq", {lanes:[["Hàng đợi"], ["Xử lý"], ["CSDL"]], T:10, X0:96, gap:92});
  return mix3({
    idleTitle:"Hai loại giao dịch phân tán", tick: 3000,
    idle:"Giao dịch phân tán và 2PC có tiếng xấu: chậm, khó vận hành, nhiều dịch vụ đám mây không cài. Kleppmann tách hai loại hay bị đánh đồng: giao dịch nội bộ một hệ và giao dịch dị thể giữa nhiều công nghệ.",
    acts:[
      {t:"Nội bộ một hệ hay xuyên nhiều hệ", view: two, beats:[
        {c:{"0,0":["Spanner, TiDB", "green"], "0,1":["tự chọn", "green"]},
         cap:`<b>Nội bộ</b>: mọi nút chạy cùng một phần mềm (Spanner, TiDB, FoundationDB, CockroachDB, YugabyteDB, VoltDB, MySQL NDB; Kafka cũng có). Người thiết kế được tự chọn giao thức tốt hơn.`},
        {c:{"1,0":["CSDL + Kafka", "amber"], "1,1":["XA", "amber"]}, cp:1,
         cap:`<b>Dị thể</b>: hai cơ sở dữ liệu của hai hãng, hay cơ sở dữ liệu với hàng đợi tin. Phải dùng một chuẩn chung: X/Open XA (1991), có trong JTA của Java, PostgreSQL, MySQL, DB2, SQL Server, Oracle, ActiveMQ, IBM MQ.`}]},
      {t:"XA: điều phối nằm trong ứng dụng", view: xa, beats:[
        {pk:[["A", "D", "", "accent", 0], ["A", "Q", "", "accent", 0]],
         cap:`XA không phải giao thức mạng, chỉ là API C để nói chuyện với bộ điều phối giao dịch. Bộ điều phối thường là <b>một thư viện</b> nạp trong chính tiến trình ứng dụng.`},
        {n:{L:{tone:"amber"}}, tg:[["L", "đĩa cục bộ", "amber", 0]],
         cap:`Nó theo dõi ai tham gia, thu phiếu, và ghi quyết định vào nhật ký trên <b>đĩa cục bộ</b> của máy chủ ứng dụng. Máy chủ ứng dụng giờ không còn phi trạng thái nữa.`}]},
      {t:"Xử lý tin đúng một lần", view: eo, beats:[
        {msg:[[0, 1.8, 1, 2.8, "tin 7", "accent"]], ev:[[1, 3.6, "xử lý", "accent", 0]],
         cap:`Một công dụng chính: lấy tin khỏi hàng đợi, ghi kết quả vào cơ sở dữ liệu.`},
        {msg:[[1, 4.4, 2, 5.4, "ghi", "accent"]], ev:[[1, 6.2, "commit cả hai", "green", 0]],
         cap:`Nếu commit nguyên tử được cả xác nhận tin lẫn lần ghi, tin được coi là xử lý xong khi và chỉ khi lần ghi đã commit. Lỗi thì huỷ cả hai, tin được giao lại an toàn.`},
        {ev:[[0, 7.6, "xác nhận", "green", 0], [2, 7.6, "đã ghi", "green", 0]],
         cap:`Tác dụng phụ ngoài hệ (gửi email) thì không huỷ được, trừ khi máy chủ email cũng hỗ trợ 2PC.`}]},
    ]});
};

const sceneXAFail = () => {
  const orph = V3("graph", {nodes: XAN, edges:[["A", "D"], ["A", "Q"], ["A", "L"]], directed: true});
  const perf = V3("chart", {x:[0, 10], y:[0, 10], xl:"", yl:"↑ thời gian mỗi giao dịch", xt:[[3, "một nút"], [7, "phân tán"]], yt:[]});
  const heur = V3("grid", {rows:["CSDL", "hàng đợi"], cols:["tự quyết"], X0:220, cw:160, ch:42, gy:18, Y0:130, size:14});
  const dd = V3("seq", {lanes:[["Hàng đợi"], ["Xử lý"], ["CSDL"]], T:10, X0:96, gap:92});
  return mix3({
    idleTitle:"Giao dịch mồ côi giữ khoá mãi", tick: 3100,
    idle:"Về lý thuyết, điều phối sập rồi dậy sẽ đọc nhật ký và giải quyết mọi giao dịch nghi vấn. Thực tế vẫn có giao dịch mồ côi: điều phối không bao giờ quyết được nữa.",
    acts:[
      {fail:true, t:"Lỗi 1 · mất nhật ký điều phối", view: orph, beats:[
        {n:{A:{tone:"red", dash:true}, L:{tone:"red", dash:true}}, e:{"A-L":{tone:"red", cut:true}},
         cap:`Nhật ký điều phối nằm trên đĩa máy chủ ứng dụng. Máy đó chết, đĩa hỏng, hoặc một lỗi phần mềm làm hỏng nhật ký.`},
        {n:{D:{tone:"red"}, Q:{tone:"red"}}, tg:[["D", "nghi vấn, giữ khoá", "red", 0]],
         cap:`Các bên tham gia vẫn nghi vấn và giữ khoá. Khởi động lại cơ sở dữ liệu cũng không giải được: một bản cài đúng phải giữ khoá giao dịch nghi vấn qua cả lần khởi động lại.`}]},
      {fail:true, t:"Lỗi 2 · chậm hơn hẳn giao dịch một nút", view: perf, beats:[
        {bar:{a:[3, 1, "accent", "1×", 70]},
         cap:`Giao dịch trong một cơ sở dữ liệu.`},
        {bar:{b:[7, 9.5, "red", "hơn 10×", 70]},
         cap:`Giao dịch phân tán của MySQL được ghi nhận chậm hơn trên 10 lần. Phần lớn là các lần fsync thêm để khôi phục sau sập, và các vòng mạng thêm.`}]},
      {fix:true, t:"Cách 1 · người quản trị tự quyết", view: heur, beats:[
        {c:{"0,0":["commit?", "amber"], "1,0":["commit?", "amber"]},
         cap:`Cách duy nhất là quản trị viên xem từng giao dịch: có bên nào đã commit hay huỷ chưa, rồi áp cùng kết quả cho các bên còn lại.`},
        {c:{"0,0":["commit", "green"], "1,0":["huỷ", "red"]}, cp:1,
         cap:`Nhiều bản cài XA có lối thoát gọi là <b>quyết định heuristic</b>: một bên tự quyết. Kleppmann: "heuristic" là cách nói giảm của <i>có thể phá tính nguyên tử</i>, chỉ dùng để thoát tình huống nguy cấp. Cái giá: làm dưới áp lực, dễ sai.`}]},
      {fix:true, t:"Cách 2 · bảng mã tin đã xử lý", view: dd, beats:[
        {msg:[[0, 1.8, 1, 2.8, "tin 7", "accent"]], ev:[[2, 3.6, "có mã 7 chưa?", "accent", 0]],
         cap:`Kleppmann (bản Việt tr.373): không cần giao dịch phân tán để xử lý đúng một lần. Mỗi tin có mã; cơ sở dữ liệu có bảng mã đã xử lý.`},
        {ev:[[2, 5.4, "ghi mã 7 và kết quả", "green", 0]],
         cap:`Chưa có mã thì trong <b>cùng một giao dịch nội bộ</b> thêm mã 7 vào bảng và ghi kết quả, rồi commit.`},
        {msg:[[1, 6.6, 0, 7.6, "xác nhận", "green"]],
         cap:`Commit xong mới xác nhận với hàng đợi. Sập trước khi xác nhận thì tin được giao lại, thấy mã 7 đã có nên chỉ xác nhận. Cái giá: phải dọn mã cũ, và cách này chỉ đúng khi hàng đợi giao lại tin.`}]},
      {fix:true, t:"Cách 3 · điều phối nội bộ có bản sao", view: orph, beats:[
        {n:{L:{tone:"green"}}, tg:[["L", "sao chép, tự chuyển", "green", 0]],
         cap:`Kleppmann (bản Việt tr.373): giao dịch phân tán nội bộ tránh được vấn đề của XA bằng cách sao chép bên điều phối với chuyển đổi dự phòng tự động, sao chép các shard tham gia.`},
        {e:{"A-D":{hide:true}, "A-Q":{hide:true}}, pk:[["L", "D", "", "green", 0], ["L", "Q", "", "green", 0]],
         cap:`Điều phối nói thẳng với shard, không qua mã ứng dụng, và kết hợp với phát hiện deadlock và đọc nhất quán giữa các shard. Cái giá: chỉ có khi mọi bên là cùng một hệ.`}]},
    ]});
};

/* =====================================================================
   10.8 Calvin, Spanner, Percolator
   ===================================================================== */
const CVN = {S:[250, 55, "bộ xếp thứ tự", 40], R1:[90, 215, "bản sao 1", 30], R2:[250, 215, "bản sao 2", 30], R3:[410, 215, "bản sao 3", 30]};
const sceneNew = () => {
  const cal = V3("graph", {nodes: CVN, edges:[["S", "R1"], ["S", "R2"], ["S", "R3"]], directed: true});
  const sp = V3("seq", {lanes:[["Leader A"], ["Đồng hồ"], ["Leader B"]], T:10, X0:96, gap:92});
  const pc = V3("grid", {rows:["Bob", "Joe"], cols:["dữ liệu", "khoá", "ghi"], X0:170, cw:96, ch:42, gy:18, Y0:130, size:13});
  return mix3({
    idleTitle:"Ba cách làm giao dịch phân tán thật", tick: 3000,
    idle:"Petrov trình bày ba thiết kế giao dịch phân tán đang chạy thật: Calvin xếp thứ tự trước rồi mới chạy, Spanner chạy 2PC trên các nhóm Paxos với đồng hồ TrueTime, Percolator dựng giao dịch ảnh chụp trên Bigtable.",
    acts:[
      {t:"Calvin: thống nhất thứ tự trước", view: cal, beats:[
        {n:{S:{tone:"violet"}}, tg:[["S", "lô 10 ms", "violet", 0]],
         cap:`Mọi giao dịch đi qua <b>bộ xếp thứ tự</b>. Nó gom giao dịch theo từng khung thời gian ngắn (bài gốc dùng lô 10 ms) và dùng Paxos để thống nhất lô nào gồm gì.`},
        {pk:[["S", "R1", "", "violet", 0], ["S", "R2", "", "violet", 0], ["S", "R3", "", "violet", 0]],
         cap:`Lô được nhân bản tới mọi bản sao, cùng thứ tự. Bộ lập lịch chạy song song những gì không đụng nhau nhưng giữ đúng thứ tự đã định.`},
        {n:{R1:{tone:"green"}, R2:{tone:"green"}, R3:{tone:"green"}},
         cap:`Cùng đầu vào, cùng thứ tự, nên cùng kết quả: không cần 2PC, nút sập không làm huỷ giao dịch vì nút khác chạy y hệt. FaunaDB dùng cách này.`}]},
      {t:"Spanner: chờ cho qua khoảng bất định", view: sp, beats:[
        {ev:[[0, 2, "commit, mốc t", "accent", 0]],
         cap:`Spanner chạy 2PC giữa các leader của nhóm Paxos, khoá hai pha để cô lập. Mỗi giao dịch được gán mốc thời gian commit từ TrueTime.`},
        {ev:[[1, 2, "", "amber", 0], [1, 5, "", "amber", 0]], tg:[[1, 3.5, "± ε", "amber", 0, -30]],
         cap:`TrueTime không trả một thời điểm mà trả một <b>khoảng</b> [sớm nhất, muộn nhất]. Độ rộng ε phụ thuộc chất lượng đồng hồ.`},
        {ev:[[0, 5.2, "chờ xong mới báo", "green", 0], [2, 6.6, "mốc sau t", "green", 0]],
         cap:`Leader chờ cho hết khoảng bất định rồi mới báo commit (commit chờ). Mọi giao dịch bắt đầu sau đó chắc chắn có mốc lớn hơn, nên thứ tự mốc khớp thứ tự thật. CockroachDB, YugabyteDB theo kiến trúc Spanner nhưng dùng đồng hồ lai (HLC) thay cho TrueTime.`}]},
      {t:"Percolator: giao dịch trên Bigtable", view: pc, beats:[
        {c:{"0,0":["10"], "1,0":["2"]},
         cap:`Percolator thêm giao dịch ảnh chụp cho Bigtable. Mỗi ô có thêm cột <b>khoá</b> và cột <b>ghi</b> (siêu dữ liệu phiên bản đã commit). Hai lần hỏi máy cấp mốc thời gian: lúc bắt đầu và lúc commit.`},
        {c:{"0,0":["3"], "1,0":["9"], "0,1":["chính", "accent"], "1,1":["→ Bob", "accent"]},
         cap:`Pha một (ghi trước): khoá mọi ô định ghi; một khoá là <b>khoá chính</b>, các khoá khác trỏ về nó. Có xung đột thì huỷ.`},
        {c:{"0,1":["–"], "1,1":["–"], "0,2":["mốc 7", "green"], "1,2":["mốc 7", "green"]}, cp:1,
         cap:`Pha hai: nhả khoá chính trước, thay bằng bản ghi "ghi" trỏ tới dữ liệu, rồi tới các khoá còn lại. Khách tự chạy 2PC. TiDB dựa trên mô hình này.`}]},
    ]});
};

const sceneNewFail = () => {
  const pcf = V3("grid", {rows:["Bob", "Joe"], cols:["khoá", "ghi"], X0:200, cw:130, ch:42, gy:18, Y0:130, size:14});
  const eps = V3("chart", {x:[0, 10], y:[0, 10], xl:"ε →", yl:"↑ thời gian chờ commit", xt:[[2, "7 ms"], [8, "lớn"]], yt:[]});
  const dep = V3("seq", {lanes:[["Khách"], ["Xếp thứ tự"], ["Bản sao"]], T:10, X0:96, gap:92});
  return mix3({
    idleTitle:"Mỗi thiết kế có một chỗ đau", tick: 3100,
    idle:"Không có bữa trưa miễn phí: Percolator dựa vào khách nên khách chết giữa chừng là để lại khoá, Spanner trả giá bằng thời gian chờ, Calvin cần biết trước giao dịch đọc ghi gì.",
    acts:[
      {fail:true, t:"Lỗi 1 · khách chết giữa lúc commit", view: pcf, beats:[
        {c:{"0,0":["chính", "accent"], "1,0":["→ Bob", "accent"]},
         cap:`Khách đã khoá cả hai ô rồi chết trước khi nhả khoá chính.`},
        {c:{"0,1":["?", "red"], "1,1":["?", "red"]}, cp:1,
         cap:`Giao dịch sau gặp khoá còn đó. Không có bên điều phối nào để hỏi.`}]},
      {fix:true, t:"Cách 1 · khoá chính quyết định tất cả", view: pcf, beats:[
        {c:{"0,0":["còn?", "amber"], "1,0":["→ Bob"]},
         cap:`Petrov: giao dịch gặp trạng thái dở dang xem <b>khoá chính</b>. Khoá chính còn thì nhả nó và dọn giao dịch kia.`},
        {c:{"0,0":["–"], "1,0":["–"], "0,1":["mốc 7", "green"], "1,1":["mốc 7", "green"]}, cp:1,
         cap:`Khoá chính đã thành bản ghi "ghi" thì giao dịch kia đã commit; phải hoàn tất nó ở các ô còn lại. Cái giá: đọc có thể phải dọn hộ, và đó chính là lý do có khoá chính.`}]},
      {fail:true, t:"Lỗi 2 · đồng hồ kém thì chờ lâu", view: eps, beats:[
        {ln:{a:[[[0, 0.5], [10, 9.5]], "accent", "", "", 1]},
         cap:`Commit chờ dài bằng độ bất định ε. Đồng hồ trôi hay NTP kém thì ε lớn, mỗi giao dịch ghi phải chờ chừng ấy.`},
        {pt:{p:[8, 7.6, "chờ lâu", "red"]},
         cap:`Kleppmann: đồng bộ NTP qua internet sai tối thiểu khoảng 35 ms, có lúc tới cỡ một giây khi mạng trễ đột biến.`}]},
      {fix:true, t:"Cách 2 · GPS và đồng hồ nguyên tử", view: eps, beats:[
        {ln:{a:[[[0, 0.5], [10, 9.5]], "accent", "", "", 0]}, pt:{q:[2, 1.6, "Google ~7 ms", "green"]},
         cap:`Google đặt máy thu GPS hoặc đồng hồ nguyên tử ở mỗi trung tâm dữ liệu, giữ sai lệch trong khoảng 7 ms. Cái giá: phần cứng riêng.`}]},
      {fail:true, t:"Lỗi 3 · phải biết trước đọc ghi gì", view: dep, beats:[
        {msg:[[0, 1.8, 1, 2.8, "giao dịch", "accent"]], ev:[[1, 3.6, "tập đọc, tập ghi?", "amber", 0]],
         cap:`Bộ xếp thứ tự và lập lịch phải biết trước giao dịch đọc gì và ghi gì để khoá và chuyển dữ liệu.`},
        {ev:[[2, 6, "ghi theo kết quả đọc", "red", 0]],
         cap:`Petrov: Calvin không hỗ trợ sẵn giao dịch mà tập ghi phụ thuộc vào kết quả của một lần đọc thêm, chẳng hạn "cập nhật mọi đơn có trạng thái chờ".`}]},
      {fix:true, t:"Cách 3 · chạy dò trước, kiểm lại sau", view: dep, beats:[
        {msg:[[0, 1.8, 2, 3, "đọc dò", "violet"], [2, 3.4, 0, 4.6, "tập ghi", "violet"]],
         cap:`Bài báo Calvin đề xuất chạy một truy vấn dò (không khoá) để biết tập đọc ghi, rồi mới gửi giao dịch thật kèm tập đó.`},
        {ev:[[2, 7, "khác thì huỷ, làm lại", "amber", 0]],
         cap:`Khi chạy thật, nếu tập đã đổi thì huỷ và làm lại. Cái giá: thêm một vòng, dữ liệu đổi nhanh thì huỷ nhiều.`}]},
    ]});
};

/* =====================================================================
   10.9 Tránh phối hợp
   ===================================================================== */
const sceneCA = () => {
  const ic = V3("grid", {rows:["cộng điểm", "rút tiền ≥ 0", "mã duy nhất", "khoá ngoại"], cols:["gộp vẫn đúng?"], X0:220, cw:160, ch:34, gy:10, Y0:120, size:13});
  const mg = V3("graph", {nodes:{A:[110, 70, "bản A", 28], B:[390, 70, "bản B", 28], M:[250, 215, "gộp", 30]}, edges:[["A", "M"], ["B", "M"]], directed: true});
  const ramp = V3("seq", {lanes:[["P1"], ["Đọc"], ["P2"]], T:10, X0:96, gap:92});
  return mix3({
    idleTitle:"Khi nào không cần phối hợp", tick: 3000,
    idle:"Phối hợp (khoá, 2PC, đồng thuận) đắt. Bailis chỉ ra rằng nếu thao tác có tính hợp lưu bất biến thì giữ được bất biến mà không cần phối hợp gì.",
    acts:[
      {t:"Gộp hai trạng thái đúng vẫn đúng", view: mg, beats:[
        {n:{A:{tone:"green"}, B:{tone:"green"}}, tg:[["A", "đúng", "green", 0], ["B", "đúng", "green", 0]],
         cap:`Mỗi nút chạy giao dịch trên ảnh chụp cục bộ. Hai trạng thái phân kỳ, mỗi cái đều thoả bất biến.`},
        {pk:[["A", "M", "", "accent", 0], ["B", "M", "", "accent", 0]], n:{M:{tone:"green"}},
         cap:`Có <b>hàm gộp</b> đưa hai trạng thái về một, và kết quả gộp cũng thoả bất biến. Khi đó thao tác chạy không cần hỏi nút nào khác.`}]},
      {t:"Thao tác nào gộp được", view: ic, beats:[
        {c:{"0,0":["có", "green"]},
         cap:`Cộng điểm: hai bên cộng độc lập, gộp bằng cách cộng hết, tổng vẫn đúng.`},
        {c:{"1,0":["không", "red"], "2,0":["không", "red"], "3,0":["tuỳ", "amber"]}, cp:1,
         cap:`Rút tiền với bất biến số dư không âm: mỗi bên rút 80 từ 100 đều đúng, gộp thành −60. Hai bên cùng cấp một mã duy nhất cũng hỏng. Những thao tác này phải phối hợp.`}]},
      {t:"RAMP: thấy cả giao dịch hoặc không gì", view: ramp, beats:[
        {ev:[[0, 2, "chuẩn bị x", "accent", 0], [2, 2, "chuẩn bị y", "accent", 0]],
         cap:`RAMP dùng hai pha để ghi: pha chuẩn bị đặt bản mới vào các phân vùng nhưng chưa hiện; pha commit làm chúng hiện ra.`},
        {msg:[[1, 4, 0, 4.8, "", "violet"], [1, 4, 2, 4.8, "", "violet"]], ev:[[1, 5.6, "đọc x, y", "violet", 0]],
         cap:`Người đọc không chờ ai. Mức cô lập <b>đọc nguyên tử</b>: thấy mọi lần ghi của một giao dịch hoặc không lần nào, không bao giờ thấy một mẩu.`},
        {ev:[[1, 7.6, "không chặn ai", "green", 0]],
         cap:`Hai tính chất: độc lập đồng bộ (giao dịch của khách này không bắt khách khác chờ hay huỷ) và độc lập phân vùng (không phải hỏi phân vùng không liên quan).`}]},
    ]});
};

const sceneCAFail = () => {
  const fr = V3("seq", {lanes:[["P1 (x)"], ["Đọc"], ["P2 (y)"]], T:10, X0:96, gap:92});
  const fix = V3("seq", {lanes:[["P1 (x)"], ["Đọc"], ["P2 (y)"]], T:10, X0:96, gap:92});
  const chk = V3("grid", {rows:["cộng điểm", "rút tiền ≥ 0"], cols:["làm thế nào"], X0:220, cw:160, ch:42, gy:18, Y0:130, size:14});
  return mix3({
    idleTitle:"Thấy nửa giao dịch", tick: 3100,
    idle:"Giao dịch T ghi x ở P1 và y ở P2, ví dụ kết bạn hai chiều. Không phối hợp gì thì người đọc có thể thấy x mới mà y cũ: một lần đọc vỡ.",
    acts:[
      {fail:true, t:"Lỗi · đọc vỡ", view: fr, beats:[
        {ev:[[0, 2, "x mới (T)", "accent", 0]],
         cap:`T đã hiện lần ghi x ở P1, còn y ở P2 chưa kịp.`},
        {msg:[[1, 3.6, 0, 4.4, "", "violet"], [1, 3.6, 2, 4.4, "", "violet"]], ev:[[1, 5.4, "x mới, y cũ", "red", 0]],
         cap:`Người đọc lấy x và y cùng lúc: thấy một nửa giao dịch T. A là bạn của B mà B không là bạn của A.`}]},
      {fix:true, t:"Cách 1 · siêu dữ liệu để đọc bù", view: fix, beats:[
        {ev:[[1, 3.6, "x mới, T có y", "amber", 0]],
         cap:`RAMP gắn vào mỗi lần ghi siêu dữ liệu: T còn ghi những khoá nào. Đọc x mới, người đọc biết T cũng ghi y.`},
        {msg:[[1, 4.6, 2, 5.4, "lấy y của T", "violet"]], ev:[[1, 6.8, "x, y cùng của T", "green", 0]],
         cap:`Thấy y đang cũ thì hỏi thêm P2 đúng phiên bản của T (đã nằm sẵn từ pha chuẩn bị). Cái giá: thêm một vòng khi đọc trùng lúc ghi, và siêu dữ liệu đi kèm mỗi lần ghi.`}]},
      {fix:true, t:"Cách 2 · xét từng bất biến trước", view: chk, beats:[
        {c:{"0,0":["tự do", "green"]},
         cap:`Hệ tránh phối hợp phải đảm bảo bốn điều Petrov nêu: hợp lệ toàn cục, sẵn sàng, hội tụ, tự do phối hợp. Thao tác hợp lưu thì chạy cục bộ.`},
        {c:{"1,0":["phối hợp", "amber"]}, cp:1,
         cap:`Thao tác không hợp lưu thì vẫn phải đi đường có phối hợp. Cái giá: phải phân tích từng bất biến của ứng dụng, việc mà cơ sở dữ liệu không tự làm.`}]},
    ]});
};
/* =====================================================================
   Ôn tập
   ===================================================================== */
function quizHTML(el){
  const Q = [
    ["Chữ A trong ACID thực ra nói về điều gì?", ["Nhiều luồng chạy cùng lúc mà không thấy nhau", "Lỗi giữa chừng thì mọi lần ghi của giao dịch bị bỏ, nên thử lại an toàn", "Dữ liệu đã ghi không mất khi sập"], 1, "Kleppmann đề nghị gọi là huỷ được (abortability) (DDIA tr.245, bản Việt tr.313)."],
    ["Giao dịch đặt hàng đã commit nhưng gói xác nhận mất, khách thử lại. Cách nào chặn đơn chạy hai lần?", ["Tăng thời gian chờ", "Gắn mã yêu cầu duy nhất, ghi mã trong cùng giao dịch với đơn", "Đổi sang read committed"], 1, "Thử lại chỉ an toàn khi có cơ chế khử trùng ở mức ứng dụng (DDIA tr.254, bản Việt tr.322)."],
    ["Alice có 500 + 500. Đọc tài khoản 1 xong thì có giao dịch chuyển 100 sang, đọc tài khoản 2 thấy 400. Read committed có chặn không?", ["Có, vì đó là đọc bẩn", "Không, mọi giá trị đều đã commit; cần cô lập ảnh chụp", "Không, cần khoá hai pha phân tán"], 1, "Đọc lệch (read skew), DDIA tr.259 đến 260, bản Việt tr.328."],
    ["Trong Oracle, mức gọi là \"serializable\" thật ra là gì?", ["Khả tuần tự đúng nghĩa", "Cô lập ảnh chụp", "Read committed"], 1, "PostgreSQL và MySQL gọi nó là repeatable read; tiêu chuẩn SQL không có khái niệm ảnh chụp (DDIA tr.264)."],
    ["Hai bác sĩ cùng xin nghỉ, mỗi người kiểm tra còn 2 người trực rồi sửa dòng của mình. Đây là gì, và cô lập ảnh chụp có chặn không?", ["Mất cập nhật; có", "Ghi lệch; không", "Đọc bẩn; có"], 1, "Hai lần ghi vào hai đối tượng khác nhau nên không có xung đột ghi để phát hiện (DDIA tr.269 đến 270, bản Việt tr.339)."],
    ["Đặt phòng: kiểm tra không có lượt trùng giờ rồi INSERT. Vì sao SELECT ... FOR UPDATE không cứu được?", ["Vì FOR UPDATE chậm", "Vì lúc kiểm tra chưa có dòng nào để khoá (bóng ma)", "Vì phòng là khoá chính"], 1, "Bóng ma, và cách vật chất hoá xung đột (DDIA tr.271 đến 273)."],
    ["Khoá hai pha khả tuần tự khác read committed ở chỗ nào?", ["Người ghi chặn cả người đọc, người đọc chặn cả người ghi", "Không dùng khoá", "Chỉ khoá khi commit"], 0, "Khác ảnh chụp, nơi đọc không chặn ghi (DDIA tr.279 đến 280, bản Việt tr.350)."],
    ["SSI huỷ giao dịch của Bob khi commit. Vì sao?", ["Bob giữ khoá quá lâu", "Thứ Bob đã đọc làm tiền đề đã bị một giao dịch commit trước thay đổi", "Bob ghi vào dòng đã xoá"], 1, "SSI phát hiện tiền đề cũ ở lúc commit (DDIA tr.283 đến 286, bản Việt tr.355)."],
    ["Trong 2PC, sau khi bên tham gia trả lời có, nó còn tự huỷ được không?", ["Được nếu chờ quá lâu", "Không, đó là lời hứa; phải chờ quyết định của điều phối", "Được nếu các bên khác đồng ý"], 1, "Hai điểm không đường lui làm 2PC nguyên tử (DDIA tr.378 đến 379, bản Việt tr.364)."],
    ["Vì sao 3PC hiếm khi được dùng?", ["Nó giả định độ trễ mạng có giới hạn; chia mạng thì vẫn có thể nửa commit nửa huỷ", "Nó cần đồng hồ nguyên tử", "Nó chậm hơn ghi đĩa"], 0, "DDIA tr.381, bản Việt tr.367; DBI tr.287."],
    ["Spanner chờ commit (commit wait) để làm gì?", ["Để chờ đủ phiếu Paxos", "Để mọi giao dịch bắt đầu sau có mốc thời gian lớn hơn, dù đồng hồ có sai số ε", "Để ghi xuống đĩa"], 1, "TrueTime trả khoảng [sớm nhất, muộn nhất] (DDIA tr.316 đến 317, bản Việt tr.406; DBI tr.289)."],
    ["Thao tác nào chạy được không cần phối hợp giữa các nút?", ["Rút tiền với số dư không âm", "Cộng điểm thưởng", "Cấp mã khách hàng duy nhất"], 1, "Hợp lưu bất biến: gộp hai trạng thái đúng vẫn đúng (DBI tr.296)."],
  ];
  let score = 0;
  el.innerHTML = `<div class="qz">${Q.map(([q, o], qi) => `<div class="panel q" data-q="${qi}"><p>${qi+1}. ${q}</p><div class="opts">${o.map((x, i) => `<button data-i="${i}">${String.fromCharCode(65+i)}. ${x}</button>`).join("")}</div><div class="why"></div></div>`).join("")}<div class="score"><b id="sc">0</b> / ${Q.length} câu đúng</div></div>`;
  el.querySelectorAll(".q").forEach(qel => qel.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || qel.classList.contains("answered")) return;
    const [, , ans, why] = Q[+qel.dataset.q], i = +b.dataset.i;
    qel.classList.add("answered"); qel.querySelectorAll("button")[ans].classList.add("ok"); if (i !== ans) b.classList.add("no"); else score++;
    qel.querySelector(".why").textContent = why; el.querySelector("#sc").textContent = score;
  }));
}

/* =====================================================================
   Nội dung các bước. Nguồn: DDIA = Kleppmann ấn bản 1, Ch.7 Transactions và Ch.9 (2PC, XA);
   bản Việt là ấn bản 2, giao dịch và giao dịch phân tán nằm ở Ch.8, TrueTime ở Ch.9.
   DBI = Petrov Ch.13 Distributed Transactions; DS = Tanenbaum & van Steen 2e §8.5 Distributed Commit.
   Trang là trang PDF.
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
const failBody = ({sym, cause, fixes, after = ""}) =>
  note("fail", `<b>Biểu hiện.</b> ${sym}`) +
  `<h4 class="sec">Nguyên nhân</h4><p>${cause}</p>` +
  `<h4 class="sec">Cách khắc phục</h4><ol class="fixes">${fixes.map(([nm, how, cost], i) => `<li><b>Cách ${i + 1} · ${nm}.</b> ${how}${cost ? `<span class="cost">Cái giá: ${cost}</span>` : ""}</li>`).join("")}</ol>` + after;
const thin = html => note("deep", `<b>Nguồn mỏng.</b> ${html}`);
const D7 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.8"}];
const D9 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.8"}];
const D8 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.9"}];

const STEPS = [
 { short:"ACID", tag:"10.1 Cơ chế", cls:"", title:"Giao dịch và bốn chữ ACID",
   scene: sceneACID,
   body:`<p>Phân vùng (Chương 9) chia dữ liệu ra nhiều máy. Giờ ta hỏi: khi một thao tác của ứng dụng phải đọc và ghi nhiều chỗ, làm sao nó không bị bỏ dở giữa chừng hay bị thao tác khác chen vào? <b>Giao dịch</b> gom các lần đọc và ghi thành một đơn vị: hoặc tất cả có hiệu lực (commit), hoặc không gì cả (abort). Kleppmann nhấn mạnh giao dịch không phải quy luật tự nhiên mà là một cách <b>đơn giản hoá mô hình lập trình</b>: ứng dụng khỏi lo về nhiều tình huống lỗi.</p>
     <p><b>Nguyên tử</b> (atomicity) không nói gì về tương tranh. Nó nghĩa là lỗi giữa chừng thì giao dịch bị huỷ và mọi lần ghi bị bỏ; Kleppmann đề nghị gọi là <i>huỷ được</i>. <b>Nhất quán</b> là bất biến của ứng dụng (sổ sách luôn cân), cơ sở dữ liệu không tự biết; vì vậy chữ C "không thật sự thuộc về ACID". <b>Cô lập</b>: giao dịch chạy cùng lúc không giẫm lên nhau, sách giáo khoa gọi là khả tuần tự. <b>Bền</b>: đã commit thì không mất, nhờ ghi đĩa có nhật ký ghi trước, hoặc nhờ sao chép sang nhiều nút.</p>
     <p>Ví dụ hộp thư: thư mới đến và bộ đếm thư chưa đọc tăng 1 là hai lần ghi. Thiếu cô lập, người đọc thấy thư mà bộ đếm vẫn 0; thiếu nguyên tử, bộ đếm lệch mãi. Đó là lý do cần giao dịch <b>nhiều đối tượng</b>. Thao tác trên một đối tượng (tăng nguyên tử, so sánh rồi đặt) thì hầu như kho nào cũng có, nhưng đó không phải giao dịch theo nghĩa thường dùng.</p>`
     + note("tip", `Bền không bao giờ tuyệt đối. Kleppmann liệt kê: ổ SSD có thể mất dữ liệu khi mất điện, lỗi firmware, sao chép bất đồng bộ mất ghi khi leader chết. Nên kết hợp nhiều cách (DDIA tr.248 đến 249, bản Việt tr.315 đến 317).`),
   src:[D7(245,"Ch.7 The Meaning of ACID; Atomicity",312),D7(246,"Ch.7 Consistency",313),D7(247,"Ch.7 Isolation",314),D7(248,"Ch.7 Durability",315),D7(250,"Ch.7 Single-Object and Multi-Object Operations, hộp thư",320),D7(252,"Ch.7 Single-object writes",321)] },

 { short:"Lỗi: thử lại", tag:"10.1 Lỗi và cách sửa", cls:"fail", title:"Huỷ rồi thử lại, nhưng thử sai cách",
   scene: sceneACIDFail,
   body: failBody({
     sym:`Khách bị trừ tiền hai lần; hoặc khi máy chủ quá tải, số giao dịch bị huỷ tăng vọt thay vì giảm.`,
     cause:`Huỷ rồi thử lại là điểm mạnh của giao dịch, nhưng Kleppmann chỉ ra nó không hoàn hảo. Giao dịch có thể đã commit mà gói xác nhận mất trên mạng, khách tưởng hỏng nên làm lại. Lỗi do quá tải mà mọi khách cùng thử lại ngay thì tải còn tăng. Lỗi vĩnh viễn (vi phạm ràng buộc) thì thử lại vô ích. Và tác dụng phụ ngoài cơ sở dữ liệu, như gửi email, vẫn xảy ra dù giao dịch bị huỷ.`,
     fixes:[["Mã khử trùng", `khách gắn một mã duy nhất cho yêu cầu; cơ sở dữ liệu ghi mã trong cùng giao dịch với đơn. Lần thử lại mang mã cũ thì trả kết quả cũ.`, `thêm một bảng mã, phải dọn mã cũ.`],
            ["Lùi theo hàm mũ", `chờ 1, 2, 4, 8 đơn vị thời gian, cộng chút ngẫu nhiên, và giới hạn số lần thử.`, `khách chờ lâu hơn khi lỗi chỉ thoáng qua.`],
            ["Chỉ thử lại lỗi tạm thời", `deadlock, vi phạm cô lập, mạng ngắt chốc lát, chuyển đổi dự phòng. Tác dụng phụ ngoài hệ thì tách khỏi giao dịch hoặc dùng commit hai pha (10.5).`, `ứng dụng phải phân loại lỗi.`]] }),
   src:[D7(254,"Ch.7 Handling errors and aborts",322)] },

 { short:"Read committed", tag:"10.2 Cơ chế", cls:"", title:"Chỉ đọc và ghi đè thứ đã commit",
   scene: sceneRC,
   body:`<p>Khả tuần tự đắt, nên phần lớn cơ sở dữ liệu mặc định một mức <b>cô lập yếu</b>. Kleppmann cảnh báo: các mức yếu gây lỗi thật, từng làm mất tiền và hỏng dữ liệu kiểm toán, và "cứ dùng cơ sở dữ liệu ACID" không phải là lời giải.</p>
     <p><b>Read committed</b> hứa hai điều. <b>Không đọc bẩn</b>: chỉ thấy dữ liệu đã commit. Nếu đọc được giá trị chưa commit mà bên ghi huỷ, mình đã dựa vào một giá trị chưa từng tồn tại. <b>Không ghi bẩn</b>: chỉ ghi đè dữ liệu đã commit. Ví dụ mua xe: mỗi lần mua ghi chủ xe và người nhận hoá đơn; nếu ghi xen kẽ, xe về Bob mà hoá đơn gửi Alice.</p>
     <p>Cài đặt: chống ghi bẩn bằng khoá mức dòng, giữ tới khi commit. Chống đọc bẩn thì không dùng khoá đọc (một giao dịch ghi lâu sẽ chặn mọi người đọc) mà nhớ cả giá trị cũ đã commit lẫn giá trị mới, trả bản cũ cho người đọc tới khi bên ghi commit.</p>`,
   src:[D7(255,"Ch.7 Weak Isolation Levels",323),D7(256,"Ch.7 Read Committed, no dirty reads",324),D7(257,"Ch.7 No dirty writes, ví dụ mua xe",325),D7(258,"Ch.7 Implementing read committed",326)] },

 { short:"Lỗi: đọc lệch", tag:"10.2 Lỗi và cách sửa", cls:"fail", title:"Tiền biến mất khi xem số dư",
   scene: sceneRCFail,
   body: failBody({
     sym:`Người dùng thấy tổng số dư thiếu 100 đồng, tải lại thì đủ. Bản sao lưu khôi phục ra một trạng thái chưa từng tồn tại.`,
     cause:`Read committed chỉ chặn giá trị chưa commit. Nếu giữa hai lần đọc có một giao dịch khác commit, hai lần đọc thấy hai thời điểm khác nhau: <b>đọc lệch</b> (read skew). Với trang web chỉ cần tải lại, nhưng sao lưu mất hàng giờ, truy vấn phân tích và kiểm tra toàn vẹn chạy lâu thì không chấp nhận được.`,
     fixes:[["Cô lập ảnh chụp bằng MVCC", `mỗi giao dịch đọc một ảnh chụp nhất quán. Mỗi dòng mang mã giao dịch tạo và mã giao dịch xoá; luật thấy bỏ qua ghi của giao dịch còn dở lúc mình bắt đầu, đã huỷ, hoặc bắt đầu sau mình. Người đọc không chặn người ghi.`, `phải dọn bản cũ; giao dịch chạy lâu giữ bản cũ lâu.`],
            ["Cây B chỉ thêm", `CouchDB, Datomic, LMDB sao chép các trang bị sửa ngược lên tới gốc; mỗi gốc là một ảnh chụp.`, `cần tiến trình nền gom rác và nén.`],
            ["Khoá đọc", `giữ khoá trên mọi thứ đã đọc tới cuối giao dịch.`, `một lần sao lưu dài chặn mọi lần ghi hàng giờ.`]],
     after: note("tip", `Tên gọi rối: Oracle gọi ảnh chụp là <i>serializable</i>, PostgreSQL và MySQL gọi là <i>repeatable read</i>, vì tiêu chuẩn SQL không có khái niệm ảnh chụp (DDIA tr.264). Đọc tài liệu cơ sở dữ liệu của bạn để biết nó thật sự hứa gì.`) }),
   src:[D7(259,"Ch.7 Snapshot Isolation and Repeatable Read, đọc lệch",328),D7(261,"Ch.7 Implementing snapshot isolation",330),D7(262,"Ch.7 Visibility rules",331),D7(264,"Ch.7 Indexes, append-only B-tree; naming confusion",332)] },

 { short:"Bất thường ghi", tag:"10.3 Cơ chế", cls:"", title:"Mất cập nhật và ghi lệch",
   scene: sceneAnom,
   body:`<p>Read committed và ảnh chụp chủ yếu nói về người đọc. Khi hai giao dịch cùng <b>ghi</b>, có thêm hai lỗi.</p>
     <p><b>Mất cập nhật</b>: hai giao dịch cùng chạy chu trình đọc, sửa, ghi (tăng bộ đếm, sửa trang wiki, cập nhật một tài liệu JSON). Lần ghi sau đè mất lần trước. PostgreSQL repeatable read, Oracle serializable và SQL Server ảnh chụp tự phát hiện và huỷ; MySQL InnoDB repeatable read thì không.</p>
     <p><b>Ghi lệch</b> (write skew): hai giao dịch đọc cùng một tập, mỗi bên ra quyết định rồi ghi vào <b>đối tượng khác nhau</b>. Ví dụ bác sĩ trực: luật là luôn có ít nhất một người; Alice và Bob cùng thấy còn 2 người, cùng xin nghỉ, ca trực trống. Không có xung đột ghi nào để phát hiện, nên mọi mức yếu, kể cả ảnh chụp, đều để lọt. Đây là tổng quát của mất cập nhật.</p>`,
   src:[D7(264,"Ch.7 Preventing Lost Updates",334),D7(267,"Ch.7 Automatically detecting lost updates",337),D7(268,"Ch.7 Write Skew and Phantoms",339),D7(269,"Ch.7 ví dụ bác sĩ trực",340)] },

 { short:"Lỗi: bóng ma", tag:"10.3 Lỗi và cách sửa", cls:"fail", title:"Kiểm tra rồi ghi, giữa chừng bị chen",
   scene: sceneAnomFail,
   body: failBody({
     sym:`Phòng họp bị đặt hai lần cùng giờ; tên người dùng trùng nhau dù đã kiểm tra; số dư âm dù mỗi lần rút đều kiểm tra.`,
     cause:`Mẫu chung: SELECT kiểm tra điều kiện, ứng dụng quyết định, rồi ghi; nhưng lần ghi làm điều kiện ở bước một đổi đi. Với đặt phòng, dòng bị tranh chấp <b>chưa tồn tại</b> lúc kiểm tra, nên không có gì để khoá. Kleppmann gọi đây là <b>bóng ma</b> (phantom).`,
     fixes:[["Phép ghi nguyên tử, so sánh rồi đặt", `<code>UPDATE ... SET value = value + 1</code>, hoặc chỉ ghi nếu giá trị chưa đổi.`, `chỉ hợp với một đối tượng; không giải được ghi lệch.`],
            ["Khoá tường minh", `<code>SELECT ... FOR UPDATE</code> khoá mọi dòng mà quyết định dựa vào.`, `chỉ được khi các dòng đó đã có; dễ quên một chỗ.`],
            ["Vật chất hoá xung đột", `tạo trước bảng mọi cặp phòng và khung 15 phút trong sáu tháng; đặt phòng thì khoá các ô đó.`, `khó làm đúng, để cơ chế tương tranh lọt vào mô hình dữ liệu. Kleppmann: chỉ dùng khi không có cách nào khác; khả tuần tự (10.4) tốt hơn.`]] }),
   src:[D7(265,"Ch.7 Atomic write operations",335),D7(266,"Ch.7 Explicit locking",336),D7(267,"Ch.7 Compare-and-set",338),D7(271,"Ch.7 More examples of write skew, đặt phòng",342),D7(272,"Ch.7 Phantoms causing write skew",343),D7(273,"Ch.7 Materializing conflicts",344)] },

 { short:"Khả tuần tự", tag:"10.4 Cơ chế", cls:"", title:"Ba cách cho kết quả như chạy lần lượt",
   scene: sceneSer,
   body:`<p><b>Khả tuần tự</b> đảm bảo kết quả như thể các giao dịch chạy lần lượt từng cái một, nên chặn mọi bất thường kể trên. Kleppmann nêu ba cách cài.</p>
     <p><b>Chạy tuần tự thật</b>: một luồng duy nhất (VoltDB/H-Store, Redis, Datomic). Khả thi khi RAM đủ chứa dữ liệu và giao dịch ngắn, gửi lên trọn gói dưới dạng thủ tục lưu sẵn. <b>Khoá hai pha</b> (2PL), cách duy nhất được dùng rộng rãi khoảng 30 năm: đọc lấy khoá chia sẻ, ghi lấy khoá độc quyền, giữ tới cuối giao dịch; thêm khoá vị từ hoặc khoá khoảng chỉ mục để chặn bóng ma. <b>Khả tuần tự ảnh chụp</b> (SSI): lạc quan, không ai chờ ai; cơ sở dữ liệu ghi nhận ai đọc gì, và khi commit thì huỷ giao dịch có tiền đề đã cũ. PostgreSQL dùng SSI từ bản 9.1.</p>`
     + note("tip", `Đừng nhầm khoá hai pha (2PL, cô lập trong một cơ sở dữ liệu) với commit hai pha (2PC, nguyên tử giữa nhiều nút, mục 10.5). Kleppmann nói rõ đây là hai thứ hoàn toàn khác (DDIA tr.279).`),
   src:[D7(274,"Ch.7 Serializability; Actual Serial Execution",345),D7(275,"Ch.7 Encapsulating transactions in stored procedures",347),D7(279,"Ch.7 Two-Phase Locking",350),D7(281,"Ch.7 Predicate locks",353),D7(282,"Ch.7 Index-range locks",354),D7(283,"Ch.7 Serializable Snapshot Isolation",355),D7(285,"Ch.7 Detecting writes that affect prior reads",358)] },

 { short:"Lỗi: 2PL chậm", tag:"10.4 Lỗi và cách sửa", cls:"fail", title:"Khoá hai pha: kẹt và chậm ở đuôi",
   scene: sceneSerFail,
   body: failBody({
     sym:`Thông lượng thấp, độ trễ ở phân vị cao rất xấu và khó đoán; nhật ký đầy lỗi deadlock.`,
     cause:`2PL giữ khoá tới cuối giao dịch, người đọc chặn người ghi và ngược lại. Chỉ cần một giao dịch chậm hay đọc nhiều là phần còn lại đứng chờ. Deadlock xảy ra thường hơn nhiều so với read committed. Kleppmann: đó là lý do 2PL không được mọi người dùng từ những năm 1970.`,
     fixes:[["Phát hiện deadlock", `tìm chu trình trong đồ thị chờ, huỷ một giao dịch.`, `ứng dụng phải thử lại, công việc bị bỏ phí.`],
            ["Chuyển sang SSI", `không chặn ai, truy vấn chỉ đọc không cần khoá, độ trễ dễ đoán.`, `tranh chấp cao thì huỷ nhiều; cần giao dịch đọc rồi ghi ngắn.`],
            ["Tuần tự theo phân vùng", `mỗi phân vùng một luồng; giao dịch nằm gọn trong một phân vùng tăng theo số nhân CPU.`, `giao dịch xuyên phân vùng phải khoá chung; VoltDB báo khoảng 1000 lần ghi xuyên phân vùng mỗi giây.`]] }),
   src:[D7(280,"Ch.7 Performance of two-phase locking",351),D7(278,"Ch.7 Partitioning, VoltDB 1000/s",349),D7(287,"Ch.7 Performance of serializable snapshot isolation",359)] },

 { short:"Commit hai pha", tag:"10.5 Cơ chế", cls:"", title:"Mọi nút cùng commit hoặc cùng huỷ",
   scene: sceneTPC,
   body:`<p>Khi một giao dịch chạm nhiều nút (nhiều phân vùng, hay chỉ mục toàn cục ở nút khác), không thể gửi commit cho từng nút rồi để mỗi nút tự làm: nút này commit, nút kia vi phạm ràng buộc và huỷ. Commit nút đã xong thì không rút lại được. Cần <b>commit nguyên tử</b>.</p>
     <p><b>Commit hai pha</b> (2PC) có thêm <b>bên điều phối</b>. Pha 1: gửi <i>chuẩn bị</i>, mỗi bên tham gia kiểm tra mình chắc commit được rồi trả lời có hoặc không. Pha 2: đủ phiếu có thì commit, không thì huỷ. Hai điểm không đường lui: bên tham gia đã trả lời có thì mất quyền tự huỷ; bên điều phối đã ghi quyết định xuống nhật ký (điểm cam kết) thì gửi mãi cho tới khi mọi bên nhận. Kleppmann ví như đám cưới: đã nói "tôi đồng ý" thì không rút lại.</p>
     <p>Tanenbaum và van Steen thêm bảng xử lý khi bên tham gia P đã READY mà chờ quá lâu: hỏi một bên Q. Q đã commit hay huỷ thì P làm theo; Q còn INIT thì huỷ an toàn; Q cũng READY thì không ai quyết được.</p>`,
   src:[D9(376,"Ch.9 Atomic Commit and Two-Phase Commit",361),D9(377,"Ch.9 Introduction to two-phase commit",363),D9(378,"Ch.9 ví dụ đám cưới",364),D9(379,"Ch.9 A system of promises, điểm cam kết",365),["DBI",280,"Ch.13 Two-Phase Commit"],["DS",374,"§8.5 Distributed Commit"],["DS",376,"§8.5 2PC, Hình 8-19"]] },

 { short:"Lỗi: kẹt nghi vấn", tag:"10.5 Lỗi và cách sửa", cls:"fail", title:"Điều phối chết, các nút kẹt nghi vấn",
   scene: sceneTPCFail,
   body: failBody({
     sym:`Các dòng bị khoá rất lâu, nhiều giao dịch khác chờ; một phần dữ liệu đã commit ở nút này mà chưa ở nút kia.`,
     cause:`Bên điều phối sập sau khi các bên đã trả lời có. Bên tham gia đang <b>nghi vấn</b>: tự huỷ thì có thể lệch với bên đã commit, tự commit thì có thể có bên đã bỏ phiếu không. Nó chỉ còn cách chờ, trong lúc vẫn giữ khoá. Điều phối mất 20 phút để dậy là khoá giữ 20 phút. 2PC vì vậy là giao thức <b>chặn</b>.`,
     fixes:[["Ghi nhật ký trước khi gửi", `điều phối ghi quyết định xuống đĩa trước; khi dậy đọc lại và gửi cho các bên nghi vấn, giao dịch không có bản ghi commit thì huỷ.`, `vẫn phải chờ điều phối dậy; thêm một lần ghi đĩa mỗi giao dịch.`],
            ["Hỏi các bên khác", `bên đang chờ gửi DECISION_REQUEST; bên nào biết kết quả thì trả lời.`, `không giải được khi mọi bên cùng READY.`],
            ["Sao chép bên điều phối", `thay điều phối đơn lẻ bằng một nhóm đồng thuận (Chương 11, 12); Spanner làm 2PC trên các nhóm Paxos.`, `thêm vòng đồng thuận mỗi bước.`]] }),
   src:[D9(380,"Ch.9 Coordinator failure",365),D9(384,"Ch.9 Holding locks while in doubt",370),["DBI",282,"Ch.13 Cohort failures in 2PC"],["DBI",283,"Ch.13 Coordinator failures in 2PC"],["DS",378,"§8.5 DECISION_REQUEST, Babaoglu và Toueg"]] },

 { short:"Commit ba pha", tag:"10.6 Cơ chế", cls:"", title:"Thêm một pha để khỏi chặn",
   scene: sceneTPC3,
   body:`<p><b>Commit ba pha</b> (3PC) chèn thêm một pha giữa bỏ phiếu và commit: điều phối báo cho mọi bên rằng <i>ai cũng đã đồng ý</i>. Nhờ đó mỗi bên biết trạng thái của mọi bên khác, và quy tắc hết giờ trở nên rõ: chưa nhận lệnh chuẩn bị thì huỷ (chưa ai có thể đã commit), đã PREPARED thì commit (mọi bên đã đồng ý).</p>
     <p>Tanenbaum và van Steen nêu hai điều kiện của Skeen để giao thức không chặn: không trạng thái nào đi thẳng được tới cả COMMIT lẫn ABORT, và không trạng thái nào không thể quyết mà lại đi thẳng được tới COMMIT. Petrov nhắc cái giá: thêm một vòng tin nhắn.</p>`,
   src:[D9(381,"Ch.9 Three-phase commit",366),["DBI",285,"Ch.13 Three-Phase Commit"],["DBI",286,"Ch.13 3PC, chia đôi não"],["DS",380,"§8.5 Three-phase commit"]] },

 { short:"Lỗi: chia mạng", tag:"10.6 Lỗi và cách sửa", cls:"fail", title:"Chia mạng: nửa commit, nửa huỷ",
   scene: sceneTPC3Fail,
   body: failBody({
     sym:`Sau một sự cố mạng, giao dịch đã commit ở một nút mà bị huỷ ở các nút khác, dù mọi nút chạy đúng giao thức.`,
     cause:`3PC giả định mạng có độ trễ giới hạn và nút trả lời trong thời gian giới hạn. Mạng chia đôi khi chỉ một bên kịp nhận lệnh chuẩn bị: bên đó hết giờ thì commit, các bên kia hết giờ thì huỷ. Petrov gọi là chia đôi não. Gói tin chỉ trễ hay điều phối chỉ dừng GC cũng đủ làm bên tham gia kết luận nhầm.`,
     fixes:[["Giữ 2PC, thay điều phối bằng đồng thuận", `đồng thuận cần đa số nên chỉ chọn một kết quả kể cả khi mạng chia.`, `phía thiểu số phải chờ.`],
            ["Chuyển tiếp ngay mọi tin", `Babaoglu và Toueg: bên nhận tin nào thì chuyển cho mọi bên khác.`, `số tin tăng theo bình phương số bên; vẫn cần các bên nối được với nhau.`]],
     after: note("tip", `Kleppmann (bản Việt tr.367) kết luận: 3PC không được dùng trong thực tế; nên dùng 2PC với điều phối chịu lỗi dựa trên đồng thuận.`) }),
   src:[D9(381,"Ch.9 3PC giả định độ trễ giới hạn",367),["DBI",286,"Ch.13 3PC, chia đôi não"],["DS",381,"§8.5 3PC hiếm khi dùng"]] },

 { short:"XA", tag:"10.7 Cơ chế", cls:"", title:"Giao dịch phân tán dị thể và XA",
   scene: sceneXA,
   body:`<p>Kleppmann tách hai loại. <b>Nội bộ</b>: mọi nút cùng một phần mềm (Spanner, TiDB, FoundationDB, VoltDB, MySQL NDB), người thiết kế tự chọn giao thức. <b>Dị thể</b>: hai cơ sở dữ liệu của hai hãng, hay cơ sở dữ liệu với hàng đợi tin; phải dùng chuẩn chung.</p>
     <p><b>X/Open XA</b> (1991) là API C để nói chuyện với bộ điều phối giao dịch, có trong JTA của Java, PostgreSQL, MySQL, SQL Server, Oracle, ActiveMQ, IBM MQ. Bộ điều phối thường là một thư viện nạp trong chính tiến trình ứng dụng, ghi nhật ký lên đĩa cục bộ của máy chủ ứng dụng.</p>
     <p>Công dụng chính: lấy tin khỏi hàng đợi và ghi kết quả vào cơ sở dữ liệu trong một giao dịch, để tin được coi là xử lý xong khi và chỉ khi lần ghi đã commit; đó là xử lý <b>đúng một lần</b>.</p>`,
   src:[D9(382,"Ch.9 Distributed Transactions in Practice",367),D9(383,"Ch.9 Exactly-once message processing; XA transactions",368),D9(384,"Ch.9 bộ điều phối là thư viện, nhật ký trên đĩa cục bộ",369)] },

 { short:"Lỗi: mồ côi", tag:"10.7 Lỗi và cách sửa", cls:"fail", title:"Giao dịch mồ côi giữ khoá mãi",
   scene: sceneXAFail,
   body: failBody({
     sym:`Có những giao dịch nghi vấn không bao giờ kết thúc, khoá các dòng mãi, khởi động lại cơ sở dữ liệu cũng không hết. Giao dịch phân tán chậm hơn nhiều so với giao dịch thường.`,
     cause:`Nhật ký điều phối nằm trên máy chủ ứng dụng; máy đó chết hoặc nhật ký hỏng thì không ai biết kết quả. Một bản cài 2PC đúng phải giữ khoá giao dịch nghi vấn qua cả lần khởi động lại. Kleppmann dẫn số liệu: giao dịch phân tán của MySQL được ghi nhận chậm hơn trên 10 lần, phần lớn do fsync và vòng mạng thêm. XA còn là mẫu số chung thấp nhất: không phát hiện deadlock giữa các hệ, không chạy với SSI.`,
     fixes:[["Người quản trị xử lý tay, hoặc heuristic", `xem từng giao dịch, áp cùng kết quả cho mọi bên; hoặc một bên tự quyết (quyết định heuristic).`, `"heuristic" là cách nói giảm của có thể phá tính nguyên tử; chỉ dùng khi khẩn cấp.`],
            ["Bảng mã tin đã xử lý", `bỏ XA: mỗi tin có mã, ghi mã và kết quả trong cùng một giao dịch nội bộ, commit xong mới xác nhận với hàng đợi.`, `phải dọn mã cũ; chỉ khử được trùng lặp, không thay được mọi công dụng của XA.`],
            ["Điều phối nội bộ có bản sao", `dùng giao dịch phân tán nội bộ: điều phối sao chép với chuyển đổi dự phòng tự động, nói thẳng với shard.`, `chỉ có khi mọi bên là cùng một hệ.`]] }),
   src:[D9(382,"Ch.9 MySQL chậm hơn 10 lần",367),D9(385,"Ch.9 Recovering from coordinator failure, heuristic",370),D9(386,"Ch.9 Limitations of distributed transactions",371),["DDIA",386,"ấn bản 2: giao dịch nội bộ và xử lý đúng một lần",{vi:372,viLabel:"Ch.8"}]] },

 { short:"Calvin, Spanner", tag:"10.8 Cơ chế", cls:"", title:"Ba cách làm giao dịch phân tán thật",
   scene: sceneNew,
   body:`<p>Petrov trình bày ba thiết kế tránh nhược điểm của 2PC theo ba hướng khác nhau.</p>
     <p><b>Calvin</b>: xếp thứ tự trước, chạy sau. Mọi giao dịch đi qua bộ xếp thứ tự, gom thành lô theo khung thời gian ngắn và thống nhất bằng Paxos. Mọi bản sao chạy cùng đầu vào theo cùng thứ tự nên ra cùng kết quả; không cần 2PC. FaunaDB dùng cách này.</p>
     <p><b>Spanner</b>: 2PC giữa các leader của nhóm Paxos, khoá hai pha để cô lập. TrueTime trả một khoảng thời gian [sớm nhất, muộn nhất]; leader chờ hết khoảng bất định rồi mới báo commit, nên thứ tự mốc thời gian khớp thứ tự thật.</p>
     <p><b>Percolator</b>: giao dịch ảnh chụp trên Bigtable, khách tự chạy 2PC. Mỗi ô có thêm cột khoá và cột ghi; một khoá là khoá chính, các khoá khác trỏ về nó. TiDB dựa trên mô hình này.</p>`,
   src:[["DBI",287,"Ch.13 Calvin"],["DBI",289,"Ch.13 Spanner"],["DBI",293,"Ch.13 Percolator"],D8(316,"Ch.8 Synchronized clocks for global snapshots, TrueTime",406)] },

 { short:"Lỗi: giới hạn", tag:"10.8 Lỗi và cách sửa", cls:"fail", title:"Mỗi thiết kế có một chỗ đau",
   scene: sceneNewFail,
   body: failBody({
     sym:`Percolator: giao dịch sau gặp khoá của khách đã chết. Spanner: mọi lần ghi chậm thêm một khoảng cố định. Calvin: không chạy được giao dịch mà tập ghi phụ thuộc vào kết quả đọc.`,
     cause:`Percolator không có bên điều phối nào để hỏi khi khách chết giữa commit. Commit chờ của Spanner dài bằng độ bất định ε; đồng hồ kém thì ε lớn. Calvin cần biết trước giao dịch đọc gì và ghi gì để khoá và chuyển dữ liệu.`,
     fixes:[["Khoá chính quyết định tất cả", `gặp trạng thái dở dang thì xem khoá chính: còn thì nhả và dọn; đã thành bản ghi "ghi" thì hoàn tất giao dịch kia.`, `người đọc có thể phải dọn hộ.`],
            ["GPS và đồng hồ nguyên tử", `Google đặt máy thu GPS hoặc đồng hồ nguyên tử ở mỗi trung tâm dữ liệu, giữ sai lệch trong khoảng 7 ms (NTP qua internet sai tối thiểu khoảng 35 ms).`, `phần cứng riêng.`],
            ["Chạy dò trước, kiểm lại sau", `chạy một truy vấn dò không khoá để biết tập đọc ghi, rồi gửi giao dịch thật; tập đã đổi thì huỷ và làm lại.`, `thêm một vòng; dữ liệu đổi nhanh thì huỷ nhiều.`]],
     after: thin(`Cách 3 lấy từ bài báo Calvin (Thomson và cộng sự, SIGMOD 2012), không có trong ba cuốn sách; Petrov chỉ nêu giới hạn (DBI tr.289). Chi tiết Percolator và Spanner theo Petrov và Kleppmann.`) }),
   src:[["DBI",289,"Ch.13 Calvin, giới hạn tập đọc ghi"],["DBI",294,"Ch.13 Percolator, khoá chính"],D8(317,"Ch.8 Spanner, 7 ms",407),D8(312,"Ch.8 NTP 35 ms",402)] },

 { short:"Tránh phối hợp", tag:"10.9 Cơ chế", cls:"", title:"Khi nào không cần phối hợp",
   scene: sceneCA,
   body:`<p>Phối hợp (2PC, đồng thuận) tốn vòng mạng và có thể chặn. Petrov nêu câu hỏi ngược: thao tác nào chạy được <b>không cần</b> hỏi nút khác mà vẫn giữ bất biến?</p>
     <p><b>Hợp lưu bất biến</b> (invariant confluence): mỗi nút chạy giao dịch trên trạng thái cục bộ, các trạng thái phân kỳ đều thoả bất biến, và có hàm gộp cho ra trạng thái cũng thoả bất biến. Cộng điểm thì được; rút tiền với số dư không âm hay cấp mã duy nhất thì không.</p>
     <p><b>RAMP</b> (đọc nguyên tử đa phân vùng): ghi hai pha, pha chuẩn bị đặt bản mới vào các phân vùng nhưng chưa hiện, pha commit làm chúng hiện ra. Người đọc không chờ ai và không bao giờ thấy một mẩu của giao dịch. Hai tính chất: độc lập đồng bộ và độc lập phân vùng.</p>`,
   src:[["DBI",296,"Ch.13 Coordination Avoidance, invariant confluence"],["DBI",297,"Ch.13 RAMP"]] },

 { short:"Lỗi: đọc vỡ", tag:"10.9 Lỗi và cách sửa", cls:"fail", title:"Thấy nửa giao dịch",
   scene: sceneCAFail,
   body: failBody({
     sym:`Người đọc thấy A là bạn của B mà B không là bạn của A; chỉ mục phụ trỏ tới bản ghi chưa có.`,
     cause:`Giao dịch ghi vào nhiều phân vùng, lần ghi hiện ra ở mỗi phân vùng vào thời điểm khác nhau. Đọc đúng lúc giữa chừng là thấy một nửa: <b>đọc vỡ</b> (fractured read).`,
     fixes:[["Siêu dữ liệu để đọc bù", `mỗi bản ghi mang danh sách các khoá khác cùng giao dịch; đọc thấy x mới biết T có y thì xin thêm đúng phiên bản y của T.`, `thêm siêu dữ liệu và có thể một vòng đọc thứ hai.`],
            ["Xét từng bất biến trước", `chỉ bỏ phối hợp cho thao tác thoả hợp lưu bất biến; thao tác như rút tiền vẫn đi qua phối hợp.`, `phải phân tích bất biến của ứng dụng.`]],
     after: thin(`RAMP và hợp lưu bất biến chỉ có trong Petrov (DBI tr.296 đến 297), dẫn từ các bài báo của Bailis và cộng sự. Kleppmann không trình bày RAMP.`) }),
   src:[["DBI",297,"Ch.13 RAMP, đọc vỡ"],["DBI",296,"Ch.13 invariant confluence"]] },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 10",
   html: quizHTML,
   body:`<p>Mười hai câu chốt lại chương, mỗi câu gắn với một lỗi đã gặp. Chọn đáp án để xem giải thích và chỗ đọc trong sách.</p>`
     + lab(`Mở hai phiên <code>psql</code> trên PostgreSQL và tái hiện từng bất thường: đọc lệch, mất cập nhật, ghi lệch bác sĩ trực. Chạy mỗi kịch bản ở READ COMMITTED, REPEATABLE READ, SERIALIZABLE và ghi lại mức nào chặn được gì. Làm lại trên MySQL InnoDB và so sánh (bảng kết quả kiểu dự án Hermitage của Kleppmann).`)
     + lab(`Viết 2PC khoảng 150 dòng (Go hoặc Python): một điều phối, ba bên tham gia, mỗi bên có nhật ký trên đĩa. Giết điều phối ngay sau khi ghi quyết định nhưng trước khi gửi, rồi khởi động lại và kiểm tra mọi bên cùng kết quả. Thử thêm cách hỏi lẫn nhau khi điều phối không dậy.`)
     + lab(`Dùng <code>SELECT ... FOR UPDATE</code> và một bảng khung giờ vật chất hoá để chặn đặt phòng trùng; so sánh với chạy cùng kịch bản dưới SERIALIZABLE và đếm số giao dịch bị huỷ.`)
     + note("tip", `<b>Chương sau.</b> Chương 11 nói về đồng thuận: vì sao bài toán khó (FLP), Paxos, và vì sao đồng thuận là cách đúng để làm bên điều phối không chặn.`),
   src:[D7(243,"Ch.7 Transactions",311),D9(376,"Ch.9 Atomic Commit and Two-Phase Commit",361),["DBI",279,"Ch.13 Distributed Transactions"],["DS",374,"§8.5 Distributed Commit"]] },
];
const LEARN = [["ACID", 1], ["Cô lập yếu", 3], ["Bất thường ghi", 5], ["Khả tuần tự", 7], ["Commit hai pha", 9], ["Commit ba pha", 11], ["XA", 13], ["Calvin, Spanner, Percolator", 15], ["Tránh phối hợp", 17]];

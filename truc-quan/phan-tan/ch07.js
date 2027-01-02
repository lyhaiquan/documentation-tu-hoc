"use strict";
/* ch07.js: Chương 7, Mô hình nhất quán.
   Mỗi đơn vị (7.1–7.8) có hai bước: bước khái niệm, rồi bước "Lỗi và cách sửa".
   Giao kèo cảnh giống ch06: mix3 với V3("seq"|"chart"|"grid"|"graph", …) từ pt-3d.js.
   Quy tắc điện thoại (QA-RULES, ch05–ch06): tên làn ngắn, không dòng phụ; hai nhãn tin cách nhau ≥ 2 đơn vị thời gian;
   tên hàng của bảng ngắn hoặc X0 lớn; chữ trong ô ≤ 12 ký tự; chú thích ngắn ở cảnh 4 làn.
   Lịch sử thao tác vẽ bằng span (thanh thao tác) và ev (điểm tuyến tính hoá).
   Không đặt tên toàn cục trùng thuộc tính của window (top, name, status, parent, self, location…). */

/* =====================================================================
   7.1 Phổ nhất quán: hợp đồng giữa kho dữ liệu và tiến trình
   ===================================================================== */
const SPN = {P1:[40, 105, "P1", 20], C1:[190, 105, "bản 1", 28], P2:[40, 240, "P2", 20], C2:[190, 240, "bản 2", 28], C3:[395, 172, "bản 3", 28]};
const SPE = [["P1", "C1"], ["P2", "C2"], ["C1", "C3"], ["C1", "C2"], ["C2", "C3"]];
const sceneSpec = () => {
  const g = V3("graph", {nodes: SPN, edges: SPE, directed: false});
  const ld = V3("grid", {rows:["cuối cùng", "PRAM", "nhân quả", "tuần tự", "tuyến tính"], cols:["giữ gì", "chờ mạng"], X0:170, cw:140, ch:30, gy:8, Y0:122, size:13});
  const cc = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ giá cổ phiếu (xu)", xt:[[5, "5"], [10, "10"]], yt:[[5, "5"], [10, "10"]]});
  return mix3({
    idleTitle:"Nhất quán là một hợp đồng", tick: 3000,
    idle:"Có nhiều bản sao thì một lần đọc có thể trả nhiều giá trị khác nhau. <b>Mô hình nhất quán</b> nói rõ giá trị nào được phép trả.",
    acts:[
      {t:"Mỗi tiến trình đọc bản gần mình", view: g, beats:[
        {pk:[["P1", "C1", "", "accent", 0]], tg:[["C1", "x = 5", "accent", 1]],
         cap:`P1 ghi x = 5 vào bản gần nó. Lần ghi được chép sang các bản khác sau đó, mất một khoảng thời gian.`},
        {pk:[["C1", "C3", "", "accent", 0], ["C1", "C2", "", "accent", 1]], tg:[["C2", "x = 3 (cũ)", "amber", 0]],
         cap:`Trong lúc đó P2 đọc bản 2 và thấy x = 3. Đúng hay sai? Không có đồng hồ chung thì "lần ghi mới nhất" cũng khó định nghĩa.`},
        {n:{C2:{tone:"green", sub:"x = 5"}, C3:{tone:"green", sub:"x = 5"}}, tg:[["C3", "hợp đồng quyết định", "dark", 0]],
         cap:`Tanenbaum gọi mô hình nhất quán là <b>hợp đồng</b> giữa tiến trình và kho: tiến trình theo luật thì kho hứa chạy đúng. Hợp đồng chặt thì dễ lập trình, nhưng chậm.`}]},
      {t:"Thang các mô hình", view: ld, beats:[
        {c:{"4,0":["1 bản", "green"], "4,1":["có", "red"], "0,0":["hội tụ"], "0,1":["không", "green"]},
         cap:`Đáy thang (gần nhất) là <b>tuyến tính hoá</b>: như chỉ có một bản, thứ tự khớp với giờ thật. Đỉnh thang là <b>nhất quán cuối cùng</b>: ngừng ghi đủ lâu thì các bản giống nhau, ngoài ra không hứa gì.`},
        {c:{"3,0":["1 thứ tự"], "3,1":["có", "red"], "2,0":["nhân quả"], "2,1":["không", "green"], "1,0":["từng nguồn"], "1,1":["không", "green"]}, cp:1,
         cap:`Ở giữa: <b>tuần tự</b> (mọi người thấy chung một thứ tự, nhưng không cần đúng giờ thật), <b>nhân quả</b> (chỉ thứ tự nhân quả là chung), <b>PRAM</b> (ghi của từng nguồn giữ thứ tự). Nhân quả là mô hình mạnh nhất không phải chờ mạng.`}]},
      {t:"Nhất quán liên tục: lệch bao nhiêu thì được", view: cc, beats:[
        {ln:{a:[[[0, 2], [2, 3], [4, 5], [6, 6], [8, 8], [10, 9]], "accent", "", false, true]}, pt:{pa:[10, 9, "bản A", "accent", 20]},
         cap:`Yu và Vahdat đo độ lệch theo ba trục: lệch <b>giá trị</b> (giá cổ phiếu chênh không quá 2 xu), lệch <b>độ cũ</b> (bản tin thời tiết cũ vài giờ vẫn dùng được), lệch <b>thứ tự</b> (số lần ghi tạm chưa chốt).`},
        {ln:{b:[[[0, 2], [3.4, 2], [3.5, 4.8], [7.4, 4.8], [7.5, 7.6], [10, 7.6]], "amber"]}, pt:{pb:[3.5, 4.8, "đồng bộ", "amber", -18]},
         cap:`Bản B chỉ cập nhật khi chênh với A vượt 2 xu. Ứng dụng nói rõ mình chịu được bao nhiêu, kho dùng con số đó để quyết định khi nào phải chép.`}]},
    ]});
};

const sceneSpecFail = () => {
  const sq = V3("seq", {lanes:[["R1"], ["App"], ["R2"]], T:10, X0:80, gap:90});
  const fs = V3("grid", {rows:["bản 1", "bản 2"], cols:["x", "y"], X0:120, cw:120, size:14, c0:{"0,0":["x = 0"], "0,1":["y = 0"], "1,0":["x = 0"], "1,1":["y = 0"]}});
  const nd = V3("chart", {x:[0, 10], y:[0, 6], xl:"thời gian →", yl:"↑ số lần ghi bản này chưa thấy", xt:[[5, "5"], [10, "10"]], yt:[[2, "2"], [4, "4"], [6, "6"]]});
  const sq2 = V3("seq", {lanes:[["R1"], ["Kiểm"], ["R2"]], T:10, X0:80, gap:90});
  return mix3({
    idleTitle:"Hiểu hợp đồng mạnh hơn kho thật sự hứa", tick: 3100,
    idle:"Lỗi khó nhất về nhất quán không nằm trong kho mà trong ứng dụng: code ngầm giả định một mô hình mạnh hơn mô hình kho hứa.",
    acts:[
      {fail:true, t:"Lỗi 1 · coi kho như một biến", view: sq, beats:[
        {msg:[[1, 0.4, 0, 1.8, "ghi x=5", "accent"], [0, 2.2, 1, 3.4, "ok", "green"]],
         cap:`Ứng dụng ghi x = 5 và nhận OK, như gán một biến.`},
        {msg:[[1, 4.4, 2, 5.6, "đọc x", "accent"], [2, 6.4, 1, 7.6, "3", "red"]], tg:[[1, 7.6, "tưởng là 5", "red", 0, 34]],
         cap:`Đọc ngay sau đó, yêu cầu rơi vào R2 chưa nhận bản mới: ra 3. Với nhất quán cuối cùng thì đây là đúng hợp đồng. Lỗi nằm ở ứng dụng.`},
        {span:[[2, 0.4, 8.8, "bình thường R2 nhanh", "green"]],
         cap:`Lúc bình thường R2 bắt kịp trong vài mili giây nên test không bắt được. Kleppmann: lỗi kiểu này chỉ lộ ra khi có sự cố mạng hay tải đồng thời cao.`}]},
      {fail:true, t:"Lỗi 2 · gom quá nhiều dữ liệu vào một đơn vị", view: fs, beats:[
        {c:{"0,0":["x = 1", "accent"], "0,1":["y = 1", "accent"]},
         cap:`Một <b>conit</b> (đơn vị nhất quán) gồm cả x và y, cho lệch tối đa một lần ghi. Bản 1 sửa x một lần, sửa y một lần.`},
        {c:{"1,0":["x = 1", "red"], "1,1":["y = 1", "red"]}, cp:1,
         cap:`Tính chung thì đã lệch hai lần ghi, nên bản 2 phải chép cả hai ngay, dù x và y không liên quan gì. Tanenbaum gọi đây là <b>chia sẻ giả</b> (false sharing).`}]},
      {fix:true, t:"Cách 1 · nói rõ giới hạn lệch", view: nd, beats:[
        {hl:{lim:[4, "giới hạn 4", "red"]}, ln:{d:[[[0, 0], [2, 1], [4, 2.5], [5.6, 4], [5.7, 0], [8, 2], [10, 3]], "amber", "", false, true]},
         cap:`Trước khi đọc hàng đợi Q, ứng dụng khai báo <code>DependsOnConit(ConitQ, 4, 0, 60)</code>: lệch tối đa 4 lần ghi, không có ghi tạm, kiểm độ cũ trong 60 giây.`},
        {pt:{ps:[5.7, 0, "kho tự đồng bộ", "green", -18]},
         cap:`Vượt giới hạn thì lớp trung gian tự kéo bản cục bộ về đủ mới rồi mới cho đọc. Cái giá: Tanenbaum thừa nhận lập trình viên rất khó nói ra con số đúng.`}]},
      {fix:true, t:"Cách 2 · đơn vị nhỏ hơn", view: fs, beats:[
        {c:{"0,0":["x = 1", "accent"], "0,1":["y = 1", "accent"]},
         cap:`Tách thành hai conit: một cho x, một cho y, mỗi conit cho lệch một lần ghi.`},
        {c:{"1,0":["x = 0", "green"], "1,1":["y = 0", "green"]}, cp:1,
         cap:`Mỗi conit mới lệch một lần, chưa cần chép gì. Cái giá: càng nhiều conit thì càng tốn công quản lý, chậm cả hệ thống.`}]},
      {fix:true, t:"Cách 3 · kiểm với mạng hỏng", view: sq2, beats:[
        {span:[[2, 1.2, 8.6, "R2 bị cắt", "red"]], msg:[[1, 0.4, 0, 1.6, "ghi", "accent"]],
         cap:`Đừng chờ sự cố thật. Bộ kiểm chủ động cắt mạng tới R2, ghi và đọc liên tục, ghi lại lịch sử.`},
        {msg:[[1, 3.4, 2, 4.6, "đọc", "accent"], [2, 5.4, 1, 6.6, "cũ", "red"]], ev:[[1, 7.8, "bắt được", "red"]],
         cap:`Rồi kiểm lịch sử có thoả hợp đồng không (bước 7.8). Jepsen làm đúng việc này. Cái giá: phải dựng hạ tầng kiểm thử, và kiểm lịch sử dài rất tốn.`}]},
    ]});
};

/* =====================================================================
   7.2 Tuyến tính hoá (linearizability)
   ===================================================================== */
const sceneLin = () => {
  const fb = V3("seq", {lanes:[["R1"], ["Alice"], ["Bob"], ["R2"]], T:10, X0:80, gap:66, Y0:84});
  const rg = V3("seq", {lanes:[["A"], ["B"], ["C"]], T:10, X0:60, gap:88});
  const lp = V3("seq", {lanes:[["P1"], ["P2"], ["P3"]], T:10, X0:60, gap:88});
  const vs = V3("grid", {rows:["giờ thật", "snapshot", "phạm vi", "nhóm lệnh"], cols:["tuyến tính", "khả tuần tự"], X0:150, cw:160, ch:34, gy:9, Y0:118, size:13});
  return mix3({
    idleTitle:"Như thể chỉ có một bản dữ liệu", tick: 3000,
    idle:"<b>Tuyến tính hoá</b> (linearizability) tạo ảo giác chỉ có một bản sao và mọi thao tác là nguyên tử. Ghi xong là ai đọc sau cũng phải thấy.",
    acts:[
      {t:"Alice và Bob xem chung kết", view: fb, beats:[
        {msg:[[1, 0.4, 0, 1.4, "hỏi", "accent"], [0, 1.8, 1, 2.8, "hết trận", "green"]],
         cap:`Alice tải lại trang, yêu cầu tới R1 đã cập nhật: trận đấu đã kết thúc.`},
        {msg:[[1, 3.4, 2, 4.2, "hét lên", "amber", "dash"]],
         cap:`Alice hét lên báo tỉ số cho Bob ngồi cạnh. Đây là một kênh liên lạc thứ hai, nằm ngoài hệ thống.`},
        {msg:[[2, 4.8, 3, 5.8, "hỏi", "accent"], [3, 6.4, 2, 7.4, "đang đá", "red"]], tg:[[2, 8.6, "cũ hơn Alice", "red", 0, -30]],
         cap:`Bob tải lại sau khi nghe Alice, nhưng yêu cầu rơi vào R2 còn trễ. Bob biết mình hỏi sau Alice nên chờ kết quả ít nhất mới bằng Alice: đây là vi phạm tuyến tính hoá.`}]},
      {t:"Đọc chồng lên ghi", view: rg, beats:[
        {span:[[2, 1.2, 8, "ghi x = 1", "amber"], [0, 0.2, 1, "0", "accent"], [0, 8.6, 9.8, "1", "green"]],
         cap:`Mỗi thanh là một thao tác, từ lúc gửi tới lúc nhận trả lời. Đọc xong trước khi ghi bắt đầu thì phải ra 0; đọc bắt đầu sau khi ghi xong thì phải ra 1.`},
        {span:[[1, 2, 3.4, "0", "accent"], [0, 3, 4.4, "1", "accent"]],
         cap:`Đọc chồng lên ghi thì ra 0 hay 1 đều được, vì không biết ghi có hiệu lực lúc nào. Chỉ có luật này thì là <b>thanh ghi thường</b> (regular register): giá trị có thể nhảy qua lại.`},
        {ev:[[2, 3.6, "0 → 1", "green"]], span:[[1, 5, 6.4, "1", "green"]], vl:[[4.4, "A đã thấy 1", "green"]],
         cap:`Tuyến tính hoá thêm một luật: có một thời điểm x đổi từ 0 sang 1. A đã đọc ra 1 thì mọi lần đọc bắt đầu sau đó, kể cả của B, cũng phải ra 1, dù ghi chưa xong.`}]},
      {t:"Điểm tuyến tính hoá", view: lp, beats:[
        {span:[[0, 0.4, 4, "ghi 1", "amber"], [1, 2, 7, "ghi 2", "amber"], [2, 1, 3, "đọc", "accent"], [2, 4.6, 5.8, "đọc", "accent"], [2, 7.6, 9, "đọc", "accent"]],
         cap:`Ví dụ của Petrov: P1 ghi 1, P2 ghi 2, P3 đọc ba lần. Mỗi thao tác phải có hiệu lực tại một thời điểm nằm trong thanh của nó: <b>điểm tuyến tính hoá</b>.`},
        {ev:[[2, 2, "∅, 1, 2", "accent"], [2, 5.2, "1 hoặc 2", "accent"], [2, 8.3, "chỉ 2", "green"]],
         cap:`Lần đọc đầu chồng cả hai ghi: ra ∅, 1 hay 2 đều được. Lần hai: ghi 1 đã xong nên ra 1 hoặc 2. Lần ba: cả hai ghi đã xong và 2 xếp sau 1, nên chỉ ra 2.`},
        {ev:[[0, 3, "", "green"], [1, 6.2, "", "green"]], msg:[[0, 3, 1, 6.2, "", "green", "dash"], [1, 6.2, 2, 8.3, "", "green", "dash"]],
         cap:`Nối các điểm theo thứ tự xảy ra: đường nối luôn đi về phía trước, không bao giờ quay lại. Đó là định nghĩa bằng hình của Kleppmann.`}]},
      {t:"Đừng nhầm với khả tuần tự", view: vs, beats:[
        {c:{"2,0":["1 khoá"], "2,1":["nhiều khoá"], "3,0":["không"], "3,1":["giao dịch"]},
         cap:`<b>Khả tuần tự</b> (serializability) nói về giao dịch trên nhiều đối tượng: kết quả như chạy lần lượt theo <i>một</i> thứ tự nào đó. Tuyến tính hoá nói về đọc và ghi một đối tượng.`},
        {c:{"0,0":["có", "green"], "0,1":["không", "red"], "1,0":["không", "red"], "1,1":["có", "green"]}, cp:1,
         cap:`Khả tuần tự không cần đúng giờ thật: SSI đọc từ snapshot nên không tuyến tính hoá. Có cả hai thì gọi là <b>khả tuần tự nghiêm ngặt</b> (strict serializability); 2PL và chạy tuần tự thật thường đạt.`}]},
    ]});
};

const sceneLinFail = () => {
  const rb = V3("seq", {lanes:[["C"], ["A"], ["B"]], T:10, X0:60, gap:88});
  const rt = V3("seq", {lanes:[["C1"], ["Kho"], ["C2"]], T:10, X0:70, gap:90});
  const LQ = {K:[60, 165, "khách", 22], L:[220, 165, "L", 30, "leader"], F1:[400, 75, "F1", 24], F2:[400, 255, "F2", 24]};
  const qr = V3("graph", {nodes: LQ, edges:[["K", "L"], ["L", "F1"], ["L", "F2"]], directed: true});
  const abd = V3("seq", {lanes:[["B"], ["R1–R3"]], T:10, X0:90, gap:120, Y0:110});
  const rf = V3("grid", {rows:["C1 #7", "C2 #3", "C1 #7 lại"], cols:["kho làm gì", "trả về"], X0:150, cw:118, size:13});
  return mix3({
    idleTitle:"Đọc lùi, ghi lại đè mất ghi", tick: 3100,
    idle:"Hai cách phá tuyến tính hoá thường gặp: một lần đọc ra giá trị cũ hơn giá trị người khác đã thấy, và một lần thử lại làm ghi xảy ra hai lần.",
    acts:[
      {fail:true, t:"Lỗi 1 · B đọc cũ hơn A", view: rb, beats:[
        {span:[[0, 1, 8.6, "ghi x: 2 → 4", "amber"], [1, 2, 3.6, "4", "green"]],
         cap:`C đang đổi x từ 2 sang 4. A đọc và thấy 4.`},
        {span:[[2, 4.6, 6.2, "2", "red"]], vl:[[3.6, "A đã thấy 4", "green"]],
         cap:`B bắt đầu đọc sau khi A đã xong, nhưng ra 2. Riêng B thì đọc chồng lên ghi, ra 2 là được; nhưng A đã thấy 4 trước đó nên B không được thấy cũ hơn. Đây là lần đọc cuối của B trong Hình 9-4.`}]},
      {fail:true, t:"Lỗi 2 · thử lại ghi đè mất ghi", view: rt, beats:[
        {msg:[[0, 0.4, 1, 1.6, "ghi V1", "accent"], [1, 2, 0, 3.2, "", "green", "lost"]],
         cap:`C1 ghi V1. Kho ghi xong, nhưng lời xác nhận bị mất trên đường về.`},
        {msg:[[2, 3, 1, 4.2, "ghi V2", "accent"], [1, 4.6, 2, 5.8, "ok", "green"]],
         cap:`C2 ghi V2 và nhận OK. Giá trị hiện tại là V2.`},
        {msg:[[0, 6.2, 1, 7.4, "lại V1", "amber"]], tg:[[1, 7.6, "V2 mất", "red", 0, 34]],
         cap:`C1 không nhận được OK nên gửi lại V1. Kho ghi V1 lần nữa: lần ghi của C2 biến mất, và lịch sử không còn xếp được thành một hàng hợp lệ. Petrov kể đúng tình huống này.`}]},
      {fix:true, t:"Cách 1 · đọc qua đồng thuận", view: qr, beats:[
        {pk:[["K", "L", "", "accent", 0]], tg:[["L", "mình còn là leader?", "amber", 1]],
         cap:`Leader có thể đã bị thay mà không biết. Trước khi trả lời đọc, nó hỏi đa số xác nhận mình vẫn là leader.`},
        {pk:[["L", "F1", "", "accent", 0], ["L", "F2", "", "accent", 0]], n:{L:{tone:"green", sub:"đã xác nhận"}},
         cap:`etcd gọi là đọc quorum, ZooKeeper bắt gọi <code>sync()</code> trước khi đọc. ZooKeeper mặc định đọc ngay ở replica đang nối nên có thể ra cũ; etcd v3 mặc định đọc tuyến tính hoá, chỉ cũ khi chọn đọc serializable. Cái giá: thêm một vòng mạng mỗi lần đọc.`}]},
      {fix:true, t:"Cách 2 · đọc xong thì ghi lại", view: abd, beats:[
        {msg:[[0, 0.3, 1, 1.3, "đọc", "accent"], [1, 2.4, 0, 3.4, "2, 4", "accent"]],
         cap:`Với quorum kiểu Dynamo: đọc đa số, nhận 2 và 4, chọn 4 vì phiên bản mới hơn.`},
        {msg:[[0, 4.6, 1, 5.6, "ghi lại 4", "green"], [1, 7, 0, 8, "ok", "green"]], tg:[[0, 8.4, "mới trả 4", "green", 0, -30]],
         cap:`Ghi 4 vào đa số rồi mới trả kết quả, để ai đọc sau cũng thấy ít nhất 4. Người ghi cũng phải đọc đa số trước khi ghi. Cái giá: mỗi lần đọc thành hai vòng; Riak bỏ bước này vì chậm.`}]},
      {fix:true, t:"Cách 3 · mã khách và số thứ tự", view: rf, beats:[
        {c:{"0,0":["ghi V1"], "0,1":["(mất)"], "1,0":["ghi V2"], "1,1":["ok"]},
         cap:`RIFL gắn cho mỗi lệnh mã khách (cấp bằng lease) và số thứ tự tăng dần của khách đó. Kho lưu một <b>bản ghi đã xong</b> cùng lúc với dữ liệu.`},
        {c:{"2,0":["bỏ qua", "green"], "2,1":["kết quả cũ", "green"]}, cp:2,
         cap:`Lệnh C1 #7 tới lần nữa thì kho thấy đã làm, trả lại kết quả đã lưu thay vì ghi lại. Cái giá: phải lưu bền các bản ghi này và dọn chúng khi khách hết lease.`}]},
    ]});
};

/* =====================================================================
   7.3 Khi nào thật sự cần tuyến tính hoá
   ===================================================================== */
const NDN = {N1:[40, 70, "nút 1", 22], N2:[40, 165, "nút 2", 22], N3:[40, 260, "nút 3", 22], ZK:[260, 165, "etcd", 32, "đồng thuận"]};
const RZN = {W:[50, 165, "web", 26], S:[250, 70, "kho ảnh", 32], Q:[250, 260, "hàng đợi", 32], R:[440, 165, "thu nhỏ", 30]};
const RZE = [["W", "S"], ["W", "Q"], ["Q", "R"], ["R", "S"]];
const sceneNeed = () => {
  const lk = V3("graph", {nodes: NDN, edges:[["N1", "ZK"], ["N2", "ZK"], ["N3", "ZK"]], directed: true});
  const cs = V3("grid", {rows:["khoá", "chỗ ngồi", "số dư", "khoá ngoại", "tên đăng nhập"], cols:["cần gì", "tuyến tính?"], X0:205, cw:135, ch:30, gy:8, Y0:122, size:13});
  const rz = V3("graph", {nodes: RZN, edges: RZE, directed: true});
  return mix3({
    idleTitle:"Ba chỗ không thể thiếu tuyến tính hoá", tick: 3000,
    idle:"Tuyến tính hoá tốn kém nên chỉ dùng khi cần. Kleppmann chỉ ra ba chỗ cần: khoá và bầu leader, ràng buộc duy nhất, và khi có hai kênh liên lạc.",
    acts:[
      {t:"Khoá và bầu leader", view: lk, beats:[
        {pk:[["N1", "ZK", "", "accent", 0], ["N2", "ZK", "", "accent", 0], ["N3", "ZK", "", "accent", 0]], tg:[["ZK", "ai giữ khoá?", "amber", 1]],
         cap:`Ba nút cùng muốn làm leader nên cùng xin một khoá. Khoá chỉ có ích nếu mọi nút đồng ý ai đang giữ nó.`},
        {n:{ZK:{tone:"green", sub:"nút 1 giữ"}, N1:{tone:"green"}}, e:{"N2-ZK":{cut:true}, "N3-ZK":{cut:true}}, tg:[["N1", "leader", "green", 0]],
         cap:`Thao tác lấy khoá phải tuyến tính hoá: một lần so sánh và gán (CAS) thắng, các lần khác thấy đã có chủ. ZooKeeper, etcd và Chubby làm việc này bằng thuật toán đồng thuận.`}]},
      {t:"Những ràng buộc cần một giá trị chung", view: cs, beats:[
        {c:{"4,0":["duy nhất"], "4,1":["có", "red"], "0,0":["1 chủ"], "0,1":["có", "red"]},
         cap:`Tên đăng nhập phải duy nhất. Giống lấy khoá: người đăng ký "lấy khoá" trên cái tên đó. Ràng buộc cứng kiểu này cần tuyến tính hoá.`},
        {c:{"1,0":["1 người"], "1,1":["nới được", "amber"], "2,0":["không âm"], "2,1":["nới được", "amber"], "3,0":["có đích"], "3,1":["không", "green"]}, cp:1,
         cap:`Số dư không âm, một ghế một người cũng cần một giá trị mà mọi nút đồng ý. Nhưng nếu chấp nhận bán quá rồi bồi thường thì nới được. Khoá ngoại thì làm được mà không cần tuyến tính hoá.`}]},
      {t:"Hai kênh liên lạc", view: rz, beats:[
        {pk:[["W", "S", "", "accent", 0]], tg:[["S", "ảnh gốc", "accent", 1]],
         cap:`Người dùng tải ảnh lên. Web ghi ảnh gốc vào kho ảnh.`},
        {pk:[["W", "Q", "", "amber", 0], ["Q", "R", "", "amber", 1]], tg:[["Q", "việc: thu nhỏ", "amber", 0]],
         cap:`Rồi web đặt việc vào hàng đợi để bộ thu nhỏ làm ảnh nhỏ. Ảnh to không đi qua hàng đợi vì hàng đợi dành cho tin nhắn ngắn.`},
        {pk:[["R", "S", "", "accent", 0]], tg:[["R", "đọc ảnh gốc", "dark", 1]],
         cap:`Thông tin đi theo <b>hai kênh</b>: kho ảnh và hàng đợi. Nếu kho ảnh tuyến tính hoá thì bộ thu nhỏ chắc chắn đọc được ảnh vừa ghi.`}]},
    ]});
};

const sceneNeedFail = () => {
  const rc = V3("seq", {lanes:[["Web"], ["Kho ảnh"], ["Thu nhỏ"]], T:10, X0:90, gap:90});
  const un = V3("seq", {lanes:[["An"], ["R1"], ["R2"], ["Bình"]], T:10, X0:80, gap:66, Y0:84});
  const cas = V3("seq", {lanes:[["An"], ["Kho"], ["Bình"]], T:10, X0:80, gap:90});
  const ob = V3("chart", {x:[0, 10], y:[80, 110], xl:"ngày bán vé →", yl:"↑ vé đã bán", xt:[[5, "5"], [10, "10"]], yt:[[90, "90"], [100, "100"], [110, "110"]]});
  return mix3({
    idleTitle:"Thiếu tuyến tính hoá ở đúng chỗ cần", tick: 3100,
    idle:"Hai lỗi kinh điển: bộ thu nhỏ đọc phải ảnh cũ vì hàng đợi chạy nhanh hơn việc sao chép trong kho, và hai người cùng lấy được một tên.",
    acts:[
      {fail:true, t:"Lỗi 1 · hàng đợi nhanh hơn kho", view: rc, beats:[
        {msg:[[0, 0.4, 1, 7, "ghi ảnh mới", "amber"]],
         cap:`Web ghi ảnh mới vào kho. Trong kho, ảnh còn phải chép sang các bản sao, việc này chậm.`},
        {msg:[[0, 1, 2, 2, "", "amber", "dash"]], tg:[[2, 2, "có việc", "amber", 0, 34]],
         cap:`Tin nhắn qua hàng đợi tới bộ thu nhỏ rất nhanh.`},
        {msg:[[2, 2.6, 1, 3.6, "lấy ảnh", "accent"], [1, 4.6, 2, 5.6, "ảnh cũ", "red"]], span:[[2, 6.2, 8.8, "ảnh nhỏ sai", "red"]],
         cap:`Bộ thu nhỏ đọc từ một bản sao chưa nhận ảnh mới: ra ảnh cũ hoặc không có gì. Ảnh nhỏ lưu lại sai, và ảnh to với ảnh nhỏ lệch nhau mãi mãi.`}]},
      {fail:true, t:"Lỗi 2 · hai người cùng lấy một tên", view: un, beats:[
        {msg:[[0, 1, 1, 2, "tên quan", "accent"], [3, 1, 2, 2, "tên quan", "accent"]],
         cap:`An và Bình cùng đăng ký tên "quan", ở hai bản sao khác nhau.`},
        {msg:[[1, 2.6, 0, 3.8, "ok", "green"], [2, 2.8, 3, 4, "ok", "green"]],
         cap:`Mỗi bản thấy tên còn trống nên đều đồng ý.`},
        {msg:[[1, 5, 2, 6.2, "đồng bộ", "dark"]], tg:[[2, 6.6, "trùng tên", "red", 0, 34]],
         cap:`Khi hai bản đồng bộ thì đã muộn: hai tài khoản cùng tên.`}]},
      {fix:true, t:"Cách 1 · CAS trên kho tuyến tính hoá", view: cas, beats:[
        {msg:[[0, 0.4, 1, 1.6, "CAS quan", "accent"], [1, 2.2, 0, 3.4, "ok", "green"]],
         cap:`Tên đi qua một kho tuyến tính hoá (một leader, hoặc đồng thuận). An gửi lệnh "gán quan cho An nếu còn trống".`},
        {msg:[[2, 3.2, 1, 4.4, "CAS quan", "accent"], [1, 5.6, 2, 6.8, "đã có chủ", "red"]],
         cap:`Lệnh của Bình tới sau, thấy tên đã có chủ nên bị từ chối. Bình chọn tên khác. Cái giá: mọi lần đăng ký đi qua một chỗ, chịu độ trễ và phụ thuộc vào chỗ đó còn sống.`}]},
      {fix:true, t:"Cách 2 · gửi kèm số phiên bản", view: rc, beats:[
        {msg:[[0, 0.4, 1, 1.4, "ghi ảnh", "amber"], [1, 1.8, 0, 2.8, "v7", "green"]],
         cap:`Kho trả về số phiên bản của ảnh vừa ghi: v7.`},
        {msg:[[0, 3.2, 2, 4.2, "", "amber", "dash"]], tg:[[2, 4.2, "việc kèm v7", "amber", 0, 34]],
         cap:`Web đặt việc vào hàng đợi, kèm số v7.`},
        {msg:[[2, 4.8, 1, 5.8, "lấy v7", "accent"], [1, 7, 2, 8, "v7", "green"]],
         cap:`Bộ thu nhỏ đòi đúng v7; bản sao chưa có thì chờ hoặc đọc bản khác. Kleppmann: ta kiểm soát kênh phụ (hàng đợi) nên làm được như "đọc thấy ghi của mình". Cái giá: code phức tạp hơn.`}]},
      {fix:true, t:"Cách 3 · nới ràng buộc rồi bồi thường", view: ob, beats:[
        {hl:{cap:[100, "100 ghế", "red"]}, ln:{s:[[[0, 84], [2, 92], [4, 98], [6, 101.5], [8, 103], [10, 104]], "accent", "", false, true]},
         cap:`Hãng bay không cần mọi nút đồng ý từng ghế. Họ bán quá số ghế một chút vì biết có khách sẽ không đến.`},
        {pt:{p:[10, 104, "4 khách dư", "amber", -18]},
         cap:`Nếu đến giờ bay vẫn dư thì chuyển khách sang chuyến khác và bồi thường. Lời xin lỗi đã có sẵn trong quy trình kinh doanh. Cái giá: mất tiền bồi thường và lòng tin; chỉ dùng được khi nghiệp vụ chấp nhận.`}]},
    ]});
};

/* =====================================================================
   7.4 Hệ nhân bản nào tuyến tính hoá được
   ===================================================================== */
const QRN = {W:[40, 165, "ghi", 24], R1:[230, 60, "R1", 26], R2:[230, 165, "R2", 26], R3:[230, 270, "R3", 26], A:[430, 225, "A", 24], B:[430, 110, "B", 24]};
const QRE = [["W", "R1"], ["W", "R2"], ["W", "R3"], ["A", "R2"], ["A", "R3"], ["B", "R1"], ["B", "R2"]];
const sceneImpl = () => {
  const im = V3("grid", {rows:["đồng thuận", "không leader", "một leader", "nhiều leader"], cols:["tuyến tính?", "vì sao"], X0:200, cw:140, ch:34, gy:9, Y0:118, size:13});
  const qr = V3("graph", {nodes: QRN, edges: QRE, directed: false});
  return mix3({
    idleTitle:"Kiểu nhân bản nào tuyến tính hoá được", tick: 3000,
    idle:"Cách dễ nhất để tuyến tính hoá là chỉ có một bản dữ liệu, nhưng một bản thì không chịu lỗi được. Vậy các kiểu nhân bản ở Chương 6 thì sao?",
    acts:[
      {t:"Bốn kiểu nhân bản", view: im, beats:[
        {c:{"0,0":["có", "green"], "0,1":["etcd, ZK"], "2,0":["có thể", "amber"], "2,1":["đọc leader"]},
         cap:`<b>Đồng thuận</b> (Raft, Zab) làm được, và là cách ZooKeeper, etcd làm. <b>Một leader</b> thì có thể, nếu đọc ở leader hoặc follower đồng bộ, và chắc chắn biết ai là leader.`},
        {c:{"1,0":["khó", "red"], "1,1":["giờ lệch"], "3,0":["không", "red"], "3,1":["ghi song song"]}, cp:1,
         cap:`<b>Nhiều leader</b> thì không: nhiều nút cùng nhận ghi rồi chép không đồng bộ, sinh xung đột. <b>Không leader</b> kiểu Dynamo cũng gần như không, kể cả khi quorum chặt.`}]},
      {t:"Quorum chặt mà vẫn không tuyến tính", view: qr, beats:[
        {pk:[["W", "R3", "", "amber", 0], ["W", "R2", "", "amber", 0, 0.45], ["W", "R1", "", "amber", 0, 0.3]], n:{R3:{tone:"amber"}}, tg:[["R3", "x = 1", "amber", 1]],
         cap:`n = 3, ghi cần w = 2, đọc cần r = 2, nên w + r > n. Người ghi gửi x = 1 tới cả ba, nhưng mạng trễ khác nhau: mới tới R3.`},
        {pk:[["A", "R2", "", "accent", 0], ["A", "R3", "", "accent", 0]], tg:[["A", "thấy 1", "green", 1]],
         cap:`A đọc R2 và R3, nhận 0 và 1, chọn 1 vì mới hơn.`},
        {pk:[["B", "R1", "", "accent", 0], ["B", "R2", "", "accent", 0]], tg:[["B", "thấy 0", "red", 1]],
         cap:`B đọc sau khi A đã xong, từ R1 và R2: cả hai vẫn là 0. B thấy cũ hơn A, đúng như chuyện Alice và Bob. Quorum chặt không đủ.`}]},
    ]});
};

const sceneImplFail = () => {
  const dl = V3("seq", {lanes:[["L cũ"], ["Khách"], ["L mới"]], T:10, X0:80, gap:90});
  const lw = V3("chart", {x:[0, 10], y:[0, 12], xl:"giờ thật →", yl:"↑ dấu thời gian ghi kèm", xt:[[5, "5"], [10, "10"]], yt:[[4, "4"], [8, "8"], [12, "12"]]});
  const ls = V3("chart", {x:[0, 12], y:[0, 4], xl:"thời gian →", yl:"", xt:[[6, "6"], [12, "12"]], yt:[[1, "leader"], [3, "follower"]]});
  const FTN = {Z:[60, 165, "khoá", 28], L1:[240, 70, "L cũ", 26], L2:[240, 260, "L mới", 26], S:[430, 165, "kho", 30]};
  const ft = V3("graph", {nodes: FTN, edges:[["Z", "L1"], ["Z", "L2"], ["L1", "S"], ["L2", "S"]], directed: true});
  const cv = V3("seq", {lanes:[["P1"], ["Kho"], ["P2"]], T:10, X0:80, gap:90});
  return mix3({
    idleTitle:"Leader ảo tưởng và đồng hồ lệch", tick: 3100,
    idle:"Một leader chỉ tuyến tính hoá khi chắc chắn mình còn là leader. Ghi đè theo giờ (LWW) thì không bao giờ chắc, vì đồng hồ lệch nhau.",
    acts:[
      {fail:true, t:"Lỗi 1 · leader cũ vẫn trả lời đọc", view: dl, beats:[
        {span:[[0, 0.4, 9.6, "", "red"]], ev:[[0, 0.8, "bị cắt mạng", "red"], [2, 1.4, "được bầu", "green"]],
         cap:`Leader cũ bị cắt khỏi đa số. Các nút còn lại bầu leader mới.`},
        {msg:[[1, 2.4, 2, 3.4, "ghi x = 2", "accent"], [2, 4, 1, 5, "ok", "green"]],
         cap:`Khách ghi x = 2 vào leader mới và nhận OK.`},
        {msg:[[1, 5.8, 0, 6.8, "đọc x", "accent"], [0, 7.8, 1, 8.8, "1", "red"]], tg:[[0, 8.8, "tưởng còn là leader", "red", 0, -30]],
         cap:`Một yêu cầu đọc tới leader cũ. Nó không biết mình đã bị thay nên trả x = 1. Kleppmann gọi đây là leader "ảo tưởng"; với sao chép không đồng bộ, đổi leader còn làm mất ghi đã xác nhận.`}]},
      {fail:true, t:"Lỗi 2 · ghi đè theo giờ máy", view: lw, beats:[
        {ln:{a:[[[0, 3], [10, 13]], "accent", "đồng hồ A"], b:[[[0, 0], [10, 10]], "amber", "đồng hồ B"]},
         cap:`Đồng hồ máy A nhanh hơn máy B 3 đơn vị. Không ai biết, vì NTP chỉ giữ lệch trong một khoảng.`},
        {pt:{w1:[3, 6, "ghi 1 (A)", "accent", -18], w2:[5, 5, "ghi 2 (B)", "amber", 22]},
         cap:`A ghi lúc giờ thật 3, gắn dấu 6. B ghi sau, lúc giờ thật 5, gắn dấu 5.`},
        {pt:{w2:[5, 5, "bị bỏ", "red", 22]},
         cap:`Luật "ghi cuối thắng" (LWW) giữ dấu lớn hơn, tức ghi 1, và lặng lẽ vứt ghi 2 dù nó xảy ra sau. Cassandra dùng LWW nên gần như chắc chắn không tuyến tính hoá.`}]},
      {fix:true, t:"Cách 1 · lease có chừa lệch đồng hồ", view: ls, beats:[
        {vband:{f:[0, 10, "green", "follower hứa"]}, ln:{f:[[[0, 3], [10, 3]], "green"], l:[[[0, 1], [9, 1]], "accent", "", false, true]},
         cap:`Leader xin <b>lease</b>: follower hứa không bầu ai khác trong 10 giây. Trong lease, leader trả lời đọc mà không cần hỏi đa số.`},
        {vband:{m:[8, 10, "amber", ""]}, pt:{st:[8, 1, "dừng sớm", "red", -18]},
         cap:`Đồng hồ hai bên có thể lệch, nên leader dừng sớm hơn hạn một khoảng chừa lệch. Petrov: lease chỉ là tối ưu tốc độ, an toàn phụ thuộc vào giới hạn lệch đồng hồ. Lệch quá giới hạn thì mất tuyến tính hoá.`}]},
      {fix:true, t:"Cách 2 · kho kiểm fencing token", view: ft, beats:[
        {pk:[["Z", "L2", "", "green", 0], ["L2", "S", "", "green", 1]], tg:[["L2", "token 34", "green", 0], ["S", "đã thấy 34", "green", 2]],
         cap:`Mỗi lần cấp khoá, dịch vụ khoá tăng số <b>fencing token</b>. Leader mới có token 34 và gửi kèm khi ghi. (Đã gặp ở Chương 5.)`},
        {pk:[["L1", "S", "", "red", 0]], e:{"L1-S":{cut:true}}, tg:[["L1", "token 33", "red", 0]],
         cap:`Leader cũ tỉnh lại, ghi với token 33. Kho nhớ đã thấy 34 nên từ chối. Cái giá: chính kho phải kiểm token; tin vào khách tự kiểm là không đủ.`}]},
      {fix:true, t:"Cách 3 · CAS thay cho LWW", view: cv, beats:[
        {msg:[[0, 0.4, 1, 1.4, "v3 thì ghi", "accent"], [1, 3.2, 0, 4.2, "ok, v4", "green"]],
         cap:`Thay vì gắn giờ máy, mỗi lần ghi nói rõ nó dựa trên phiên bản nào. Kho tuyến tính hoá (qua đồng thuận) kiểm và tăng phiên bản.`},
        {msg:[[2, 5, 1, 6, "v3 thì ghi", "amber"], [1, 7.4, 2, 8.4, "đã là v4", "red"]],
         cap:`Ghi thứ hai dựa trên v3 cũ nên bị từ chối thay vì lặng lẽ thắng hay thua theo giờ. Kleppmann: CAS cần đồng thuận, quorum kiểu Dynamo không làm được. Cái giá: phải đọc lại rồi thử lại.`}]},
    ]});
};

/* =====================================================================
   7.5 CAP, PACELC và cái giá của tuyến tính hoá
   ===================================================================== */
const DCN = {C1:[40, 70, "khách 1", 24], D1:[185, 120, "DC 1", 32, "leader"], D2:[330, 210, "DC 2", 32, "follower"], C2:[470, 260, "khách 2", 24]};
const DCE = [["C1", "D1"], ["D1", "D2"], ["C2", "D2"]];
const sceneCap = () => {
  const dc = V3("graph", {nodes: DCN, edges: DCE, directed: false});
  const pc = V3("grid", {rows:["đồng thuận", "nhiều leader"], cols:["đứt mạng (P)", "bình thường (E)"], X0:195, cw:150, ch:38, gy:12, Y0:122, size:13});
  const aw = V3("chart", {x:[0, 10], y:[0, 10], xl:"độ dao động trễ mạng →", yl:"↑ thời gian trả lời", xt:[[3, "ít"], [9, "nhiều"]], yt:[]});
  return mix3({
    idleTitle:"Đứt mạng: nhất quán hay sẵn sàng", tick: 3000,
    idle:"Khi mạng giữa các bản sao đứt, hệ thống tuyến tính hoá phải chọn: chờ hoặc báo lỗi, hay vẫn phục vụ nhưng không còn tuyến tính hoá. Đó là ý chính của CAP.",
    acts:[
      {t:"Hai trung tâm dữ liệu", view: dc, beats:[
        {pk:[["C2", "D2", "", "accent", 0], ["D2", "D1", "", "accent", 1]],
         cap:`Một leader nằm ở DC 1. Khách ở DC 2 muốn ghi, hay đọc tuyến tính hoá, đều phải gửi sang leader.`},
        {e:{"D1-D2":{cut:true}}, n:{D2:{tone:"red", sub:"không tới leader"}},
         cap:`Đường nối hai DC đứt. Khách 2 không ghi được, cũng không đọc tuyến tính hoá được; chỉ còn đọc follower và có thể ra cũ. Với họ, đây là sự cố cho tới khi mạng nối lại.`},
        {n:{D2:{tone:"amber", sub:"tự nhận ghi"}}, tg:[["D2", "chép sau", "amber", 0]],
         cap:`Với nhiều leader, mỗi DC vẫn nhận ghi và xếp hàng để chép khi mạng nối lại. Vẫn sẵn sàng, nhưng không còn tuyến tính hoá.`}]},
      {t:"CAP và PACELC", view: pc, beats:[
        {c:{"0,0":["báo lỗi", "red"], "1,0":["vẫn chạy", "green"]},
         cap:`Đứt mạng (P) không phải thứ được chọn, nó cứ xảy ra. Lúc đó phải chọn nhất quán (C) hay sẵn sàng (A). Đồng thuận cần đa số nên phía thiểu số báo lỗi: kiểu CP. Nhận ghi ở bất kỳ bản nào là kiểu AP.`},
        {c:{"0,1":["C, chịu trễ", "amber"], "1,1":["L, trễ thấp", "green"]}, cp:1,
         cap:`PACELC nói thêm: <b>E</b>lse, lúc mạng bình thường, vẫn phải chọn giữa độ trễ thấp (<b>L</b>) và nhất quán (<b>C</b>). Kleppmann khuyên tránh nhãn CP và AP vì định nghĩa "sẵn sàng" của CAP rất hẹp.`}]},
      {t:"Chậm cả khi mạng tốt", view: aw, beats:[
        {ln:{lin:[[[0, 1.5], [10, 9.5]], "red", "tuyến tính", false, true]},
         cap:`Attiya và Welch chứng minh: muốn tuyến tính hoá thì thời gian trả lời ít nhất tỉ lệ với độ bất định của trễ mạng. Không có thuật toán nhanh hơn.`},
        {ln:{weak:[[[0, 1], [10, 2.2]], "green", "yếu hơn", false, true]},
         cap:`Mô hình yếu hơn nhanh hơn nhiều. Ngay RAM trong CPU nhiều lõi cũng không tuyến tính hoá. Lý do bỏ tuyến tính hoá thường là <b>tốc độ</b>, không phải chịu lỗi.`}]},
    ]});
};

const sceneCapFail = () => {
  const ou = V3("seq", {lanes:[["Khách 2"], ["DC 2"], ["DC 1"]], T:10, X0:90, gap:90});
  const sl = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ thời gian trả lời", xt:[[5, "5"], [10, "10"]], yt:[]});
  const md = V3("grid", {rows:["lượt xem", "bình luận", "tên, khoá"], cols:["mô hình", "khi đứt mạng"], X0:150, cw:150, ch:34, gy:10, Y0:118, size:13});
  const hy = V3("chart", {x:[0, 10], y:[0, 100], xl:"", yl:"↑ số dòng trả về", xt:[[3, "đòi đủ"], [7, "trả phần có"]], yt:[[50, "50"], [100, "100"]]});
  const cz = V3("seq", {lanes:[["DC 1"], ["DC 2"]], T:10, X0:80, gap:130, Y0:110});
  return mix3({
    idleTitle:"Đứt mạng thì sập, mạng tốt vẫn chậm", tick: 3100,
    idle:"Đòi tuyến tính hoá ở mọi chỗ thì trả giá hai lần: khi đứt mạng thì một phía ngừng phục vụ, và khi mạng tốt thì mọi thao tác vẫn chậm theo độ dao động trễ.",
    acts:[
      {fail:true, t:"Lỗi 1 · DC 2 ngừng phục vụ", view: ou, beats:[
        {msg:[[0, 0.4, 1, 1.4, "ghi", "accent"], [1, 2, 2, 3.4, "chuyển leader", "accent", "lost"]], span:[[2, 0.4, 9.6, "", "red"]],
         cap:`Khách 2 ghi ở DC 2. DC 2 chuyển sang leader ở DC 1, nhưng đường nối đứt.`},
        {msg:[[1, 5, 0, 6, "lỗi", "red"]], ev:[[0, 8.4, "như hệ thống sập", "red"]],
         cap:`DC 2 chờ hết hạn rồi báo lỗi. Mọi khách chỉ tới được DC 2 coi như hệ thống sập, dù hai DC vẫn chạy.`}]},
      {fail:true, t:"Lỗi 2 · mạng tốt mà vẫn chậm", view: sl, beats:[
        {ln:{net:[[[0, 1], [1, 1.6], [2, 1], [3, 2.6], [4, 1.2], [5, 1], [6, 3.4], [7, 1.2], [8, 1.4], [9, 1.2], [10, 1]], "amber", "trễ mạng", false, true]},
         cap:`Mạng không hỏng, chỉ dao động: phần lớn gói đi nhanh, thỉnh thoảng có gói chậm.`},
        {ln:{rd:[[[0, 3], [1, 4.2], [2, 3], [3, 7.2], [4, 3.4], [5, 3], [6, 8.8], [7, 3.4], [8, 3.8], [9, 3.4], [10, 3]], "red", "tuyến tính"]}, hl:{sla:[6, "mức chấp nhận", "red"]},
         cap:`Đọc tuyến tính hoá phải chờ đủ vòng mạng nên bị kéo theo mọi lần dao động, vượt mức chấp nhận dù không có sự cố nào. Đây là chữ E trong PACELC.`}]},
      {fix:true, t:"Cách 1 · chỉ dùng chỗ thật cần", view: md, beats:[
        {c:{"2,0":["tuyến tính", "amber"], "2,1":["phía ít báo lỗi", "red"]},
         cap:`Chỉ những gì ở bước 7.3 (khoá, tên duy nhất) đi qua kho tuyến tính hoá và chấp nhận báo lỗi khi đứt mạng.`},
        {c:{"0,0":["cuối cùng", "green"], "0,1":["vẫn chạy", "green"], "1,0":["nhân quả", "green"], "1,1":["vẫn chạy", "green"]}, cp:1,
         cap:`Phần còn lại dùng mô hình yếu hơn, vẫn chạy khi đứt mạng. Cái giá: code phải biết mỗi loại dữ liệu đang chịu mô hình nào.`}]},
      {fix:true, t:"Cách 2 · đổi độ đủ lấy độ sẵn sàng", view: hy, beats:[
        {bar:{a:[3, 1, "red", "lỗi, 0 dòng"]},
         cap:`Truy vấn cần 100 dòng nhưng một nút chứa 1 dòng đang không tới được. Đòi đủ thì trả lỗi.`},
        {bar:{b:[7, 99, "green", "99 trên 100"]},
         cap:`Petrov (theo Fox và Brewer): đo <b>harvest</b> (câu trả lời đủ bao nhiêu) và <b>yield</b> (bao nhiêu yêu cầu thành công). Trả 99 dòng có ghi chú thường tốt hơn không trả gì. Cái giá: ứng dụng phải chịu được câu trả lời thiếu.`}]},
      {fix:true, t:"Cách 3 · nhất quán nhân quả", view: cz, beats:[
        {span:[[0, 0.6, 5, "vẫn nhận ghi", "green"], [1, 0.6, 5, "vẫn nhận ghi", "green"]],
         cap:`Kleppmann: nhân quả là mô hình mạnh nhất mà vẫn chạy khi đứt mạng và không bị trễ mạng kéo chậm. Hai DC vẫn nhận ghi.`},
        {msg:[[0, 5.6, 1, 6.6, "gửi bù", "accent"], [1, 7.8, 0, 8.8, "gửi bù", "accent"]], ev:[[1, 9.4, "đúng thứ tự", "green", 1, false]],
         cap:`Nối lại mạng thì trao đổi ghi, giữ thứ tự nguyên nhân trước kết quả sau. Cái giá: không làm được ràng buộc duy nhất; hai ghi đồng thời vẫn cần gộp (bước 7.6 và Chương 8).`}]},
    ]});
};

/* =====================================================================
   7.6 Nhất quán tuần tự, nhân quả
   ===================================================================== */
const CBN = {P:[40, 80, "bài", 24], A:[40, 250, "trả lời", 30], R:[230, 165, "bản sao", 32], H:[420, 70, "hàng chờ", 30], C:[440, 260, "Chi", 24]};
const CBE = [["P", "R"], ["A", "R"], ["R", "H"], ["R", "C"]];
const sceneSeq = () => {
  const s4 = V3("seq", {lanes:[["P1"], ["P2"], ["P3"], ["P4"]], T:10, X0:60, gap:66, Y0:84});
  const sm = V3("grid", {rows:["ví dụ 1", "ví dụ 2", "ví dụ 3", "ví dụ 4"], cols:["tuần tự", "nhân quả"], X0:130, cw:140, ch:32, gy:9, Y0:120, size:13});
  return mix3({
    idleTitle:"Bớt giờ thật, giữ thứ tự", tick: 3000,
    idle:"Nới tuyến tính hoá theo hai cách: bỏ đòi hỏi về giờ thật nhưng giữ một thứ tự chung (<b>tuần tự</b>), hoặc chỉ giữ thứ tự của những gì có quan hệ nhân quả (<b>nhân quả</b>).",
    acts:[
      {t:"Ví dụ 1 · cùng thấy b rồi a", view: s4, beats:[
        {ev:[[0, 1, "W(x)a", "accent"], [1, 3, "W(x)b", "amber"]],
         cap:`P1 ghi a, sau đó P2 ghi b (theo giờ thật).`},
        {ev:[[2, 5, "R b", "amber"], [2, 7.4, "R a", "accent"], [3, 5.6, "R b", "amber"], [3, 8, "R a", "accent"]],
         cap:`P3 và P4 đều thấy b rồi mới a: ngược giờ thật nhưng giống nhau. Lamport: <b>tuần tự</b> là kết quả như chạy theo một thứ tự chung, giữ thứ tự chương trình của từng tiến trình. Không nói gì về giờ thật.`}]},
      {t:"Ví dụ 2 · mỗi người một thứ tự", view: s4, beats:[
        {ev:[[0, 1, "W(x)a", "accent"], [1, 3, "W(x)b", "amber"], [2, 5, "R b", "amber"], [2, 7.4, "R a", "accent"], [3, 5.6, "R a", "accent"], [3, 8, "R b", "amber"]],
         cap:`P3 thấy b rồi a, P4 thấy a rồi b. Không có thứ tự chung nào giải thích cả hai: vi phạm tuần tự. Nhưng hai ghi không liên quan nên nhân quả vẫn cho phép.`}]},
      {t:"Ví dụ 3 · b được viết sau khi đọc a", view: s4, beats:[
        {ev:[[0, 1, "W(x)a", "accent"], [1, 2.6, "R a", "accent"], [1, 4.6, "W(x)b", "amber"]], msg:[[0, 1, 1, 2.6, "", "green", "dash"]],
         cap:`P2 đọc a rồi mới ghi b, nên b có thể được tính từ a: a <b>có thể gây ra</b> b.`},
        {ev:[[2, 6, "R b", "amber"], [2, 8.2, "R a", "red"], [3, 6.4, "R a", "accent"], [3, 8.6, "R b", "amber"]],
         cap:`P3 thấy b trước a: vi phạm nhân quả. Tanenbaum: các ghi có thể có quan hệ nhân quả phải được mọi tiến trình thấy cùng thứ tự; ghi đồng thời thì được thấy khác nhau. Bỏ lần đọc của P2 là thành ví dụ 4, hợp lệ.`}]},
      {t:"Bốn ví dụ, hai mô hình", view: sm, beats:[
        {c:{"0,0":["được", "green"], "0,1":["được", "green"], "1,0":["không", "red"], "1,1":["được", "green"]},
         cap:`Ví dụ 1 hợp lệ với cả hai. Ví dụ 2 chỉ hợp lệ với nhân quả, vì hai ghi đồng thời.`},
        {c:{"2,0":["không", "red"], "2,1":["không", "red"], "3,0":["không", "red"], "3,1":["được", "green"]}, cp:1,
         cap:`Ví dụ 3 phạm cả hai. Ví dụ 4 (P2 không đọc a) chỉ hợp lệ với nhân quả. Nhân quả là thứ tự <b>bộ phận</b>: chỉ so được những cặp có quan hệ; tuyến tính hoá là thứ tự toàn phần và mạnh hơn nhân quả.`}]},
    ]});
};

const sceneSeqFail = () => {
  const fr = V3("seq", {lanes:[["An"], ["Bình"], ["Chi"]], T:10, X0:70, gap:90});
  const cp4 = V3("seq", {lanes:[["Lõi 1"], ["Bộ nhớ"], ["Lõi 2"]], T:10, X0:90, gap:90});
  const cb = V3("graph", {nodes: CBN, edges: CBE, directed: true});
  const ld = V3("seq", {lanes:[["An"], ["Leader"], ["Bình"], ["Chi"]], T:10, X0:80, gap:66, Y0:84});
  return mix3({
    idleTitle:"Trả lời hiện trước câu hỏi", tick: 3100,
    idle:"Mất thứ tự nhân quả làm người dùng thấy kết quả trước nguyên nhân. Ngay trong một máy, CPU cũng không cho thứ tự tuần tự nếu không xin.",
    acts:[
      {fail:true, t:"Lỗi 1 · Chi thấy trả lời trước bài", view: fr, beats:[
        {ev:[[0, 1, "đăng: mất mèo", "accent"]], msg:[[0, 1, 1, 2.6, "", "accent", "dash"]],
         cap:`An đăng "mất mèo". Bình đọc được.`},
        {ev:[[1, 3.6, "trả lời: thấy rồi", "amber"]], msg:[[1, 3.6, 2, 4.8, "", "amber", "dash"]],
         cap:`Bình trả lời "thấy rồi". Câu trả lời này tồn tại là vì bài của An.`},
        {ev:[[2, 5.4, "thấy trả lời", "red"], [2, 8.4, "rồi mới thấy bài", "red"]], msg:[[0, 1.4, 2, 8.4, "", "accent", "dash"]],
         cap:`Bản sao của Chi nhận trả lời trước bài. Chi thấy "thấy rồi" mà không biết thấy gì. Chương 6 gọi đây là mất đọc tiền tố nhất quán; ở đây nó là vi phạm nhân quả giữa hai người.`}]},
      {fail:true, t:"Lỗi 2 · cả hai lõi đều đọc 0", view: cp4, beats:[
        {span:[[0, 0.6, 6, "x=1 chờ", "amber"], [2, 0.6, 6, "y=1 chờ", "amber"]],
         cap:`Lõi 1 gán x = 1, lõi 2 gán y = 1. Mỗi lần gán nằm trong bộ đệm ghi của lõi, chưa xuống bộ nhớ.`},
        {msg:[[0, 1.8, 1, 2.8, "đọc y", "accent"], [1, 3.8, 0, 4.8, "0", "red"], [2, 1.8, 1, 2.8, "đọc x", "accent"], [1, 3.8, 2, 4.8, "0", "red"]],
         cap:`Lõi 1 đọc y, lõi 2 đọc x: cả hai ra 0.`},
        {msg:[[0, 6.4, 1, 7.4, "x=1", "dark"], [2, 6.4, 1, 7.4, "y=1", "dark"]], tg:[[1, 9.2, "cả hai đọc 0", "red", 0, 34]],
         cap:`Không có cách xếp hàng nào cho cả hai cùng đọc 0, nên đây không phải tuần tự. Kleppmann: CPU bỏ tuyến tính hoá vì tốc độ của cache và bộ đệm ghi.`}]},
      {fix:true, t:"Cách 1 · đến sớm thì chờ", view: cb, beats:[
        {pk:[["A", "R", "", "amber", 0], ["R", "H", "", "amber", 1]], tg:[["H", "cần bài trước", "amber", 2]],
         cap:`Mỗi lần ghi mang theo danh sách những gì nó phụ thuộc. Trả lời tới mà bản sao chưa có bài, nên bị giữ trong hàng chờ.`},
        {pk:[["P", "R", "", "accent", 0], ["H", "R", "", "amber", 1]], n:{R:{tone:"green", sub:"bài, rồi trả lời"}},
         cap:`Bài tới thì áp dụng bài, rồi mới lấy trả lời ra áp dụng.`},
        {pk:[["R", "C", "", "green", 0]], tg:[["C", "đúng thứ tự", "green", 1]],
         cap:`Chi luôn thấy bài trước. COPS và Eiger làm theo cách này. Cái giá: siêu dữ liệu phụ thuộc đi kèm mỗi lần ghi, và có lúc phải chờ.`}]},
      {fix:true, t:"Cách 2 · rào bộ nhớ (fence)", view: cp4, beats:[
        {ev:[[0, 1, "fence", "green"], [2, 1, "fence", "green"]], msg:[[0, 1.2, 1, 2.2, "x=1", "amber"], [2, 1.2, 1, 2.2, "y=1", "amber"]],
         cap:`Đặt <b>rào bộ nhớ</b> giữa lệnh gán và lệnh đọc: bộ đệm ghi phải đổ xuống trước khi đọc.`},
        {msg:[[0, 4, 1, 5, "đọc y", "accent"], [1, 6.4, 0, 7.4, "1", "green"], [2, 4, 1, 5, "đọc x", "accent"], [1, 6.4, 2, 7.4, "1", "green"]],
         cap:`Giờ ít nhất một lõi đọc được 1. Petrov: CPU có thể đổi thứ tự lệnh nên cần rào để ghi hiện ra đúng thứ tự. Cái giá: mất một phần tốc độ cache, nên chỉ đặt ở chỗ cần.`}]},
      {fix:true, t:"Cách 3 · đánh số ở một chỗ", view: ld, beats:[
        {msg:[[0, 0.6, 1, 1.8, "bài", "accent"]], ev:[[1, 1.8, "#1", "dark", 1, false]],
         cap:`Mọi ghi đi qua một leader, leader đánh số tăng dần.`},
        {msg:[[2, 3, 1, 4.2, "trả lời", "amber"]], ev:[[1, 4.4, "#3", "dark"]],
         cap:`Bình trả lời sau khi đọc bài nên nhận số lớn hơn: #3.`},
        {msg:[[1, 5.4, 3, 7, "", "green", "dash"]], ev:[[3, 7.6, "#1 rồi #3", "green"]],
         cap:`Follower áp dụng theo đúng số thứ tự nên luôn nhất quán nhân quả, kể cả khi chạy chậm. Cái giá: leader là điểm nghẽn và điểm hỏng duy nhất; ở xa thì mỗi lần lấy số tốn một vòng mạng.`}]},
    ]});
};

/* =====================================================================
   7.7 Mô hình lấy khách làm tâm và nhất quán cuối cùng
   ===================================================================== */
const MVN = {L1:[60, 80, "bản 1", 30], U:[250, 165, "khách", 26], L2:[440, 250, "bản 2", 30]};
const SKN = {U:[40, 80, "khách", 24], B:[200, 150, "cân tải", 30], L1:[400, 70, "bản 1", 28], L2:[400, 250, "bản 2", 28]};
const sceneSess = () => {
  const mv = V3("graph", {nodes: MVN, edges:[["U", "L1"], ["U", "L2"]], directed: false});
  const sg = V3("grid", {rows:["MW", "MR", "WFR", "RYW"], cols:["hứa gì", "ví dụ"], X0:100, cw:160, ch:32, gy:9, Y0:120, size:13});
  const ev = V3("chart", {x:[0, 10], y:[0, 8], xl:"thời gian →", yl:"↑ số lần ghi bản đã nhận", xt:[[5, "5"], [10, "10"]], yt:[[3, "3"], [6, "6"]]});
  return mix3({
    idleTitle:"Nhìn từ phía một khách", tick: 3000,
    idle:"Kho nhất quán cuối cùng chỉ hứa hội tụ. Tanenbaum và Petrov thêm các <b>mô hình lấy khách làm tâm</b>: không nói gì về nhiều khách, chỉ hứa với từng khách là họ thấy thế giới hợp lý.",
    acts:[
      {t:"Khách di chuyển giữa các bản", view: mv, beats:[
        {pk:[["U", "L1", "", "accent", 0]], tg:[["L1", "ghi W1", "accent", 1]],
         cap:`Một khách ghi W1 vào bản 1, bản gần nhất lúc đó.`},
        {pk:[["U", "L2", "", "accent", 0]], tg:[["L2", "chưa có W1", "red", 1]],
         cap:`Khách đi nơi khác và đọc ở bản 2, bản này chưa nhận W1. Với kho cuối cùng đây là hợp lệ; với người dùng thì như dữ liệu biến mất. Bayou đặt ra các đảm bảo phiên để chặn chuyện này.`}]},
      {t:"Bốn đảm bảo phiên", view: sg, beats:[
        {c:{"1,0":["không lùi"], "1,1":["hộp thư"], "3,0":["đọc lại được"], "3,1":["sửa web"]},
         cap:`<b>Đọc đơn điệu</b> (MR): đã thấy một giá trị thì sau đó không thấy giá trị cũ hơn. <b>Đọc ghi của mình</b> (RYW): luôn thấy lần ghi mình vừa làm.`},
        {c:{"0,0":["đúng thứ tự"], "0,1":["bản vá lib"], "2,0":["sau cái đọc"], "2,1":["trả lời bài"]}, cp:1,
         cap:`<b>Ghi đơn điệu</b> (MW): hai lần ghi của một khách được áp ở mọi nơi theo đúng thứ tự. <b>Ghi theo đọc</b> (WFR): lần ghi xếp sau những gì khách đã đọc. Ba đảm bảo đầu cộng lại là <b>PRAM</b> (nhất quán FIFO).`}]},
      {t:"Nhất quán cuối cùng", view: ev, beats:[
        {ln:{a:[[[0, 0], [2, 2], [4, 4], [6, 6], [10, 6]], "accent", "", false, true], b:[[[0, 0], [3, 1], [5, 3], [7, 5], [10, 6]], "amber", "", false, true]}, vl:{s:[6, "ngừng ghi", "dark"]},
         cap:`Ghi lan ra các bản không đồng bộ (mỗi đường là một bản), mỗi bản nhận ở một tốc độ. Vogels: nếu ngừng ghi thì <b>cuối cùng</b> mọi lần đọc trả giá trị mới nhất.`},
        {ln:{c:[[[0, 0], [4, 1], [6, 2], [8, 4.5], [10, 6]], "violet", "", false, true]},
         cap:`Bản chậm nhất (đường vàng) cũng tới đích. DNS và cache web sống tốt với mô hình này vì chỉ một chủ được ghi. Nhưng "cuối cùng" không có hạn chót nào.`}]},
    ]});
};

const sceneSessFail = () => {
  const mw = V3("seq", {lanes:[["Bản 1"], ["Khách"], ["Bản 2"]], T:10, X0:80, gap:90});
  const lg = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ độ trễ nhân bản", xt:[[5, "5"], [10, "10"]], yt:[]});
  const vt = V3("grid", {rows:["bản 2 có", "khách đã ghi"], cols:["từ bản 1", "từ bản 2"], X0:190, cw:130, ch:36, gy:12, Y0:124, size:14});
  const sk = V3("graph", {nodes: SKN, edges:[["U", "B"], ["B", "L1"], ["B", "L2"]], directed: true});
  return mix3({
    idleTitle:"Dữ liệu cũ sống lại", tick: 3100,
    idle:"Thiếu đảm bảo phiên thì một khách tự mâu thuẫn với chính mình. Và \"cuối cùng\" không có hạn nên code ngầm đặt hạn sẽ sai đúng lúc mạng chậm.",
    acts:[
      {fail:true, t:"Lỗi 1 · ghi cũ đè ghi mới", view: mw, beats:[
        {msg:[[1, 0.4, 0, 1.4, "ghi V1", "accent"]],
         cap:`Khách ghi V1 ở bản 1.`},
        {msg:[[1, 3, 2, 4, "ghi V2", "accent"]],
         cap:`Rồi khách chuyển sang bản 2 và ghi V2, mới hơn. Bản 2 chưa có V1 mà vẫn nhận.`},
        {msg:[[0, 2, 2, 7, "", "amber", "dash"]], ev:[[2, 7.4, "V1 đè V2", "red", 1, false]],
         cap:`V1 tới bản 2 sau và được áp sau V2. Petrov: không có ghi đơn điệu thì dữ liệu cũ <b>sống lại</b>, ghi mới mất.`}]},
      {fail:true, t:"Lỗi 2 · \"cuối cùng\" không có hạn", view: lg, beats:[
        {ln:{l:[[[0, 1], [2, 1.4], [4, 1], [5, 2], [6, 6], [7, 9], [8, 9.2], [9, 3], [10, 1]], "red", "", false, true]}, hl:{h:[3, "code giả định", "amber"]},
         cap:`Code đọc ở follower và giả định bản sao chỉ trễ chút ít. Thường thì đúng.`},
        {vband:{p:[5.4, 8.6, "red", "mạng chậm"]},
         cap:`Một node quá tải hay mạng chập chờn đẩy độ trễ lên rất xa. Nhất quán cuối cùng vẫn đúng hợp đồng; code thì sai trong suốt khoảng đó.`}]},
      {fix:true, t:"Cách 1 · khách nhớ tập ghi của mình", view: vt, beats:[
        {c:{"1,0":["3"], "1,1":["0"]},
         cap:`Mỗi lần ghi có mã gồm bản nhận nó và số thứ tự. Khách giữ <b>tập ghi</b> dưới dạng vector: đã ghi 3 lần ở bản 1.`},
        {c:{"0,0":["2", "red"], "0,1":["5"]}, cp:1,
         cap:`Khách gửi vector kèm yêu cầu. Bản 2 so với vector của nó: mới có 2 lần ghi từ bản 1, thiếu 1.`},
        {c:{"0,0":["3", "green"]}, cp:1,
         cap:`Bản 2 kéo lần ghi còn thiếu về rồi mới phục vụ. Tanenbaum dùng tập đọc cho đọc đơn điệu, tập ghi cho ghi đơn điệu. Cái giá: vector lớn theo số bản, và có lúc phải chờ.`}]},
      {fix:true, t:"Cách 2 · luôn về cùng một bản", view: sk, beats:[
        {pk:[["U", "B", "", "accent", 0], ["B", "L1", "", "accent", 1]], e:{"B-L2":{dash:true}}, tg:[["B", "băm mã khách", "dark", 0]],
         cap:`Kleppmann: chọn bản theo hàm băm của mã người dùng, không chọn ngẫu nhiên. Mỗi người luôn đọc ở cùng một bản nên không bao giờ thấy lùi.`},
        {n:{L1:{tone:"red", sub:"chết"}}, pk:[["B", "L2", "", "amber", 0]],
         cap:`Cái giá: bản đó chết thì phải chuyển sang bản khác, và đảm bảo mất đúng lúc chuyển. Tải cũng không chia đều được nếu vài khách rất nặng.`}]},
      {fix:true, t:"Cách 3 · đo độ cũ và báo động", view: lg, beats:[
        {ln:{l:[[[0, 1], [2, 1.4], [4, 1], [5, 2], [6, 6], [7, 9], [8, 9.2], [9, 3], [10, 1]], "red"]}, hl:{a:[5, "ngưỡng", "red"]},
         cap:`Với một leader, lấy vị trí log của leader trừ vị trí của follower là ra độ trễ. Đưa con số này vào hệ giám sát.`},
        {pt:{w:[5.8, 5, "báo động", "red", 24]},
         cap:`Vượt ngưỡng thì báo người vận hành, hoặc tạm đưa đọc về leader. Cái giá: không leader thì không có thứ tự chung để trừ, đo khó hơn nhiều.`}]},
    ]});
};

/* =====================================================================
   7.8 Kiểm tuyến tính hoá tự động
   ===================================================================== */
const STN = {S:[40, 60, "đầu", 22], A:[170, 120, "put 1", 28], B:[170, 260, "get→1", 28], C:[310, 180, "get→1", 28], D:[450, 250, "get→0", 28]};
const STE = [["S", "A"], ["S", "B"], ["A", "C"], ["C", "D"]];
const KPN = {S:[40, 165, "đầu", 22], A:[180, 70, "1 rồi 2", 30], B:[180, 260, "2 rồi 1", 30], M:[350, 165, "x = 3", 30, "đã xếp 1, 2"], N:[470, 165, "tiếp", 24]};
const sceneCheck = () => {
  const hs = V3("seq", {lanes:[["K1"], ["K2"], ["K3"]], T:10, X0:60, gap:88});
  const st = V3("graph", {nodes: STN, edges: STE, directed: true});
  const bx = V3("chart", {x:[0, 10], y:[0, 10], xl:"số thao tác chồng nhau →", yl:"↑ số trạng thái phải thử", xt:[[3, "ít"], [9, "nhiều"]], yt:[]});
  return mix3({
    idleTitle:"Máy kiểm một lịch sử", tick: 3000,
    idle:"Chạy hệ thống, ghi lại mọi thao tác (gọi lúc nào, trả lúc nào, kết quả gì), rồi để chương trình tìm xem có cách xếp thành một hàng hợp lệ không.",
    acts:[
      {t:"Một lịch sử ba khách", view: hs, beats:[
        {span:[[0, 0.4, 3, "put(x,1)", "amber"], [1, 1.6, 5, "get → 1", "accent"]],
         cap:`Gói <code>linz</code> trong khung Ouroboros lấy ví dụ này. K2 đọc chồng lên lần ghi của K1 và ra 1: hợp lệ, xếp put trước get.`},
        {span:[[2, 6, 8.6, "get → 0", "red"]], vl:[[3, "put đã xong", "green"]],
         cap:`K3 đọc sau khi put đã xong mà ra 0. Không có hàng nào đặt được get → 0 sau put(x,1): lịch sử <b>không</b> tuyến tính hoá.`}]},
      {t:"Tìm kiếm có quay lui", view: st, beats:[
        {pk:[["S", "B", "", "accent", 0]], e:{"S-B":{cut:true}}, tg:[["B", "x=0, ra 1? sai", "red", 1]],
         cap:`Thuật toán Wing và Gong (Lowe cải tiến): chọn một thao tác có thể đi đầu, áp lên mô hình tuần tự. Thử get → 1 trước: x đang 0, sai, bỏ nhánh.`},
        {pk:[["S", "A", "", "accent", 0], ["A", "C", "", "accent", 1]], n:{A:{tone:"green"}, C:{tone:"green"}},
         cap:`Thử put trước: x = 1. Rồi get → 1: khớp. Tiếp tục đi sâu.`},
        {pk:[["C", "D", "", "red", 0]], n:{D:{tone:"red"}}, tg:[["D", "hết đường: Illegal", "red", 1]],
         cap:`Còn get → 0, mà x = 1: sai. Quay lui, không còn nhánh nào khác: kết luận <b>Illegal</b>. Porcupine, bộ kiểm của MIT 6.5840, làm đúng cách này.`}]},
      {t:"Bùng nổ tổ hợp", view: bx, beats:[
        {ln:{n:[[[0, 0.2], [4, 0.6], [6, 1.6], [7, 3], [8, 5.6], [9, 9.8]], "red", "mọi thứ tự", false, true]},
         cap:`n thao tác chồng nhau có tới n! cách xếp. Lịch sử dài với nhiều khách thì không thể thử hết.`},
        {ln:{w:[[[0, 0.2], [5, 0.8], [7, 1.6], [9, 3]], "amber", "có bộ đệm", false, true], k:[[[0, 0.1], [9, 0.8]], "green", "chia theo khoá", false, true]},
         cap:`Hai mẹo của Lowe và Porcupine: nhớ các cặp (tập đã xếp, trạng thái) đã gặp để khỏi thử lại, và chia lịch sử theo khoá vì tuyến tính hoá ghép được: từng khoá đúng thì cả hệ đúng.`}]},
    ]});
};

const sceneCheckFail = () => {
  const to = V3("seq", {lanes:[["K1"], ["Kho"], ["K2"]], T:10, X0:70, gap:90});
  const tm = V3("chart", {x:[0, 10], y:[0, 10], xl:"độ dài lịch sử →", yl:"↑ thời gian kiểm", xt:[[5, "5"], [10, "10"]], yt:[]});
  const pk = V3("grid", {rows:["khoá x", "khoá y", "khoá z"], cols:["số thao tác", "kết quả"], X0:130, cw:140, ch:34, gy:10, Y0:118, size:14});
  const ca = V3("graph", {nodes: KPN, edges:[["S", "A"], ["S", "B"], ["A", "M"], ["B", "M"], ["M", "N"]], directed: true});
  return mix3({
    idleTitle:"Máy kiểm cũng có thể sai", tick: 3100,
    idle:"Bộ kiểm chỉ đúng khi lịch sử ghi đúng. Ghi sai một thao tác hết giờ là ra báo lỗi giả; lịch sử quá dài thì không kết luận được.",
    acts:[
      {fail:true, t:"Lỗi 1 · hết giờ bị ghi là thất bại", view: to, beats:[
        {msg:[[0, 0.4, 1, 1.4, "put(x,1)", "amber"], [1, 2, 0, 3, "", "green", "lost"]], ev:[[0, 3.8, "hết giờ: ghi 'thất bại'", "red"]],
         cap:`K1 gửi put(x,1). Kho đã áp, nhưng trả lời bị mất. K1 hết giờ chờ, và bộ ghi lịch sử ghi là "không xảy ra".`},
        {msg:[[2, 4.6, 1, 5.6, "get x", "accent"], [1, 6.6, 2, 7.6, "1", "green"]], ev:[[2, 8.6, "báo Illegal", "red", 1, false]],
         cap:`K2 đọc ra 1. Theo lịch sử thì không ai ghi 1, nên bộ kiểm báo vi phạm. Hệ thống đúng; lịch sử sai.`}]},
      {fail:true, t:"Lỗi 2 · lịch sử dài, không kết luận được", view: tm, beats:[
        {ln:{t:[[[0, 0.2], [4, 0.6], [6, 1.6], [7, 3.4], [8, 7], [8.6, 10]], "red", "", false, true]}, hl:{lim:[6, "hạn chờ", "amber"]},
         cap:`Lịch sử dài với nhiều thao tác chồng nhau: thời gian kiểm tăng vọt.`},
        {pt:{u:[7.8, 6, "Unknown", "red", 24]},
         cap:`Hết hạn chờ thì bộ kiểm trả <b>Unknown</b>: không biết đúng hay sai. Test chạy lâu mà không bắt được gì.`}]},
      {fix:true, t:"Cách 1 · đánh dấu Pending", view: to, beats:[
        {msg:[[0, 0.4, 1, 1.4, "put(x,1)", "amber"]], span:[[0, 1.8, 9.8, "Pending: trả về ở vô cực", "amber"]],
         cap:`Không biết kết quả thì ghi là <b>Pending</b>: thao tác trả về ở vô cực, kết quả nào cũng nhận. Nó có thể đã xảy ra bất cứ lúc nào sau khi gọi, hoặc không bao giờ.`},
        {msg:[[2, 4.6, 1, 5.6, "get x", "accent"], [1, 6.6, 2, 7.6, "1", "green"]], ev:[[2, 8.6, "Ok", "green", 1, false]],
         cap:`Bộ kiểm được phép đặt put trước get, nên kết luận Ok. Test <code>TestPendingMayApplyLater</code> trong <code>linz_test.go</code> kiểm đúng điều này. Cái giá: nhiều Pending thì không gian tìm kiếm lớn hơn.`}]},
      {fix:true, t:"Cách 2 · chia theo khoá", view: pk, beats:[
        {c:{"0,0":["40"], "1,0":["35"], "2,0":["25"]},
         cap:`Mô hình KV trong <code>kv.go</code> có hàm Partition chia lịch sử theo khoá. Mỗi phần nhỏ hơn nhiều.`},
        {c:{"0,1":["Ok", "green"], "1,1":["Ok", "green"], "2,1":["Ok", "green"]}, cp:1,
         cap:`Kiểm từng phần riêng. Tuyến tính hoá có tính <b>cục bộ</b> (ghép được), nên mọi khoá Ok thì cả lịch sử Ok. Cái giá: chỉ dùng được khi các khoá độc lập; giao dịch nhiều khoá thì không chia được.`}]},
      {fix:true, t:"Cách 3 · bộ đệm và hạn chờ", view: ca, beats:[
        {pk:[["S", "A", "", "accent", 0], ["A", "M", "", "accent", 1]], n:{M:{tone:"green"}}, tg:[["M", "đã lưu", "green", 2]],
         cap:`Đi nhánh "1 rồi 2" tới trạng thái: đã xếp {1, 2}, x = 3. Lưu cặp này vào bộ đệm.`},
        {pk:[["S", "B", "", "amber", 0], ["B", "M", "", "amber", 1]], e:{"B-M":{cut:true}}, tg:[["B", "đã thấy, bỏ", "amber", 2]],
         cap:`Nhánh "2 rồi 1" (cộng thì giao hoán) tới đúng cặp đó nên bỏ luôn. Kèm hạn chờ để trả Unknown thay vì treo. Cái giá: bộ đệm tốn bộ nhớ; Unknown nghĩa là test chưa chứng minh được gì.`}]},
    ]});
};

/* =====================================================================
   Ôn tập
   ===================================================================== */
function quizHTML(el){
  const Q = [
    ["Kho hứa nhất quán cuối cùng. Ứng dụng ghi x = 5, nhận OK, đọc ngay và thấy x = 3. Lỗi nằm ở đâu?", ["Kho vi phạm hợp đồng", "Ứng dụng giả định một mô hình mạnh hơn mô hình kho hứa", "Mạng mất gói"], 1, "Nhất quán cuối cùng chỉ hứa hội tụ; đọc cũ ngay sau ghi là hợp lệ (DDIA ch.9 Consistency Guarantees; DS §7.1)."],
    ["A đọc x và thấy 4. Sau khi A xong, B bắt đầu đọc và thấy 2, trong lúc lần ghi 2 → 4 vẫn chưa xong. Có tuyến tính hoá không?", ["Có, vì B đọc chồng lên ghi", "Không, vì A đã thấy 4 trước khi B bắt đầu", "Có, nếu B ở replica khác"], 1, "Sau khi một lần đọc đã thấy giá trị mới, mọi lần đọc bắt đầu sau đó không được thấy giá trị cũ (DDIA Hình 9-4; DBI Hình 11-2)."],
    ["SSI (snapshot isolation khả tuần tự) có tuyến tính hoá không?", ["Có", "Không, vì đọc từ snapshot không phản ánh các ghi mới hơn snapshot", "Chỉ khi có một nút"], 1, "Khả tuần tự không cần đúng giờ thật; có cả hai mới là khả tuần tự nghiêm ngặt (DDIA ch.9 Linearizability Versus Serializability)."],
    ["Web ghi ảnh vào kho, rồi đặt việc vào hàng đợi. Bộ thu nhỏ đọc ra ảnh cũ. Đây là gì?", ["Lỗi hàng đợi", "Tranh chấp giữa hai kênh liên lạc khi kho không tuyến tính hoá", "Lỗi đồng hồ"], 1, "Hàng đợi nhanh hơn việc sao chép trong kho (DDIA Hình 9-5; bản Việt Hình 10-5)."],
    ["Quorum chặt n = 3, w = 2, r = 2 kiểu Dynamo có đảm bảo tuyến tính hoá không?", ["Có, vì w + r > n", "Không, mạng trễ khác nhau vẫn cho B thấy cũ hơn A", "Có, nếu dùng LWW"], 1, "Cần sửa khi đọc đồng bộ và đọc trước khi ghi; CAS thì cần đồng thuận (DDIA Hình 9-6)."],
    ["Leader bị cắt khỏi đa số nhưng không biết, vẫn trả lời đọc. Cách nào giúp?", ["Tăng số follower", "Hỏi đa số trước khi đọc, hoặc lease có chừa lệch đồng hồ", "Dùng LWW"], 1, "Leader ảo tưởng (DDIA ch.9 Implementing Linearizable Systems; DBI ch.14 leases)."],
    ["Theo Kleppmann, câu nào mô tả CAP đúng hơn?", ["Chọn 2 trong 3", "Khi đứt mạng, chọn nhất quán hoặc sẵn sàng", "Luôn chọn nhất quán"], 1, "Đứt mạng không phải thứ được chọn (DDIA ch.9 The Unhelpful CAP Theorem)."],
    ["Chữ E trong PACELC nói gì?", ["Khi mạng bình thường vẫn phải chọn giữa độ trễ thấp và nhất quán", "Hệ thống phải hội tụ", "Sự kiện phải có thứ tự"], 0, "Bỏ tuyến tính hoá chủ yếu vì tốc độ (DBI ch.11 Infamous CAP; DDIA ch.9 Linearizability and network delays)."],
    ["P1 ghi a rồi P2 ghi b theo giờ thật. P3 và P4 đều thấy b rồi a. Mô hình nào cho phép?", ["Chỉ tuyến tính hoá", "Tuần tự (và nhân quả)", "Không mô hình nào"], 1, "Tuần tự chỉ cần một thứ tự chung, không cần đúng giờ thật (DS Hình 7-5a)."],
    ["P2 đọc a rồi ghi b. P3 thấy b trước a. Mô hình nào bị vi phạm?", ["Chỉ tuần tự", "Nhân quả", "Không mô hình nào"], 1, "a có thể gây ra b, nên mọi người phải thấy a trước (DS Hình 7-9a)."],
    ["Khách ghi V1 ở bản 1, rồi ghi V2 ở bản 2. Sau đó V1 đè V2. Đảm bảo phiên nào bị thiếu?", ["Đọc đơn điệu", "Ghi đơn điệu", "Đọc ghi của mình"], 1, "Không có ghi đơn điệu thì dữ liệu cũ sống lại (DBI ch.11 Session Models; DS Hình 7-13b)."],
    ["Bộ kiểm báo Illegal vì một get ra giá trị của một put đã hết giờ chờ. Nên sửa gì?", ["Bỏ test", "Ghi put đó là Pending, trả về ở vô cực", "Tăng hạn chờ của bộ kiểm"], 1, "Thao tác không rõ kết quả có thể đã xảy ra (gói linz, TestPendingMayApplyLater)."],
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
   Nội dung các bước. Nguồn: DDIA = Kleppmann ấn bản 1, Ch.9 Consistency and Consensus (bản Việt là ấn bản 2: Ch.10,
   phần thứ tự nhân quả bị bỏ ở ấn bản 2); DBI = Petrov Ch.11 Replication and Consistency; DS = Tanenbaum & van Steen 2e
   Ch.7 (§7.2 data-centric, §7.3 client-centric, §7.5.5). Trang là trang PDF.
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
const failBody = ({sym, cause, fixes, after = ""}) =>
  note("fail", `<b>Biểu hiện.</b> ${sym}`) +
  `<h4 class="sec">Nguyên nhân</h4><p>${cause}</p>` +
  `<h4 class="sec">Cách khắc phục</h4><ol class="fixes">${fixes.map(([nm, how, cost], i) => `<li><b>Cách ${i + 1} · ${nm}.</b> ${how}${cost ? `<span class="cost">Cái giá: ${cost}</span>` : ""}</li>`).join("")}</ol>` + after;
const thin = html => note("deep", `<b>Nguồn mỏng.</b> ${html}`);
const V7 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.10"}];

const STEPS = [
 { short:"Phổ nhất quán", tag:"7.1 Cơ chế", cls:"", title:"Mô hình nhất quán là một hợp đồng",
   scene: sceneSpec,
   body:`<p>Chương 6 cho thấy các bản sao lệch nhau trong một khoảng thời gian. Câu hỏi của chương này: <b>một lần đọc được phép trả giá trị nào?</b> Câu trả lời là <b>mô hình nhất quán</b>, Tanenbaum gọi là hợp đồng giữa tiến trình và kho dữ liệu: tiến trình theo luật thì kho hứa chạy đúng.</p>
     <p>Các mô hình xếp thành một thang, từ chặt tới lỏng:</p>
     <ul><li><b>Tuyến tính hoá</b>: như chỉ có một bản, thứ tự khớp giờ thật (7.2 đến 7.5).</li>
       <li><b>Tuần tự</b>: mọi tiến trình thấy chung một thứ tự, không cần khớp giờ thật (7.6).</li>
       <li><b>Nhân quả</b>: chỉ thứ tự nguyên nhân và kết quả là chung (7.6).</li>
       <li><b>PRAM</b> và các <b>đảm bảo phiên</b>: chỉ hứa với từng khách (7.7).</li>
       <li><b>Cuối cùng</b>: ngừng ghi đủ lâu thì các bản giống nhau (7.7).</li></ul>
     <p>Mô hình chặt dễ lập trình nhưng chậm, và có mô hình phải dừng khi đứt mạng. Kleppmann nhận xét: nhất quán cuối cùng rất khó cho lập trình viên vì nó khác hẳn hành vi của một biến trong chương trình một luồng.</p>`
     + note("insight", `<b>Nhất quán liên tục.</b> Yu và Vahdat (qua Tanenbaum) không chọn nấc trên thang mà đo độ lệch theo ba trục: lệch giá trị, lệch độ cũ, lệch thứ tự. Đơn vị đo là <b>conit</b>. Ứng dụng nói mình chịu được bao nhiêu, kho dùng con số đó để quyết định lúc nào phải chép.`),
   src:[V7(344,"Ch.9 Consistency Guarantees",444),V7(345,"Ch.9 nhất quán cuối cùng khó cho lập trình viên",444),["DS",295,"§7.2 Data-Centric Consistency Models, Hình 7-1"],["DS",297,"§7.2.1 Continuous Consistency, ba trục"],["DS",298,"conit, Hình 7-2"],["DBI",243,"Ch.11 Consistency Models"]] },

 { short:"Lỗi: giả định quá mạnh", tag:"7.1 Lỗi và cách sửa", cls:"fail", title:"Ứng dụng tin kho mạnh hơn kho thật sự hứa",
   scene: sceneSpecFail,
   body: failBody({
     sym:`Ghi xong đọc lại không thấy; lỗi chỉ hiện khi mạng chậm hay tải cao, nên test không bắt được. Hoặc kho chép liên tục mà không rõ vì sao.`,
     cause:`Code đối xử với kho như một biến trong bộ nhớ, trong khi kho chỉ hứa nhất quán cuối cùng. Kleppmann: những lỗi này chỉ lộ ra khi có sự cố hoặc đồng thời cao. Với nhất quán liên tục, gom dữ liệu không liên quan vào một conit gây <b>chia sẻ giả</b>: ghi x làm phải chép cả y.`,
     fixes:[["Nói rõ giới hạn lệch", `khai báo giới hạn cho từng conit, ví dụ <code>DependsOnConit(ConitQ, 4, 0, 60)</code>, để lớp trung gian tự kéo dữ liệu về khi vượt.`, `lập trình viên khó nói ra con số đúng.`],
            ["Đơn vị nhỏ hơn", `tách conit theo dữ liệu độc lập.`, `nhiều conit thì tốn công quản lý.`],
            ["Kiểm với mạng hỏng", `chủ động cắt mạng, ghi đọc liên tục, ghi lịch sử rồi kiểm (7.8). Jepsen làm việc này.`, `phải dựng hạ tầng kiểm thử; kiểm lịch sử dài rất tốn.`]] }),
   src:[V7(345,"Ch.9 lỗi lộ ra khi có sự cố",444),["DS",299,"§7.2.1 kích thước conit, chia sẻ giả, Hình 7-3"],["DS",300,"DependsOnConit"],["DDIA",343,"Ch.9 mở đầu, Jepsen",{viLabel:"Ch.10"}]] },

 { short:"Tuyến tính hoá", tag:"7.2 Cơ chế", cls:"", title:"Như thể chỉ có một bản dữ liệu",
   scene: sceneLin,
   body:`<p><b>Tuyến tính hoá</b> (linearizability, còn gọi là nhất quán nguyên tử, nhất quán mạnh) là bảo đảm <b>độ mới</b>: ngay khi một lần ghi xong, mọi lần đọc sau đó phải thấy giá trị đó hoặc mới hơn.</p>
     <p>Hình dung mỗi thao tác là một thanh từ lúc gửi tới lúc nhận trả lời. Luật:</p>
     <ul><li>Mỗi thao tác có hiệu lực tại một <b>điểm tuyến tính hoá</b> nằm trong thanh của nó.</li>
       <li>Các điểm này xếp thành một hàng, và kết quả phải đúng như chạy hàng đó trên một máy.</li>
       <li>Hệ quả: một lần đọc đã thấy giá trị mới thì mọi lần đọc bắt đầu sau đó không được thấy giá trị cũ, dù lần ghi chưa xong.</li></ul>
     <p>Chỉ có luật "đọc chồng lên ghi thì ra cũ hay mới đều được" mà thiếu luật thứ ba là <b>thanh ghi thường</b> (regular register): giá trị có thể nhảy qua lại. Petrov xếp ba loại thanh ghi: an toàn, thường, nguyên tử; tuyến tính hoá ứng với thanh ghi nguyên tử.</p>
     <p><b>Đừng nhầm với khả tuần tự</b> (serializability, Chương 10): khả tuần tự nói về giao dịch trên nhiều đối tượng và không cần khớp giờ thật. Có cả hai là <b>khả tuần tự nghiêm ngặt</b>.</p>`,
   src:[V7(346,"Ch.9 Linearizability, Hình 9-1",445),V7(347,"Ch.9 What Makes a System Linearizable?, Hình 9-2",447),V7(349,"Ch.9 Hình 9-3, CAS",449),V7(351,"Ch.9 Linearizability Versus Serializability",452),["DBI",241,"Ch.11 thanh ghi an toàn, thường, nguyên tử"],["DBI",244,"Ch.11 Linearizability"],["DBI",246,"Ch.11 Linearization point"]] },

 { short:"Lỗi: đọc lùi, ghi lặp", tag:"7.2 Lỗi và cách sửa", cls:"fail", title:"Đọc thấy cũ hơn người khác, thử lại làm mất ghi",
   scene: sceneLinFail,
   body: failBody({
     sym:`Một người đã thấy giá trị mới, người khác hỏi sau lại thấy giá trị cũ. Hoặc một giá trị đã ghi thành công biến mất sau khi ai đó thử lại.`,
     cause:`Đọc ở replica chưa cập nhật (Hình 9-4: lần đọc cuối của B). Thử lại một lệnh ghi mà lần đầu đã được áp, chỉ mất trả lời: lệnh chạy hai lần và đè lên ghi của người khác (Petrov).`,
     fixes:[["Đọc qua đồng thuận", `leader hỏi đa số xác nhận mình vẫn là leader trước khi trả lời đọc; etcd gọi là đọc quorum, ZooKeeper dùng <code>sync()</code>.`, `thêm một vòng mạng mỗi lần đọc.`],
            ["Đọc xong ghi lại", `với quorum kiểu Dynamo: đọc đa số, ghi giá trị mới nhất lại đa số rồi mới trả (thuật toán ABD); người ghi cũng đọc đa số trước khi ghi.`, `mỗi lần đọc thành hai vòng; Riak bỏ bước này vì chậm.`],
            ["Mã khách và số thứ tự (RIFL)", `mỗi lệnh mang mã khách và số thứ tự; kho lưu bản ghi đã xong và trả lại kết quả cũ khi lệnh tới lần nữa.`, `phải lưu bền và dọn các bản ghi này.`]],
     after: thin(`ABD chỉ có một câu trong DDIA (tr.357 ấn bản 1) nhắc tới; bài báo gốc của Attiya, Bar-Noy và Dolev không có trên kệ.`) }),
   src:[V7(350,"Ch.9 Hình 9-4",450),V7(352,"Ch.9 chú thích đọc quorum, sync()",453),V7(357,"Ch.9 đọc trước khi ghi, Riak",457),["DBI",247,"Ch.11 Cost of linearizability"],["DBI",248,"Ch.11 RIFL"]] },

 { short:"Khi nào cần", tag:"7.3 Cơ chế", cls:"", title:"Ba chỗ không thể thiếu tuyến tính hoá",
   scene: sceneNeed,
   body:`<p>Tuyến tính hoá đắt, nên chỉ dùng ở nơi thật sự cần. Kleppmann chỉ ra ba nơi:</p>
     <ul><li><b>Khoá và bầu leader.</b> Mọi nút phải đồng ý ai giữ khoá. ZooKeeper, etcd, Chubby dùng đồng thuận để cung cấp thao tác tuyến tính hoá cho việc này.</li>
       <li><b>Ràng buộc duy nhất.</b> Tên đăng nhập duy nhất giống như lấy khoá trên cái tên. Số dư không âm, một ghế một người cũng cần một giá trị chung, trừ khi nghiệp vụ chấp nhận nới (bán quá rồi bồi thường). Khoá ngoại thì không cần tuyến tính hoá.</li>
       <li><b>Hai kênh liên lạc.</b> Ảnh đi qua kho, việc đi qua hàng đợi. Nếu kho không tuyến tính hoá, hàng đợi có thể tới trước bản sao.</li></ul>`
     + note("tip", `Câu chuyện Alice và Bob ở 7.2 cũng là hai kênh: tiếng hét của Alice là kênh thứ hai nằm ngoài hệ thống.`),
   src:[V7(352,"Ch.9 Relying on Linearizability: khoá, bầu leader",453),V7(353,"Ch.9 Constraints and uniqueness guarantees",454),V7(354,"Ch.9 Cross-channel timing dependencies, Hình 9-5",455)] },

 { short:"Lỗi: thiếu ở chỗ cần", tag:"7.3 Lỗi và cách sửa", cls:"fail", title:"Ảnh nhỏ sai mãi mãi, hai người cùng một tên",
   scene: sceneNeedFail,
   body: failBody({
     sym:`Ảnh thu nhỏ là ảnh cũ trong khi ảnh gốc đã mới; hoặc hai tài khoản cùng tên.`,
     cause:`Thông tin đi qua hai kênh mà kho không tuyến tính hoá: tin nhắn tới trước dữ liệu. Ràng buộc duy nhất được kiểm ở từng bản sao riêng, mỗi bản đều thấy còn trống.`,
     fixes:[["CAS trên kho tuyến tính hoá", `đăng ký tên bằng một lệnh "gán nếu còn trống" trên kho một leader hoặc đồng thuận.`, `mọi lần đăng ký đi qua một chỗ, chịu độ trễ và phụ thuộc vào chỗ đó.`],
            ["Gửi kèm số phiên bản", `khi ta kiểm soát kênh phụ (hàng đợi), gửi kèm phiên bản cần đọc; bản sao chưa có thì chờ.`, `code phức tạp hơn, giống cách làm "đọc ghi của mình".`],
            ["Nới ràng buộc rồi bồi thường", `chấp nhận vi phạm hiếm và xử lý bằng quy trình nghiệp vụ, như bán quá vé máy bay.`, `tốn tiền bồi thường; chỉ dùng khi nghiệp vụ chấp nhận.`]] }),
   src:[V7(353,"Ch.9 nới ràng buộc, bán quá chỗ",454),V7(354,"Ch.9 tranh chấp hai kênh, cách khác",455),["DDIA",548,"Ch.12 Loosely interpreted constraints"]] },

 { short:"Cách triển khai", tag:"7.4 Cơ chế", cls:"", title:"Kiểu nhân bản nào tuyến tính hoá được",
   scene: sceneImpl,
   body:`<p>Lấy bốn kiểu nhân bản ở Chương 6:</p>
     <ul><li><b>Một leader</b>: có thể, nếu đọc ở leader hoặc follower đồng bộ, và <b>chắc chắn</b> biết ai là leader. Không phải cơ sở dữ liệu một leader nào cũng tuyến tính hoá (snapshot, lỗi đồng thời).</li>
       <li><b>Đồng thuận</b>: có. Đây là cách ZooKeeper (Zab) và etcd (Raft) làm.</li>
       <li><b>Nhiều leader</b>: không, vì nhiều nút cùng nhận ghi rồi chép không đồng bộ.</li>
       <li><b>Không leader</b> (Dynamo): gần như không. LWW theo giờ máy thì chắc chắn không; quorum lỏng cũng không. Ngay quorum chặt cũng có tranh chấp (Hình 9-6).</li></ul>
     <p>Quorum chặt chỉ tuyến tính hoá được đọc và ghi nếu đọc thì sửa đồng bộ trước khi trả, và ghi thì đọc đa số trước. Còn so sánh và gán (CAS) thì cần đồng thuận.</p>`,
   src:[V7(355,"Ch.9 Implementing Linearizable Systems",456),V7(356,"Ch.9 Linearizability and quorums, Hình 9-6",457),V7(357,"Ch.9 Riak, Cassandra, CAS cần đồng thuận",457)] },

 { short:"Lỗi: leader ảo tưởng", tag:"7.4 Lỗi và cách sửa", cls:"fail", title:"Leader cũ trả lời đọc, đồng hồ lệch vứt ghi",
   scene: sceneImplFail,
   body: failBody({
     sym:`Sau một lần đổi leader, có khách đọc ra giá trị cũ dù đã có ghi mới được xác nhận. Hoặc một lần ghi xảy ra sau lại biến mất.`,
     cause:`Leader bị cắt khỏi đa số không biết mình đã bị thay ("ảo tưởng"). LWW so dấu thời gian của đồng hồ máy, mà đồng hồ lệch nhau nên thứ tự dấu không khớp thứ tự thật.`,
     fixes:[["Lease có chừa lệch", `follower hứa không bầu ai khác trong một khoảng; leader trả lời đọc trong lease và dừng sớm một khoảng chừa lệch đồng hồ.`, `an toàn phụ thuộc vào giới hạn lệch đồng hồ; Petrov: lease là tối ưu tốc độ, không phải đảm bảo đúng.`],
            ["Fencing token ở kho", `mỗi lần cấp khoá tăng số token; kho nhớ token lớn nhất và từ chối token nhỏ hơn (Chương 5).`, `chính tài nguyên phải kiểm; khách tự kiểm là không đủ.`],
            ["CAS thay cho LWW", `mỗi lần ghi nói rõ dựa trên phiên bản nào; kho qua đồng thuận từ chối ghi dựa trên bản cũ.`, `phải đọc lại và thử lại; cần đồng thuận.`]],
     after: note("tip", `Spanner đi đường khác: đồng hồ TrueTime trả khoảng bất định và chờ hết khoảng đó trước khi commit (Chương 3).`) }),
   src:[V7(355,"Ch.9 leader ảo tưởng",456),V7(356,"Ch.9 LWW và lệch đồng hồ",457),["DBI",312,"Ch.14 Multi-Paxos leases"],["DDIA",325,"Ch.8 Fencing tokens",{vi:418, viLabel:"Ch.9"}]] },

 { short:"CAP, PACELC", tag:"7.5 Cơ chế", cls:"", title:"Đứt mạng thì chọn gì, mạng tốt thì trả giá gì",
   scene: sceneCap,
   body:`<p>Hai DC, một leader ở DC 1. Đường nối đứt thì khách chỉ tới được DC 2 không ghi được, không đọc tuyến tính hoá được. Với nhiều leader, cả hai DC vẫn chạy nhưng không còn tuyến tính hoá. Mọi hệ tuyến tính hoá đều gặp chuyện này:</p>
     <ul><li>Cần tuyến tính hoá mà replica bị cắt: replica đó phải chờ hoặc báo lỗi, tức là <b>không sẵn sàng</b>.</li>
       <li>Không cần tuyến tính hoá: mỗi replica tự xử lý, vẫn sẵn sàng.</li></ul>
     <p>Đó là <b>CAP</b>. Kleppmann khuyên phát biểu đúng là "nhất quán hoặc sẵn sàng <b>khi bị chia cắt</b>", vì đứt mạng không phải thứ được chọn. CAP hình thức rất hẹp (một mô hình, một loại lỗi) và Kleppmann khuyên tránh nhãn CP và AP. Petrov thêm: "sẵn sàng" của CAP khác "sẵn sàng cao" thường dùng, và "nhất quán" của CAP khác chữ C trong ACID.</p>
     <p><b>PACELC</b> bổ sung: khi mạng bình thường (Else) vẫn phải chọn giữa độ trễ (Latency) và nhất quán. Attiya và Welch chứng minh thời gian trả lời của tuyến tính hoá ít nhất tỉ lệ với độ bất định trễ mạng. RAM trong CPU nhiều lõi không tuyến tính hoá, vì tốc độ chứ không vì chịu lỗi.</p>`
     + thin(`PACELC chỉ có một đoạn ở DBI (tr.238) và một đoạn ở DDIA bản Việt (tr.460); bài của Abadi không có trên kệ. Bảng trong cảnh chỉ đặt hai kiểu hệ mà sách nêu ví dụ.`),
   src:[V7(358,"Ch.9 The Cost of Linearizability, Hình 9-7; The CAP theorem",458),V7(359,"Ch.9 The Unhelpful CAP Theorem",461),V7(360,"Ch.9 Linearizability and network delays",461),["DBI",237,"Ch.11 Infamous CAP"],["DBI",238,"Ch.11 CP, AP, PACELC"],["DBI",239,"Ch.11 Use CAP Carefully"]] },

 { short:"Lỗi: sập và chậm", tag:"7.5 Lỗi và cách sửa", cls:"fail", title:"Đứt mạng thì một phía sập, mạng tốt vẫn chậm",
   scene: sceneCapFail,
   body: failBody({
     sym:`Đường nối giữa hai DC chập chờn là người dùng một vùng thấy lỗi. Lúc mạng không hỏng gì, độ trễ đọc ghi vẫn nhảy vọt theo từng lần mạng dao động.`,
     cause:`Đòi tuyến tính hoá cho mọi dữ liệu. Phía không tới được leader hay đa số buộc phải báo lỗi; và mỗi thao tác phải chờ đủ vòng mạng nên chịu mọi dao động trễ.`,
     fixes:[["Chỉ dùng ở chỗ cần", `khoá, tên duy nhất đi qua kho tuyến tính hoá; phần còn lại dùng mô hình yếu hơn.`, `code phải biết loại dữ liệu nào chịu mô hình nào.`],
            ["Harvest và yield", `trả câu trả lời thiếu (99 trên 100 dòng) thay vì lỗi; đo hai chỉ số và chọn có ý thức.`, `ứng dụng phải chịu được câu trả lời thiếu.`],
            ["Nhân quả", `mô hình mạnh nhất mà vẫn chạy khi đứt mạng và không bị trễ mạng kéo chậm.`, `không làm được ràng buộc duy nhất; ghi đồng thời vẫn phải gộp (Chương 8).`]] }),
   src:[V7(358,"Ch.9 DC bị cắt: sự cố",458),V7(360,"Ch.9 tuyến tính hoá chậm mọi lúc",461),["DBI",240,"Ch.11 Harvest and Yield"],["DDIA",364,"Ch.9 nhân quả là mô hình mạnh nhất không chậm vì mạng (ấn bản 2 bỏ mục này)"]] },

 { short:"Tuần tự, nhân quả", tag:"7.6 Cơ chế", cls:"", title:"Bỏ giờ thật, giữ thứ tự",
   scene: sceneSeq,
   body:`<p><b>Nhất quán tuần tự</b> (Lamport 1979): kết quả như thể mọi thao tác chạy theo <b>một</b> thứ tự nào đó, và thao tác của từng tiến trình giữ đúng thứ tự trong chương trình. Không nói gì về giờ thật. Khác tuyến tính hoá ở hai điểm: không cần khớp giờ thật, và <b>không ghép được</b>: hai lịch sử tuần tự ghép lại chưa chắc tuần tự (Petrov).</p>
     <p><b>Nhất quán nhân quả</b>: các ghi <b>có thể có quan hệ nhân quả</b> phải được mọi tiến trình thấy cùng thứ tự; ghi đồng thời thì được thấy khác nhau. "Có thể gây ra" nghĩa là: tiến trình đã đọc a rồi mới ghi b.</p>
     <p>Nhân quả là <b>thứ tự bộ phận</b>, tuyến tính hoá là thứ tự toàn phần. Tuyến tính hoá kéo theo nhân quả. Kleppmann: nhân quả là mô hình mạnh nhất mà không bị chậm vì trễ mạng và vẫn chạy khi đứt mạng.</p>`
     + note("insight", `Bốn ví dụ trong cảnh là Hình 7-5a, 7-5b, 7-9a, 7-9b của Tanenbaum. Petrov kể lại bằng một diễn đàn: bài đăng, trả lời, người thứ ba đọc.`)
     + thin(`DDIA ấn bản 2 (bản Việt) bỏ mục Ordering Guarantees về nhất quán nhân quả; trích dẫn DDIA ở bước này chỉ có bản gốc.`),
   src:[["DS",301,"§7.2.2 Sequential Consistency, Hình 7-5"],["DS",303,"Causal Consistency"],["DS",304,"Hình 7-8, 7-9"],["DBI",248,"Ch.11 Sequential Consistency"],["DBI",249,"Ch.11 tuần tự và tuyến tính hoá, không ghép được"],["DBI",250,"Ch.11 Causal Consistency"],["DDIA",363,"Ch.9 The causal order is not a total order"],["DDIA",364,"Ch.9 Linearizability is stronger than causal consistency"]] },

 { short:"Lỗi: kết quả trước nguyên nhân", tag:"7.6 Lỗi và cách sửa", cls:"fail", title:"Trả lời hiện trước câu hỏi, CPU đọc ra 0, 0",
   scene: sceneSeqFail,
   body: failBody({
     sym:`Người đọc thấy câu trả lời mà chưa thấy bài gốc. Trong chương trình nhiều luồng, hai luồng cùng đọc giá trị cũ của nhau, một kết quả không thứ tự xếp hàng nào cho ra.`,
     cause:`Bản sao áp các lần ghi theo thứ tự tới, không theo thứ tự nhân quả. CPU giữ lần ghi trong bộ đệm ghi và đổi thứ tự lệnh để chạy nhanh.`,
     fixes:[["Ghi kèm phụ thuộc", `mỗi lần ghi mang theo những gì nó phụ thuộc (đồng hồ logic, phiên bản khoá); bản sao giữ lại lần ghi tới sớm cho tới khi đủ phụ thuộc. COPS, Eiger làm vậy.`, `siêu dữ liệu đi kèm mỗi lần ghi; có lúc phải chờ.`],
            ["Rào bộ nhớ", `đặt fence giữa ghi và đọc để bộ đệm ghi đổ xuống trước.`, `mất một phần tốc độ của cache.`],
            ["Đánh số ở một chỗ", `mọi ghi qua một leader đánh số tăng dần; follower áp theo số nên luôn nhất quán nhân quả.`, `leader là điểm nghẽn và điểm hỏng duy nhất; ở xa thì tốn một vòng mạng mỗi lần lấy số.`]] }),
   src:[["DBI",251,"Ch.11 ghi có và không có quan hệ nhân quả, Hình 11-6, 11-7"],["DBI",252,"Ch.11 diễn đàn, COPS, Eiger"],["DBI",250,"Ch.11 rào bộ nhớ"],V7(360,"Ch.9 CPU không tuyến tính hoá",461),["DDIA",364,"Ch.9 Capturing causal dependencies"],["DDIA",366,"Ch.9 log một leader là thứ tự toàn phần hợp nhân quả",{vi:463, viLabel:"Ch.10, bộ tạo ID một nút"}]] },

 { short:"Phiên, cuối cùng", tag:"7.7 Cơ chế", cls:"", title:"Hứa với từng khách, và chỉ hứa hội tụ",
   scene: sceneSess,
   body:`<p><b>Nhất quán cuối cùng</b>: nếu ngừng ghi thì cuối cùng mọi lần đọc trả giá trị mới nhất (Vogels). DNS và cache web sống tốt với nó vì chỉ một chủ được ghi. "Cuối cùng" không có hạn chót nào.</p>
     <p>Để người dùng không thấy chuyện vô lý, Bayou thêm bốn <b>đảm bảo phiên</b> (Tanenbaum gọi là mô hình lấy khách làm tâm). Chúng chỉ nói về một khách, nhưng mọi khách đều được hứa như vậy:</p>
     <ul><li><b>Đọc đơn điệu</b> (MR): đã thấy một giá trị thì không thấy giá trị cũ hơn.</li>
       <li><b>Ghi đơn điệu</b> (MW): hai lần ghi của một khách được áp ở mọi nơi theo đúng thứ tự.</li>
       <li><b>Đọc ghi của mình</b> (RYW): luôn thấy lần ghi mình vừa làm.</li>
       <li><b>Ghi theo đọc</b> (WFR): lần ghi xếp sau những ghi mà khách đã đọc.</li></ul>
     <p>MR, MW và RYW cộng lại là <b>PRAM</b> (nhất quán FIFO): ghi của mỗi tiến trình lan ra đúng thứ tự, ghi của các tiến trình khác nhau có thể thấy khác nhau. Chương 6 đã gặp MR và RYW từ góc vận hành.</p>`,
   src:[["DS",308,"§7.3.1 Eventual Consistency"],["DS",309,"khách di động, Hình 7-11"],["DS",311,"Monotonic reads, Hình 7-12"],["DS",312,"Monotonic writes, Hình 7-13"],["DBI",254,"Ch.11 Session Models"],["DBI",255,"Ch.11 PRAM, Eventual Consistency"]] },

 { short:"Lỗi: dữ liệu sống lại", tag:"7.7 Lỗi và cách sửa", cls:"fail", title:"Ghi cũ đè ghi mới, \"cuối cùng\" kéo dài vô hạn",
   scene: sceneSessFail,
   body: failBody({
     sym:`Một thay đổi người dùng vừa làm bị một thay đổi cũ hơn của chính họ đè lên. Code đọc follower chạy đúng nhiều tháng rồi sai đúng lúc mạng chậm.`,
     cause:`Thiếu ghi đơn điệu: bản sao nhận ghi mới mà chưa có ghi cũ của cùng khách. Và "cuối cùng" không có hạn, nên mọi giả định ngầm về độ trễ là không có cơ sở.`,
     fixes:[["Tập đọc, tập ghi của khách", `mỗi lần ghi có mã (bản nhận và số thứ tự); khách giữ tập đọc và tập ghi dưới dạng vector; bản sao thiếu thì kéo về trước khi phục vụ.`, `vector lớn theo số bản; có lúc phải chờ.`],
            ["Luôn về cùng một bản", `chọn bản theo hàm băm của mã người dùng.`, `bản đó chết thì mất đảm bảo lúc chuyển; tải lệch nếu có khách rất nặng.`],
            ["Đo độ cũ và báo động", `với một leader, lấy vị trí log của leader trừ của follower; vượt ngưỡng thì báo hoặc đưa đọc về leader.`, `không leader thì không có thứ tự chung để đo.`]] }),
   src:[["DBI",255,"Ch.11 thiếu ghi đơn điệu thì dữ liệu sống lại"],["DS",312,"Hình 7-13b"],["DS",334,"§7.5.5 Implementing Client-Centric Consistency, tập đọc và tập ghi"],["DS",335,"vector timestamp"],["DDIA",187,"Ch.5 Monotonic Reads, chọn bản theo băm",{vi:241, viLabel:"Ch.6"}],["DDIA",204,"Ch.5 Monitoring staleness",{vi:266, viLabel:"Ch.6"}]] },

 { short:"Kiểm tự động", tag:"7.8 Cơ chế", cls:"", title:"Để máy kiểm lịch sử có tuyến tính hoá không",
   scene: sceneCheck,
   body:`<p>Không thể chứng minh bằng mắt rằng một hệ thống phân tán tuyến tính hoá. Cách thực tế: chạy nó dưới tải và lỗi, ghi lại <b>lịch sử</b> (mỗi thao tác: khách, lúc gọi, lúc trả, đầu vào, đầu ra), rồi để chương trình tìm một cách xếp hợp lệ.</p>
     <p>Thuật toán Wing và Gong, Lowe cải tiến (WGL), dùng trong Porcupine và trong gói <code>linz</code> của khung Ouroboros:</p>
     <ol><li>Chọn một thao tác có thể đi đầu (gọi trước lúc trả sớm nhất trong số các thao tác chưa xếp).</li>
       <li>Áp lên mô hình tuần tự (ví dụ một map KV). Kết quả không khớp thì bỏ nhánh.</li>
       <li>Khớp thì đi sâu; hết đường thì quay lui.</li>
       <li>Xếp được hết: <b>Ok</b>. Thử hết mà không được: <b>Illegal</b>. Hết thời gian: <b>Unknown</b>.</li></ol>
     <p>Hai mẹo giữ cho việc tìm không nổ tung: nhớ các cặp (tập đã xếp, trạng thái) đã gặp, và chia lịch sử theo khoá vì tuyến tính hoá có tính cục bộ (ghép được).</p>`
     + thin(`Bài "Testing for Linearizability" của Lowe, mã Porcupine và Jepsen/Knossos không có trên kệ; DDIA chỉ dẫn tài liệu [11] ở tr.351. Bước này dựa vào chú thích và mã của gói linz (nhánh khung-go-ouroboros), viết theo các nguồn đó.`),
   src:[V7(351,"Ch.9 kiểm tuyến tính hoá tốn kém, tài liệu [11]",452),["DBI",245,"Ch.11 lịch sử, Hình 11-2"],["DBI",249,"Ch.11 tính ghép được"]] },

 { short:"Lỗi: bộ kiểm sai", tag:"7.8 Lỗi và cách sửa", cls:"fail", title:"Báo lỗi giả và không kết luận được",
   scene: sceneCheckFail,
   body: failBody({
     sym:`Test hỗn loạn báo vi phạm tuyến tính hoá mà hệ thống không sai; hoặc test chạy rất lâu rồi trả Unknown.`,
     cause:`Thao tác hết giờ chờ bị ghi như "không xảy ra", trong khi nó có thể đã được áp. Lịch sử dài với nhiều thao tác chồng nhau làm không gian tìm kiếm nổ theo giai thừa.`,
     fixes:[["Đánh dấu Pending", `thao tác không rõ kết quả trả về ở vô cực, nhận mọi kết quả (<code>TestPendingMayApplyLater</code>).`, `nhiều Pending thì tìm lâu hơn.`],
            ["Chia theo khoá", `hàm Partition của mô hình KV chia lịch sử; kiểm từng khoá riêng.`, `không dùng được cho thao tác nhiều khoá.`],
            ["Bộ đệm và hạn chờ", `bỏ qua trạng thái đã gặp; có hạn chờ để trả Unknown thay vì treo.`, `tốn bộ nhớ; Unknown không chứng minh được gì.`]],
     after: lab(`Trong nhánh <code>khung-go-ouroboros</code>, chạy <code>make linz</code> để chạy bộ test của gói (<code>TestStaleReadIllegal</code>, <code>TestPendingMayApplyLater</code>, <code>TestRandomLinearizableHistories</code>…). Thử sửa một lịch sử hợp lệ thành đọc cũ để thấy kết quả đổi thành Illegal.`) }),
   src:[["DBI",246,"Ch.11 điểm tuyến tính hoá"],["DBI",249,"Ch.11 ghép được"]] },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 7",
   html: quizHTML,
   body:`<p>Mười hai câu chốt lại chương, mỗi câu gắn với một lỗi đã gặp. Chọn đáp án để xem giải thích và chỗ đọc trong sách.</p>`
     + lab(`Dựng etcd ba nút bằng Docker. Đọc với <code>etcdctl get --consistency=s</code> (đọc nối tiếp, có thể cũ) và <code>--consistency=l</code> (tuyến tính hoá) trong lúc dùng <code>docker network disconnect</code> cắt một nút: đọc kiểu s ở nút bị cắt vẫn trả lời, kiểu l thì báo lỗi. Ghi lịch sử đọc ghi của vài khách rồi đưa qua gói <code>linz</code> để kiểm.`)
     + note("tip", `<b>Chương sau.</b> Chương 8 đi sâu vào nhất quán cuối cùng: chống entropy, cây Merkle, tin đồn, và CRDT để gộp ghi đồng thời mà không mất dữ liệu.`),
   src:[V7(343,"Ch.9 Consistency and Consensus",443),["DDIA",395,"Ch.9 Summary"],["DS",293,"§7.1 Introduction"],["DBI",236,"Ch.11 Replication and Consistency"]] },
];
const LEARN = [["Phổ nhất quán", 1], ["Tuyến tính hoá", 3], ["Khi nào cần", 5], ["Cách triển khai", 7], ["CAP, PACELC", 9], ["Tuần tự, nhân quả", 11], ["Phiên, cuối cùng", 13], ["Kiểm tự động", 15]];

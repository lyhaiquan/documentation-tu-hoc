/* =====================================================================
   Chương 15 · Giao dịch qua nhiều dịch vụ
   15.1 Vì sao không dùng 2PC giữa các microservice
   ===================================================================== */
const SV4 = {O:[250, 60, "Order", 32], C:[90, 230, "Consumer", 30], K:[250, 260, "Kitchen", 30], A:[410, 230, "Accounting", 30]};
const scene2PC = () => {
  const own = V3("graph", {nodes: SV4, edges:[["O", "C"], ["O", "K"], ["O", "A"]], directed: true});
  const av = V3("chart", {x:[0, 10], y:[96, 100], xl:"số dịch vụ tham gia →", yl:"↑ sẵn sàng (%)", xt:[[1, "1"], [3, "2"], [5, "3"], [7, "4"], [9, "5"]], yt:[[97, "97"], [99, "99"]]});
  const pc = V3("seq", {lanes:[["Điều phối"], ["Kitchen"], ["Accounting"]], T:10, X0:110, gap:92});
  return mix3({
    idleTitle:"Mỗi dịch vụ một CSDL riêng", tick: 3000,
    idle:"Richardson (MSP Ch.4): createOrder() đọc và ghi dữ liệu của bốn dịch vụ, mỗi dịch vụ giữ CSDL riêng. Không còn một giao dịch ACID bao trọn được nữa.",
    acts:[
      {t:"Một thao tác, bốn chủ dữ liệu", view: own, beats:[
        {n:{O:{tone:"violet"}},
         cap:`Order Service nhận yêu cầu tạo đơn.`},
        {pk:[["O", "C", "", "accent", 0], ["O", "K", "", "accent", 0], ["O", "A", "", "accent", 0]],
         cap:`Kiểm tra khách (Consumer), tạo phiếu bếp (Kitchen), giữ tiền trên thẻ (Accounting). Ba CSDL khác, có khi là ba loại CSDL khác nhau.`}]},
      {t:"Sẵn sàng giảm theo số bên tham gia", view: av, beats:[
        {bar:{a:[1, 99.5, "accent", "99.5", 50], b:[3, 99, "accent", "99.0", 50]},
         cap:`2PC là gọi đồng bộ: mọi bên phải sống thì mới commit được. Hai dịch vụ 99,5% thì cả giao dịch chỉ còn khoảng 99%.`},
        {bar:{c:[5, 98.5, "amber", "98.5", 50], d:[7, 98, "amber", "98.0", 50], e:[9, 97.5, "red", "97.5", 50]},
         cap:`Thêm mỗi bên lại tụt thêm. Ngoài ra MongoDB, Cassandra, Kafka, RabbitMQ không hỗ trợ giao dịch phân tán (XA).`}]},
      {t:"2PC giữ khoá khi chưa rõ kết cục", view: pc, beats:[
        {msg:[[0, 1.8, 1, 2.6, "chuẩn bị", "accent"], [0, 3.6, 2, 4.4, "", "accent"]],
         cap:`Pha 1: mỗi bên ghi chuẩn bị, giữ khoá, hứa sẽ commit nếu được bảo (Chương 10).`},
        {msg:[[1, 5.4, 0, 6.2, "đồng ý", "green"]], vl:[[7.6, "chờ", "amber"]],
         cap:`Từ lúc hứa tới lúc nghe kết cục, bên tham gia không tự quyết được và phải giữ khoá.`}]},
    ]});
};

const scene2PCFail = () => {
  const down = V3("graph", {nodes: SV4, edges:[["O", "C"], ["O", "K"], ["O", "A"]], directed: true});
  const pc = V3("seq", {lanes:[["Kitchen"], ["Đơn khác"], ["Điều phối"]], T:10, X0:110, gap:92});
  const pc2 = V3("seq", {lanes:[["Điều phối"], ["Đơn khác"], ["Kitchen"]], T:10, X0:110, gap:92});
  return mix3({
    idleTitle:"Một bên chết, cả thao tác chết", tick: 3100,
    idle:"Hai cái giá của giao dịch phân tán giữa các dịch vụ: sẵn sàng của cả thao tác bằng tích sẵn sàng các bên, và khoá bị giữ khi bộ điều phối sập.",
    acts:[
      {fail:true, t:"Lỗi 1 · một bên bảo trì, cả đơn hỏng", view: down, beats:[
        {n:{A:{tone:"red", dash:true}}, pk:[["O", "A", "", "red", 0]],
         cap:`Giao dịch phân tán cần mọi bên trả lời. Accounting ngừng vài phút là createOrder() thất bại toàn bộ, dù Order, Consumer, Kitchen vẫn chạy.`}]},
      {fix:true, t:"Cách 1 · saga qua tin bất đồng bộ", view: down, beats:[
        {n:{A:{tone:"amber", dash:true}, O:{tone:"green"}}, pk:[["O", "K", "", "green", 0]], tg:[["A", "tin chờ trong hàng", "amber", 0]],
         cap:`Mỗi dịch vụ commit giao dịch cục bộ rồi gửi tin. Accounting quay lại thì xử lý tin đang chờ, saga đi tiếp (15.2). Cái giá: mất cô lập, phải viết bước bù.`}]},
      {fail:true, t:"Lỗi 2 · điều phối sập, khoá kẹt", view: pc, beats:[
        {msg:[[2, 1.8, 0, 2.6, "chuẩn bị", "accent"]], ev:[[2, 4, "sập", "red", 0, 0]],
         cap:`Kitchen đã hứa và giữ khoá phiếu. Bộ điều phối sập trước khi gửi kết cục.`},
        {msg:[[1, 5.4, 0, 6.2, "sửa phiếu", "red"]],
         cap:`Đơn khác cần phiếu đó phải chờ tới khi điều phối hồi phục, có khi cần người can thiệp (DDIA Ch.9).`}]},
      {fix:true, t:"Cách 2 · giao dịch cục bộ, tin sau", view: pc2, beats:[
        {msg:[[0, 1.8, 2, 2.6, "tạo phiếu", "accent"]], ev:[[2, 4, "commit cục bộ", "green", 0, 0]],
         cap:`Kitchen tự commit ngay và trả lời qua tin nhắn; không ai giữ khoá chờ bên khác.`},
        {msg:[[1, 5.4, 2, 6.2, "sửa phiếu", "green"]],
         cap:`Để không mất tin giữa lúc commit và lúc gửi, dùng transactional outbox (15.3). Cái giá: dữ liệu giữa các dịch vụ chỉ nhất quán sau một lúc.`}]},
    ]});
};

/* =====================================================================
   15.2 Saga
   ===================================================================== */
const sceneSaga = () => {
  const orc = V3("seq", {lanes:[["Kitchen"], ["Accounting"], ["Saga (Order)"]], T:10, X0:120, gap:92});
  const cho = V3("graph", {nodes:{O:[90, 80, "Order", 30], B:[250, 160, "môi giới", 34], K:[410, 80, "Kitchen", 30], A:[410, 250, "Accounting", 30]}, edges:[["O", "B"], ["B", "K"], ["K", "B"], ["B", "A"]], directed: true});
  const tbl = V3("grid", {rows:["1 tạo đơn", "3 tạo phiếu", "4 giữ tiền", "6 duyệt đơn"], cols:["bù bằng", "loại"], X0:200, cw:100, ch:32, gy:8, Y0:115, size:13});
  return mix3({
    idleTitle:"Chuỗi giao dịch cục bộ", tick: 3000,
    idle:"Saga là chuỗi giao dịch cục bộ nối nhau bằng tin nhắn. Mỗi bước commit ngay trong dịch vụ của nó; nếu một bước sau thất bại, các bước trước được hoàn tác bằng giao dịch bù.",
    acts:[
      {t:"Điều phối tập trung (orchestration)", view: orc, beats:[
        {msg:[[2, 1.8, 0, 2.6, "tạo phiếu", "accent"], [0, 3.6, 2, 4.4, "", "green"]],
         cap:`Lớp CreateOrderSaga gửi lệnh tới từng bên và đọc trả lời. Saga là một máy trạng thái lưu trong CSDL của Order Service.`},
        {msg:[[2, 6.4, 1, 7.2, "giữ tiền", "accent"], [1, 8.4, 2, 9.2, "", "green"]],
         cap:`Đọc trả lời xong, saga quyết định bước kế. Logic nằm một chỗ, dễ hiểu, không phụ thuộc vòng.`}]},
      {t:"Phối hợp theo sự kiện (choreography)", view: cho, beats:[
        {pk:[["O", "B", "", "accent", 0], ["B", "K", "", "accent", 1]],
         cap:`Không ai chỉ huy. Order phát OrderCreated; Kitchen nghe thấy, tạo phiếu và phát TicketCreated.`},
        {pk:[["K", "B", "", "violet", 0], ["B", "A", "", "violet", 1]],
         cap:`Accounting nghe TicketCreated thì giữ tiền. Đơn giản, ít ràng buộc; nhưng logic saga rải khắp các dịch vụ và dễ thành phụ thuộc vòng. Mỗi sự kiện mang orderId làm mã tương quan.`}]},
      {t:"Bù được, điểm quyết, thử lại được", view: tbl, beats:[
        {c:{"0,0":["huỷ", "accent"], "1,0":["huỷ", "accent"], "2,0":["không", "violet"], "3,0":["không", "green"]},
         cap:`Mỗi bước có thể hoàn tác phải có giao dịch bù. Bước chỉ đọc hay bước cuối thì không cần.`},
        {c:{"0,1":["bù", "accent"], "1,1":["bù", "accent"], "2,1":["pivot", "violet"], "3,1":["thử lại", "green"]}, cp:1,
         cap:`"bù" là bước bù được; giữ tiền là bước pivot (điểm quyết): qua được nó thì saga chắc chắn đi tới cùng, các bước sau chỉ việc thử lại tới khi xong.`}]},
    ]});
};

const sceneSagaFail = () => {
  const comp = V3("seq", {lanes:[["Kitchen"], ["Accounting"], ["Saga (Order)"]], T:10, X0:120, gap:92});
  const lost = V3("grid", {rows:["saga tạo đơn", "saga huỷ đơn", "trạng thái"], cols:["bước 1", "bước 2", "bước 3"], X0:190, cw:84, ch:32, gy:8, Y0:120, size:13});
  const dirty = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ hạn mức còn", xt:[], yt:[]});
  return mix3({
    idleTitle:"Saga không có chữ I của ACID", tick: 3100,
    idle:"Bước trước đã commit thì không \"rollback\" được nữa, và thay đổi của một saga hiện ra cho saga khác ngay khi từng bước commit. Richardson gọi saga là ACD và liệt kê các biện pháp đối phó.",
    acts:[
      {fail:true, t:"Lỗi 1 · bước 4 hỏng, 1 đến 3 đã xong", view: comp, beats:[
        {msg:[[2, 1.8, 0, 2.6, "tạo phiếu", "accent"], [2, 3.8, 1, 4.6, "giữ tiền", "accent"], [1, 5.8, 2, 6.6, "thẻ bị từ chối", "red"]],
         cap:`Thẻ bị từ chối ở bước 4. Đơn đang chờ duyệt và phiếu bếp đã tồn tại, mỗi cái đã commit trong CSDL riêng.`}]},
      {fix:true, t:"Cách 1 · bù ngược thứ tự", view: comp, beats:[
        {msg:[[2, 1.8, 0, 2.6, "huỷ phiếu", "green"]], ev:[[2, 4, "huỷ đơn", "green", 0, 0]],
         cap:`Saga chạy Cn tới C1: rejectTicket() rồi rejectOrder(). Cái giá: phải viết và kiểm thử bù cho từng bước; người dùng có thể đã thấy trạng thái tạm.`}]},
      {fail:true, t:"Lỗi 2 · mất cập nhật giữa hai saga", view: lost, beats:[
        {c:{"0,0":["tạo", "accent"], "2,0":["chờ", "accent"], "1,1":["huỷ", "violet"], "2,1":["huỷ", "violet"]},
         cap:`Saga tạo đơn tạo đơn ở bước 1. Trong lúc nó chạy, saga huỷ đơn huỷ chính đơn đó.`},
        {c:{"0,2":["duyệt", "red"], "2,2":["duyệt", "red"]}, cp:1,
         cap:`Bước cuối của saga tạo đơn duyệt đơn, đè lên lệnh huỷ. Khách huỷ rồi mà đơn vẫn được làm.`}]},
      {fix:true, t:"Cách 2 · khoá ngữ nghĩa *_PENDING", view: lost, beats:[
        {c:{"0,0":["tạo", "accent"], "2,0":["chờ", "amber"], "1,1":["đợi", "green"], "2,1":["chờ", "amber"], "0,2":["duyệt", "green"], "2,2":["duyệt", "green"]},
         cap:`Đơn ở trạng thái APPROVAL_PENDING báo cho saga khác rằng đang có saga sửa nó; saga huỷ phải chờ hoặc thất bại. Hoặc đọc lại giá trị trước khi ghi (reread value). Cái giá: xử lý khoá, có thể bế tắc.`}]},
      {fail:true, t:"Lỗi 3 · đọc dữ liệu saga chưa xong", view: dirty, beats:[
        {ln:{a:[[[0, 3], [3, 3], [4, 8]], "accent", "", "", 1]},
         cap:`Saga huỷ đơn tăng hạn mức tín dụng ngay ở bước đầu.`},
        {ln:{b:[[[4, 8], [6, 1]], "red", "", "", 1]}, pt:{p:[6, 1, "vượt hạn mức", "red"]},
         cap:`Một saga đặt đơn khác đọc hạn mức đó và tiêu. Rồi bước huỷ giao hàng của saga đầu thất bại, saga đầu bù lại: khách đã đặt vượt hạn mức.`}]},
      {fix:true, t:"Cách 3 · dời bước rủi ro về sau", view: dirty, beats:[
        {ln:{a:[[[0, 3], [7, 3], [8, 8], [10, 8]], "green", "", "", 1]},
         cap:`Góc nhìn bi quan (pessimistic view): sắp lại saga để việc tăng hạn mức là bước thử lại sau cùng, khi chắc chắn không còn bù. Hoặc cập nhật giao hoán (cộng, trừ). Cái giá: phải thiết kế lại thứ tự bước.`}]},
    ]});
};

/* =====================================================================
   15.3 Transactional outbox
   ===================================================================== */
const OBX = {S:[90, 150, "dịch vụ", 30], D:[250, 150, "CSDL+outbox", 34], R:[410, 60, "relay", 30], B:[410, 250, "môi giới", 30]};
const sceneOutbox = () => {
  const arch = V3("graph", {nodes: OBX, edges:[["S", "D"], ["D", "R"], ["R", "B"]], directed: true});
  const poll = V3("seq", {lanes:[["Môi giới"], ["CSDL"], ["Relay"]], T:10, X0:110, gap:92});
  const cmp = V3("grid", {rows:["quét bảng", "đọc log CSDL"], cols:["cách làm", "cái giá"], X0:190, cw:110, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Ghi CSDL và gửi tin cùng lúc", tick: 3000,
    idle:"Mỗi bước saga cập nhật CSDL rồi gửi tin. Hai việc phải cùng xảy ra hoặc cùng không, mà CSDL và môi giới không chung một giao dịch.",
    acts:[
      {t:"Tin nhắn là một dòng trong CSDL", view: arch, beats:[
        {pk:[["S", "D", "", "accent", 0]], n:{D:{tone:"violet"}},
         cap:`Dịch vụ cập nhật bảng ORDERS và chèn tin vào bảng OUTBOX trong cùng một giao dịch ACID cục bộ.`},
        {pk:[["D", "R", "", "violet", 0], ["R", "B", "", "green", 1]],
         cap:`Một relay đọc OUTBOX và đẩy tin lên môi giới. OUTBOX đóng vai hàng đợi tạm.`}]},
      {t:"Polling publisher", view: poll, beats:[
        {msg:[[2, 1.8, 1, 2.6, "SELECT", "accent"], [1, 3.6, 2, 4.4, "3 tin", "accent"]],
         cap:`Relay định kỳ truy vấn các tin chưa gửi, theo thứ tự.`},
        {msg:[[2, 5.6, 0, 7.2, "gửi", "green"], [2, 8, 1, 8.8, "xoá", "violet"]],
         cap:`Gửi lên môi giới rồi xoá hay đánh dấu đã gửi. Đơn giản, chạy với mọi CSDL SQL.`}]},
      {t:"Quét bảng hay đọc log CSDL", view: cmp, beats:[
        {c:{"0,0":["SELECT", "accent"], "1,0":["binlog", "violet"]},
         cap:`Transaction log tailing: đọc nhật ký giao dịch của CSDL (binlog MySQL, WAL Postgres), mỗi dòng chèn vào OUTBOX thành một tin. Debezium, Databus, DynamoDB Streams làm việc này.`},
        {c:{"0,1":["tốn tải", "amber"], "1,1":["khó làm", "amber"]}, cp:1,
         cap:`Quét bảng tốn tải khi truy vấn dày; đọc log nhẹ và nhanh nhưng phức tạp và gắn với từng loại CSDL.`}]},
    ]});
};

const sceneOutboxFail = () => {
  const lost = V3("seq", {lanes:[["Môi giới"], ["CSDL"], ["Dịch vụ"]], T:10, X0:110, gap:92});
  const dup = V3("grid", {rows:["tin m42", "PROCESSED"], cols:["lần 1", "lần 2"], X0:200, cw:100, ch:34, gy:14, Y0:140, size:13});
  const gap = V3("grid", {rows:["GD A", "GD B", "relay thấy"], cols:["t1", "t2", "t3"], X0:180, cw:92, ch:32, gy:8, Y0:120, size:13});
  return mix3({
    idleTitle:"Mất tin, trùng tin, sót tin", tick: 3100,
    idle:"Ba kiểu hỏng quanh việc gửi tin từ một dịch vụ có CSDL: sập giữa hai việc, relay gửi lại, và relay bỏ sót do thứ tự commit.",
    acts:[
      {fail:true, t:"Lỗi 1 · commit xong thì sập", view: lost, beats:[
        {msg:[[2, 1.8, 1, 2.6, "commit đơn", "accent"]], ev:[[2, 4, "sập", "red", 0, 0]],
         cap:`Dịch vụ ghi đơn vào CSDL rồi sập trước khi gửi OrderCreated. Saga không bao giờ đi tiếp; đơn treo mãi.`}]},
      {fix:true, t:"Cách 1 · tin vào OUTBOX chung GD", view: lost, beats:[
        {msg:[[2, 1.8, 1, 2.6, "đơn + tin", "green"]], ev:[[2, 4, "sập", "red", 0, 0]],
         cap:`Tin nằm trong cùng giao dịch với đơn: có đơn là có tin.`},
        {msg:[[1, 5.6, 0, 6.4, "relay gửi", "green"]],
         cap:`Relay gửi sau, kể cả khi dịch vụ chưa dậy. Cái giá: thêm relay phải vận hành; tin đi trễ hơn một chút.`}]},
      {fail:true, t:"Lỗi 2 · relay gửi rồi sập", view: dup, beats:[
        {c:{"0,0":["-100", "accent"], "0,1":["-100", "red"]},
         cap:`Relay gửi m42, sập trước khi xoá khỏi OUTBOX; dậy lại gửi lần nữa. Bên nhận trừ tiền hai lần.`}]},
      {fix:true, t:"Cách 2 · bên nhận nhớ mã tin", view: dup, beats:[
        {c:{"0,0":["-100", "accent"], "0,1":["bỏ", "green"], "1,0":["+m42", "violet"], "1,1":["có m42", "green"]},
         cap:`Ghi mã tin vào bảng PROCESSED_MESSAGES trong cùng giao dịch với việc xử lý; gặp lại thì bỏ. Hoặc làm logic idempotent (huỷ một đơn đã huỷ không đổi gì). Cái giá: bảng mã tin lớn dần.`}]},
      {fail:true, t:"Lỗi 3 · relay bỏ sót tin commit muộn", view: gap, beats:[
        {c:{"0,0":["#1010", "accent"], "1,1":["#1020", "violet"], "1,2":["commit", "violet"], "2,2":["1020", "accent"]},
         cap:`Giao dịch (GD) A chèn tin #1010 nhưng chưa commit; GD B chèn #1020 và commit trước. Relay quét theo id, thấy 1020, nhớ "đã tới 1020".`},
        {c:{"0,2":["commit", "red"]}, cp:1,
         cap:`A commit sau: #1010 hiện ra nhưng nằm dưới mốc relay đã nhớ, bị bỏ sót mãi (MSP tr.225).`}]},
      {fix:true, t:"Cách 3 · cờ đã gửi hoặc đọc log", view: gap, beats:[
        {c:{"0,0":["#1010", "accent"], "1,1":["#1020", "violet"], "1,2":["commit", "violet"], "0,2":["commit", "green"], "2,2":["cờ = 0", "green"]},
         cap:`Quét theo cột PUBLISHED = 0 thay vì theo id lớn nhất, đánh dấu sau khi gửi; hoặc đọc nhật ký giao dịch theo thứ tự commit. Cái giá: thêm cột và chỉ mục, hoặc phải dựng bộ đọc log.`}]},
    ]});
};
/* =====================================================================
   15.4 Event sourcing
   ===================================================================== */
const sceneES = () => {
  const tbl = V3("grid", {rows:["#102", "#103", "#104"], cols:["sự kiện", "đơn"], X0:200, cw:100, ch:34, gy:10, Y0:130, size:13});
  const fold = V3("chart", {x:[0, 10], y:[0, 10], xl:"sự kiện →", yl:"↑ số dư", xt:[[2, "nạp"], [5, "rút"], [8, "nạp"]], yt:[]});
  const snap = V3("graph", {nodes:{S:[90, 150, "ảnh chụp N", 34], E1:[250, 80, "N+1", 26], E2:[250, 230, "N+2", 26], A:[410, 150, "trạng thái", 34]}, edges:[["S", "A"], ["E1", "A"], ["E2", "A"]], directed: true});
  return mix3({
    idleTitle:"Lưu sự kiện thay cho trạng thái", tick: 3000,
    idle:"Richardson (MSP Ch.6): thay vì lưu đơn hàng thành một dòng trong bảng ORDERS, lưu chuỗi sự kiện đã xảy ra với nó vào bảng EVENTS. Trạng thái hiện tại là kết quả của việc áp lần lượt các sự kiện.",
    acts:[
      {t:"Bảng EVENTS của đơn 101", view: tbl, beats:[
        {c:{"0,0":["Created", "accent"], "0,1":["101", "accent"]},
         cap:`Mỗi dòng là một sự kiện miền: id, loại, loại thực thể, id thực thể, dữ liệu JSON.`},
        {c:{"1,0":["Approved", "violet"], "1,1":["101", "violet"], "2,0":["Shipped", "green"], "2,1":["101", "green"]}, cp:1,
         cap:`Cập nhật là chèn thêm sự kiện, không sửa dòng cũ. Có sẵn lịch sử và nhật ký kiểm toán; lưu sự kiện cũng là phát sự kiện, nên không cần outbox riêng.`}]},
      {t:"Dựng trạng thái bằng cách phát lại", view: fold, beats:[
        {ln:{a:[[[0, 0], [2, 6]], "accent", "", "", 1]},
         cap:`Tải các sự kiện của tài khoản, áp từng cái bằng apply().`},
        {ln:{b:[[[2, 6], [5, 2], [8, 7]], "accent", "", "", 1]}, pt:{p:[8, 7, "số dư hiện tại", "green"]},
         cap:`Cuối chuỗi là trạng thái hiện tại. Muốn biết số dư hôm qua thì dừng phát lại ở đó: một cỗ máy thời gian.`}]},
      {t:"Ảnh chụp để tải nhanh", view: snap, beats:[
        {pk:[["S", "A", "", "violet", 0]], n:{S:{tone:"violet"}},
         cap:`Thực thể sống lâu có hàng nghìn sự kiện. Định kỳ lưu ảnh chụp trạng thái ở phiên bản N.`},
        {pk:[["E1", "A", "", "accent", 0], ["E2", "A", "", "accent", 0]],
         cap:`Khi tải: dựng từ ảnh chụp rồi chỉ áp các sự kiện sau N.`}]},
    ]});
};

const sceneESFail = () => {
  const slow = V3("chart", {x:[0, 10], y:[0, 10], xl:"số sự kiện →", yl:"↑ thời gian tải", xt:[], yt:[]});
  const cc = V3("seq", {lanes:[["Yêu cầu A"], ["Kho sự kiện"], ["Yêu cầu B"]], T:10, X0:110, gap:92});
  const evo = V3("grid", {rows:["sự kiện cũ", "code mới đọc"], cols:["tên trường"], X0:240, cw:150, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Chậm, ghi đè, sự kiện cũ hỏng", tick: 3100,
    idle:"Ba cái giá của việc lưu sự kiện mãi mãi, và cách MSP xử lý từng cái.",
    acts:[
      {fail:true, t:"Lỗi 1 · tải thực thể ngày càng chậm", view: slow, beats:[
        {ln:{a:[[[0, 0.5], [10, 9]], "red", "", "", 1]},
         cap:`Mỗi lần tải phải phát lại toàn bộ lịch sử. Tài khoản mở mười năm có hàng chục nghìn sự kiện.`}]},
      {fix:true, t:"Cách 1 · ảnh chụp định kỳ", view: slow, beats:[
        {ln:{a:[[[0, 0.5], [2.5, 2.5], [2.6, 0.7], [5, 2.5], [5.1, 0.7], [7.5, 2.5], [7.6, 0.7], [10, 2.5]], "green", "", "", 1]},
         cap:`Thời gian tải chỉ phụ thuộc số sự kiện từ ảnh chụp gần nhất. Cái giá: lưu ảnh chụp tốn chỗ; đổi cấu trúc thực thể thì ảnh chụp cũ phải chuyển đổi.`}]},
      {fail:true, t:"Lỗi 2 · hai yêu cầu cùng sửa một đơn", view: cc, beats:[
        {msg:[[1, 1.8, 0, 2.6, "v7", "accent"], [1, 3.4, 2, 4.2, "v7", "accent"]],
         cap:`A và B cùng tải đơn ở phiên bản 7.`},
        {msg:[[0, 5.4, 1, 6.2, "Revised", "accent"], [2, 7.4, 1, 8.2, "Cancelled", "red"]],
         cap:`Cả hai ghi sự kiện, quyết định dựa trên trạng thái cũ: đơn vừa được sửa vừa bị huỷ.`}]},
      {fix:true, t:"Cách 2 · khoá lạc quan", view: cc, beats:[
        {msg:[[0, 1.8, 1, 2.6, "nếu v7", "green"], [2, 3.8, 1, 4.6, "nếu v7", "red"]], ev:[[2, 6, "lỗi: đã v8", "amber", 0, 0]],
         cap:`Ghi kèm phiên bản đã đọc; kho chỉ nhận nếu phiên bản còn đúng. B nhận lỗi xung đột, tải lại và thử lại. Cái giá: yêu cầu bị từ chối phải tự thử lại.`}]},
      {fail:true, t:"Lỗi 3 · đổi tên trường, đọc lỗi", view: evo, beats:[
        {c:{"0,0":["total", "accent"], "1,0":["lỗi đọc", "red"]},
         cap:`Sự kiện lưu mãi, mà lược đồ thay đổi theo thời gian. Đổi tên trường là thay đổi không tương thích: code mới không đọc được sự kiện năm ngoái.`}]},
      {fix:true, t:"Cách 3 · upcast khi tải", view: evo, beats:[
        {c:{"0,0":["total", "accent"], "1,0":["upcast", "green"]},
         cap:`Thêm trường là tương thích. Thay đổi không tương thích thì viết bộ upcast chuyển sự kiện phiên bản cũ sang mới lúc tải, giống migration lược đồ. Cái giá: giữ bộ upcast cho mọi phiên bản cũ.`}]},
    ]});
};

/* =====================================================================
   15.5 CQRS và API composition
   ===================================================================== */
const CMP = {Q:[250, 60, "API composer", 34], O:[70, 240, "Order", 26], K:[190, 260, "Kitchen", 26], D:[310, 260, "Delivery", 26], A:[430, 240, "Accounting", 26]};
const sceneQ = () => {
  const comp = V3("graph", {nodes: CMP, edges:[["Q", "O"], ["Q", "K"], ["Q", "D"], ["Q", "A"]], directed: true});
  const cqrs = V3("graph", {nodes:{C:[90, 80, "bên lệnh", 30], B:[250, 160, "sự kiện", 30], V:[410, 80, "view", 30], U:[410, 250, "truy vấn", 28]}, edges:[["C", "B"], ["B", "V"], ["U", "V"]], directed: true});
  const av = V3("chart", {x:[0, 10], y:[96, 100], xl:"", yl:"↑ sẵn sàng (%)", xt:[[2.5, "1 dịch vụ"], [7.5, "ghép 5"]], yt:[[97, "97"], [99, "99"]]});
  return mix3({
    idleTitle:"Truy vấn khi dữ liệu nằm rải rác", tick: 3000,
    idle:"Mỗi dịch vụ giữ dữ liệu của nó, nên trang trạng thái đơn hàng cần dữ liệu của bốn dịch vụ. Richardson đưa ra hai cách: ghép API, hoặc dựng view riêng bằng CQRS.",
    acts:[
      {t:"Ghép API: gọi song song rồi gộp", view: comp, beats:[
        {pk:[["Q", "O", "", "accent", 0], ["Q", "K", "", "accent", 0], ["Q", "D", "", "accent", 0], ["Q", "A", "", "accent", 0]],
         cap:`API composer (trong khách, trong API gateway, hay một dịch vụ riêng) gọi bốn dịch vụ cùng lúc theo orderId.`},
        {n:{Q:{tone:"green"}},
         cap:`Gộp kết quả rồi trả về. Đơn giản, hợp với truy vấn theo khoá chính.`}]},
      {t:"CQRS: view riêng cho truy vấn", view: cqrs, beats:[
        {pk:[["C", "B", "", "accent", 0], ["B", "V", "", "violet", 1]],
         cap:`Bên lệnh cập nhật dữ liệu và phát sự kiện. Một dịch vụ truy vấn nghe sự kiện và cập nhật CSDL view của nó, gần thời gian thực.`},
        {pk:[["U", "V", "", "green", 0]],
         cap:`Truy vấn đọc view, có thể dùng loại CSDL hợp nhất cho truy vấn đó (tìm kiếm văn bản, địa lý). Cũng là cách duy nhất để truy vấn khi dùng event sourcing.`}]},
      {t:"Ghép càng nhiều, sẵn sàng càng thấp", view: av, beats:[
        {bar:{a:[2.5, 99.5, "accent", "99.5", 60]},
         cap:`Một dịch vụ sẵn sàng 99,5%.`},
        {bar:{b:[7.5, 97.5, "red", "97.5", 60]},
         cap:`findOrder() gồm composer và bốn dịch vụ: 99,5% mũ 5, khoảng 97,5%. Có thể trả dữ liệu cache hoặc thiếu một phần khi một dịch vụ lỗi.`}]},
    ]});
};

const sceneQFail = () => {
  const join = V3("chart", {x:[0, 10], y:[0, 10], xl:"số đơn trong kết quả →", yl:"↑ thời gian truy vấn", xt:[], yt:[]});
  const lag = V3("seq", {lanes:[["Bên lệnh"], ["View"], ["Người dùng"]], T:10, X0:110, gap:92});
  const dup = V3("grid", {rows:["sự kiện e9", "view: tổng"], cols:["lần 1", "lần 2"], X0:200, cw:100, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Join trong RAM, view trễ, đếm trùng", tick: 3100,
    idle:"Ghép API không làm được mọi truy vấn, còn CQRS có cái giá riêng: độ trễ của view và việc cập nhật view phải chịu được sự kiện trùng.",
    acts:[
      {fail:true, t:"Lỗi 1 · lọc qua nhiều dịch vụ", view: join, beats:[
        {ln:{a:[[[0, 0.5], [10, 9.5]], "red", "", "", 1]},
         cap:`"Đơn của khách X, đã giao, có món Y": composer phải kéo hết đơn từ dịch vụ này, hết giao hàng từ dịch vụ kia, rồi join trong bộ nhớ. Dữ liệu lớn thì chậm và tốn.`}]},
      {fix:true, t:"Cách 1 · view CQRS cho truy vấn đó", view: join, beats:[
        {ln:{a:[[[0, 0.5], [10, 9.5]], "red", "", "", 1], b:[[[0, 0.3], [10, 1.2]], "green", "view", "", 1]},
         cap:`View đã join sẵn, có chỉ mục cho đúng truy vấn. Cái giá: thêm dịch vụ và CSDL phải vận hành; Richardson khuyên chỉ dùng CQRS khi ghép API không đủ.`}]},
      {fail:true, t:"Lỗi 2 · vừa tạo xong, xem không thấy", view: lag, beats:[
        {msg:[[2, 1.8, 0, 2.6, "tạo đơn", "accent"], [2, 3.6, 1, 4.4, "xem", "accent"]],
         cap:`Người dùng tạo đơn rồi mở danh sách ngay.`},
        {msg:[[0, 5.6, 1, 6.4, "sự kiện", "violet"]], ev:[[2, 5, "không thấy đơn", "red", 0, 0]],
         cap:`View chưa nhận sự kiện: danh sách thiếu đơn vừa tạo. Độ trễ nhân bản giữa bên lệnh và view.`}]},
      {fix:true, t:"Cách 2 · trả phiên bản, chờ view", view: lag, beats:[
        {msg:[[2, 1.8, 0, 2.6, "tạo đơn", "accent"], [0, 3.6, 2, 4.4, "v12", "green"], [0, 5.6, 1, 6.4, "sự kiện", "violet"]], ev:[[2, 7.6, "xem từ v12", "green", 0, 0]],
         cap:`Lệnh trả về phiên bản; khách hỏi view tới khi view đạt phiên bản đó. Hoặc giao diện tự cập nhật mô hình cục bộ từ kết quả lệnh. Cái giá: khách phải biết phiên bản, hoặc lặp lại logic phía máy chủ.`}]},
      {fail:true, t:"Lỗi 3 · giao lại, view đếm trùng", view: dup, beats:[
        {c:{"0,0":["+1 đơn", "accent"], "0,1":["+1 đơn", "red"], "1,1":["2 (sai)", "red"]},
         cap:`Môi giới giao lại e9. Hàm cập nhật view cộng dồn nên đếm hai lần.`}]},
      {fix:true, t:"Cách 3 · view nhớ sự kiện đã áp", view: dup, beats:[
        {c:{"0,0":["+1 đơn", "accent"], "0,1":["bỏ", "green"], "1,0":["1 (e9)", "green"], "1,1":["1", "green"]},
         cap:`Lưu mã sự kiện đã áp ngay trong dòng của view (hữu ích với NoSQL không có giao dịch hai bảng), hoặc ghi giá trị tuyệt đối. Cái giá: dòng view mang thêm dữ liệu theo dõi.`}]},
    ]});
};

/* =====================================================================
   15.6 API gateway
   ===================================================================== */
const GWN = {W:[70, 60, "web", 26], M:[70, 160, "di động", 26], T:[70, 260, "bên thứ 3", 26], G:[250, 160, "gateway", 34], S1:[430, 80, "Order", 26], S2:[430, 240, "Delivery", 26]};
const sceneGW = () => {
  const gw = V3("graph", {nodes: GWN, edges:[["W", "G"], ["M", "G"], ["T", "G"], ["G", "S1"], ["G", "S2"]], directed: true});
  const edge = V3("grid", {rows:["xác thực", "phân quyền", "giới hạn tốc", "cache"], cols:["ở gateway"], X0:240, cw:150, ch:32, gy:8, Y0:115, size:13});
  const bff = V3("graph", {nodes:{W:[70, 80, "web", 26], M:[70, 240, "di động", 26], GW:[250, 80, "BFF web", 30], GM:[250, 240, "BFF di động", 30], S:[430, 160, "dịch vụ", 30]}, edges:[["W", "GW"], ["M", "GM"], ["GW", "S"], ["GM", "S"]], directed: true});
  return mix3({
    idleTitle:"Một cửa vào cho khách bên ngoài", tick: 3000,
    idle:"Khách bên ngoài không nên gọi thẳng từng dịch vụ. Richardson (MSP Ch.8): API gateway là cửa vào duy nhất, lo định tuyến, ghép API và dịch giao thức.",
    acts:[
      {t:"Định tuyến và ghép", view: gw, beats:[
        {pk:[["W", "G", "", "accent", 0], ["G", "S1", "", "accent", 1]],
         cap:`Yêu cầu đơn giản được định tuyến theo phương thức và đường dẫn HTTP tới một dịch vụ.`},
        {pk:[["M", "G", "", "violet", 0], ["G", "S1", "", "violet", 1], ["G", "S2", "", "violet", 1]],
         cap:`Yêu cầu của app di động được ghép từ nhiều dịch vụ trong một lượt, giảm số vòng qua mạng di động chậm. Gateway có thể dịch REST bên ngoài sang gRPC bên trong.`}]},
      {t:"Chức năng ở rìa", view: edge, beats:[
        {c:{"0,0":["ai gọi", "accent"], "1,0":["quyền", "accent"]},
         cap:`Xác thực và phân quyền làm một lần ở rìa thay vì ở mọi dịch vụ.`},
        {c:{"2,0":["chặn tải", "violet"], "3,0":["giảm tải", "green"]}, cp:1,
         cap:`Giới hạn số yêu cầu mỗi giây, cache phản hồi, ghi số đo và nhật ký truy cập.`}]},
      {t:"Backends for frontends", view: bff, beats:[
        {pk:[["W", "GW", "", "accent", 0], ["M", "GM", "", "violet", 0]],
         cap:`Mỗi loại khách có gateway riêng, do chính đội làm khách đó sở hữu (mẫu của SoundCloud).`},
        {pk:[["GW", "S", "", "accent", 0], ["GM", "S", "", "violet", 0]],
         cap:`Các API tách biệt nhau nên một API lỗi không kéo API khác, và mỗi cái mở rộng riêng.`}]},
    ]});
};

const sceneGWFail = () => {
  const thr = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ luồng đang chờ", xt:[], yt:[]});
  const one = V3("graph", {nodes:{L:[90, 160, "cân bằng tải", 32], G1:[250, 70, "gateway 1", 30], G2:[250, 250, "gateway 2", 30], S:[410, 160, "dịch vụ", 30]}, edges:[["L", "G1"], ["L", "G2"], ["G1", "S"], ["G2", "S"]], directed: true});
  const team = V3("grid", {rows:["một đội gateway", "BFF theo đội"], cols:["đổi API mất"], X0:240, cw:150, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Cửa vào thành nút cổ chai", tick: 3100,
    idle:"Gateway là thành phần mọi yêu cầu bên ngoài đi qua, nên nó gánh ba rủi ro: bị một dịch vụ chậm kéo sập, tự nó sập, và thành nút cổ chai cho các đội phát triển.",
    acts:[
      {fail:true, t:"Lỗi 1 · dịch vụ chậm làm cạn luồng", view: thr, beats:[
        {hl:{m:[8, "hết luồng", "red"]}, ln:{a:[[[0, 1], [3, 1], [6, 8], [8, 8]], "red", "", "", 1]},
         cap:`Delivery trả lời rất chậm. Mỗi yêu cầu giữ một luồng gateway; luồng cạn thì mọi yêu cầu khác cũng hỏng.`}]},
      {fix:true, t:"Cách 1 · hết giờ và cầu dao", view: thr, beats:[
        {hl:{m:[8, "hết luồng", "red"]}, ln:{a:[[[0, 1], [3, 1], [4, 3], [5, 1], [8, 1]], "green", "", "", 1]},
         cap:`Hết giờ cho mỗi lời gọi và cầu dao (circuit breaker, mục 2.8): lỗi vượt ngưỡng thì ngắt, trả lỗi nhanh hoặc dữ liệu dự phòng. Cái giá: một phần trang thiếu dữ liệu.`}]},
      {fail:true, t:"Lỗi 2 · một gateway, một điểm hỏng", view: one, beats:[
        {n:{G1:{tone:"red", dash:true}, G2:{tone:"red", dash:true}}, e:{"G1-S":{tone:"red", cut:true}, "G2-S":{tone:"red", cut:true}},
         cap:`Chạy một bản gateway: nó sập là toàn bộ ứng dụng không vào được.`}]},
      {fix:true, t:"Cách 2 · nhiều bản sau cân bằng tải", view: one, beats:[
        {n:{G1:{tone:"red", dash:true}, G2:{tone:"green"}}, e:{"G1-S":{tone:"red", cut:true}}, pk:[["L", "G2", "", "green", 0], ["G2", "S", "", "green", 1]],
         cap:`Gateway không giữ trạng thái, chạy nhiều bản sau bộ cân bằng tải; một bản chết thì các bản khác nhận. Cái giá: thêm một thành phần sẵn sàng cao phải vận hành.`}]},
      {fail:true, t:"Lỗi 3 · mọi đội chờ đội gateway", view: team, beats:[
        {c:{"0,0":["phải chờ", "red"]},
         cap:`Đội app di động muốn thêm một trường vào API phải nhờ đội gateway sửa và triển khai.`}]},
      {fix:true, t:"Cách 3 · mỗi đội sở hữu BFF của mình", view: team, beats:[
        {c:{"0,0":["phải chờ", "red"], "1,0":["tự làm", "green"]},
         cap:`Đội nào sở hữu khách thì sở hữu luôn module API hoặc gateway riêng của khách đó. Cái giá: lặp lại một phần logic chung giữa các BFF.`}]},
    ]});
};
/* =====================================================================
   Ôn tập
   ===================================================================== */
function quizHTML(el){
  const Q = [
    ["Vì sao Richardson không dùng 2PC cho createOrder() trải qua bốn dịch vụ?", ["Vì 2PC chậm hơn REST", "Vì mọi bên phải sống mới commit được, sẵn sàng bằng tích các bên, và nhiều CSDL, môi giới không hỗ trợ XA", "Vì 2PC không giữ thứ tự"], 1, "MSP tr.143 đến 144."],
    ["Hai dịch vụ cùng sẵn sàng 99,5% tham gia một giao dịch phân tán. Sẵn sàng của giao dịch khoảng bao nhiêu?", ["99,5%", "99%", "99,9%"], 1, "Tích của hai: 0,995 × 0,995 ≈ 0,99."],
    ["Bước 4 của saga thất bại. Saga làm gì?", ["Rollback cả bốn bước bằng giao dịch CSDL", "Chạy giao dịch bù C3, C2, C1 theo thứ tự ngược", "Bỏ qua và chạy bước 5"], 1, "MSP tr.146: T1 … Tn, Cn … C1."],
    ["Khác biệt chính giữa saga điều phối tập trung và saga theo sự kiện?", ["Điều phối tập trung không dùng tin nhắn", "Điều phối tập trung đặt logic saga ở một lớp gửi lệnh; theo sự kiện thì các bên tự nghe sự kiện của nhau", "Không khác gì"], 1, "MSP tr.148 đến 155."],
    ["Bước pivot của saga là gì?", ["Bước đầu tiên", "Bước quyết định đi hay không: qua nó thì saga chắc chắn chạy tới cùng", "Bước bù"], 1, "MSP tr.159: compensatable, pivot, retriable."],
    ["Saga huỷ đơn huỷ một đơn trong lúc saga tạo đơn chưa xong, rồi saga tạo đơn duyệt đơn. Đây là bất thường gì và chặn bằng gì?", ["Đọc bẩn; dùng cache", "Mất cập nhật; khoá ngữ nghĩa bằng trạng thái *_PENDING hoặc đọc lại giá trị", "Chia não; dùng epoch"], 1, "MSP tr.157 đến 161."],
    ["Dịch vụ commit đơn rồi sập trước khi gửi sự kiện. Mẫu nào chặn được?", ["Gửi sự kiện trước rồi mới commit", "Transactional outbox: ghi tin vào bảng OUTBOX trong cùng giao dịch", "Tăng số lần thử lại"], 1, "MSP tr.127 đến 128."],
    ["Relay quét OUTBOX theo id lớn nhất đã gửi. Vì sao có thể bỏ sót tin?", ["Vì id không tăng", "Vì giao dịch có id nhỏ hơn có thể commit sau, khi relay đã vượt qua id đó", "Vì môi giới mất tin"], 1, "MSP tr.225."],
    ["Event sourcing lưu gì?", ["Trạng thái hiện tại", "Chuỗi sự kiện của mỗi thực thể; trạng thái dựng bằng cách áp lần lượt", "Chỉ ảnh chụp"], 1, "MSP tr.217."],
    ["Hai yêu cầu cùng tải đơn ở phiên bản 7 và cùng ghi sự kiện. Kho sự kiện nên làm gì?", ["Nhận cả hai", "Khoá lạc quan: chỉ nhận lần ghi khớp phiên bản, lần sau nhận lỗi xung đột", "Gộp hai sự kiện"], 1, "MSP tr.223 đến 224."],
    ["Người dùng tạo đơn rồi mở danh sách nhưng không thấy đơn. Nguyên nhân trong CQRS?", ["View hỏng", "Độ trễ giữa bên lệnh và view", "Thiếu chỉ mục"], 1, "MSP tr.266: trả phiên bản và chờ view, hoặc cập nhật mô hình phía khách."],
    ["Một dịch vụ phía sau trả lời rất chậm làm API gateway ngừng phục vụ mọi yêu cầu. Cách sửa?", ["Thêm bộ nhớ", "Hết giờ và cầu dao, I/O không chặn", "Bỏ gateway"], 1, "MSP tr.300."],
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
   Nội dung các bước. Nguồn chính: bài báo Raft bản mở rộng (Ongaro và Ousterhout, 2014),
   không có trong thư mục sách, trang ghi theo bản 18 trang. Sách: DBI = Petrov Ch.14 "Raft";
   DSGO = Jeffery Ch.8 (hashicorp/raft); DDIA = Kleppmann ấn bản 1, Ch.9 (bản Việt ấn bản 2, Ch.10).
   Trang sách là trang PDF.


/* =====================================================================
   Nội dung các bước. Nguồn chính: MSP = Richardson, Microservices Patterns
   (Ch.3, 4, 6, 7, 8). Phụ: DDIA ấn bản 1 Ch.9 (bản Việt ấn bản 2, Ch.8), DEDS Ch.7.
   Trang sách là trang PDF.
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
const failBody = ({sym, cause, fixes, after = ""}) =>
  note("fail", `<b>Biểu hiện.</b> ${sym}`) +
  `<h4 class="sec">Nguyên nhân</h4><p>${cause}</p>` +
  `<h4 class="sec">Cách khắc phục</h4><ol class="fixes">${fixes.map(([nm, how, cost], i) => `<li><b>Cách ${i + 1} · ${nm}.</b> ${how}${cost ? `<span class="cost">Cái giá: ${cost}</span>` : ""}</li>`).join("")}</ol>` + after;
const thin = html => note("deep", `<b>Nguồn mỏng.</b> ${html}`);
const DT = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.8"}];

const STEPS = [
 { short:"Không 2PC", tag:"15.1 Cơ chế", cls:"", title:"Vì sao không dùng 2PC giữa các dịch vụ",
   scene: scene2PC,
   body:`<p>Chương 10 dựng giao dịch phân tán bằng commit hai pha. Trong kiến trúc microservice, mỗi dịch vụ giữ CSDL riêng; một thao tác như createOrder() đọc và ghi dữ liệu của Order, Consumer, Kitchen và Accounting.</p>
     <p>Richardson nêu ba lý do không dùng 2PC ở đây. Nhiều công nghệ hiện đại không hỗ trợ giao dịch phân tán: MongoDB, Cassandra, Kafka, RabbitMQ. 2PC là giao tiếp đồng bộ: mọi bên phải sống mới commit được, nên <b>sẵn sàng của thao tác bằng tích sẵn sàng các bên</b>; hai dịch vụ 99,5% còn khoảng 99%. Và bên tham gia đã hứa phải giữ khoá tới khi nghe kết cục; bộ điều phối sập thì khoá kẹt (Kleppmann).</p>
     <p>Thay vào đó là <b>saga</b>: chuỗi giao dịch cục bộ nối nhau bằng tin nhắn bất đồng bộ.</p>`,
   src:[["MSP",141,"Ch.4 Transaction management"],["MSP",143,"Ch.4 vấn đề của giao dịch phân tán"],["MSP",144,"Ch.4 sẵn sàng, CAP, dùng saga"],DT(384,"Ch.9 giữ khoá khi chưa rõ kết cục",370),DT(386,"Ch.9 giới hạn của giao dịch phân tán",371)] },

 { short:"Lỗi: một bên chết", tag:"15.1 Lỗi và cách sửa", cls:"fail", title:"Một bên chết, cả thao tác chết",
   scene: scene2PCFail,
   body: failBody({
     sym:`Một dịch vụ bảo trì vài phút là không ai đặt được đơn; một lần điều phối sập làm các bản ghi bị khoá tới khi có người can thiệp.`,
     cause:`Giao dịch phân tán buộc mọi bên cùng sống và cùng chờ nhau. Bên đã chuẩn bị không thể tự quyết, nên phải giữ khoá chờ bộ điều phối.`,
     fixes:[["Saga qua tin nhắn bất đồng bộ", `mỗi dịch vụ commit cục bộ rồi gửi tin; bên đang bảo trì xử lý tin khi quay lại.`, `mất tính cô lập, phải viết giao dịch bù (15.2).`],
            ["Chỉ giao dịch cục bộ, tin đi sau", `không ai giữ khoá chờ bên khác; dùng outbox để tin không mất (15.3).`, `dữ liệu giữa các dịch vụ chỉ nhất quán sau một lúc.`]] }),
   src:[["MSP",143,"Ch.4 giao dịch phân tán giảm sẵn sàng"],DT(385,"Ch.9 khôi phục khi điều phối sập",370)] },

 { short:"Saga", tag:"15.2 Cơ chế", cls:"", title:"Saga: chuỗi giao dịch cục bộ",
   scene: sceneSaga,
   body:`<p>Saga Create Order gồm sáu bước: tạo đơn ở trạng thái chờ duyệt, kiểm tra khách, tạo phiếu bếp, giữ tiền trên thẻ, duyệt phiếu, duyệt đơn. Mỗi bước là một giao dịch cục bộ, commit ngay. Nếu bước n+1 thất bại, saga chạy các <b>giao dịch bù</b> Cn tới C1 theo thứ tự ngược.</p>
     <p>Hai cách phối hợp. <b>Choreography</b>: các bên nghe sự kiện của nhau, không ai chỉ huy; đơn giản và ít ràng buộc, nhưng logic rải khắp nơi và dễ phụ thuộc vòng. <b>Orchestration</b>: một lớp saga (máy trạng thái lưu trong CSDL) gửi lệnh và đọc trả lời; dễ hiểu và kiểm thử hơn, Richardson khuyên dùng cho saga không đơn giản.</p>
     <p>Bước trong saga chia ba loại: <b>bù được</b> (có giao dịch bù), <b>pivot</b> (điểm quyết đi hay không), <b>thử lại được</b> (sau pivot, chắc chắn thành công nếu thử đủ).</p>`,
   src:[["MSP",145,"Ch.4 saga Create Order"],["MSP",146,"Ch.4 giao dịch bù"],["MSP",147,"Ch.4 bảng bù của Create Order"],["MSP",148,"Ch.4 choreography"],["MSP",151,"Ch.4 lợi hại của choreography"],["MSP",152,"Ch.4 orchestration"],["MSP",154,"Ch.4 saga là máy trạng thái"],["MSP",159,"Ch.4 compensatable, pivot, retriable"]] },

 { short:"Lỗi: thiếu cô lập", tag:"15.2 Lỗi và cách sửa", cls:"fail", title:"Saga không có chữ I của ACID",
   scene: sceneSagaFail,
   body: failBody({
     sym:`Thẻ bị từ chối mà phiếu bếp vẫn còn; đơn khách đã huỷ vẫn được làm; khách đặt vượt hạn mức tín dụng.`,
     cause:`Các bước trước đã commit nên không rollback được. Thay đổi của mỗi bước hiện ra cho saga khác ngay, nên có mất cập nhật (một saga ghi đè mà không đọc thay đổi của saga khác) và đọc bẩn (đọc dữ liệu của saga chưa xong).`,
     fixes:[["Giao dịch bù ngược thứ tự", `mỗi bước bù được có hàm bù (rejectTicket, rejectOrder), saga chạy chúng từ bước gần nhất về đầu.`, `viết và kiểm thử bù cho từng bước; người dùng có thể thấy trạng thái tạm.`],
            ["Khoá ngữ nghĩa", `trạng thái *_PENDING báo cho saga khác rằng bản ghi đang được sửa; hoặc đọc lại giá trị trước khi ghi, khác thì huỷ.`, `phải xử lý khoá; có thể bế tắc.`],
            ["Góc nhìn bi quan, cập nhật giao hoán", `sắp lại saga để thay đổi rủi ro nằm ở bước thử lại sau pivot; dùng phép cộng trừ thay vì ghi đè. Còn có tệp phiên bản và chọn theo giá trị rủi ro.`, `phải thiết kế lại thứ tự bước.`]] }),
   src:[["MSP",147,"Ch.4 bù khi thẻ bị từ chối"],["MSP",156,"Ch.4 Handling the lack of isolation"],["MSP",157,"Ch.4 lost updates, dirty reads"],["MSP",158,"Ch.4 các biện pháp đối phó"],["MSP",160,"Ch.4 semantic lock"],["MSP",161,"Ch.4 pessimistic view, reread value"]] },

 { short:"Outbox", tag:"15.3 Cơ chế", cls:"", title:"Ghi CSDL và gửi tin nguyên tử",
   scene: sceneOutbox,
   body:`<p>Mỗi bước saga cập nhật CSDL và gửi tin. Hai việc phải cùng xảy ra, mà giao dịch phân tán giữa CSDL và môi giới thì ta vừa loại. <b>Transactional outbox</b>: chèn tin vào bảng OUTBOX trong cùng giao dịch cục bộ với thay đổi nghiệp vụ; một <b>relay</b> đẩy tin từ OUTBOX lên môi giới.</p>
     <p>Relay có hai kiểu. <b>Polling publisher</b> định kỳ truy vấn các tin chưa gửi, gửi rồi xoá hoặc đánh dấu; đơn giản, nhưng truy vấn dày gây tải. <b>Transaction log tailing</b> đọc nhật ký giao dịch của CSDL (binlog, WAL); mỗi dòng chèn vào OUTBOX thành một tin. Đó là change data capture của 14.1: Debezium, LinkedIn Databus, DynamoDB Streams, Eventuate Tram.</p>
     <p>Relay có thể gửi một tin hơn một lần, nên bên nhận phải <b>idempotent</b>: hoặc logic tự idempotent, hoặc ghi mã tin đã xử lý vào bảng PROCESSED_MESSAGES trong cùng giao dịch.</p>`
     + lab(`Viết dịch vụ đơn hàng với Postgres và bảng outbox, relay quét bảng đẩy lên Kafka. Giết dịch vụ ngay sau commit và giết relay ngay sau khi gửi; kiểm tra không mất tin và bên nhận không xử lý trùng. Thay relay bằng Debezium và so sánh độ trễ.`),
   src:[["MSP",126,"Ch.3 idempotent message handlers"],["MSP",127,"Ch.3 bảng PROCESSED_MESSAGES, transactional messaging"],["MSP",128,"Ch.3 transactional outbox, polling publisher"],["MSP",129,"Ch.3 transaction log tailing"],["MSP",130,"Ch.3 Debezium, Databus, DynamoDB Streams"],["MSP",155,"Ch.4 saga cần transactional messaging"]] },

 { short:"Lỗi: mất, trùng tin", tag:"15.3 Lỗi và cách sửa", cls:"fail", title:"Mất tin, trùng tin, sót tin",
   scene: sceneOutboxFail,
   body: failBody({
     sym:`Đơn đã có trong CSDL mà saga không bao giờ chạy tiếp; tiền bị trừ hai lần; thỉnh thoảng một sự kiện không bao giờ tới.`,
     cause:`Commit và gửi là hai việc tách rời, sập ở giữa là mất tin. Relay gửi xong rồi sập trước khi đánh dấu, nên gửi lại. Relay quét theo id lớn nhất, mà id được cấp lúc chèn chứ không phải lúc commit.`,
     fixes:[["Outbox chung giao dịch", `tin là một dòng trong cùng giao dịch với thay đổi nghiệp vụ.`, `thêm relay phải vận hành; tin trễ hơn một chút.`],
            ["Bên nhận nhớ mã tin", `PROCESSED_MESSAGES trong cùng giao dịch xử lý, hoặc logic idempotent.`, `bảng mã tin lớn dần, cần dọn.`],
            ["Cờ đã gửi, hoặc đọc log", `quét theo PUBLISHED = 0 rồi đánh dấu sau khi gửi; hoặc đọc nhật ký giao dịch theo thứ tự commit.`, `thêm cột và chỉ mục; hoặc phải dựng bộ đọc log.`]] }),
   src:[["MSP",127,"Ch.3 sập giữa cập nhật và gửi"],["MSP",128,"Ch.3 outbox"],["MSP",225,"Ch.6 sót sự kiện khi polling, cột PUBLISHED"],["MSP",227,"Ch.6 idempotent message processing"]] },

 { short:"Event sourcing", tag:"15.4 Cơ chế", cls:"", title:"Lưu sự kiện thay cho trạng thái",
   scene: sceneES,
   body:`<p>Lưu trữ truyền thống chỉ giữ trạng thái hiện tại; lịch sử và nhật ký kiểm toán phải tự làm thêm. <b>Event sourcing</b> lưu mỗi thực thể thành chuỗi sự kiện miền trong bảng EVENTS (OrderCreated, OrderApproved, OrderShipped…). Tải thực thể là đọc các sự kiện của nó và áp lần lượt bằng apply(); cập nhật là process() lệnh ra sự kiện mới rồi chèn vào.</p>
     <p>Được gì: lưu sự kiện vốn đã là phát sự kiện, không cần outbox; có lịch sử đầy đủ và một cỗ máy thời gian. Mất gì: khó học, sự kiện phải tiến hoá được, truy vấn trên kho sự kiện khó nên cần CQRS (15.5).</p>
     <p>Thực thể sống lâu có rất nhiều sự kiện, nên định kỳ lưu <b>ảnh chụp</b> và chỉ áp các sự kiện sau nó, giống ảnh chụp của Raft ở 12.7.</p>`
     + note("tip", `<b>DEDS.</b> Stopford dùng chính luồng sự kiện trên Kafka làm kho sự kiện, và gộp nhật ký (14.1) thay cho ảnh chụp với dữ liệu theo khoá.`),
   src:[["MSP",216,"Ch.6 vấn đề của lưu trữ truyền thống"],["MSP",217,"Ch.6 bảng EVENTS"],["MSP",224,"Ch.6 event sourcing và phát sự kiện"],["MSP",226,"Ch.6 ảnh chụp"],["MSP",229,"Ch.6 lợi ích"],["MSP",230,"Ch.6 cỗ máy thời gian, nhược điểm"],["DEDS",70,"Ch.7 Event Sourcing, CQRS"]] },

 { short:"Lỗi: kho sự kiện", tag:"15.4 Lỗi và cách sửa", cls:"fail", title:"Chậm, ghi đè, sự kiện cũ không đọc được",
   scene: sceneESFail,
   body: failBody({
     sym:`Tải một tài khoản lâu năm mất hàng giây; một đơn vừa được sửa vừa bị huỷ; sau một lần đổi code, đơn cũ không mở được.`,
     cause:`Phát lại toàn bộ lịch sử mỗi lần tải. Hai yêu cầu đọc cùng phiên bản rồi cùng ghi sự kiện. Sự kiện lưu mãi trong khi lược đồ thay đổi.`,
     fixes:[["Ảnh chụp định kỳ", `tải từ ảnh chụp gần nhất rồi áp phần còn lại.`, `tốn chỗ; đổi cấu trúc thực thể thì ảnh chụp cũ cần chuyển đổi.`],
            ["Khoá lạc quan theo phiên bản", `ghi kèm phiên bản đã đọc; kho chỉ nhận khi còn khớp.`, `yêu cầu bị từ chối phải tải lại và thử lại.`],
            ["Upcast khi tải", `thay đổi tương thích (thêm trường) để nguyên; thay đổi không tương thích thì có bộ chuyển sự kiện cũ sang mới lúc tải.`, `giữ bộ upcast cho mọi phiên bản cũ.`]] }),
   src:[["MSP",223,"Ch.6 khoá lạc quan"],["MSP",224,"Ch.6 phiên bản"],["MSP",226,"Ch.6 ảnh chụp"],["MSP",228,"Ch.6 Evolving domain events"],["MSP",229,"Ch.6 thay đổi tương thích, upcasting"]] },

 { short:"CQRS", tag:"15.5 Cơ chế", cls:"", title:"Truy vấn khi dữ liệu nằm rải rác",
   scene: sceneQ,
   body:`<p><b>API composition</b>: một bộ ghép (trong khách, trong API gateway, hoặc dịch vụ riêng) gọi song song các dịch vụ giữ dữ liệu rồi gộp. Đơn giản, hợp với truy vấn theo khoá; nhưng tốn tài nguyên, sẵn sàng giảm theo số dịch vụ (năm thành phần 99,5% còn khoảng 97,5%), và không có nhất quán giao dịch giữa các lần gọi.</p>
     <p><b>CQRS</b>: tách mô hình ghi và mô hình đọc. Bên lệnh phát sự kiện; một dịch vụ truy vấn nghe sự kiện và giữ CSDL view được thiết kế riêng cho truy vấn, có thể là loại CSDL khác (tìm kiếm văn bản, địa lý). Với event sourcing, CQRS là cách duy nhất để truy vấn.</p>
     <p>Richardson khuyên dùng ghép API khi được, chỉ dùng CQRS khi phải.</p>`,
   src:[["MSP",254,"Ch.7 findOrder() bằng API composition"],["MSP",255,"Ch.7 ai làm bộ ghép"],["MSP",257,"Ch.7 gọi song song, sẵn sàng giảm"],["MSP",259,"Ch.7 Using the CQRS pattern"],["MSP",265,"Ch.7 lợi ích của CQRS"],["DEDS",70,"Ch.7 CQRS"]] },

 { short:"Lỗi: view", tag:"15.5 Lỗi và cách sửa", cls:"fail", title:"Join trong RAM, view trễ, view đếm trùng",
   scene: sceneQFail,
   body: failBody({
     sym:`Một trang tìm kiếm đơn rất chậm; người dùng vừa tạo đơn mà danh sách không có; tổng trên view lệch với thực tế.`,
     cause:`Truy vấn lọc qua nhiều dịch vụ buộc bộ ghép kéo dữ liệu lớn và join trong bộ nhớ. View cập nhật sau bên lệnh một khoảng. Môi giới có thể giao lại sự kiện, và hàm cập nhật view cộng dồn.`,
     fixes:[["View CQRS cho truy vấn đó", `dựng view đã join sẵn, có chỉ mục đúng truy vấn.`, `thêm dịch vụ và CSDL; kiến trúc phức tạp hơn.`],
            ["Trả phiên bản, chờ view", `lệnh trả phiên bản, khách hỏi view tới khi đạt phiên bản đó; hoặc giao diện tự cập nhật mô hình cục bộ từ kết quả lệnh.`, `khách phải biết phiên bản, hoặc lặp logic phía máy chủ.`],
            ["View nhớ sự kiện đã áp", `lưu mã sự kiện đã áp trong dòng view, hoặc ghi giá trị tuyệt đối.`, `dòng view mang thêm dữ liệu theo dõi.`]] }),
   src:[["MSP",258,"Ch.7 khi ghép API không đủ"],["MSP",266,"Ch.7 độ trễ nhân bản"],["MSP",267,"Ch.7 thiết kế view: idempotent, đồng thời"],["MSP",269,"Ch.7 cập nhật đồng thời và idempotent"]] },

 { short:"API gateway", tag:"15.6 Cơ chế", cls:"", title:"Một cửa vào cho khách bên ngoài",
   scene: sceneGW,
   body:`<p><b>API gateway</b> là điểm vào duy nhất cho khách bên ngoài tường lửa: định tuyến yêu cầu theo phương thức và đường dẫn, ghép API cho các trang cần nhiều dịch vụ, và dịch giao thức (REST bên ngoài, gRPC bên trong). Nó che cấu trúc bên trong và giảm số vòng qua mạng của khách.</p>
     <p>Gateway còn làm các <b>chức năng ở rìa</b>: xác thực, phân quyền, giới hạn tốc độ, cache, ghi số đo và nhật ký truy cập. Xác thực ở rìa nối với mTLS và ACL bên trong của 13.5.</p>
     <p><b>Backends for frontends</b> (SoundCloud): mỗi loại khách một gateway riêng do đội làm khách đó sở hữu.</p>`,
   src:[["MSP",289,"Ch.8 public API riêng cho bên thứ ba"],["MSP",290,"Ch.8 API gateway là cửa vào duy nhất"],["MSP",292,"Ch.8 edge functions"],["MSP",295,"Ch.8 Backends for frontends"],["MSP",297,"Ch.8 lợi hại của API gateway"]] },

 { short:"Lỗi: cổ chai", tag:"15.6 Lỗi và cách sửa", cls:"fail", title:"Cửa vào thành nút cổ chai",
   scene: sceneGWFail,
   body: failBody({
     sym:`Một dịch vụ chậm kéo sập cả trang web; gateway sập là ứng dụng không vào được; thêm một trường vào API mất hàng tuần.`,
     cause:`Lời gọi chờ vô hạn giữ luồng của gateway. Gateway chạy một bản. Mọi đội phải nhờ một đội gateway sửa và triển khai.`,
     fixes:[["Hết giờ và cầu dao", `hết giờ cho mỗi lời gọi, cầu dao ngắt khi lỗi vượt ngưỡng, trả dữ liệu dự phòng; dùng I/O không chặn hoặc lập trình phản ứng (Netflix Zuul dùng NIO).`, `một phần trang thiếu dữ liệu.`],
            ["Nhiều bản sau cân bằng tải", `gateway không giữ trạng thái, chạy nhiều bản.`, `thêm một thành phần sẵn sàng cao phải vận hành.`],
            ["BFF theo đội", `đội sở hữu khách thì sở hữu luôn module API của khách đó.`, `lặp lại một phần logic chung giữa các BFF.`]] }),
   src:[["MSP",297,"Ch.8 gateway là nút cổ chai phát triển"],["MSP",298,"Ch.8 thiết kế gateway: hiệu năng, lỗi một phần"],["MSP",299,"Ch.8 NIO, lập trình phản ứng"],["MSP",300,"Ch.8 lỗi một phần, circuit breaker"]] },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 15",
   html: quizHTML,
   body:`<p>Mười hai câu chốt lại chương, mỗi câu gắn với một lỗi đã gặp. Chọn đáp án để xem giải thích và chỗ đọc.</p>`
     + lab(`Viết saga Create Order kiểu điều phối tập trung với ba dịch vụ giả (Order, Kitchen, Accounting) nói chuyện qua Kafka. Cho Accounting từ chối thẻ theo tỉ lệ và kiểm tra mọi đơn bị từ chối đều có phiếu bếp bị huỷ.`)
     + lab(`Chạy song song saga tạo đơn và saga huỷ đơn trên cùng đơn hàng nghìn lần; tái hiện mất cập nhật, rồi thêm khoá ngữ nghĩa APPROVAL_PENDING và chứng minh không còn.`)
     + lab(`Dựng một tài khoản bằng event sourcing trên Postgres, thêm ảnh chụp mỗi 100 sự kiện và một view CQRS số dư theo ngày; giao lại sự kiện ngẫu nhiên và kiểm tra view không lệch.`)
     + thin(`Đề cương dự kiến dùng lab LAB-D2, D3, D4 và mã Ouroboros (cloud/compute, outbox, gateway), nhưng các tệp đó không có trong bản sao mình đang làm. Trang dựa hoàn toàn vào sách.`)
     + note("tip", `<b>Chương sau.</b> Chương 16 quay về nền: che lỗi bằng dư thừa, checkpoint và khôi phục, và kiểm thử hệ phân tán.`),
   src:[["MSP",141,"Ch.4 Managing transactions with sagas"],["MSP",213,"Ch.6 Developing business logic with event sourcing"],["MSP",250,"Ch.7 Implementing queries"]] },
];
const LEARN = [["Không 2PC", 1], ["Saga", 3], ["Outbox", 5], ["Event sourcing", 7], ["CQRS", 9], ["API gateway", 11]];

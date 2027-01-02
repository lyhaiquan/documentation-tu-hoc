/* =====================================================================
   Chương 14 · Log phân tán và hệ hướng sự kiện
   14.1 Nhật ký làm nguồn sự thật
   ===================================================================== */
const DER = {D:[90, 150, "CSDL", 32], L:[250, 150, "nhật ký", 34], S:[410, 60, "chỉ mục", 30], C:[410, 150, "cache", 30], W:[410, 250, "kho DL", 30]};
const sceneSrc = () => {
  const der = V3("graph", {nodes: DER, edges:[["D", "L"], ["L", "S"], ["L", "C"], ["L", "W"]], directed: true});
  const part = V3("grid", {rows:["phân vùng 0", "đọc tới"], cols:["#0", "#1", "#2", "#3"], X0:180, cw:70, ch:34, gy:14, Y0:140, size:13});
  const comp = V3("grid", {rows:["trước", "sau gộp"], cols:["#0", "#1", "#2", "#3"], X0:180, cw:70, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Một dòng thay đổi, nhiều nơi đọc", tick: 3000,
    idle:"Kleppmann: nhật ký nhân bản của cơ sở dữ liệu vốn là một dòng sự kiện ghi. Đưa dòng đó ra ngoài thì chỉ mục tìm kiếm, cache và kho dữ liệu đều dựng lại được từ cùng một nguồn.",
    acts:[
      {t:"Dữ liệu dẫn xuất từ một nhật ký", view: der, beats:[
        {pk:[["D", "L", "", "accent", 0]], n:{L:{tone:"violet"}},
         cap:`Mỗi thay đổi trong CSDL thành một sự kiện nối vào nhật ký, theo đúng thứ tự commit.`},
        {pk:[["L", "S", "", "green", 0], ["L", "C", "", "green", 0], ["L", "W", "", "green", 0]],
         cap:`Mỗi hệ dẫn xuất đọc nhật ký theo thứ tự và áp vào bản của mình. Cùng sự kiện, cùng thứ tự thì cùng trạng thái cuối, như máy trạng thái sao chép.`}]},
      {t:"Đọc không xoá: mỗi bên một offset", view: part, beats:[
        {c:{"0,0":["x=A", "accent"], "0,1":["y=1", "accent"], "0,2":["x=B", "accent"], "0,3":["z=7", "accent"]},
         cap:`Môi giới dựa trên nhật ký (Kafka) nối tin vào tệp của phân vùng. Đọc một tin không xoá nó.`},
        {c:{"1,1":["chỉ mục", "violet"], "1,3":["cache", "green"]}, cp:1,
         cap:`Mỗi bên đọc chỉ cần nhớ một offset. Bên đọc chậm không cản bên nhanh; bên mới có thể đọc lại từ đầu.`}]},
      {t:"Gộp: mỗi khoá giữ bản mới nhất", view: comp, beats:[
        {c:{"0,0":["x=A", "accent"], "0,1":["y=1", "accent"], "0,2":["x=B", "accent"], "0,3":["y=xoá", "amber"]},
         cap:`Nhật ký giữ mãi thì lớn mãi. Với dòng thay đổi theo khoá, chỉ bản ghi mới nhất của mỗi khoá là cần.`},
        {c:{"1,2":["x=B", "green"]}, cp:1,
         cap:`Gộp (compaction) bỏ các bản cũ cùng khoá; bản ghi xoá (tombstone) làm khoá biến mất hẳn. Hệ mới đọc từ offset 0 là có đủ trạng thái hiện tại.`}]},
    ]});
};

const sceneSrcFail = () => {
  const race = V3("grid", {rows:["CSDL", "chỉ mục"], cols:["nhận 1", "nhận 2", "cuối"], X0:180, cw:84, ch:34, gy:14, Y0:140, size:13});
  const cdc = V3("graph", {nodes:{D:[90, 150, "CSDL", 32], L:[250, 150, "nhật ký", 34], S:[410, 150, "chỉ mục", 30]}, edges:[["D", "L"], ["L", "S"]], directed: true});
  const ret = V3("grid", {rows:["giữ 7 ngày", "gộp theo khoá"], cols:["khoá cũ", "khoá mới"], X0:200, cw:100, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Hai nơi ghi, hai sự thật", tick: 3100,
    idle:"Hai cách hay gặp làm các hệ dẫn xuất lệch nhau: ứng dụng tự ghi vào nhiều nơi, và nhật ký bị cắt nên hệ mới không dựng lại được.",
    acts:[
      {fail:true, t:"Lỗi 1 · ghi kép, thứ tự đảo", view: race, beats:[
        {c:{"0,0":["X=A", "accent"], "0,1":["X=B", "violet"]},
         cap:`Khách 1 đặt X=A, khách 2 đặt X=B. Mỗi khách tự ghi CSDL rồi ghi chỉ mục. CSDL nhận A rồi B.`},
        {c:{"1,0":["X=B", "violet"], "1,1":["X=A", "accent"], "0,2":["B", "green"], "1,2":["A", "red"]}, cp:1,
         cap:`Chỉ mục nhận B rồi A. Không có lỗi nào được báo, mà hai nơi lệch nhau mãi (Hình 11-4 của DDIA). Một lần ghi thất bại cũng gây lệch y vậy.`}]},
      {fix:true, t:"Cách 1 · thu thay đổi từ CSDL", view: cdc, beats:[
        {pk:[["D", "L", "", "accent", 0], ["L", "S", "", "green", 1]], n:{S:{tone:"green"}},
         cap:`Ứng dụng chỉ ghi CSDL. Change data capture đọc nhật ký nhân bản của CSDL, đưa vào Kafka (Kafka Connect, Debezium), chỉ mục đọc theo thứ tự đó. Cái giá: thêm một hệ phải vận hành, chỉ mục trễ một chút.`}]},
      {fail:true, t:"Lỗi 2 · log bị cắt, hệ mới thiếu", view: ret, beats:[
        {c:{"0,0":["đã xoá", "red"], "0,1":["còn", "green"]},
         cap:`Nhật ký chỉ giữ 7 ngày. Thêm một hệ dẫn xuất mới thì nó không thấy các khoá không đổi trong 7 ngày qua.`}]},
      {fix:true, t:"Cách 2 · gộp nhật ký theo khoá", view: ret, beats:[
        {c:{"0,0":["đã xoá", "red"], "0,1":["còn", "green"], "1,0":["bản cuối", "green"], "1,1":["còn", "green"]},
         cap:`Bật gộp: mỗi khoá luôn còn bản ghi mới nhất, nên nhật ký là bản đầy đủ của CSDL. Cái giá: mất lịch sử từng thay đổi; tốn I/O cho việc gộp chạy nền.`}]},
    ]});
};

/* =====================================================================
   14.2 Kafka bên trong
   ===================================================================== */
const BRK = {Z:[250, 60, "controller", 34], B1:[90, 230, "broker 1", 30], B2:[250, 250, "broker 2", 30], B3:[410, 230, "broker 3", 30]};
const sceneKin = () => {
  const ctl = V3("graph", {nodes: BRK, edges:[["Z", "B1"], ["Z", "B2"], ["Z", "B3"]], directed: true});
  const isr = V3("grid", {rows:["leader", "F1", "F2"], cols:["#0", "#1", "#2", "#3"], X0:170, cw:70, ch:34, gy:10, Y0:130, size:13});
  const prod = V3("seq", {lanes:[["Producer"], ["Leader"], ["Follower"]], T:10, X0:110, gap:92});
  return mix3({
    idleTitle:"Controller, ISR và high-water mark", tick: 3000,
    idle:"Kafka chép mỗi phân vùng ra vài broker. Một broker làm controller lo bầu leader cho các phân vùng; leader theo dõi bản sao nào theo kịp; khách chỉ thấy tin đã được mọi bản sao theo kịp nhận.",
    acts:[
      {t:"Controller và số epoch", view: ctl, beats:[
        {n:{Z:{tone:"violet"}}, tg:[["Z", "epoch 7", "violet", 0]],
         cap:`Broker đầu tiên tạo được nút tạm /controller trong ZooKeeper làm controller. Mỗi lần bầu lại, epoch tăng.`},
        {pk:[["Z", "B1", "", "accent", 0], ["Z", "B3", "", "accent", 0]],
         cap:`Controller chọn leader cho các phân vùng khi broker vào hay ra cụm. Từ Kafka 2.8 có KRaft: một nhóm controller dùng Raft thay cho ZooKeeper.`}]},
      {t:"Bản sao theo kịp (ISR)", view: isr, beats:[
        {c:{"0,0":["m0", "accent"], "0,1":["m1", "accent"], "0,2":["m2", "accent"], "0,3":["m3", "accent"], "1,0":["m0", "green"], "1,1":["m1", "green"], "1,2":["m2", "green"], "2,0":["m0", "amber"]},
         cap:`Follower gửi Fetch kèm offset muốn đọc tiếp, nên leader biết mỗi bên đã có tới đâu. Quá 30 giây (replica.lag.time.max.ms) mà chưa theo kịp thì bị loại khỏi ISR.`},
        {c:{"0,2":["m2", "violet"], "1,2":["m2", "violet"]}, cp:1,
         cap:`High-water mark (ô tím) là offset cuối mà mọi bản trong ISR đã có; F2 đã ra khỏi ISR nên không tính. Khách chỉ đọc tới đó: m3 đã ghi ở leader nhưng chưa commit.`}]},
      {t:"acks=all: chờ trong purgatory", view: prod, beats:[
        {msg:[[0, 1.8, 1, 2.6, "produce", "accent"]], ev:[[1, 3.6, "purgatory", "amber", 0, 0]],
         cap:`Leader ghi vào bộ đệm hệ tệp, không chờ fsync: Kafka dựa vào nhân bản để bền. Với acks=all, yêu cầu nằm trong purgatory.`},
        {msg:[[2, 4.6, 1, 5.4, "fetch", "violet"], [1, 7, 0, 7.8, "ok", "green"]],
         cap:`Khi các bản trong ISR đã fetch tới tin đó, leader trả lời producer.`}]},
    ]});
};

const sceneKinFail = () => {
  const zom = V3("graph", {nodes: BRK, edges:[["Z", "B1"], ["Z", "B2"], ["Z", "B3"]], directed: true});
  const lag = V3("grid", {rows:["leader", "F1", "F2 chậm"], cols:["#0", "#1", "#2", "#3"], X0:170, cw:70, ch:34, gy:10, Y0:130, size:13});
  const bal = V3("grid", {rows:["broker 1", "broker 2", "broker 3"], cols:["P0", "P1", "P2"], X0:170, cw:96, ch:34, gy:10, Y0:130, size:13});
  return mix3({
    idleTitle:"Controller ma, follower chậm", tick: 3100,
    idle:"Ba trục trặc trong lõi Kafka và cơ chế sinh ra để chặn từng cái.",
    acts:[
      {fail:true, t:"Lỗi 1 · controller cũ tỉnh dậy", view: zom, beats:[
        {n:{Z:{tone:"red", dash:true}}, tg:[["Z", "GC dừng lâu", "red", 0]],
         cap:`Controller dừng vì GC quá lâu, mất phiên ZooKeeper; cụm bầu controller mới. Rồi bản cũ tỉnh dậy, không biết mình đã mất chức.`},
        {pk:[["Z", "B2", "", "red", 0]],
         cap:`Nó gửi lệnh đổi leader đã lỗi thời. Hai controller ra lệnh trái nhau: chia não.`}]},
      {fix:true, t:"Cách 1 · epoch rào controller cũ", view: zom, beats:[
        {tg:[["Z", "epoch 7 < 8", "green", 0]], e:{"Z-B2":{tone:"red", cut:true}},
         cap:`Mỗi lệnh mang epoch controller. Broker đã thấy epoch 8 thì bỏ lệnh epoch 7. Đây là rào zombie, cùng ý với term của Raft. Cái giá: mọi lệnh phải mang và so epoch.`}]},
      {fail:true, t:"Lỗi 2 · một follower chậm làm treo", view: lag, beats:[
        {c:{"0,0":["m0", "accent"], "0,1":["m1", "accent"], "0,2":["m2", "accent"], "0,3":["m3", "accent"], "1,0":["m0", "green"], "1,1":["m1", "green"], "1,2":["m2", "green"], "1,3":["m3", "green"], "2,0":["m0", "red"]},
         cap:`Nếu phải chờ mọi bản sao, một follower nghẽn mạng làm high-water mark đứng yên, mọi producer acks=all đều treo.`}]},
      {fix:true, t:"Cách 2 · loại follower chậm khỏi ISR", view: lag, beats:[
        {c:{"0,0":["m0", "accent"], "0,1":["m1", "accent"], "0,2":["m2", "accent"], "0,3":["m3", "violet"], "1,0":["m0", "green"], "1,1":["m1", "green"], "1,2":["m2", "green"], "1,3":["m3", "violet"], "2,0":["ngoài", "amber"]},
         cap:`Quá replica.lag.time.max.ms thì F2 ra khỏi ISR; high-water mark (ô tím) tiến theo leader và F1. F2 đuổi kịp thì vào lại. Cái giá: ít bản sao giữ tin hơn trong lúc đó.`}]},
      {fail:true, t:"Lỗi 3 · mọi leader dồn về một broker", view: bal, beats:[
        {c:{"0,0":["F", "accent"], "0,1":["F", "accent"], "0,2":["F", "accent"], "1,0":["L", "red"], "1,1":["L", "red"], "1,2":["L", "red"]},
         cap:`L là leader, F là follower. Broker 1 khởi động lại. Leader các phân vùng chuyển hết sang broker 2 và ở đó mãi; broker 2 gánh mọi lượt đọc ghi.`}]},
      {fix:true, t:"Cách 3 · trả về leader ưu tiên", view: bal, beats:[
        {c:{"0,0":["L", "green"], "1,1":["L", "green"], "2,2":["L", "green"], "0,1":["F", "accent"], "0,2":["F", "accent"], "1,0":["F", "accent"], "1,2":["F", "accent"]},
         cap:`Bản sao đầu danh sách là leader ưu tiên, được rải đều khi tạo topic. auto.leader.rebalance.enable bầu lại về nó khi nó đã theo kịp. Cái giá: thêm một lượt đổi leader.`}]},
    ]});
};

/* =====================================================================
   14.3 Giao nhận tin cậy
   ===================================================================== */
const sceneRel = () => {
  const ack = V3("grid", {rows:["acks=0", "acks=1", "acks=all"], cols:["chờ ai", "mất khi"], X0:190, cw:100, ch:34, gy:10, Y0:130, size:13});
  const all = V3("seq", {lanes:[["Producer"], ["Leader"], ["Follower"]], T:10, X0:110, gap:92});
  const mis = V3("grid", {rows:["3 bản ISR", "2 bản ISR", "1 bản ISR"], cols:["ghi", "đọc"], X0:200, cw:100, ch:34, gy:10, Y0:130, size:13});
  return mix3({
    idleTitle:"Bao nhiêu bản sao mới gọi là đã ghi", tick: 3000,
    idle:"Kafka hứa: tin đã commit (mọi bản trong ISR có) thì không mất khi còn một bản sao sống. Phần còn lại tuỳ cấu hình producer, broker và consumer.",
    acts:[
      {t:"Ba mức acks", view: ack, beats:[
        {c:{"0,0":["không ai", "red"], "1,0":["leader", "amber"], "2,0":["cả ISR", "green"]},
         cap:`acks quyết định producer chờ ai xác nhận.`},
        {c:{"0,1":["mạng lỗi", "red"], "1,1":["leader sập", "amber"], "2,1":["hết ISR", "green"]}, cp:1,
         cap:`acks=0 không nhận lỗi nào cả, kể cả khi cụm sập. acks=1 mất tin nếu leader chết trước khi chép. acks=all an toàn nhất, chậm nhất.`}]},
      {t:"acks=all với min.insync.replicas=2", view: all, beats:[
        {msg:[[0, 1.8, 1, 2.6, "m7", "accent"], [2, 3.8, 1, 4.6, "fetch", "violet"]],
         cap:`Leader chờ đủ ISR có m7.`},
        {msg:[[1, 6.4, 0, 7.2, "ok", "green"]],
         cap:`Chỉ trả ok khi ISR còn ít nhất 2 bản. Lúc đó m7 nằm trên hai máy.`}]},
      {t:"Khi ISR co lại", view: mis, beats:[
        {c:{"0,0":["được", "green"], "0,1":["được", "green"], "1,0":["được", "green"], "1,1":["được", "green"]},
         cap:`Ba bản sao, min.insync.replicas=2: mất một bản vẫn ghi được.`},
        {c:{"2,0":["từ chối", "red"], "2,1":["được", "green"]}, cp:1,
         cap:`Còn một bản: producer nhận NotEnoughReplicasException, phân vùng chỉ đọc. Thà không ghi còn hơn ghi vào một bản rồi mất.`}]},
    ]});
};

const sceneRelFail = () => {
  const a1 = V3("seq", {lanes:[["Producer"], ["Follower"], ["Leader"]], T:10, X0:110, gap:92});
  const unc = V3("grid", {rows:["R2 leader cũ", "R0 ngoài ISR"], cols:["0-99", "100-200"], X0:200, cw:100, ch:34, gy:14, Y0:140, size:13});
  const rt = V3("seq", {lanes:[["Producer"], ["Leader mới"]], T:10, X0:110, gap:130});
  return mix3({
    idleTitle:"Tưởng đã ghi mà mất tin", tick: 3100,
    idle:"Kafka Definitive Guide Ch.7: broker cấu hình chuẩn mà producer hay cụm cấu hình hở thì vẫn mất tin. Ba kịch bản của sách.",
    acts:[
      {fail:true, t:"Lỗi 1 · acks=1, leader chết sớm", view: a1, beats:[
        {msg:[[0, 1.8, 2, 2.6, "m9", "accent"], [2, 3.8, 0, 4.6, "ok", "amber"]],
         cap:`Producer nhận ok ngay khi leader ghi xong.`},
        {ev:[[2, 6, "sập", "red", 0, 0]], vl:[[7, "bầu", "red"]],
         cap:`Leader chết trước khi follower kịp chép. Follower lên làm leader không có m9. Producer tin rằng đã ghi.`}]},
      {fix:true, t:"Cách 1 · acks=all", view: a1, beats:[
        {msg:[[0, 1.8, 2, 2.6, "m9", "accent"], [1, 3.8, 2, 4.6, "fetch", "violet"], [2, 6.4, 0, 7.2, "ok", "green"]],
         cap:`Chỉ trả ok khi ISR đã có m9; leader chết thì leader mới vẫn có. Cái giá: độ trễ ghi cao nhất.`}]},
      {fail:true, t:"Lỗi 2 · bầu leader bẩn", view: unc, beats:[
        {c:{"0,0":["có", "green"], "0,1":["có", "green"], "1,0":["có", "green"], "1,1":["thiếu", "red"]},
         cap:`Hai follower tụt lại, R2 một mình nhận tin 100 tới 200. Rồi R2 chết; R0 ngoài ISR được phép lên làm leader.`},
        {c:{"0,1":["bị xoá", "red"]}, cp:1,
         cap:`Tin 100 tới 200 biến mất; khi R2 quay lại, nó xoá các tin mà leader mới không có. Consumer đã đọc tin cũ thấy lịch sử khác nhau.`}]},
      {fix:true, t:"Cách 2 · cấm bầu bẩn, đòi 2 bản", view: unc, beats:[
        {c:{"0,0":["có", "green"], "0,1":["chờ R2", "amber"], "1,0":["có", "green"], "1,1":["không lên", "green"]},
         cap:`unclean.leader.election.enable=false (mặc định): phân vùng đợi R2 về. Kèm min.insync.replicas=2 thì R2 không bao giờ nhận tin một mình. "Bầu bẩn" ở đây là unclean leader election. Cái giá: phân vùng có thể ngoại tuyến hàng giờ.`}]},
      {fail:true, t:"Lỗi 3 · không thử lại khi đang bầu", view: rt, beats:[
        {msg:[[0, 1.8, 1, 2.6, "m10", "accent"], [1, 3.8, 0, 4.6, "chưa có", "red"]], ev:[[0, 6, "bỏ tin", "red", 0, 0]],
         cap:`Đang bầu leader, broker trả LEADER_NOT_AVAILABLE. Code bắt lỗi rồi bỏ qua: tin mất mà broker không có lỗi gì.`}]},
      {fix:true, t:"Cách 3 · thử lại có hạn, chống trùng", view: rt, beats:[
        {msg:[[0, 1.8, 1, 2.6, "m10", "accent"], [1, 3.8, 0, 4.6, "chưa có", "amber"], [0, 6, 1, 6.8, "m10", "green"], [1, 8, 0, 8.8, "ok", "green"]],
         cap:`Để retries mặc định (vô hạn) và giới hạn bằng delivery.timeout.ms; bật enable.idempotence để thử lại không sinh bản trùng. Cái giá: lỗi không thử lại được vẫn phải tự xử lý.`}]},
    ]});
};

/* =====================================================================
   14.4 Consumer group và thứ tự
   ===================================================================== */
const GRP = {P0:[90, 60, "P0", 24], P1:[90, 130, "P1", 24], P2:[90, 200, "P2", 24], P3:[90, 270, "P3", 24], C1:[400, 100, "C1", 30], C2:[400, 230, "C2", 30]};
const sceneGrp = () => {
  const g = V3("graph", {nodes: GRP, edges:[["P0", "C1"], ["P1", "C1"], ["P2", "C1"], ["P3", "C1"]], directed: true});
  const off = V3("grid", {rows:["phân vùng", "trạng thái"], cols:["#4", "#5", "#6", "#7"], X0:180, cw:70, ch:34, gy:14, Y0:140, size:13});
  const key = V3("grid", {rows:["user 7", "user 9", "user 4"], cols:["→ phân vùng"], X0:240, cw:150, ch:34, gy:10, Y0:130, size:13});
  return mix3({
    idleTitle:"Chia phân vùng, nhớ offset", tick: 3000,
    idle:"Một consumer group chia nhau các phân vùng của topic: mỗi phân vùng thuộc đúng một consumer. Kafka không ack từng tin mà lưu offset đã commit cho mỗi phân vùng.",
    acts:[
      {t:"Thêm consumer, chia lại phân vùng", view: g, beats:[
        {pk:[["P0", "C1", "", "accent", 0], ["P2", "C1", "", "accent", 0]],
         cap:`Một consumer đọc cả bốn phân vùng.`},
        {e:{"P1-C1":{tone:"amber", cut:true}, "P3-C1":{tone:"amber", cut:true}}, n:{C2:{tone:"green"}}, tg:[["C2", "P1, P3", "green", 0]],
         cap:`Thêm C2: nhóm rebalance, mỗi bên hai phân vùng. Số consumer làm việc không quá số phân vùng.`}]},
      {t:"Offset đã xử lý và đã commit", view: off, beats:[
        {c:{"0,0":["m4", "accent"], "0,1":["m5", "accent"], "0,2":["m6", "accent"], "0,3":["m7", "accent"], "1,0":["xong", "green"], "1,1":["xong", "green"]},
         cap:`Consumer đã xử lý m4, m5.`},
        {c:{"1,1":["commit", "violet"]}, cp:1,
         cap:`Commit offset nghĩa là "mọi tin trước đây đã xong". Consumer mới nhận phân vùng sẽ bắt đầu từ offset đã commit.`}]},
      {t:"Cùng khoá thì cùng phân vùng", view: key, beats:[
        {c:{"0,0":["P2", "accent"], "1,0":["P0", "violet"], "2,0":["P2", "accent"]},
         cap:`Producer băm khoá để chọn phân vùng; cùng khoá luôn vào cùng phân vùng.`},
        {c:{"0,0":["P2", "green"]}, cp:1,
         cap:`Kafka chỉ giữ thứ tự trong một phân vùng. Nạp 100 rồi rút khác hẳn rút rồi nạp, nên mọi sự kiện của một tài khoản cần cùng khoá.`}]},
    ]});
};

const sceneGrpFail = () => {
  const dup = V3("seq", {lanes:[["C1"], ["Broker"], ["C2"]], T:10, X0:110, gap:92});
  const reb = V3("grid", {rows:["C1", "C2", "C3"], cols:["P0", "P1", "P2"], X0:180, cw:84, ch:34, gy:10, Y0:130, size:13});
  const ord = V3("grid", {rows:["4 phân vùng", "6 phân vùng"], cols:["user 7"], X0:240, cw:150, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Trùng, dừng cả nhóm, đảo thứ tự", tick: 3100,
    idle:"Ba lỗi hay gặp ở phía consumer: commit sai lúc, rebalance làm dừng mọi thứ, và mất thứ tự theo khoá.",
    acts:[
      {fail:true, t:"Lỗi 1 · tự commit theo giờ rồi sập", view: dup, beats:[
        {msg:[[0, 1.8, 1, 2.6, "commit #50", "violet"]], ev:[[0, 5, "sập", "red", 0, 0]],
         cap:`Tự commit mỗi 5 giây. Ba giây sau lần commit, C1 sập sau khi đã xử lý tới #80.`},
        {msg:[[1, 6.4, 2, 7.2, "từ #50", "red"]],
         cap:`C2 nhận phân vùng và đọc từ #50: tin #50 tới #80 bị xử lý lần hai.`}]},
      {fix:true, t:"Cách 1 · commit sau khi xử lý xong", view: dup, beats:[
        {msg:[[0, 1.8, 1, 2.6, "commit #80", "green"]], ev:[[0, 5, "sập", "red", 0, 0]],
         cap:`Tắt enable.auto.commit, gọi commitSync ngay sau khi xử lý xong lô. Cái giá: chờ broker mỗi lần commit; vẫn trùng một lô nếu sập trước khi commit, nên xử lý cần idempotent.`},
        {msg:[[1, 6.4, 2, 7.2, "từ #80", "green"]], cap:`C2 tiếp tục từ #80.`}]},
      {fail:true, t:"Lỗi 2 · rebalance kiểu dừng cả nhóm", view: reb, beats:[
        {c:{"0,0":["dừng", "red"], "1,1":["dừng", "red"], "2,2":["dừng", "red"]},
         cap:`Rebalance kiểu eager: mọi consumer bỏ hết phân vùng, chờ gán lại. Nhóm lớn có thể dừng khá lâu, kể cả khi chỉ một máy khởi động lại.`}]},
      {fix:true, t:"Cách 2 · rebalance từng phần", view: reb, beats:[
        {c:{"0,0":["đọc tiếp", "green"], "1,1":["chuyển", "amber"], "2,2":["đọc tiếp", "green"]},
         cap:`Cooperative rebalance chỉ thu hồi các phân vùng cần chuyển, phần còn lại đọc tiếp. group.instance.id giữ nguyên phân vùng khi một máy khởi động lại nhanh. Cái giá: vài vòng mới ổn định; thành viên tĩnh chết thì đến hết phiên mới bị phát hiện.`}]},
      {fail:true, t:"Lỗi 3 · thêm phân vùng, khoá đổi chỗ", view: ord, beats:[
        {c:{"0,0":["P2: nạp", "accent"], "1,0":["P5: rút", "red"]},
         cap:`Thêm phân vùng làm khoá băm sang phân vùng khác. Sự kiện cũ và mới của cùng user nằm ở hai phân vùng, có thể xử lý đảo thứ tự.`}]},
      {fix:true, t:"Cách 3 · đủ phân vùng từ đầu", view: ord, beats:[
        {c:{"0,0":["P2: nạp", "green"], "1,0":["không thêm", "green"]},
         cap:`Tạo topic với đủ phân vùng ngay từ đầu và không thêm; cần thêm thì tạo topic mới và chuyển dữ liệu. Bật idempotence để thử lại không đảo thứ tự (tối đa 5 yêu cầu bay cùng lúc). Cái giá: ước lượng phân vùng trước.`}]},
    ]});
};
/* =====================================================================
   14.5 Exactly-once
   ===================================================================== */
const sceneEO = () => {
  const seq = V3("grid", {rows:["broker nhớ", "tin tới"], cols:["PID 4"], X0:240, cw:150, ch:34, gy:14, Y0:140, size:13});
  const tx = V3("seq", {lanes:[["Ứng dụng"], ["Topic ra"], ["Offset"]], T:10, X0:110, gap:92});
  const iso = V3("grid", {rows:["uncommitted", "committed"], cols:["m1", "m2", "m3"], X0:200, cw:84, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Producer idempotent và giao dịch", tick: 3000,
    idle:"Exactly-once của Kafka ghép hai thứ: producer idempotent chặn bản trùng do thử lại, và giao dịch để chuỗi đọc, xử lý, ghi chạy đúng một lần.",
    acts:[
      {t:"Mã producer và số thứ tự", view: seq, beats:[
        {c:{"0,0":["seq 1..5", "violet"]},
         cap:`Bật enable.idempotence, mỗi tin mang mã producer (PID) và số thứ tự. Broker nhớ 5 số thứ tự cuối của mỗi phân vùng.`},
        {c:{"1,0":["seq 5: bỏ", "green"]}, cp:1,
         cap:`Tin seq 5 đến lần nữa thì broker bỏ và báo lỗi trùng vô hại. Leader mới cũng có các số này vì follower cập nhật khi chép.`}]},
      {t:"Giao dịch: đọc, xử lý, ghi", view: tx, beats:[
        {msg:[[0, 1.8, 1, 2.6, "kết quả", "accent"], [0, 3.6, 2, 4.4, "offset", "violet"]],
         cap:`Producer giao dịch ghi kết quả vào topic ra và ghi offset đầu vào, tất cả trong một giao dịch.`},
        {msg:[[0, 6, 1, 6.8, "commit", "green"], [0, 7.6, 2, 8.4, "", "green"]],
         cap:`Commit ghi dấu giao dịch vào mọi phân vùng liên quan: kết quả và offset cùng có hiệu lực, hoặc cùng bị huỷ.`}]},
      {t:"Consumer chỉ đọc phần đã commit", view: iso, beats:[
        {c:{"0,0":["thấy", "accent"], "0,1":["thấy", "accent"], "0,2":["thấy", "amber"]},
         cap:`m3 thuộc giao dịch đang mở. Mặc định (read_uncommitted) consumer thấy cả nó.`},
        {c:{"1,0":["thấy", "green"], "1,1":["thấy", "green"], "1,2":["chờ", "amber"]}, cp:1,
         cap:`isolation.level=read_committed dừng ở Last Stable Offset, chỗ giao dịch mở đầu tiên bắt đầu; tin bị huỷ không bao giờ hiện ra.`}]},
    ]});
};

const sceneEOFail = () => {
  const dup = V3("seq", {lanes:[["Producer"], ["Leader"]], T:10, X0:110, gap:130});
  const crash = V3("seq", {lanes:[["Topic ra"], ["Offset"], ["Ứng dụng"]], T:10, X0:110, gap:92});
  const zom = V3("graph", {nodes:{A:[100, 70, "bản cũ", 30], B:[100, 240, "bản mới", 30], K:[400, 150, "topic ra", 34]}, edges:[["A", "K"], ["B", "K"]], directed: true});
  return mix3({
    idleTitle:"Trùng vì thử lại, vì sập, vì zombie", tick: 3100,
    idle:"Ba nguồn bản trùng mà Kafka Definitive Guide Ch.8 nêu, và cơ chế chặn từng nguồn. Không cơ chế nào bao được tác dụng phụ ra ngoài Kafka, như gửi email.",
    acts:[
      {fail:true, t:"Lỗi 1 · mất ack, thử lại thành trùng", view: dup, beats:[
        {msg:[[0, 1.8, 1, 2.6, "m7", "accent"], [1, 3.6, 0, 4.4, "ok", "accent", "lost"]],
         cap:`Leader ghi m7 nhưng câu trả lời mất, hoặc leader chết sau khi chép xong.`},
        {msg:[[0, 6, 1, 6.8, "m7", "red"]], ev:[[1, 8, "hai m7", "red", 0, 0]],
         cap:`Producer thử lại; phân vùng có hai m7. Hàng tồn kho đếm sai, hai cái ô được gửi đi.`}]},
      {fix:true, t:"Cách 1 · producer idempotent", view: dup, beats:[
        {msg:[[0, 1.8, 1, 2.6, "m7 seq9", "accent"], [1, 3.6, 0, 4.4, "ok", "accent", "lost"], [0, 6, 1, 6.8, "m7 seq9", "green"]], ev:[[1, 8, "bỏ bản trùng", "green", 0, 0]],
         cap:`PID và số thứ tự giúp broker nhận ra bản thử lại. Cái giá: tối đa 5 yêu cầu bay cùng lúc, buộc acks=all; producer khởi động lại có PID mới nên không bảo vệ qua lần khởi động.`}]},
      {fail:true, t:"Lỗi 2 · sập trước khi commit", view: crash, beats:[
        {msg:[[2, 1.8, 0, 2.6, "kết quả", "accent"]], ev:[[2, 4, "sập", "red", 0, 0]],
         cap:`Ứng dụng ghi kết quả ra topic, rồi sập trước khi commit offset đầu vào.`},
        {msg:[[2, 6, 0, 6.8, "lại lần 2", "red"]],
         cap:`Consumer thay thế đọc từ offset cũ, xử lý lại và ghi kết quả lần nữa.`}]},
      {fix:true, t:"Cách 2 · một giao dịch cho cả hai", view: crash, beats:[
        {msg:[[2, 1.8, 0, 2.6, "kết quả", "accent"], [2, 3.6, 1, 4.4, "offset", "violet"]], ev:[[2, 6, "sập", "red", 0, 0]],
         cap:`Sập trước commit thì giao dịch bị huỷ: kết quả dở không ai đọc được (read_committed), offset cũng chưa tiến. Cái giá: giao dịch thêm độ trễ; consumer read_committed chờ giao dịch mở.`}]},
      {fail:true, t:"Lỗi 3 · bản cũ tỉnh lại và ghi tiếp", view: zom, beats:[
        {n:{A:{tone:"red", dash:true}}, pk:[["B", "K", "", "accent", 0]],
         cap:`Bản cũ treo, mất nhịp tim; nhóm chia phân vùng của nó cho bản mới. Bản mới xử lý lô đó.`},
        {pk:[["A", "K", "", "red", 0]],
         cap:`Bản cũ tỉnh lại, xử lý xong lô đang cầm và ghi kết quả: trùng.`}]},
      {fix:true, t:"Cách 3 · transactional.id và epoch", view: zom, beats:[
        {e:{"A-K":{tone:"red", cut:true}}, tg:[["A", "epoch cũ", "red", 0]], n:{B:{tone:"green"}},
         cap:`Hai bản cùng transactional.id. initTransactions ở bản mới tăng epoch; yêu cầu từ epoch cũ bị từ chối (FencedProducer). Cái giá: phải đặt transactional.id ổn định qua các lần khởi động.`}]},
    ]});
};

/* =====================================================================
   14.6 Retry và dead-letter
   ===================================================================== */
const DLQN = {M:[90, 150, "topic", 30], C:[250, 150, "consumer", 32], R:[410, 60, "thử lại", 30], D:[410, 250, "DLQ", 30]};
const sceneDLQ = () => {
  const flow = V3("graph", {nodes: DLQN, edges:[["M", "C"], ["C", "R"], ["R", "C"], ["C", "D"]], directed: true});
  const kind = V3("grid", {rows:["tạm thời", "vĩnh viễn"], cols:["ví dụ", "làm gì"], X0:190, cw:110, ch:34, gy:14, Y0:140, size:13});
  const bk = V3("seq", {lanes:[["Consumer"], ["Dịch vụ B"]], T:10, X0:110, gap:130});
  return mix3({
    idleTitle:"Tin lỗi đi đâu", tick: 3000,
    idle:"Consumer gặp tin xử lý không được phải quyết định: thử lại, chuyển sang chỗ khác, hay bỏ. Kafka commit offset chứ không ack từng tin, nên quyết định này ảnh hưởng mọi tin phía sau.",
    acts:[
      {t:"Topic thử lại và kênh thư chết", view: flow, beats:[
        {pk:[["M", "C", "", "accent", 0], ["C", "R", "", "amber", 1]],
         cap:`Lỗi tạm thời: ghi tin sang topic thử lại rồi đọc tiếp tin sau. Một nhóm consumer riêng xử lý topic thử lại, có độ trễ.`},
        {pk:[["C", "D", "", "red", 0]], n:{D:{tone:"red"}},
         cap:`Tin không thể xử lý chuyển vào kênh thư chết (dead letter channel, Hohpe và Woolf), kèm lý do và topic gốc để người xem và phát lại sau.`}]},
      {t:"Phân loại lỗi", view: kind, beats:[
        {c:{"0,0":["mất mạng", "amber"], "1,0":["tin hỏng", "red"]},
         cap:`Lỗi tạm thời qua đi khi thử lại: mạng, dịch vụ phụ thuộc quá tải. Lỗi vĩnh viễn thử bao nhiêu lần cũng vậy: tin hỏng, sai lược đồ.`},
        {c:{"0,1":["thử lại", "amber"], "1,1":["DLQ ngay", "red"]}, cp:1,
         cap:`Hohpe và Woolf còn tách tin không hiểu được (invalid message channel) khỏi tin không giao được (dead letter channel).`}]},
      {t:"Thử lại có giãn cách", view: bk, beats:[
        {msg:[[0, 1.8, 1, 2.6, "lần 1", "accent"], [1, 3.4, 0, 4.2, "lỗi", "red"]],
         cap:`Gọi dịch vụ B thất bại.`},
        {msg:[[0, 5.6, 1, 6.4, "lần 2", "accent"], [1, 7.8, 0, 8.6, "ok", "green"]],
         cap:`Chờ lâu dần giữa các lần, có giới hạn số lần (Chương 2, mục 2.8). Hết lượt thì sang DLQ.`}]},
    ]});
};

const sceneDLQFail = () => {
  const hol = V3("grid", {rows:["phân vùng 3"], cols:["#30", "#31", "#32", "#33"], X0:180, cw:70, ch:34, gy:14, Y0:160, size:13});
  const lost = V3("grid", {rows:["kết quả", "commit"], cols:["#30", "#31", "#32"], X0:200, cw:84, ch:34, gy:14, Y0:140, size:13});
  const rep = V3("seq", {lanes:[["DLQ"], ["Consumer"], ["Kho"]], T:10, X0:110, gap:92});
  return mix3({
    idleTitle:"Một tin xấu chặn cả phân vùng", tick: 3100,
    idle:"Ba cách xử lý tin lỗi làm hỏng việc: thử lại mãi một tin, commit vượt qua tin lỗi, và phát lại DLQ mà không chống trùng.",
    acts:[
      {fail:true, t:"Lỗi 1 · thử lại mãi một tin hỏng", view: hol, beats:[
        {c:{"0,0":["lỗi", "red"], "0,1":["chờ", "amber"], "0,2":["chờ", "amber"], "0,3":["chờ", "amber"]},
         cap:`Tin #30 sai định dạng; consumer thử lại vô hạn. Mọi tin sau trong phân vùng đứng chờ: chặn đầu hàng (DDIA).`}]},
      {fix:true, t:"Cách 1 · hết lượt thì sang DLQ", view: hol, beats:[
        {c:{"0,0":["DLQ", "violet"], "0,1":["xong", "green"], "0,2":["xong", "green"], "0,3":["xong", "green"]},
         cap:`Giới hạn số lần thử, lỗi vĩnh viễn sang DLQ ngay. Phân vùng chạy tiếp. Cái giá: tin đó trễ thứ tự so với các tin sau cùng khoá.`}]},
      {fail:true, t:"Lỗi 2 · commit #31 khi #30 còn lỗi", view: lost, beats:[
        {c:{"0,0":["lỗi", "red"], "0,1":["xong", "green"], "1,1":["commit", "violet"]},
         cap:`#30 lỗi, #31 thành công, consumer commit #31. Commit nghĩa là mọi tin tới #31 đã xong: #30 bị bỏ qua mãi mãi.`}]},
      {fix:true, t:"Cách 2 · commit tới chỗ liền mạch", view: lost, beats:[
        {c:{"0,0":["thử lại", "amber"], "1,0":["tới #29", "green"], "0,1":["chờ", "amber"]},
         cap:`Commit tới tin cuối đã xong liền mạch, giữ #30 trong bộ đệm, pause() phân vùng và thử lại; hoặc ghi #30 sang topic thử lại rồi đi tiếp (Kafka Definitive Guide tr.287). Cái giá: phải giữ bộ đệm; topic thử lại mất thứ tự.`}]},
      {fail:true, t:"Lỗi 3 · phát lại DLQ thành trùng", view: rep, beats:[
        {msg:[[0, 1.8, 1, 2.6, "phát lại", "accent"], [1, 3.6, 2, 4.4, "trừ 100", "red"]],
         cap:`Sửa lỗi xong, phát lại cả DLQ. Một số tin đã được xử lý một phần trước khi vào DLQ: trừ tiền hai lần.`}]},
      {fix:true, t:"Cách 3 · bên nhận idempotent", view: rep, beats:[
        {msg:[[0, 1.8, 1, 2.6, "phát lại", "accent"], [1, 3.6, 2, 4.4, "id a91 ?", "green"]], ev:[[2, 6, "đã có, bỏ", "green", 0, 0]],
         cap:`Idempotent receiver: nhớ mã tin đã xử lý, hoặc thiết kế lệnh dạng "đặt bằng" thay vì "cộng thêm". Kèm cảnh báo khi DLQ có tin mới. Cái giá: bảng mã tin đã xử lý cần dọn theo thời gian.`}]},
    ]});
};

/* =====================================================================
   14.7 Xử lý luồng
   ===================================================================== */
const sceneStr = () => {
  const win = V3("chart", {x:[0, 10], y:[0, 10], xl:"giờ sự kiện →", yl:"↑ số sự kiện", xt:[[2, "10:03"], [5, "10:04"], [8, "10:05"]], yt:[]});
  const kinds = V3("grid", {rows:["tumbling", "hopping", "sliding", "session"], cols:["đặc điểm"], X0:240, cw:150, ch:32, gy:8, Y0:115, size:13});
  const join = V3("seq", {lanes:[["Sự kiện"], ["Xử lý"], ["Hồ sơ"]], T:10, X0:110, gap:92});
  return mix3({
    idleTitle:"Cửa sổ, thời gian và phép nối", tick: 3000,
    idle:"Xử lý luồng là xử lý lô cho dữ liệu không bao giờ kết thúc. Phần khó là thời gian: gom sự kiện vào cửa sổ nào, và khi nào biết cửa sổ đã đủ.",
    acts:[
      {t:"Cửa sổ một phút (tumbling)", view: win, beats:[
        {bar:{a:[2, 6, "accent", "6", 60]},
         cap:`Làm tròn dấu thời gian sự kiện xuống phút: 10:03:00 tới 10:03:59 vào một cửa sổ.`},
        {bar:{b:[5, 4, "accent", "4", 60], c:[8, 7, "violet", "7", 60]},
         cap:`Mỗi sự kiện thuộc đúng một cửa sổ. Đếm, tính trung bình theo từng cửa sổ.`}]},
      {t:"Bốn kiểu cửa sổ", view: kinds, beats:[
        {c:{"0,0":["không chồng", "accent"], "1,0":["chồng nhau", "violet"]},
         cap:`Tumbling cố định, không chồng. Hopping cố định nhưng chồng nhau, ví dụ cửa sổ 5 phút bước 1 phút.`},
        {c:{"2,0":["theo khoảng", "violet"], "3,0":["theo người", "green"]}, cp:1,
         cap:`Sliding gom mọi sự kiện cách nhau không quá một khoảng. Session không có độ dài cố định: gom hoạt động của một người, đóng khi người đó ngừng một lúc.`}]},
      {t:"Nối luồng với bảng", view: join, beats:[
        {msg:[[2, 1.8, 1, 2.6, "đổi hồ sơ", "violet"]],
         cap:`Bộ xử lý giữ bản sao cục bộ của bảng hồ sơ, cập nhật bằng luồng thay đổi (CDC).`},
        {msg:[[0, 4.2, 1, 5, "click u7", "accent"]], ev:[[1, 6.6, "click + hồ sơ", "green", 1, 0]],
         cap:`Mỗi sự kiện click tra bản cục bộ, không gọi mạng. Ngoài ra còn nối luồng với luồng (trong một cửa sổ) và bảng với bảng.`}]},
    ]});
};

const sceneStrFail = () => {
  const pt = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ đếm mỗi phút", xt:[], yt:[]});
  const late = V3("grid", {rows:["cửa sổ 37'", "tin 37' đến muộn"], cols:["xử lý"], X0:240, cw:150, ch:34, gy:14, Y0:140, size:13});
  const ck = V3("seq", {lanes:[["Nguồn"], ["Xử lý"], ["Đầu ra"]], T:10, X0:110, gap:92});
  return mix3({
    idleTitle:"Đếm sai vì thời gian và vì sập", tick: 3100,
    idle:"Kleppmann nêu ba bẫy: gom theo giờ xử lý, sự kiện đến muộn, và khôi phục sau sập làm kết quả đếm hai lần.",
    acts:[
      {fail:true, t:"Lỗi 1 · gom theo giờ xử lý", view: pt, beats:[
        {ln:{a:[[[0, 4], [4, 4]], "accent", "", "", 1]},
         cap:`Đếm yêu cầu mỗi phút theo đồng hồ máy xử lý. Ổn định ở mức 4.`},
        {ln:{b:[[[4, 4], [5, 0.5], [6, 0.5], [7, 9], [8, 4], [10, 4]], "red", "", "", 1]},
         cap:`Bộ xử lý khởi động lại một phút: đếm tụt về gần 0, rồi xử lý dồn phần tồn nên vọt lên. Thực tế lưu lượng không đổi (Hình 11-7 DDIA).`}]},
      {fix:true, t:"Cách 1 · gom theo giờ sự kiện", view: pt, beats:[
        {ln:{a:[[[0, 4], [10, 4]], "green", "", "", 1]},
         cap:`Dùng dấu thời gian trong sự kiện. Dồn tồn vẫn đếm đúng phút của nó. Cái giá: phải tin đồng hồ thiết bị gửi; DDIA gợi ý ghi ba mốc (lúc xảy ra, lúc gửi, lúc máy chủ nhận) để bù lệch đồng hồ.`}]},
      {fail:true, t:"Lỗi 2 · sự kiện đến muộn", view: late, beats:[
        {c:{"0,0":["đã xuất 120", "accent"], "1,0":["bỏ mất", "red"]},
         cap:`Đóng cửa sổ phút 37 sau một lúc không thấy tin mới, xuất 120. Rồi một điện thoại mất mạng gửi lên tin phút 37: tin đến muộn bị bỏ.`}]},
      {fix:true, t:"Cách 2 · chờ thêm, hoặc phát bản sửa", view: late, beats:[
        {c:{"0,0":["sửa: 121", "green"], "1,0":["cộng vào", "green"]},
         cap:`Hoặc bỏ tin muộn và theo dõi số bị bỏ để báo động, hoặc phát bản sửa cho cửa sổ đã xuất. Có thể dùng tin đánh dấu "không còn tin cũ hơn t". Cái giá: bên dưới phải chịu được kết quả bị sửa.`}]},
      {fail:true, t:"Lỗi 3 · sập, chạy lại, đếm hai lần", view: ck, beats:[
        {msg:[[0, 1.8, 1, 2.6, "lô 5", "accent"], [1, 3.6, 2, 4.4, "+5", "accent"]], ev:[[1, 5.6, "sập", "red", 1, 0]],
         cap:`Bộ xử lý ghi kết quả lô 5 rồi sập trước khi lưu tiến độ.`},
        {msg:[[0, 7, 1, 7.8, "lô 5", "red"]],
         cap:`Chạy lại từ điểm cũ: lô 5 được cộng hai lần.`}]},
      {fix:true, t:"Cách 3 · lưu mốc, ghi idempotent", view: ck, beats:[
        {msg:[[0, 1.8, 1, 2.6, "lô 5", "accent"], [1, 3.6, 2, 4.4, "đặt=5", "green"]], ev:[[1, 5.6, "mốc", "violet", 1, 0]],
         cap:`Spark chia lô nhỏ khoảng 1 giây; Flink lưu mốc trạng thái định kỳ. Đầu ra ghi kiểu đặt giá trị kèm offset để ghi lại không đổi gì. Cái giá: lô nhỏ thêm độ trễ; mốc tốn chỗ.`}]},
    ]});
};

/* =====================================================================
   14.8 Nhất quán trong hệ hướng sự kiện
   ===================================================================== */
const SVC = {O:[90, 80, "đơn hàng", 30], P:[90, 240, "thanh toán", 30], S:[410, 80, "giao hàng", 30], T:[250, 160, "luồng", 34]};
const sceneCon = () => {
  const sw = V3("graph", {nodes: SVC, edges:[["O", "T"], ["P", "T"], ["S", "T"]], directed: true});
  const tim = V3("seq", {lanes:[["Luồng"], ["Gửi email"], ["Trang đơn"]], T:10, X0:110, gap:92});
  const ver = V3("grid", {rows:["Bob cửa sổ 1", "Bob cửa sổ 2"], cols:["đọc", "ghi"], X0:200, cw:100, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Người ghi duy nhất", tick: 3000,
    idle:"Stopford (DEDS Ch.11): bỏ mô hình nhất quán toàn cục qua một CSDL chung, thay bằng các điểm nhất quán cục bộ nối nhau bằng luồng sự kiện.",
    acts:[
      {t:"Mỗi loại sự kiện một người ghi", view: sw, beats:[
        {pk:[["O", "T", "", "accent", 0]], n:{O:{tone:"accent"}},
         cap:`Dịch vụ đơn hàng là người duy nhất ghi topic Đơn hàng; thanh toán ghi topic Thanh toán; giao hàng ghi topic Giao hàng.`},
        {pk:[["P", "T", "", "violet", 0], ["S", "T", "", "green", 0]],
         cap:`Một luồng công việc đi qua nhiều dịch vụ, mỗi bước là một chuyển trạng thái do đúng một dịch vụ sở hữu.`}]},
      {t:"Cùng luồng, khác thời điểm", view: tim, beats:[
        {msg:[[0, 1.8, 1, 2.6, "đã xác nhận", "accent"]],
         cap:`Dịch vụ email và trang đơn hàng cùng đọc sự kiện Đơn đã xác nhận, song song.`},
        {msg:[[0, 4.6, 2, 6.4, "", "accent"]],
         cap:`Một bên luôn đi trước bên kia một chút. Dừng ghi thì cả hai hội tụ, nhưng lúc chạy thì không đồng thời: thiếu tính kịp thời.`}]},
      {t:"Mã định danh và phiên bản", view: ver, beats:[
        {c:{"0,0":["v1", "accent"], "1,0":["v1", "accent"]},
         cap:`Thực thể thay đổi được (đơn hàng, khách hàng) mang id và số phiên bản. Bob mở hồ sơ ở hai cửa sổ, cùng đọc v1.`},
        {c:{"1,1":["v2", "green"]}, cp:1,
         cap:`Bob đổi địa chỉ ở cửa sổ 2, máy chủ tăng lên v2.`}]},
    ]});
};

const sceneConFail = () => {
  const col = V3("graph", {nodes:{V:[90, 80, "kiểm tra", 30], X:[90, 240, "tính thuế", 30], O:[410, 160, "đơn #8", 34]}, edges:[["V", "O"], ["X", "O"], ["X", "V"]], directed: true});
  const tim = V3("seq", {lanes:[["Luồng"], ["Trang đơn"], ["Gửi email"]], T:10, X0:110, gap:92});
  const ver = V3("grid", {rows:["Bob cửa sổ 1", "Bob cửa sổ 2"], cols:["đọc", "ghi"], X0:200, cw:100, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Va chạm, xem trước khi có, ghi đè", tick: 3100,
    idle:"Ba lỗi nhất quán khi các dịch vụ chạy song song trên luồng sự kiện, và mẫu thiết kế cho từng lỗi.",
    acts:[
      {fail:true, t:"Lỗi 1 · hai dịch vụ cùng sửa một đơn", view: col, beats:[
        {pk:[["V", "O", "", "red", 0], ["X", "O", "", "red", 0]],
         cap:`Dịch vụ kiểm tra và dịch vụ tính thuế cùng nhận đơn #8, cùng sửa và ghi lại. Bản ghi sau đè bản trước: đơn mất kết quả kiểm tra hoặc mất thuế.`}]},
      {fix:true, t:"Cách 1 · chạy nối tiếp, một chủ", view: col, beats:[
        {pk:[["X", "V", "", "green", 0], ["V", "O", "", "green", 1]], n:{O:{tone:"green"}}, e:{"X-O":{tone:"amber", cut:true}},
         cap:`Cho tính thuế chạy trước, kiểm tra đọc sự kiện đã có thuế; hoặc mỗi dịch vụ chỉ sở hữu một chuyển trạng thái. Cái giá: thêm độ trễ vì chạy nối tiếp.`}]},
      {fail:true, t:"Lỗi 2 · email trỏ tới trang cũ", view: tim, beats:[
        {msg:[[0, 1.8, 2, 3.4, "đã xác nhận", "accent"]], ev:[[2, 4.6, "gửi link", "amber", 1, 0]],
         cap:`Email đến trước, người dùng bấm link ngay.`},
        {msg:[[0, 6, 1, 6.8, "", "accent"]],
         cap:`Trang đơn hàng chưa đọc tới sự kiện đó: người dùng thấy đơn ở trạng thái cũ.`}]},
      {fix:true, t:"Cách 2 · sự kiện \"trang đã cập nhật\"", view: tim, beats:[
        {msg:[[0, 1.8, 1, 2.6, "đã xác nhận", "accent"], [1, 4.4, 2, 5.2, "đã cập nhật", "green"]], ev:[[2, 6.6, "gửi link", "green", 1, 0]],
         cap:`Dịch vụ đơn hàng phát sự kiện View Updated; email chỉ gửi sau sự kiện đó. Hoặc trang chờ tới phiên bản người dùng cần. Cái giá: thêm một sự kiện và độ trễ.`}]},
      {fail:true, t:"Lỗi 3 · cửa sổ cũ ghi đè bản mới", view: ver, beats:[
        {c:{"0,0":["v1", "accent"], "1,0":["v1", "accent"], "1,1":["v2", "green"], "0,1":["đè v2", "red"]},
         cap:`Bob quay về cửa sổ 1 (vẫn v1), đổi số điện thoại và lưu. Không kiểm phiên bản thì địa chỉ mới bị mất.`}]},
      {fix:true, t:"Cách 3 · kiểm phiên bản khi ghi", view: ver, beats:[
        {c:{"0,0":["v1", "accent"], "1,0":["v1", "accent"], "1,1":["v2", "green"], "0,1":["từ chối", "green"]},
         cap:`Lệnh ghi mang phiên bản đã đọc; khác phiên bản hiện tại thì từ chối, Bob tải lại và sửa tiếp (DEDS tr.124). Cái giá: người dùng phải làm lại; cần người ghi duy nhất để kiểm được.`}]},
    ]});
};
/* =====================================================================
   Ôn tập
   ===================================================================== */
function quizHTML(el){
  const Q = [
    ["Ứng dụng ghi vào CSDL rồi ghi vào chỉ mục tìm kiếm. Hai khách ghi cùng khoá gần nhau. Rủi ro gì?", ["Không sao, cả hai đều được ghi", "Hai nơi nhận theo thứ tự khác nhau và lệch mãi mà không có lỗi nào", "CSDL khoá chỉ mục"], 1, "DDIA Ch.11 Hình 11-4 về ghi kép; sửa bằng change data capture."],
    ["Gộp nhật ký (log compaction) giữ lại gì?", ["Mọi bản ghi trong 7 ngày", "Bản ghi mới nhất của mỗi khoá; tombstone làm khoá biến mất", "Chỉ bản ghi đầu tiên"], 1, "DDIA tr.478; Kafka Definitive Guide Ch.6."],
    ["Consumer Kafka được đọc tới đâu?", ["Tới tin cuối leader đã ghi", "Tới high-water mark: tin mà mọi bản trong ISR đã có", "Tới tin mà follower chậm nhất có"], 1, "Kafka Definitive Guide Ch.6 về ISR và high-water mark."],
    ["Controller cũ tỉnh dậy sau GC dài và gửi lệnh. Broker làm gì?", ["Làm theo", "Bỏ lệnh vì epoch controller nhỏ hơn epoch đã thấy", "Tự bầu lại"], 1, "Rào zombie bằng controller epoch, cùng ý với term của Raft."],
    ["Producer dùng acks=1. Leader ghi xong, trả ok, rồi chết trước khi follower chép. Kết quả?", ["Tin vẫn an toàn", "Tin mất dù producer tin là đã ghi", "Producer tự gửi lại"], 1, "Kafka Definitive Guide tr.276 đến 277."],
    ["Ba bản sao, min.insync.replicas=2, còn đúng một bản trong ISR. Producer acks=all thì sao?", ["Ghi bình thường", "Nhận NotEnoughReplicasException; phân vùng chỉ đọc", "Ghi vào follower ngoài ISR"], 1, "Thà ngừng ghi còn hơn ghi vào một bản rồi mất."],
    ["Bật unclean.leader.election.enable=true có hại gì?", ["Chậm hơn", "Bản sao ngoài ISR lên leader, mất các tin đã commit", "Không hại gì"], 1, "Ví dụ offset 100 tới 200 trong Kafka Definitive Guide tr.272."],
    ["Consumer tự commit mỗi 5 giây, sập 3 giây sau lần commit. Điều gì xảy ra?", ["Mất 3 giây tin", "Tin của 3 giây đó bị xử lý lại bởi consumer khác", "Không gì cả"], 1, "Kafka Definitive Guide tr.166."],
    ["Vì sao thêm phân vùng vào topic có thể làm đảo thứ tự sự kiện theo khoá?", ["Vì Kafka xoá tin cũ", "Vì khoá được băm sang phân vùng khác, sự kiện cũ và mới của cùng khoá tách ra", "Vì consumer group đổi tên"], 1, "Kafka Definitive Guide tr.125: ánh xạ khoá chỉ ổn định khi số phân vùng không đổi."],
    ["Ứng dụng đọc, xử lý, ghi ra topic khác rồi sập trước khi commit offset. Cái gì chặn được kết quả trùng?", ["acks=all", "Giao dịch gồm cả kết quả và offset, consumer phía sau đọc read_committed", "Tăng số phân vùng"], 1, "Kafka Definitive Guide Ch.8."],
    ["Tin #30 lỗi, #31 xử lý xong. Commit #31 thì sao?", ["#30 sẽ được thử lại", "#30 bị coi là xong và bị bỏ qua mãi mãi", "Kafka từ chối commit"], 1, "Kafka commit offset, không ack từng tin (tr.287)."],
    ["Bộ đếm mỗi phút vọt lên sau khi bộ xử lý khởi động lại, dù lưu lượng không đổi. Nguyên nhân?", ["Mạng nghẽn", "Gom theo giờ xử lý thay vì giờ sự kiện", "Thiếu phân vùng"], 1, "DDIA Hình 11-7."],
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
   Nội dung các bước. Nguồn chính: KAFKA = Kafka: The Definitive Guide ấn bản 2
   (Ch.3, 4, 6, 7, 8; bản Việt chỉ dịch một số chương nên trang khác, ghi riêng);
   DDIA = Kleppmann ấn bản 1, Ch.11 (bản Việt ấn bản 2, Ch.12); DEDS = Stopford;
   EIP = Hohpe và Woolf. Trang sách là trang PDF.
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
const failBody = ({sym, cause, fixes, after = ""}) =>
  note("fail", `<b>Biểu hiện.</b> ${sym}`) +
  `<h4 class="sec">Nguyên nhân</h4><p>${cause}</p>` +
  `<h4 class="sec">Cách khắc phục</h4><ol class="fixes">${fixes.map(([nm, how, cost], i) => `<li><b>Cách ${i + 1} · ${nm}.</b> ${how}${cost ? `<span class="cost">Cái giá: ${cost}</span>` : ""}</li>`).join("")}</ol>` + after;
const thin = html => note("deep", `<b>Nguồn mỏng.</b> ${html}`);
const K = (p, label, vi) => ["KAFKA", p, label, {vi}];
const D11 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.12"}];

const STEPS = [
 { short:"Nguồn sự thật", tag:"14.1 Cơ chế", cls:"", title:"Nhật ký làm nguồn sự thật",
   scene: sceneSrc,
   body:`<p>Chương 13 dựng một dịch vụ quanh một commit log. Chương này nhìn rộng ra: cả một tổ chức có thể xoay quanh nhật ký. Kleppmann chỉ ra rằng nhật ký nhân bản của CSDL vốn đã là một dòng sự kiện ghi; nếu mọi sự kiện được áp theo cùng thứ tự thì mọi bản sao ra cùng trạng thái. Đưa dòng đó ra ngoài thì chỉ mục tìm kiếm, cache, kho dữ liệu đều là <b>dữ liệu dẫn xuất</b> dựng từ cùng một nguồn.</p>
     <p><b>Môi giới dựa trên nhật ký</b> như Kafka nối tin vào tệp của từng phân vùng. Khác hàng đợi kiểu JMS, đọc không xoá tin: nhiều bên đọc độc lập, mỗi bên chỉ cần nhớ một offset, bên mới có thể đọc lại từ đầu. Đổi lại, số consumer làm việc song song không quá số phân vùng, và một tin chậm chặn các tin sau trong cùng phân vùng.</p>
     <p>Hai cách dùng: <b>change data capture</b> trích thay đổi từ CSDL hiện có; <b>event sourcing</b> lấy chính sự kiện nghiệp vụ làm nguồn và dựng trạng thái từ đó. Với dòng thay đổi theo khoá, <b>gộp nhật ký</b> giữ bản mới nhất của mỗi khoá, nên nhật ký luôn đủ để dựng lại trạng thái.</p>`
     + lab(`Dựng Postgres, Debezium và Kafka bằng Docker Compose; sửa một bảng và xem sự kiện thay đổi trong topic. Viết một consumer dựng lại bảng đó trong SQLite từ offset 0, rồi bật compaction cho topic và kiểm tra bản dựng lại vẫn đúng.`),
   src:[D11(470,"Ch.11 môi giới dựa trên nhật ký",548),D11(471,"Ch.11 consumer offsets",549),D11(474,"Ch.11 CSDL và luồng",552),D11(476,"Ch.11 Change Data Capture",554),D11(478,"Ch.11 log compaction",557),D11(479,"Ch.11 Event Sourcing",559),K(27,"Ch.1 commit log phân tán",12),["DEDS",70,"Ch.7 Event Sourcing, CQRS"]] },

 { short:"Lỗi: ghi kép", tag:"14.1 Lỗi và cách sửa", cls:"fail", title:"Hai nơi ghi, hai sự thật",
   scene: sceneSrcFail,
   body: failBody({
     sym:`Chỉ mục tìm kiếm cho kết quả khác CSDL, không có lỗi nào trong nhật ký; hoặc một hệ dẫn xuất mới thêm vào thiếu hẳn dữ liệu cũ.`,
     cause:`Ứng dụng tự ghi vào nhiều nơi (ghi kép): hai lệnh ghi đồng thời có thể đến hai nơi theo thứ tự khác nhau, và một lệnh có thể thành công ở nơi này, thất bại ở nơi kia. Nhật ký chỉ giữ theo thời gian nên hệ mới không thấy các khoá không đổi gần đây.`,
     fixes:[["Change data capture", `ứng dụng chỉ ghi CSDL; một bộ đọc nhật ký nhân bản (Debezium, Kafka Connect) đưa thay đổi vào Kafka theo đúng thứ tự commit; mọi hệ dẫn xuất đọc từ đó.`, `thêm hệ phải vận hành; hệ dẫn xuất trễ sau CSDL.`],
            ["Gộp nhật ký theo khoá", `bật compaction: mỗi khoá luôn còn bản mới nhất, hệ mới đọc từ đầu là đủ trạng thái hiện tại.`, `mất lịch sử từng thay đổi; gộp chạy nền tốn I/O.`]] }),
   src:[D11(474,"Ch.11 ghi kép",552),D11(475,"Ch.11 Hình 11-4",553),D11(478,"Ch.11 log compaction",557),K(259,"Ch.6 compaction, tombstone",169)] },

 { short:"Kafka bên trong", tag:"14.2 Cơ chế", cls:"", title:"Controller, ISR và high-water mark",
   scene: sceneKin,
   body:`<p>Mỗi phân vùng có một leader và vài follower trên các broker khác nhau. Một broker làm <b>controller</b>: theo dõi broker vào ra cụm và bầu leader cho các phân vùng. Bản cũ dùng nút tạm <code>/controller</code> trong ZooKeeper; từ Kafka 2.8 có <b>KRaft</b>, một nhóm controller chạy Raft (Chương 12). Mỗi lần đổi controller thì tăng <b>epoch</b>.</p>
     <p>Follower kéo dữ liệu bằng chính yêu cầu Fetch mà consumer dùng, kèm offset muốn đọc tiếp, nên leader biết mỗi bản sao đã có tới đâu. Bản sao theo kịp trong <code>replica.lag.time.max.ms</code> (mặc định 30 giây từ Kafka 2.5, trước đó 10 giây) thuộc <b>ISR</b>; chỉ bản trong ISR được lên leader. Offset cuối mà mọi bản trong ISR có là <b>high-water mark</b>: consumer chỉ đọc tới đó.</p>
     <p>Leader ghi vào bộ đệm hệ tệp và không chờ fsync; độ bền đến từ nhân bản. Yêu cầu acks=all nằm trong <b>purgatory</b> tới khi ISR đã fetch đủ.</p>`,
   src:[K(222,"Ch.6 cluster membership",132),K(223,"Ch.6 controller",133),K(224,"Ch.6 controller epoch, KRaft",135),K(230,"Ch.6 high-water mark",140),K(231,"Ch.6 in-sync replicas",141),K(237,"Ch.6 produce request",147),K(238,"Ch.6 purgatory, fetch",148)] },

 { short:"Lỗi: lõi Kafka", tag:"14.2 Lỗi và cách sửa", cls:"fail", title:"Controller ma, follower chậm, leader dồn",
   scene: sceneKinFail,
   body: failBody({
     sym:`Hai controller ra lệnh trái nhau; mọi producer acks=all treo vì một follower nghẽn; một broker quá tải vì gánh hết leader.`,
     cause:`Controller dừng vì GC lâu, mất phiên, cụm bầu controller mới, rồi bản cũ tỉnh lại không biết mình mất chức. Nếu chờ mọi bản sao thì bản chậm nhất quyết định tốc độ. Sau khi broker khởi động lại, leader ở lại chỗ đã chuyển tới.`,
     fixes:[["Epoch rào controller cũ", `mỗi lệnh mang epoch; broker bỏ lệnh có epoch nhỏ hơn epoch đã thấy.`, `mọi lệnh phải mang và so epoch.`],
            ["Loại follower chậm khỏi ISR", `quá replica.lag.time.max.ms thì ra khỏi ISR, high-water mark tiến theo các bản còn lại; theo kịp thì vào lại.`, `ít bản sao giữ tin hơn trong lúc đó; cần min.insync.replicas để chặn đáy (14.3).`],
            ["Leader ưu tiên", `bản sao đầu danh sách được rải đều khi tạo topic; auto.leader.rebalance.enable bầu lại về nó khi nó đã theo kịp.`, `thêm một lượt đổi leader và khách phải tìm lại leader.`]] }),
   src:[K(223,"Ch.6 controller epoch",133),K(224,"Ch.6 zombie fencing",135),K(231,"Ch.6 out of sync sau 10 giây",141),K(232,"Ch.6 replica.lag.time.max.ms, preferred leader",142)] },

 { short:"Giao nhận tin cậy", tag:"14.3 Cơ chế", cls:"", title:"Bao nhiêu bản sao mới gọi là đã ghi",
   scene: sceneRel,
   body:`<p>Kafka hứa: tin <b>đã commit</b>, tức đã có ở mọi bản trong ISR, không mất khi còn ít nhất một bản sao sống. Mọi thứ khác là cấu hình, ở ba phía.</p>
     <p><b>Producer</b>: <code>acks=0</code> không chờ ai; <code>acks=1</code> chờ leader; <code>acks=all</code> chờ cả ISR. Lỗi thử lại được (như LEADER_NOT_AVAILABLE) nên để producer thử lại tới hạn <code>delivery.timeout.ms</code>.</p>
     <p><b>Broker</b>: hệ số nhân bản (thường 3, rải qua các rack); <code>min.insync.replicas</code> để acks=all thật sự nghĩa là ít nhất hai bản; <code>unclean.leader.election.enable=false</code> để bản ngoài ISR không lên leader. <b>Consumer</b>: commit sau khi xử lý (14.4).</p>
     <p>Đây là đánh đổi giữa sẵn sàng và nhất quán ở Chương 6, nay thành vài dòng cấu hình.</p>`,
   src:[K(271,"Ch.7 replication factor, unclean leader election",181),K(274,"Ch.7 min.insync.replicas",184),K(278,"Ch.7 send acknowledgments",188),K(279,"Ch.7 acks=all, thử lại",189),K(280,"Ch.7 retries, delivery.timeout.ms",190)] },

 { short:"Lỗi: mất tin", tag:"14.3 Lỗi và cách sửa", cls:"fail", title:"Tưởng đã ghi mà mất tin",
   scene: sceneRelFail,
   body: failBody({
     sym:`Producer nhận ok nhưng tin không bao giờ tới consumer; sau một sự cố mạng, một dải offset biến mất và các consumer thấy lịch sử khác nhau.`,
     cause:`acks=1 trả ok trước khi chép, leader chết là mất. Khi chỉ còn bản ngoài ISR, cho nó lên leader (unclean) thì mọi tin nó thiếu biến mất, kể cả tin đã đọc. Code producer nuốt lỗi LEADER_NOT_AVAILABLE thì tin không bao giờ tới broker.`,
     fixes:[["acks=all", `chỉ ok khi ISR đã có tin.`, `độ trễ ghi cao nhất.`],
            ["Cấm bầu bẩn, đòi 2 bản", `unclean.leader.election.enable=false và min.insync.replicas=2: không ai nhận tin một mình, phân vùng đợi bản đầy đủ quay lại.`, `phân vùng có thể ngoại tuyến hàng giờ; khi chỉ còn một bản thì ngừng ghi.`],
            ["Thử lại có hạn, bật idempotence", `để retries mặc định, giới hạn bằng delivery.timeout.ms, bật enable.idempotence để thử lại không sinh trùng.`, `lỗi không thử lại được (tin quá lớn, sai cấu hình) vẫn phải tự xử lý.`]] }),
   src:[K(272,"Ch.7 ví dụ offset 100 đến 200",182),K(273,"Ch.7 unclean.leader.election.enable",183),K(274,"Ch.7 NotEnoughReplicasException",184),K(276,"Ch.7 producer với acks=1",186),K(277,"Ch.7 LEADER_NOT_AVAILABLE",187)] },

 { short:"Consumer group", tag:"14.4 Cơ chế", cls:"", title:"Chia phân vùng, nhớ offset, giữ thứ tự",
   scene: sceneGrp,
   body:`<p>Các consumer cùng <code>group.id</code> chia nhau phân vùng: mỗi phân vùng thuộc đúng một consumer trong nhóm. Thêm hay bớt consumer, hay consumer ngừng gửi nhịp tim tới <b>group coordinator</b>, thì nhóm <b>rebalance</b>.</p>
     <p>Kafka không ack từng tin. Consumer <b>commit offset</b>, nghĩa là "mọi tin trước đây đã xong"; consumer mới nhận phân vùng bắt đầu từ offset đã commit. Commit tự động mỗi <code>auto.commit.interval.ms</code> (mặc định 5 giây) tiện nhưng không biết tin nào đã thật sự xử lý; commitSync cho mình chọn lúc.</p>
     <p>Kafka chỉ giữ <b>thứ tự trong một phân vùng</b>. Producer băm khoá để chọn phân vùng, nên mọi sự kiện cùng khoá (một tài khoản, một đơn hàng) giữ đúng thứ tự, miễn số phân vùng không đổi.</p>`,
   src:[K(137,"Ch.4 consumer group",79),K(145,"Ch.4 heartbeat, group coordinator",87),K(166,"Ch.4 commit tự động",108),K(167,"Ch.4 commitSync",109),K(111,"Ch.3 đảm bảo thứ tự",53),K(124,"Ch.3 băm khoá chọn phân vùng",66),["DEDS",37,"Ch.4 thứ tự theo khoá"]] },

 { short:"Lỗi: trùng, dừng", tag:"14.4 Lỗi và cách sửa", cls:"fail", title:"Xử lý trùng, dừng cả nhóm, đảo thứ tự",
   scene: sceneGrpFail,
   body: failBody({
     sym:`Sau một lần consumer sập, một loạt tin bị xử lý hai lần; mỗi lần triển khai, cả nhóm dừng đọc một lúc; sau khi tăng phân vùng, sự kiện của cùng một tài khoản đến sai thứ tự.`,
     cause:`Commit theo giờ không khớp với việc xử lý. Rebalance kiểu eager thu hồi mọi phân vùng của mọi consumer. Ánh xạ khoá sang phân vùng chỉ ổn định khi số phân vùng không đổi; thử lại với nhiều yêu cầu bay cùng lúc cũng có thể đảo thứ tự.`,
     fixes:[["Commit sau khi xử lý", `tắt enable.auto.commit, commitSync sau khi xử lý xong lô; xử lý idempotent để chịu được một lô trùng.`, `chờ broker mỗi lần commit; vẫn có thể trùng một lô.`],
            ["Rebalance từng phần, thành viên tĩnh", `cooperative rebalance chỉ chuyển các phân vùng cần chuyển; group.instance.id giữ phân vùng khi máy khởi động lại nhanh.`, `vài vòng mới ổn định; thành viên tĩnh chết thì tới hết phiên mới bị phát hiện.`],
            ["Đủ phân vùng từ đầu, bật idempotence", `tạo topic với đủ phân vùng và không thêm; idempotence giữ thứ tự khi thử lại với tối đa 5 yêu cầu bay.`, `phải ước lượng trước; cần thêm thì làm topic mới.`]] }),
   src:[K(144,"Ch.4 eager và cooperative rebalance",86),K(147,"Ch.4 static membership",89),K(166,"Ch.4 trùng khi tự commit",108),K(113,"Ch.3 enable.idempotence",55),K(125,"Ch.3 thêm phân vùng đổi ánh xạ khoá",67)] },

 { short:"Exactly-once", tag:"14.5 Cơ chế", cls:"", title:"Producer idempotent và giao dịch",
   scene: sceneEO,
   body:`<p>Mục 2.3 đã nói "đúng một lần" thật ra là "ít nhất một lần cộng với khử trùng". Kafka làm điều đó bằng hai cơ chế.</p>
     <p><b>Producer idempotent</b>: mỗi tin mang mã producer (PID) và số thứ tự; broker nhớ 5 số cuối của mỗi phân vùng và bỏ bản trùng. Follower cũng giữ các số này nên leader mới tiếp tục được.</p>
     <p><b>Giao dịch</b> cho chuỗi đọc, xử lý, ghi: producer có <code>transactional.id</code> ghi kết quả vào nhiều phân vùng và ghi offset đầu vào trong cùng một giao dịch; commit hay huỷ cùng lúc. Consumer phía sau đặt <code>isolation.level=read_committed</code> để chỉ thấy phần đã commit. Giao dịch không bao được tác dụng phụ ra ngoài Kafka như gửi email hay gọi API.</p>`,
   src:[K(296,"Ch.8 idempotent producer",206),K(297,"Ch.8 PID và số thứ tự",207),K(299,"Ch.8 broker failure",209),K(307,"Ch.8 transactional.id, epoch",217),K(309,"Ch.8 read_committed, LSO",219),K(310,"Ch.8 giao dịch không giải quyết gì",220),["DEDS",126,"Ch.12 Transactions, but Not as We Know Them"]] },

 { short:"Lỗi: trùng", tag:"14.5 Lỗi và cách sửa", cls:"fail", title:"Trùng vì thử lại, vì sập, vì zombie",
   scene: sceneEOFail,
   body: failBody({
     sym:`Đơn hàng bị tính hai lần, hàng tồn kho lệch, báo cáo tổng hợp cao hơn thực tế.`,
     cause:`Producer thử lại khi mất câu trả lời. Ứng dụng sập giữa lúc ghi kết quả và commit offset nên xử lý lại. Một bản ứng dụng treo rồi tỉnh, tiếp tục ghi kết quả cho phân vùng đã chuyển sang bản khác.`,
     fixes:[["Producer idempotent", `PID và số thứ tự để broker bỏ bản thử lại.`, `tối đa 5 yêu cầu bay, buộc acks=all; PID mới sau khi khởi động lại.`],
            ["Một giao dịch cho kết quả và offset", `sập trước commit thì cả hai bị huỷ; consumer read_committed không thấy kết quả dở.`, `thêm độ trễ; consumer chờ giao dịch mở (tối đa transaction.timeout.ms).`],
            ["transactional.id và epoch", `bản mới gọi initTransactions làm tăng epoch; bản cũ bị FencedProducer.`, `phải giữ transactional.id ổn định qua các lần khởi động.`]] }),
   src:[K(297,"Ch.8 bản trùng do thử lại",207),K(304,"Ch.8 xử lý lại khi sập",214),K(305,"Ch.8 zombie",215),K(308,"Ch.8 FencedProducer",218)] },

 { short:"Retry và DLQ", tag:"14.6 Cơ chế", cls:"", title:"Tin lỗi đi đâu",
   scene: sceneDLQ,
   body:`<p>Consumer gặp tin xử lý không được có ba lựa chọn: thử lại, chuyển sang chỗ khác, hay bỏ. Vì Kafka commit offset theo phân vùng, lựa chọn này ảnh hưởng mọi tin phía sau.</p>
     <p>Trước hết <b>phân loại lỗi</b>. Lỗi tạm thời (mạng, dịch vụ phụ thuộc quá tải) thì thử lại có giãn cách và giới hạn (mục 2.8). Lỗi vĩnh viễn (tin hỏng, sai lược đồ) thì thử bao nhiêu cũng vậy.</p>
     <p>Kafka Definitive Guide nêu hai mẫu: commit tới tin cuối đã xong, giữ phần còn lại trong bộ đệm, <code>pause()</code> và thử lại; hoặc ghi tin lỗi sang <b>topic thử lại</b> rồi đi tiếp, giống hàng đợi thư chết. Hohpe và Woolf tách <b>invalid message channel</b> (tin không hiểu được) khỏi <b>dead letter channel</b> (tin không giao được), và ghi kèm kênh gốc để chẩn đoán và phát lại.</p>`
     + thin(`Đề cương dự kiến dùng lab LAB-G4 của bộ Ouroboros cho phần này, nhưng tệp lab không có trong bản sao mình đang làm. Trang dựa vào Kafka Definitive Guide và Enterprise Integration Patterns.`),
   src:[K(287,"Ch.7 retry topic, giống dead letter queue",197),["EIP",120,"Invalid Message Channel"],["EIP",122,"Dead Letter Channel"],["EIP",123,"Dead Letter Channel, cách hoạt động"],D11(471,"Ch.11 chặn đầu hàng",549)] },

 { short:"Lỗi: tin xấu", tag:"14.6 Lỗi và cách sửa", cls:"fail", title:"Một tin xấu chặn cả phân vùng",
   scene: sceneDLQFail,
   body: failBody({
     sym:`Độ trễ của một phân vùng tăng mãi trong khi các phân vùng khác bình thường; hoặc một tin lỗi lặng lẽ biến mất; hoặc phát lại DLQ làm trừ tiền hai lần.`,
     cause:`Thử lại vô hạn một tin hỏng chặn mọi tin phía sau (chặn đầu hàng). Commit offset của tin sau đánh dấu luôn tin lỗi là xong. Tin trong DLQ có thể đã được xử lý một phần trước khi lỗi.`,
     fixes:[["Hết lượt thì sang DLQ", `giới hạn số lần thử, lỗi vĩnh viễn sang DLQ ngay, kèm lý do và topic gốc.`, `tin đó lệch thứ tự so với các tin sau cùng khoá.`],
            ["Commit tới chỗ liền mạch", `chỉ commit tới tin cuối đã xong liền mạch; giữ tin lỗi trong bộ đệm và pause(), hoặc chuyển sang topic thử lại.`, `giữ bộ đệm tốn bộ nhớ; topic thử lại mất thứ tự.`],
            ["Bên nhận idempotent", `nhớ mã tin đã xử lý hoặc dùng lệnh dạng "đặt bằng"; cảnh báo khi DLQ có tin mới.`, `bảng mã tin cần dọn theo thời gian.`]] }),
   src:[K(287,"Ch.7 đừng commit #31 khi #30 lỗi",197),["EIP",469,"Idempotent Receiver"],["EIP",470,"Idempotent Receiver, khử trùng"],D11(471,"Ch.11 head-of-line blocking",549)] },

 { short:"Xử lý luồng", tag:"14.7 Cơ chế", cls:"", title:"Cửa sổ, thời gian và phép nối",
   scene: sceneStr,
   body:`<p>Xử lý luồng giống xử lý lô cho dữ liệu không kết thúc. Phần khó là <b>thời gian</b>: dùng giờ sự kiện (lúc việc xảy ra) hay giờ xử lý (lúc máy đọc tới), và khi nào biết một cửa sổ đã đủ.</p>
     <p>Bốn kiểu cửa sổ: <b>tumbling</b> cố định, không chồng; <b>hopping</b> cố định, chồng nhau; <b>sliding</b> gom các sự kiện cách nhau không quá một khoảng; <b>session</b> theo hoạt động của một người, đóng khi người đó ngừng một lúc.</p>
     <p>Ba kiểu nối: luồng với luồng trong một cửa sổ (tìm kiếm và click), luồng với bảng (bộ xử lý giữ bản sao cục bộ của bảng, cập nhật bằng CDC), bảng với bảng (duy trì một view đã nối). Kết quả nối phụ thuộc thứ tự sự kiện giữa các luồng, nên cùng đầu vào có thể ra kết quả khác nếu thứ tự khác.</p>`,
   src:[D11(491,"Ch.11 giờ sự kiện và giờ xử lý",574),D11(494,"Ch.11 các kiểu cửa sổ",578),D11(495,"Ch.11 Stream Joins",579),["DEDS",60,"Ch.6 Processing Events with Stateful Functions"]] },

 { short:"Lỗi: đếm sai", tag:"14.7 Lỗi và cách sửa", cls:"fail", title:"Đếm sai vì thời gian và vì sập",
   scene: sceneStrFail,
   body: failBody({
     sym:`Biểu đồ lưu lượng có hố rồi gai sau mỗi lần triển khai; tổng theo phút lệch với số thật; sau khi bộ xử lý khởi động lại, tổng bị cộng thừa.`,
     cause:`Gom theo giờ xử lý nên mọi độ trễ hiện thành sai số. Sự kiện đến muộn (thiết bị mất mạng, đệm lâu) sau khi cửa sổ đã đóng. Kết quả đã ghi ra ngoài trước khi lưu tiến độ, chạy lại thì ghi lần nữa.`,
     fixes:[["Gom theo giờ sự kiện", `dùng dấu thời gian trong sự kiện; ghi ba mốc (lúc xảy ra, lúc gửi theo đồng hồ thiết bị, lúc máy chủ nhận) để ước lượng lệch đồng hồ.`, `phải tin đồng hồ của bên gửi.`],
            ["Chờ thêm hoặc phát bản sửa", `bỏ tin muộn nhưng đếm số bị bỏ để báo động, hoặc phát bản sửa cho cửa sổ đã xuất; tin đánh dấu "không còn tin cũ hơn t".`, `bên dưới phải chịu được kết quả bị sửa.`],
            ["Lưu mốc và ghi idempotent", `chia lô nhỏ khoảng 1 giây (Spark) hoặc lưu mốc trạng thái định kỳ (Flink); đầu ra ghi kiểu đặt giá trị kèm offset, hoặc dùng giao dịch như 14.5.`, `lô nhỏ thêm độ trễ; mốc tốn chỗ lưu.`]] }),
   src:[D11(491,"Ch.11 vì sao xử lý bị trễ",574),D11(492,"Ch.11 Hình 11-7, biết khi nào đủ",576),D11(493,"Ch.11 đồng hồ của ai",576),D11(499,"Ch.11 microbatching, checkpointing",583),D11(500,"Ch.11 idempotence",585)] },

 { short:"Nhất quán", tag:"14.8 Cơ chế", cls:"", title:"Người ghi duy nhất",
   scene: sceneCon,
   body:`<p>Stopford (DEDS Ch.11) gọi "nhất quán trực giác" là thứ ta quen từ chương trình một luồng và CSDL: ghi xong là mọi người thấy. Một nhóm dịch vụ nối bằng luồng sự kiện không có điều đó; mỗi dịch vụ đọc tới một vị trí khác nhau, tức thiếu <b>tính kịp thời</b>, dù cuối cùng hội tụ.</p>
     <p>Thay vì kéo cả hệ về một CSDL chung, ông dùng <b>nguyên tắc người ghi duy nhất</b>: mỗi loại sự kiện chỉ một dịch vụ được ghi (đơn hàng ghi topic Đơn hàng, thanh toán ghi topic Thanh toán). Tạo ra các điểm nhất quán cục bộ nối nhau bằng luồng. Biến thể: topic lệnh cho phép ai cũng gửi yêu cầu, còn sự kiện chỉ một bên ghi; hoặc mỗi dịch vụ sở hữu một chuyển trạng thái.</p>
     <p>Thực thể thay đổi được mang <b>id và phiên bản</b> để kiểm soát ghi đồng thời.</p>`,
   src:[["DEDS",116,"Ch.11 Consistency and Concurrency"],["DEDS",119,"Ch.11 timeliness"],["DEDS",121,"Ch.11 single writer principle"],["DEDS",122,"Ch.11 điểm nhất quán cục bộ"],["DEDS",123,"Ch.11 command topic"],["DEDS",124,"Ch.11 identity và version"]] },

 { short:"Lỗi: va chạm", tag:"14.8 Lỗi và cách sửa", cls:"fail", title:"Va chạm, xem trước khi có, ghi đè",
   scene: sceneConFail,
   body: failBody({
     sym:`Đơn hàng mất kết quả kiểm tra hoặc mất thuế; người dùng bấm link trong email và thấy trạng thái cũ; thay đổi của người dùng biến mất khi họ sửa ở hai cửa sổ.`,
     cause:`Hai dịch vụ cùng sửa một thực thể song song. Hai bên đọc cùng luồng ở tốc độ khác nhau. Lệnh ghi dựa trên bản đọc cũ đè lên bản mới hơn.`,
     fixes:[["Chạy nối tiếp, mỗi chuyển một chủ", `xếp dịch vụ thành chuỗi (thuế rồi kiểm tra), hoặc mỗi dịch vụ chỉ sở hữu một chuyển trạng thái.`, `thêm độ trễ vì chạy nối tiếp.`],
            ["Sự kiện đã cập nhật", `trang đơn phát sự kiện View Updated, email chỉ gửi sau đó; hoặc trang chờ tới phiên bản cần.`, `thêm một sự kiện và độ trễ.`],
            ["Kiểm phiên bản khi ghi", `lệnh ghi mang phiên bản đã đọc; khác phiên bản hiện tại thì từ chối.`, `người dùng phải làm lại; cần người ghi duy nhất để kiểm được.`]] }),
   src:[["DEDS",120,"Ch.11 collisions and merging"],["DEDS",119,"Ch.11 timeliness, View Updated"],["DEDS",124,"Ch.11 version và ghi đồng thời"],["DEDS",125,"Ch.11 giới hạn của mẫu"]] },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 14",
   html: quizHTML,
   body:`<p>Mười hai câu chốt lại chương, mỗi câu gắn với một lỗi đã gặp. Chọn đáp án để xem giải thích và chỗ đọc.</p>`
     + lab(`Dựng cụm Kafka ba broker bằng Docker. Topic 3 bản sao, min.insync.replicas=2. Viết producer gửi số tăng dần với acks=1 rồi acks=all, giết leader giữa chừng bằng docker kill, và đếm số bị mất ở consumer trong mỗi trường hợp.`)
     + lab(`Viết một ứng dụng đọc, xử lý, ghi (cộng dồn theo khoá) dùng giao dịch. Giết tiến trình ngẫu nhiên 20 lần; kiểm tra tổng cuối bằng tổng đúng khi đọc với read_committed và khác khi đọc với read_uncommitted.`)
     + lab(`Thêm topic thử lại và DLQ cho consumer ở lab trên: một tỉ lệ tin cố ý hỏng phải vào DLQ sau 3 lần, phân vùng không bao giờ đứng; phát lại DLQ sau khi sửa và chứng minh không trừ hai lần.`)
     + note("tip", `<b>Chương sau.</b> Chương 15 đi tiếp từ đây tới giao dịch qua nhiều dịch vụ: saga, outbox, bù trừ và cách giữ nhất quán khi không có giao dịch phân tán.`),
   src:[K(221,"Ch.6 Kafka Internals",131),K(263,"Ch.7 Reliable Data Delivery",173),K(295,"Ch.8 Exactly-Once Semantics",205),D11(461,"Ch.11 Stream Processing",539)] },
];
const LEARN = [["Nguồn sự thật", 1], ["Kafka bên trong", 3], ["Giao nhận tin cậy", 5], ["Consumer group", 7], ["Exactly-once", 9], ["Retry và DLQ", 11], ["Xử lý luồng", 13], ["Nhất quán", 15]];

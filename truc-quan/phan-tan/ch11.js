/* =====================================================================
   11.1 Bài toán đồng thuận
   ===================================================================== */
const TRI = {N1:[110, 80, "Nút 1", 30], N2:[390, 80, "Nút 2", 30], N3:[250, 230, "Nút 3", 30]};
const sceneCons = () => {
  const seat = V3("graph", {nodes: TRI, edges:[["N1", "N2"], ["N2", "N3"], ["N1", "N3"]], directed: false});
  const prop = V3("grid", {rows:["Đồng ý", "Toàn vẹn", "Hợp lệ", "Kết thúc"], cols:["loại"], X0:220, cw:150, ch:34, gy:10, Y0:120, size:13});
  const maj = V3("chart", {x:[0, 10], y:[0, 3], xl:"", yl:"↑ số nút được hỏng", xt:[[3, "3 nút"], [7, "5 nút"]], yt:[]});
  return mix3({
    idleTitle:"Nhiều nút, một quyết định", tick: 3000,
    idle:"Đồng thuận: để nhiều nút cùng đồng ý một giá trị, kể cả khi vài nút hỏng. Bầu leader, khoá, ràng buộc duy nhất, commit nguyên tử, nhật ký sao chép đều quy về bài toán này.",
    acts:[
      {t:"Ba người cùng đặt ghế cuối cùng", view: seat, beats:[
        {tg:[["N1", "đề xuất An", "accent", 0], ["N2", "đề xuất Bình", "accent", 0], ["N3", "đề xuất Chi", "accent", 0]],
         cap:`Ví dụ của Kleppmann: ba khách cùng mua chiếc ghế cuối. Mỗi nút đang phục vụ một khách nên <b>đề xuất</b> mã khách của mình.`},
        {n:{N1:{tone:"green"}, N2:{tone:"green"}, N3:{tone:"green"}}, tg:[["N3", "cả ba quyết: Bình", "green", 1]],
         cap:`Thuật toán đồng thuận <b>quyết định</b> một trong các giá trị đã đề xuất, và mọi nút biết cùng một kết quả: Bình có ghế.`}]},
      {t:"Bốn tính chất phải giữ", view: prop, beats:[
        {c:{"0,0":["an toàn", "green"], "1,0":["an toàn", "green"], "2,0":["an toàn", "green"]},
         cap:`<b>Đồng ý</b>: không hai nút quyết khác nhau. <b>Toàn vẹn</b>: đã quyết thì không đổi. <b>Hợp lệ</b>: giá trị quyết phải do một nút đề xuất, để loại lời giải luôn quyết null.`},
        {c:{"3,0":["sống", "amber"]}, cp:1,
         cap:`<b>Kết thúc</b>: mọi nút không sập cuối cùng phải quyết. Đây là tính chất <i>sống</i> (liveness), ba cái kia là <i>an toàn</i> (safety). Nó chính là yêu cầu chịu lỗi: không được ngồi chờ mãi.`}]},
      {t:"Cần đa số còn sống", view: maj, beats:[
        {bar:{a:[3, 1, "green", "1", 70]},
         cap:`Kleppmann: mọi thuật toán đồng thuận cần đa số nút còn chạy để kết thúc. Ba nút chịu được một nút hỏng.`},
        {bar:{b:[7, 2, "green", "2", 70]},
         cap:`Năm nút chịu được hai. Mất đa số thì hệ ngừng nhận yêu cầu, nhưng các tính chất an toàn vẫn giữ: hệ không đưa ra quyết định sai.`}]},
    ]});
};

const PENT = {A:[250, 50, "A", 24], B:[420, 125, "B", 24], C:[360, 250, "C", 24], D:[140, 250, "D", 24], E:[80, 125, "E", 24]};
const sceneConsFail = () => {
  const dict = V3("graph", {nodes:{D:[250, 60, "độc tài", 32], A:[110, 215, "Nút A", 28], B:[390, 215, "Nút B", 28]}, edges:[["D", "A"], ["D", "B"]], directed: true});
  const flp = V3("seq", {lanes:[["Nút A"], ["Nút B"]], T:10, X0:96, gap:110});
  const quorum = V3("graph", {nodes: PENT, edges:[["A", "B"], ["B", "C"], ["C", "D"], ["D", "E"], ["E", "A"]], directed: false});
  const tmo = V3("seq", {lanes:[["Nút A"], ["Nút B"]], T:10, X0:96, gap:110});
  const rnd = V3("chart", {x:[0, 10], y:[0, 10], xl:"", yl:"↑ thời gian chờ", xt:[[2, "A"], [5, "B"], [8, "C"]], yt:[]});
  return mix3({
    idleTitle:"Quyết được, nhưng có kết thúc không?", tick: 3100,
    idle:"Ba tính chất an toàn thì dễ: cử một nút quyết hết là xong. Cái khó là tính kết thúc khi có nút hỏng, và một nút không thể biết chắc nút kia đã chết hay chỉ chậm.",
    acts:[
      {fail:true, t:"Lỗi 1 · một nút quyết hết rồi sập", view: dict, beats:[
        {e:{"D-A":{tone:"accent"}, "D-B":{tone:"accent"}}, tg:[["D", "quyết mọi thứ", "accent", 0]],
         cap:`Kleppmann: không cần chịu lỗi thì chỉ việc chọn một nút làm "độc tài" và để nó quyết hết. Đồng ý, toàn vẹn, hợp lệ đều thoả.`},
        {n:{D:{tone:"red", dash:true}}, e:{"D-A":{tone:"red", cut:true}, "D-B":{tone:"red", cut:true}}, tg:[["A", "chờ mãi", "red", 1]],
         cap:`Nút đó hỏng thì không ai quyết được nữa. Đó đúng là 2PC khi điều phối chết. Kleppmann: phải giả định nút sập là "bị chôn dưới 30 feet bùn", không bao giờ quay lại; thuật toán chờ nó thì không thoả tính kết thúc.`}]},
      {fail:true, t:"Lỗi 2 · chậm hay đã chết?", view: flp, beats:[
        {msg:[[0, 1.8, 1, 2.6, "còn sống?", "accent"]],
         cap:`A hỏi B. Trong mô hình bất đồng bộ không có đồng hồ, không có giới hạn thời gian cho tin nhắn.`},
        {ev:[[1, 4, "dừng GC", "amber", 0, 0]],
         cap:`B đang dừng lâu. A không thể phân biệt B chậm với B đã chết.`},
        {msg:[[1, 7, 0, 7.8, "còn", "green"]],
         cap:`Kết quả FLP (Fischer, Lynch, Paterson 1985): trong hệ hoàn toàn bất đồng bộ, không thuật toán tất định nào <b>đảm bảo</b> đi đến đồng thuận nếu dù chỉ một nút có thể sập.`}]},
      {fix:true, t:"Cách 1 · đa số quyết, không chờ ai", view: quorum, beats:[
        {n:{D:{tone:"red", dash:true}, E:{tone:"red", dash:true}},
         cap:`Không chờ mọi nút, chỉ chờ một <b>đa số</b>: năm nút thì ba. Hai nút chết không chặn được ai.`},
        {n:{A:{tone:"green"}, B:{tone:"green"}, C:{tone:"green"}}, tg:[["B", "3 trên 5 là đủ", "green", 1]],
         cap:`Hai đa số luôn có chung ít nhất một nút, nên quyết định cũ không bị lờ đi. Cái giá: luôn cần đa số sống và nối được với nhau; phía thiểu số khi chia mạng phải đứng chờ.`}]},
      {fix:true, t:"Cách 2 · hết giờ thì nghi là chết", view: tmo, beats:[
        {msg:[[0, 1.8, 1, 2.6, "còn sống?", "accent"]], ev:[[1, 4, "dừng GC", "amber", 0, 0]],
         cap:`FLP chỉ đúng khi thuật toán không dùng đồng hồ. Kleppmann: chỉ cần được dùng hết giờ để <b>nghi</b> một nút đã sập, kể cả khi nghi sai, là đồng thuận giải được.`},
        {ev:[[0, 5.6, "hết giờ: nghi B", "red", 1, 0]],
         cap:`Petrov: thuật toán đồng thuận vẫn giữ an toàn theo mô hình bất đồng bộ, còn bộ dò lỗi bên ngoài lo phần sống. Cái giá: nghi sai làm bầu lại vô ích, tốn thời gian chứ không sai kết quả.`}]},
      {fix:true, t:"Cách 3 · thêm chút ngẫu nhiên", view: rnd, beats:[
        {bar:{a:[2, 6.5, "accent", "", 50], b:[5, 3.2, "green", "", 50], c:[8, 8.1, "accent", "", 50]},
         cap:`Kleppmann (bản Việt): chỉ cần cho thuật toán dùng số ngẫu nhiên là đủ để thoát FLP. Mỗi nút chờ một khoảng ngẫu nhiên trước khi đứng ra.`},
        {pt:{w:[5, 4.4, "B đứng ra trước", "green"]},
         cap:`Hai nút hiếm khi cùng hết giờ, nên một bên thắng trong khi bên kia còn chờ. Petrov dùng đúng cách này cho Paxos (mục 11.5). Cái giá: xui thì vẫn trùng, phải thêm vòng.`}]},
    ]});
};

/* =====================================================================
   11.2 Phát tán thứ tự toàn phần
   ===================================================================== */
const sceneTOB = () => {
  const logs = V3("grid", {rows:["Bản 1", "Bản 2", "Bản 3"], cols:["#1", "#2", "#3"], X0:170, cw:80, ch:34, gy:10, Y0:130, size:13});
  const slots = V3("grid", {rows:["ô 1", "ô 2", "ô 3", "ô 4"], cols:["giá trị"], X0:220, cw:150, ch:34, gy:10, Y0:120, size:13});
  const name = V3("seq", {lanes:[["Alice"], ["Nhật ký"], ["Bob"]], T:10, X0:96, gap:92});
  return mix3({
    idleTitle:"Mọi nút nhận cùng chuỗi tin", tick: 3000,
    idle:"Phát tán thứ tự toàn phần (atomic broadcast): mọi nút nhận cùng một tập tin, theo cùng một thứ tự. Nó tương đương với đồng thuận, và chính là nhật ký sao chép.",
    acts:[
      {t:"Tin cậy và cùng thứ tự", view: logs, beats:[
        {c:{"0,0":["m1", "accent"], "1,0":["m1", "accent"], "2,0":["m1", "accent"]},
         cap:`<b>Giao tin cậy</b>: tin đã giao tới một nút thì giao tới mọi nút; không tin nào mất. Petrov gọi là tính nguyên tử: mọi nút không hỏng cùng nhận, hoặc không ai nhận.`},
        {c:{"0,1":["m2", "accent"], "1,1":["m2", "accent"], "2,1":["m2", "accent"], "0,2":["m3", "accent"], "1,2":["m3", "accent"], "2,2":["m3", "accent"]}, cp:1,
         cap:`<b>Giao theo thứ tự toàn phần</b>: mọi nút giao tin theo cùng một thứ tự. Kleppmann: chữ "atomic" ở đây không liên quan tới nguyên tử của ACID.`}]},
      {t:"Mỗi ô nhật ký là một lần đồng thuận", view: slots, beats:[
        {c:{"0,0":["x = 1", "green"], "1,0":["y = 2", "green"]},
         cap:`Giao một tin giống như nối thêm vào nhật ký. Kleppmann: phát tán toàn phần tương đương với <b>nhiều vòng đồng thuận</b> liên tiếp, mỗi vòng quyết tin nào đi tiếp.`},
        {c:{"2,0":["đang quyết", "amber"]}, cp:1,
         cap:`Đồng ý: mọi nút giao cùng tin cùng thứ tự. Toàn vẹn: không trùng. Hợp lệ: không bịa tin. Kết thúc: không mất tin. Raft, Zab, Viewstamped Replication làm thẳng phát tán toàn phần; với Paxos thì là Multi-Paxos.`}]},
      {t:"Giành tên người dùng qua nhật ký", view: name, beats:[
        {msg:[[0, 1.8, 1, 2.6, "lấy tên an", "accent"], [2, 2.2, 1, 3, "lấy tên an", "violet"]],
         cap:`Alice và Bob cùng muốn tên "an". Mỗi người nối một tin xin tên vào nhật ký chung.`},
        {msg:[[1, 4.4, 2, 5.2, "đầu: Alice", "accent"], [1, 4.4, 0, 5.2, "", "accent"]],
         cap:`Nhật ký giao lại cho mọi người cùng một thứ tự. Tin xin tên đầu tiên là của Alice.`},
        {ev:[[0, 6.6, "thắng", "green", 0, 0], [2, 6.6, "huỷ", "red", 0]],
         cap:`Mọi nút cùng thấy ai đến trước nên cùng kết luận. Kleppmann: đó là cách dựng so sánh rồi đặt tuyến tính từ phát tán toàn phần. ZooKeeper đánh số tin là <code>zxid</code>, dùng luôn làm token hàng rào.`}]},
    ]});
};

const FLOOD = {S:[250, 50, "nguồn", 28], A:[100, 200, "P1", 26], B:[250, 255, "P2", 26], C:[400, 200, "P3", 26]};
const sceneTOBFail = () => {
  const best = V3("seq", {lanes:[["P1"], ["Nguồn"], ["P3"]], T:10, X0:96, gap:92});
  const order = V3("grid", {rows:["Bản 2", "Bản 3"], cols:["trước", "sau", "x ="], X0:170, cw:80, ch:34, gy:10, Y0:140, size:13});
  const flood = V3("graph", {nodes: FLOOD, edges:[["S", "A"], ["S", "B"], ["S", "C"], ["A", "B"], ["B", "C"], ["A", "C"]], directed: false});
  const seqr = V3("seq", {lanes:[["P2"], ["Xếp thứ tự"], ["P3"]], T:10, X0:96, gap:92});
  const epoch = V3("grid", {rows:["kỳ 1 · A", "kỳ 2 · B"], cols:["#1", "#2", "#3"], X0:180, cw:94, ch:34, gy:10, Y0:140, size:13});
  return mix3({
    idleTitle:"Nguồn sập, thứ tự lệch nhau", tick: 3100,
    idle:"Gửi tin cho cả nhóm tưởng đơn giản. Hai chỗ hỏng: nguồn sập giữa chừng để lại nút có tin, nút không; và các nút nhận tin theo thứ tự khác nhau nên các bản sao lệch nhau.",
    acts:[
      {fail:true, t:"Lỗi 1 · nguồn sập giữa lúc gửi", view: best, beats:[
        {msg:[[1, 1.8, 2, 2.6, "m", "accent"]], ev:[[1, 3.4, "sập", "red", 1, 0]],
         cap:`Gửi <b>tốt nhất có thể</b>: nguồn tự gửi tới từng nút. Nó kịp gửi cho P3 thì sập.`},
        {ev:[[0, 5, "không có m", "red", 0, 0]],
         cap:`P1 không bao giờ nhận m, và không ai gửi lại. Petrov: kiểu phát tán này hỏng <b>trong im lặng</b>; nhóm rơi vào trạng thái nút này thấy tin, nút kia không.`}]},
      {fail:true, t:"Lỗi 2 · mỗi bản nhận một thứ tự", view: order, beats:[
        {c:{"0,0":["x=1", "accent"], "0,1":["x=2", "accent"], "1,0":["x=2", "accent"], "1,1":["x=1", "accent"]},
         cap:`Hai tin ghi x = 1 và x = 2 được gửi cùng lúc. Bản 2 nhận x = 1 trước, bản 3 nhận x = 2 trước. Tanenbaum và van Steen gọi đây là phát tán tin cậy <b>không thứ tự</b>.`},
        {c:{"0,2":["2", "red"], "1,2":["1", "red"]}, cp:1,
         cap:`Cùng tập tin, khác thứ tự, ra hai giá trị khác nhau. Sao chép máy trạng thái cần mọi bản áp dụng cùng thao tác <b>theo cùng thứ tự</b>.`}]},
      {fix:true, t:"Cách 1 · ai nhận thì chuyển tiếp", view: flood, beats:[
        {pk:[["S", "C", "", "accent", 0]], n:{S:{tone:"red", dash:true}},
         cap:`Petrov: dùng bộ dò lỗi; thấy nguồn sập thì mọi nút đã nhận tin chuyển tiếp tin đó tới mọi nút khác.`},
        {pk:[["C", "A", "", "green", 0], ["C", "B", "", "green", 0]], n:{A:{tone:"green"}, B:{tone:"green"}, C:{tone:"green"}},
         cap:`Nguồn chết mà tin vẫn tới hết. Cái giá: số tin cỡ N², và vẫn không có thứ tự; chỉ giải được Lỗi 1.`}]},
      {fix:true, t:"Cách 2 · một bên xếp thứ tự", view: seqr, beats:[
        {msg:[[0, 1.8, 1, 2.6, "m1", "accent"], [2, 2.2, 1, 3, "m2", "violet"]],
         cap:`Mọi tin đi qua một <b>bên xếp thứ tự</b> (leader). Nó nhận m2 trước.`},
        {msg:[[1, 5, 2, 5.8, "#1 m2", "violet"], [1, 5, 0, 5.8, "", "violet"], [1, 7.4, 2, 8.2, "#2 m1", "accent"], [1, 7.4, 0, 8.2, "", "accent"]],
         cap:`Nó đánh số và gửi theo đúng số đó; mọi nút giao theo số. Petrov: dễ cài và nhanh, không cần đồng thuận cho từng tin. Cái giá: dựa vào việc phát hiện leader chết; leader là điểm nghẽn, chỉ mở rộng được bằng chia phân vùng.`}]},
      {fix:true, t:"Cách 3 · số nhiệm kỳ chặn leader cũ", view: epoch, beats:[
        {c:{"0,0":["m1", "accent"], "0,1":["m2", "accent"]},
         cap:`Leader A chết thì phải chọn leader mới, mà chọn leader lại là đồng thuận. Kleppmann: các giao thức không hứa leader duy nhất mãi, chỉ hứa duy nhất <b>trong mỗi nhiệm kỳ</b> (epoch).`},
        {c:{"1,2":["m3", "green"], "0,2":["từ chối", "red"]}, cp:1,
         cap:`B được bầu với kỳ 2. A tỉnh dậy gửi tin của kỳ 1 thì bị từ chối: kỳ lớn hơn thắng. Cái giá: mỗi quyết định của leader cần đa số bỏ phiếu để chắc chưa có kỳ mới (mục 11.4, 11.5).`}]},
    ]});
};
/* =====================================================================
   11.3 Đồng bộ ảo và truyền nhóm tin cậy
   ===================================================================== */
const sceneVS = () => {
  const layer = V3("grid", {rows:["ứng dụng", "tầng truyền"], cols:["P1", "P2", "P3"], X0:190, cw:80, ch:34, gy:14, Y0:150, size:13});
  const view = V3("seq", {lanes:[["P1"], ["P2"], ["P3"]], T:10, X0:96, gap:92});
  const ord = V3("grid", {rows:["không thứ tự", "FIFO", "nhân quả", "toàn phần"], cols:["giữ gì"], X0:230, cw:150, ch:34, gy:10, Y0:120, size:13});
  return mix3({
    idleTitle:"Nhóm thay đổi, tin vẫn đều", tick: 3000,
    idle:"Phát tán toàn phần giao tin cho một nhóm cố định. Đồng bộ ảo (virtual synchrony) làm việc đó cho một nhóm thay đổi: thành viên vào, ra, hỏng mà mọi người vẫn thấy cùng tin.",
    acts:[
      {t:"Nhận khác với giao", view: layer, beats:[
        {c:{"1,0":["m", "accent"], "1,1":["m", "accent"]},
         cap:`Tanenbaum và van Steen tách hai việc: tầng truyền <b>nhận</b> tin và giữ trong bộ đệm; ứng dụng chỉ thấy tin khi tin được <b>giao</b> lên.`},
        {c:{"1,2":["m", "accent"], "0,0":["m", "green"], "0,1":["m", "green"], "0,2":["m", "green"]}, cp:1,
         cap:`Khi mọi thành viên đã nhận, tin là <b>ổn định</b> và mới được giao. Petrov: tin nằm chờ trong hàng đợi tới khi biết đã tới đủ nhóm.`}]},
      {t:"Đổi view là bức tường", view: view, beats:[
        {vl:[[1.4, "view 1", "violet"]], msg:[[1, 2.6, 2, 3.4, "m1", "accent"], [1, 2.6, 0, 3.4, "", "accent"]],
         cap:`Mỗi tin gắn với <b>view</b> của nhóm lúc gửi. Mọi thành viên trong view có cùng danh sách nhóm và cùng nhận tin đó.`},
        {vl:[[5.6, "view 2", "amber"]], msg:[[1, 6.8, 2, 7.6, "m2", "accent"]],
         cap:`Một thành viên vào hay ra là đổi view, được báo cho cả nhóm. Mọi tin gửi trong view cũ phải giao xong trước khi đổi: đổi view là bức tường mà tin không vượt qua được.`}]},
      {t:"Bốn kiểu thứ tự", view: ord, beats:[
        {c:{"0,0":["không", "accent"], "1,0":["cùng nguồn", "accent"]},
         cap:`Không thứ tự: mỗi nút giao theo lúc nhận. FIFO: tin của <b>cùng một nguồn</b> giao đúng thứ tự gửi, còn tin của hai nguồn thì tuỳ.`},
        {c:{"2,0":["tin trước", "accent"], "3,0":["mọi nút", "green"]}, cp:1,
         cap:`Nhân quả: tin có thể là nguyên nhân thì giao trước (đồng hồ vectơ, Chương 3). Toàn phần: mọi nút cùng thứ tự. Đồng bộ ảo cộng thứ tự toàn phần gọi là <b>phát tán nguyên tử</b>.`}]},
    ]});
};

const sceneVSFail = () => {
  const lost = V3("seq", {lanes:[["P1"], ["P3"], ["P2"]], T:10, X0:96, gap:92});
  const fwd = V3("seq", {lanes:[["P1"], ["P3"], ["P2"]], T:10, X0:96, gap:92});
  const drop = V3("grid", {rows:["P1", "P2", "P4"], cols:["nhận", "giao"], X0:200, cw:90, ch:34, gy:10, Y0:130, size:13});
  return mix3({
    idleTitle:"Người gửi rời nhóm giữa chừng", tick: 3100,
    idle:"Ví dụ của Tanenbaum và van Steen: P3 gửi tin cho nhóm rồi sập khi mới tới được một phần. Các thành viên còn lại phải thống nhất là đã có tin đó hay chưa.",
    acts:[
      {fail:true, t:"Lỗi · gửi được một nửa thì sập", view: lost, beats:[
        {msg:[[1, 1.8, 2, 2.6, "m", "accent"]], ev:[[1, 3.4, "sập", "red", 1, 0]],
         cap:`P3 gửi m tới P2 (và P4), chưa kịp tới P1 thì sập.`},
        {ev:[[0, 5, "không có m", "red", 0, 0]],
         cap:`Nếu P2 giao m lên ứng dụng còn P1 thì không, hai bản đi theo hai lịch sử. Nhóm sắp đổi view (bỏ P3) mà chưa thống nhất về m.`}]},
      {fix:true, t:"Cách 1 · chuyển tiếp tin còn treo", view: fwd, beats:[
        {msg:[[1, 1.8, 2, 2.6, "m", "accent"]], ev:[[1, 3.4, "sập", "red", 1, 0]],
         cap:`Hệ Isis: mỗi nút giữ tin chưa ổn định. Khi nhận thông báo đổi view, nó gửi lại mọi tin chưa ổn định cho các thành viên của view mới.`},
        {msg:[[2, 5, 0, 5.8, "chuyển m", "green"]], ev:[[0, 7, "flush", "violet", 0, 0]],
         cap:`Gửi xong thì phát một tin <b>flush</b>. Nhận flush của mọi nút thì cài view mới. Cái giá: giao thức này hỏng nếu có nút sập ngay trong lúc đổi view; phải cho phép báo đổi view chồng lên nhau.`}]},
      {fix:true, t:"Cách 2 · coi như chưa từng gửi", view: drop, beats:[
        {c:{"1,0":["có m", "accent"], "2,0":["có m", "accent"], "0,0":["—", ""]},
         cap:`Đồng bộ ảo cho phép một lối khác, đúng trường hợp người gửi sập: tin được giao tới <b>mọi</b> nút còn lại, hoặc <b>không</b> nút nào.`},
        {c:{"0,1":["bỏ m", "green"], "1,1":["bỏ m", "green"], "2,1":["bỏ m", "green"]}, cp:1,
         cap:`Ở Hình 8-13 của Tanenbaum và van Steen, m không được giao cho ai: như thể P3 sập trước khi gửi. Cái giá: tin mất, P3 phải cập nhật trạng thái rồi vào nhóm lại.`}]},
    ]});
};

/* =====================================================================
   11.4 ZAB
   ===================================================================== */
const ZN = {K:[250, 260, "khách", 26], F1:[90, 160, "theo 1", 28], L:[250, 50, "leader", 32], F2:[410, 160, "theo 2", 28]};
const sceneZAB = () => {
  const disc = V3("seq", {lanes:[["Theo 1"], ["Leader"], ["Theo 2"]], T:10, X0:96, gap:92});
  const bc = V3("seq", {lanes:[["Theo 1"], ["Leader"], ["Theo 2"]], T:10, X0:96, gap:92});
  const cl = V3("graph", {nodes: ZN, edges:[["K", "F1"], ["F1", "L"], ["L", "F2"], ["F2", "K"]], directed: false});
  return mix3({
    idleTitle:"Giao thức phát tán của ZooKeeper", tick: 3000,
    idle:"ZAB là cài đặt phát tán nguyên tử phổ biến nhất, chạy trong ZooKeeper. Mỗi nút là leader hoặc follower; thời gian chia thành các kỳ (epoch), mỗi kỳ một leader.",
    acts:[
      {t:"Khám phá rồi đồng bộ", view: disc, beats:[
        {msg:[[1, 1.8, 2, 2.6, "kỳ 5?", "violet"], [1, 1.8, 0, 2.6, "", "violet"], [0, 3.4, 1, 4.2, "zxid cuối", "accent"], [2, 3.6, 1, 4.4, "", "accent"]],
         cap:`<b>Khám phá</b>: leader dự kiến hỏi kỳ mới nhất mỗi nút biết, đề xuất một kỳ lớn hơn. Follower trả về mã giao dịch cuối của kỳ trước, và từ đó không nhận đề xuất của kỳ cũ.`},
        {msg:[[1, 5.6, 2, 6.4, "bù dữ liệu", "green"], [1, 5.6, 0, 6.4, "", "green"]],
         cap:`<b>Đồng bộ</b>: leader đưa follower chậm theo kịp, giao trước các đề xuất đã commit của kỳ cũ. Đủ xác nhận thì leader được lập; follower không nhận ai khác làm leader của kỳ này.`}]},
      {t:"Phát tán: đề xuất, xác nhận, commit", view: bc, beats:[
        {msg:[[1, 1.8, 2, 2.6, "đề xuất #7", "accent"], [1, 1.8, 0, 2.6, "", "accent"]],
         cap:`<b>Phát tán</b>: leader nhận ghi của khách, gán thứ tự, gửi đề xuất cho follower.`},
        {msg:[[2, 4.4, 1, 5.2, "ack", "green"]],
         cap:`Chờ một đa số xác nhận (ở đây leader và theo 2). Petrov: giống 2PC không có huỷ; phiếu chỉ là xác nhận, follower không bác được đề xuất của leader hợp lệ.`},
        {msg:[[1, 7, 2, 7.8, "commit #7", "green"], [1, 7, 0, 7.8, "", "green"]],
         cap:`Rồi commit. Chỉ hai vòng tin cho mỗi lần ghi. Leader sống lâu nên không cần thêm vòng đồng thuận để xếp thứ tự: nó tự xếp.`}]},
      {t:"Khách nối vào nút nào cũng được", view: cl, beats:[
        {pk:[["K", "F1", "", "accent", 0], ["F1", "L", "", "accent", 1]],
         cap:`Khách nối tới bất kỳ nút nào. Nút đó không phải leader thì chuyển yêu cầu ghi tới leader.`},
        {pk:[["L", "F1", "", "green", 0], ["L", "F2", "", "green", 0]], n:{L:{tone:"violet"}},
         cap:`Leader xếp thứ tự và phát tán. Kleppmann: ZooKeeper đánh số mọi thay đổi bằng <code>zxid</code>, tăng đơn điệu, nên dùng được làm token hàng rào.`}]},
    ]});
};

const sceneZABFail = () => {
  const old = V3("seq", {lanes:[["Leader cũ"], ["Theo"], ["Leader mới"]], T:10, X0:110, gap:92});
  const lag = V3("grid", {rows:["Theo 1", "Theo 2", "Theo 3"], cols:["#1", "#2", "#3"], X0:180, cw:80, ch:34, gy:10, Y0:130, size:13});
  const rej = V3("seq", {lanes:[["Leader cũ"], ["Theo"], ["Leader mới"]], T:10, X0:110, gap:92});
  const hb = V3("seq", {lanes:[["Theo 1"], ["Leader"], ["Theo 2"]], T:10, X0:96, gap:92});
  return mix3({
    idleTitle:"Leader cũ chưa biết mình bị thay", tick: 3100,
    idle:"ZAB an toàn chỉ khi follower phân biệt được leader thật của kỳ hiện tại. Leader cũ có thể chỉ bị dừng lâu rồi tỉnh dậy, và follower sau khi leader sập có thể lệch nhau.",
    acts:[
      {fail:true, t:"Lỗi 1 · leader cũ tỉnh dậy vẫn gửi", view: old, beats:[
        {ev:[[0, 2.4, "dừng", "amber", 0, 0]], msg:[[2, 2.6, 1, 3.4, "kỳ 5", "violet"]],
         cap:`Leader của kỳ 4 dừng lâu, bị nghi là chết. Một nút khác được lập làm leader kỳ 5.`},
        {msg:[[0, 6, 1, 6.8, "kỳ 4", "red"]],
         cap:`Leader cũ tỉnh dậy, vẫn tưởng mình là leader và gửi đề xuất. Nếu follower nhận cả hai, hai leader xếp hai thứ tự khác nhau.`}]},
      {fail:true, t:"Lỗi 2 · leader sập, các bản lệch nhau", view: lag, beats:[
        {c:{"0,0":["m1", "accent"], "0,1":["m2", "accent"], "0,2":["m3", "accent"], "1,0":["m1", "accent"], "1,1":["m2", "accent"], "2,0":["m1", "accent"]},
         cap:`Leader sập giữa lúc phát tán: mỗi follower đã nhận tới một chỗ khác nhau.`},
        {c:{"1,2":["?", "red"], "2,1":["?", "red"], "2,2":["?", "red"]}, cp:1,
         cap:`Leader mới phải quyết lịch sử nào là đúng và đưa mọi nút về cùng lịch sử đó trước khi nhận ghi mới.`}]},
      {fix:true, t:"Cách 1 · chỉ nhận từ leader của kỳ", view: rej, beats:[
        {ev:[[0, 2.4, "dừng", "amber", 0, 0]], msg:[[2, 2.6, 1, 3.4, "kỳ 5", "violet"], [0, 6, 1, 6.8, "kỳ 4", "red"]],
         cap:`Petrov: ZAB an toàn nếu follower chỉ nhận đề xuất từ leader của kỳ đã được lập. Sau pha khám phá, follower đã hứa không nhận đề xuất của kỳ cũ.`},
        {ev:[[1, 8, "từ chối: 4 < 5", "green", 0, 0]],
         cap:`Đề xuất kỳ 4 bị bỏ. Leader cũ không gom được đa số nên không commit được gì. Cái giá: mọi tin phải mang số kỳ và mọi nút phải lưu kỳ đã hứa.`}]},
      {fix:true, t:"Cách 2 · đồng bộ từ nút mới nhất", view: lag, beats:[
        {c:{"0,0":["m1", "green"], "0,1":["m2", "green"], "0,2":["m3", "green"], "1,0":["m1", "accent"], "1,1":["m2", "accent"], "2,0":["m1", "accent"]},
         cap:`Pha đồng bộ: follower báo đề xuất cao nhất đã commit. Thứ tự toàn phần cho phép leader chỉ cần chọn nút có đề xuất cao nhất.`},
        {c:{"1,2":["m3", "green"], "2,1":["m2", "green"], "2,2":["m3", "green"]}, cp:1,
         cap:`Rồi truyền phần thiếu từ <b>một</b> nút đó. Petrov coi đây là ưu điểm hiệu năng của ZAB. Cái giá: chưa đồng bộ xong thì chưa nhận ghi mới.`}]},
      {fix:true, t:"Cách 3 · mất đa số thì tự rời ghế", view: hb, beats:[
        {msg:[[0, 1.8, 1, 2.6, "tim", "green"], [2, 2.2, 1, 3, "tim", "green"]],
         cap:`Leader và follower kiểm tra nhau bằng nhịp tim.`},
        {msg:[[0, 4.6, 1, 5.4, "", "red", "lost"], [2, 5, 1, 5.8, "", "red", "lost"]], ev:[[1, 7.2, "rời ghế, bầu lại", "amber", 0, 0]],
         cap:`Petrov: leader không nhận nhịp tim từ một đa số thì tự thôi làm leader và bầu lại; follower thấy leader im thì cũng bầu lại. Cái giá: mạng chập chờn gây bầu lại thừa.`}]},
    ]});
};
/* =====================================================================
   11.5 Paxos cơ bản
   ===================================================================== */
const PXR = {P:[250, 45, "đề xuất", 30], A1:[90, 160, "A1", 26], A2:[250, 160, "A2", 26], A3:[410, 160, "A3", 26], L:[250, 270, "học", 28]};
const scenePaxos = () => {
  const roles = V3("graph", {nodes: PXR, edges:[["P", "A1"], ["P", "A2"], ["P", "A3"], ["A1", "L"], ["A2", "L"], ["A3", "L"]], directed: true});
  const run = V3("seq", {lanes:[["A1"], ["Đề xuất"], ["A2"]], T:10, X0:96, gap:92});
  const qs = V3("grid", {rows:["{A1, A2}", "{A2, A3}", "{A1, A3}"], cols:["A1", "A2", "A3"], X0:190, cw:70, ch:34, gy:10, Y0:130, size:13});
  return mix3({
    idleTitle:"Paxos: hai pha, một giá trị", tick: 3000,
    idle:"Paxos (Lamport) là thuật toán đồng thuận nổi tiếng nhất. Mỗi lần chạy quyết một giá trị, qua hai pha: giành quyền đề xuất, rồi ghi giá trị vào một đa số.",
    acts:[
      {t:"Ba vai: đề xuất, chấp nhận, học", view: roles, beats:[
        {pk:[["P", "A1", "", "accent", 0], ["P", "A2", "", "accent", 0], ["P", "A3", "", "accent", 0]],
         cap:`<b>Bên đề xuất</b> nhận giá trị từ khách và đi xin phiếu. <b>Bên chấp nhận</b> bỏ phiếu; cần nhiều bên để chịu lỗi nhưng chỉ cần một đa số để đi tiếp.`},
        {pk:[["A1", "L", "", "green", 0], ["A2", "L", "", "green", 0]], n:{L:{tone:"green"}},
         cap:`<b>Bên học</b> là bản sao, lưu kết quả đã được chấp nhận. Thực tế một tiến trình thường đóng cả ba vai.`}]},
      {t:"Một vòng bình thường", view: run, beats:[
        {msg:[[1, 1.8, 2, 2.6, "prepare 1", "accent"], [1, 1.8, 0, 2.6, "", "accent"]],
         cap:`Pha 1: gửi <code>Prepare(n)</code> với số đề xuất n tăng đơn điệu, thường là cặp (thời gian, mã nút) để không trùng.`},
        {msg:[[0, 3.6, 1, 4.4, "hứa", "green"], [2, 3.8, 1, 4.6, "", "green"]],
         cap:`Bên chấp nhận chưa trả lời Prepare nào số lớn hơn thì <b>hứa</b> không nhận đề xuất số nhỏ hơn n, và gửi kèm đề xuất nó đã nhận trước đó nếu có.`},
        {msg:[[1, 5.8, 2, 6.6, "accept 1, v", "violet"], [1, 5.8, 0, 6.6, "", "violet"], [2, 7.8, 1, 8.6, "đã nhận", "green"]],
         cap:`Pha 2: đủ đa số lời hứa thì gửi <code>Accept!(n, v)</code>. Bên chấp nhận nhận nó trừ khi đã hứa với số lớn hơn. Đa số đã nhận là giá trị được chọn.`}]},
      {t:"Hai đa số luôn có nút chung", view: qs, beats:[
        {c:{"0,0":["✓", "accent"], "0,1":["✓", "accent"], "1,1":["✓", "accent"], "1,2":["✓", "accent"], "2,0":["✓", "accent"], "2,2":["✓", "accent"]},
         cap:`Ba bên chấp nhận có ba đa số. Petrov: Paxos an toàn với <b>bất kỳ</b> số lỗi nào, và sống khi có tối đa f lỗi trong 2f + 1 nút.`},
        {c:{"0,1":["chung", "green"], "1,1":["chung", "green"]}, cp:1,
         cap:`Đa số nào cũng chung ít nhất một nút với đa số khác. Nút chung đó là "trọng tài": nó mang giá trị đã nhận sang vòng sau, nên vòng sau không chọn khác được.`}]},
    ]});
};

const scenePaxosFail = () => {
  const over = V3("grid", {rows:["A1", "A2", "A3"], cols:["vòng 1", "vòng 2"], X0:200, cw:92, ch:34, gy:10, Y0:130, size:13});
  const duel = V3("seq", {lanes:[["P1"], ["Chấp nhận"], ["P2"]], T:10, X0:96, gap:92});
  const back = V3("seq", {lanes:[["P1"], ["Chấp nhận"], ["P2"]], T:10, X0:96, gap:92});
  const lead = V3("graph", {nodes:{P1:[110, 60, "P1 leader", 32], P2:[390, 60, "P2", 28], A:[250, 230, "chấp nhận", 32]}, edges:[["P2", "P1"], ["P1", "A"], ["P2", "A"]], directed: true});
  return mix3({
    idleTitle:"Hai bên đề xuất cùng lúc", tick: 3100,
    idle:"Paxos đúng là nhờ một luật nhỏ ở pha 2, và có thể kẹt khi nhiều bên đề xuất giành nhau. Các kịch bản lỗi dưới đây theo Petrov.",
    acts:[
      {fail:true, t:"Lỗi 1 · ghi đè giá trị đã chọn", view: over, beats:[
        {c:{"0,0":["1 · V1", "green"], "1,0":["1 · V1", "green"]},
         cap:`P1 ghi V1 vào A1 và A2, một đa số: V1 <b>đã được chọn</b>. Rồi P1 sập trước khi kịp báo ai.`},
        {c:{"1,1":["2 · V2", "red"], "2,1":["2 · V2", "red"]}, cp:1,
         cap:`Giả sử P2 chạy vòng 2 với A2, A3 và cứ ghi giá trị của mình. Học từ A1, A2 thấy V1; học từ A2, A3 thấy V2. Tính đồng ý bị phá.`}]},
      {fix:true, t:"Cách 1 · dùng giá trị của số lớn nhất", view: over, beats:[
        {c:{"0,0":["1 · V1", "green"], "1,0":["1 · V1", "green"]},
         cap:`Luật của Paxos: ở pha 1, A2 hứa với P2 và gửi kèm đề xuất nó đã nhận, (1, V1).`},
        {c:{"1,1":["2 · V1", "green"], "2,1":["2 · V1", "green"]}, cp:1,
         cap:`P2 phải đề xuất giá trị của đề xuất số lớn nhất trong các lời hứa: V1. Chỉ khi không ai báo gì mới được dùng giá trị của mình. Nếu V1 chỉ mới ở A1 và P2 hỏi A2, A3 thì chọn V2 vẫn đúng, vì V1 chưa từng được chọn.`}]},
      {fail:true, t:"Lỗi 2 · hai bên giành nhau mãi", view: duel, beats:[
        {msg:[[0, 1.8, 1, 2.6, "prep 1", "accent"], [2, 3, 1, 3.8, "prep 2", "violet"]],
         cap:`P1 xin với số 1. Trước khi P1 kịp gửi accept, P2 xin với số 2; bên chấp nhận hứa với số 2.`},
        {msg:[[0, 4.6, 1, 5.4, "acc 1", "accent"]], ev:[[1, 6, "bác", "red", 1, 0]],
         cap:`Accept của P1 bị bác vì đã hứa với số lớn hơn.`},
        {msg:[[0, 7, 1, 7.8, "prep 3", "accent"], [2, 8.2, 1, 9, "acc 2", "violet"]],
         cap:`P1 xin lại với số 3, làm accept của P2 bị bác, cứ thế. Petrov: các bên đề xuất có thể <b>chặn nhau mãi</b>; an toàn vẫn giữ nhưng không quyết được gì.`}]},
      {fix:true, t:"Cách 2 · lùi lại một khoảng ngẫu nhiên", view: back, beats:[
        {msg:[[0, 1.8, 1, 2.6, "prep 3", "accent"]], ev:[[2, 2.6, "ngủ ngẫu nhiên", "violet", 0]],
         cap:`Bị bác thì chờ một khoảng ngẫu nhiên rồi mới thử lại.`},
        {msg:[[1, 3.8, 0, 4.6, "hứa", "green"], [0, 5.8, 1, 6.6, "acc 3", "accent"], [1, 7.8, 0, 8.6, "đã nhận", "green"]],
         cap:`Một bên đi hết hai pha trong lúc bên kia còn ngủ. Petrov: đó là cách thường dùng. Cái giá: thêm độ trễ, và vẫn có thể trùng lần nữa.`}]},
      {fix:true, t:"Cách 3 · chỉ một leader đề xuất", view: lead, beats:[
        {e:{"P2-A":{tone:"red", cut:true}}, pk:[["P2", "P1", "", "accent", 0]],
         cap:`Chọn một bên đề xuất đặc biệt làm <b>leader</b>; các bên khác chuyển yêu cầu cho nó.`},
        {pk:[["P1", "A", "", "green", 0]], n:{P1:{tone:"green"}},
         cap:`Không ai tranh nên không kẹt. Đây là bước đầu của Multi-Paxos (mục 11.6). Cái giá: leader chết thì phải chọn leader mới, và việc chọn đó cũng chạy pha 1.`}]},
    ]});
};

/* =====================================================================
   11.6 Biến thể Paxos
   ===================================================================== */
const sceneVar = () => {
  const multi = V3("seq", {lanes:[["A1"], ["Leader"], ["A2"]], T:10, X0:96, gap:92});
  const fast = V3("chart", {x:[0, 10], y:[0, 4], xl:"", yl:"↑ số phiếu cần", xt:[[3, "cổ điển"], [7, "nhanh"]], yt:[]});
  const ep = V3("graph", {nodes: PENT, edges:[["A", "B"], ["B", "C"], ["C", "D"], ["D", "E"], ["E", "A"]], directed: false});
  const flex = V3("grid", {rows:["pha 1 · bầu", "pha 2 · ghi"], cols:["cần", "chịu lỗi"], X0:210, cw:92, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Bốn cách làm Paxos rẻ hơn", tick: 3000,
    idle:"Paxos cơ bản tốn hai vòng cho mỗi giá trị. Các biến thể giữ nguyên an toàn nhưng bớt vòng, bớt nút phải chờ, hoặc bỏ nút cổ chai.",
    acts:[
      {t:"Multi-Paxos: chỉ bầu một lần", view: multi, beats:[
        {msg:[[1, 1.8, 2, 2.6, "prepare 5", "accent"], [1, 1.8, 0, 2.6, "", "accent"], [0, 3.4, 1, 4.2, "hứa", "green"]],
         cap:`Có một <b>leader</b> (bên đề xuất đặc biệt). Nó chạy pha 1 một lần và giữ quyền đó.`},
        {msg:[[1, 5.2, 2, 6, "ô 1: x", "violet"], [1, 5.2, 0, 6, "", "violet"], [1, 7.4, 2, 8.2, "ô 2: y", "violet"], [1, 7.4, 0, 8.2, "", "violet"]],
         cap:`Sau đó mỗi giá trị chỉ cần pha 2. Petrov: Multi-Paxos là một nhật ký chỉ ghi thêm, mỗi ô là một Paxos ghi một lần; nhật ký được nén bằng ảnh chụp rồi cắt bớt.`}]},
      {t:"Fast Paxos: ít chặng, nhiều phiếu", view: fast, beats:[
        {bar:{a:[3, 2, "accent", "2 / 3", 70]},
         cap:`Cổ điển với f = 1: 2f + 1 = 3 bên chấp nhận, cần f + 1 = 2 phiếu. Giá trị phải đi qua leader.`},
        {bar:{b:[7, 3, "violet", "3 / 4", 70]},
         cap:`Fast Paxos: bên đề xuất gửi thẳng tới bên chấp nhận, bớt một chặng; đổi lại cần 3f + 1 = 4 bên chấp nhận và 2f + 1 = 3 phiếu.`}]},
      {t:"EPaxos: mỗi lệnh một leader", view: ep, beats:[
        {pk:[["A", "B", "", "accent", 0], ["A", "E", "", "accent", 0]], tg:[["A", "lệnh 1, không phụ thuộc", "accent", 0]],
         cap:`EPaxos (Egalitarian Paxos) bỏ leader cố định: nút nào nhận lệnh thì làm leader cho lệnh đó, gửi PreAccept kèm các lệnh có thể <b>đụng</b> nó.`},
        {pk:[["C", "D", "", "violet", 0], ["C", "B", "", "violet", 0]], tg:[["C", "lệnh 2, phụ thuộc {1}", "violet", 1]],
         cap:`Hai lệnh chỉ đụng nhau nếu đổi thứ tự cho kết quả khác. Bản sao khớp phụ thuộc thì commit ngay (đường nhanh); lệch thì thêm một vòng Accept (đường chậm). Khi chạy, bản sao dựng đồ thị phụ thuộc và thi hành theo nó.`}]},
      {t:"Flexible Paxos: hai pha giao nhau", view: flex, beats:[
        {c:{"0,0":["4 / 5", "violet"], "1,0":["2 / 5", "green"]},
         cap:`Howard và cộng sự: không cần đa số ở mọi pha, chỉ cần nhóm pha 1 giao với nhóm pha 2: Q₁ + Q₂ > N. Năm nút: bầu cần 4, ghi chỉ cần 2.`},
        {c:{"0,1":["1 nút", "amber"], "1,1":["3 nút", "green"]}, cp:1,
         cap:`Ghi nhanh hơn và chịu được N − Q₂ = 3 nút hỏng khi leader còn ổn định. Đổi lại lúc bầu leader cần nhiều nút sống hơn. Petrov gọi đây là phát hiện then chốt để hiểu đồng thuận.`}]},
    ]});
};

const sceneVarFail = () => {
  const stale = V3("seq", {lanes:[["Leader cũ"], ["Khách"], ["Leader mới"]], T:10, X0:110, gap:92});
  const lease = V3("seq", {lanes:[["A1"], ["Leader"], ["A2"]], T:10, X0:96, gap:92});
  const coll = V3("grid", {rows:["A1", "A2", "A3", "A4"], cols:["nhanh", "lại"], X0:200, cw:92, ch:34, gy:10, Y0:120, size:13});
  const load = V3("chart", {x:[0, 10], y:[0, 10], xl:"", yl:"↑ tải", xt:[[2, "N1"], [4, "N2"], [6, "N3"], [8, "N4"]], yt:[]});
  return mix3({
    idleTitle:"Mỗi cách tăng tốc có một giá", tick: 3100,
    idle:"Leader giúp Paxos nhanh nhưng có thể trả về dữ liệu cũ và thành nút cổ chai; vòng nhanh tiết kiệm một chặng nhưng va chạm khi tải cao.",
    acts:[
      {fail:true, t:"Lỗi 1 · đọc từ leader đã bị thay", view: stale, beats:[
        {ev:[[2, 2, "ghi x = 2", "violet", 0, 0]],
         cap:`Một leader mới đã được bầu và ghi x = 2. Leader cũ chưa biết.`},
        {msg:[[1, 3.4, 0, 4.2, "đọc x", "accent"], [0, 6, 1, 6.8, "x = 1", "red"]],
         cap:`Khách đọc ở leader cũ và nhận giá trị cũ. Petrov: điều này phá tính tuyến tính mà đồng thuận hứa. Paxos cơ bản phải chạy cả một vòng để đọc.`}]},
      {fix:true, t:"Cách 1 · leader giữ hợp đồng thuê", view: lease, beats:[
        {msg:[[1, 1.8, 2, 2.6, "gia hạn", "accent"], [1, 1.8, 0, 2.6, "", "accent"], [2, 3.6, 1, 4.4, "hứa 10 s", "green"]],
         cap:`Leader định kỳ gia hạn hợp đồng thuê (lease); bên chấp nhận hứa không nhận leader khác trong thời hạn đó.`},
        {ev:[[1, 6.4, "đọc tại chỗ", "green", 0, 0]],
         cap:`Còn hạn thì leader đọc tại chỗ, không cần đa số. Cái giá: lease là tối ưu hiệu năng chứ không phải bảo đảm đúng; nó dựa vào đồng hồ các nút lệch nhau có giới hạn.`}]},
      {fail:true, t:"Lỗi 2 · va chạm ở vòng nhanh", view: coll, beats:[
        {c:{"0,0":["x", "accent"], "1,0":["y", "violet"], "2,0":["x", "accent"], "3,0":["y", "violet"]},
         cap:`Hai bên đề xuất cùng dùng vòng nhanh. Mỗi bên chấp nhận nhận giá trị tới trước.`},
        {c:{}, cp:1,
         cap:`Không giá trị nào đạt 3 trên 4 phiếu. Petrov: bên chấp nhận có thể quyết những giá trị mâu thuẫn, cần can thiệp.`}]},
      {fix:true, t:"Cách 2 · điều phối mở lại vòng cổ điển", view: coll, beats:[
        {c:{"0,0":["x", "accent"], "1,0":["y", "violet"], "2,0":["x", "accent"], "3,0":["y", "violet"]},
         cap:`Thấy va chạm, bên điều phối chạy lại pha đề xuất để các bên chấp nhận hội tụ về một giá trị.`},
        {c:{"0,1":["x", "green"], "1,1":["x", "green"], "2,1":["x", "green"], "3,1":["x", "green"]}, cp:1,
         cap:`Cái giá: thêm vòng khi tải cao. Junqueira và cộng sự (Petrov dẫn) cho thấy vì nhiều bản sao và nhiều tin hơn, Fast Paxos có thể chậm hơn bản cổ điển.`}]},
      {fail:true, t:"Lỗi 3 · leader là nút cổ chai", view: load, beats:[
        {bar:{a:[2, 9, "red", "leader", 40], b:[4, 2.5, "accent", "", 40], c:[6, 2.5, "accent", "", 40], d:[8, 2.5, "accent", "", 40]},
         cap:`Mọi ghi đi qua một leader. Petrov: leader gánh tải không cân xứng, và leader hỏng thì cả hệ chờ bầu.`}]},
      {fix:true, t:"Cách 3 · chia leader theo lệnh", view: load, beats:[
        {bar:{a:[2, 4, "green", "", 40], b:[4, 4, "green", "", 40], c:[6, 4, "green", "", 40], d:[8, 4, "green", "", 40]},
         cap:`EPaxos: mỗi lệnh một leader, lệnh không đụng nhau commit độc lập. Hoặc chia phân vùng: mỗi phân vùng một leader. Cái giá: EPaxos phải theo dõi phụ thuộc; thao tác chạm nhiều phân vùng cần commit nguyên tử.`}]},
    ]});
};
/* =====================================================================
   11.7 Đồng thuận Byzantine
   ===================================================================== */
const sceneBFT = () => {
  const vec = V3("grid", {rows:["P1 thấy", "P2 thấy", "P4 thấy"], cols:["v1", "v2", "v3", "v4"], X0:190, cw:62, ch:34, gy:10, Y0:130, size:13});
  const need = V3("chart", {x:[0, 10], y:[0, 8], xl:"", yl:"↑ số nút tối thiểu", xt:[[3, "f = 1"], [7, "f = 2"]], yt:[]});
  const pbft = V3("seq", {lanes:[["Khách"], ["Chính"], ["Phụ"]], T:10, X0:96, gap:92});
  return mix3({
    idleTitle:"Khi có nút nói dối", tick: 3000,
    idle:"Các thuật toán trước giả định nút làm đúng giao thức. Lỗi Byzantine là nút gửi thông tin sai hoặc mâu thuẫn, do lỗi phần mềm, phần cứng hay cố ý. Muốn chịu f nút như vậy cần ít nhất 3f + 1 nút.",
    acts:[
      {t:"Một nút nói dối, ba nút vẫn thống nhất", view: vec, beats:[
        {c:{"0,0":["1", "accent"], "0,1":["2", "accent"], "0,2":["x", "red"], "0,3":["4", "accent"], "1,0":["1", "accent"], "1,1":["2", "accent"], "1,2":["y", "red"], "1,3":["4", "accent"], "2,0":["1", "accent"], "2,1":["2", "accent"], "2,2":["z", "red"], "2,3":["4", "accent"]},
         cap:`Ví dụ của Lamport và cộng sự (Tanenbaum và van Steen, Hình 8-5): bốn tiến trình gửi giá trị cho nhau. P3 nói dối, gửi cho mỗi nút một giá trị khác: x, y, z.`},
        {c:{"0,2":["?", "amber"], "1,2":["?", "amber"], "2,2":["?", "amber"], "0,0":["1", "green"], "1,0":["1", "green"], "2,0":["1", "green"], "0,1":["2", "green"], "1,1":["2", "green"], "2,1":["2", "green"], "0,3":["4", "green"], "1,3":["4", "green"], "2,3":["4", "green"]}, cp:1,
         cap:`Các nút đổi cho nhau vectơ mình nhận rồi lấy đa số từng ô. P1, P2, P4 thống nhất v1, v2, v4. Ô của P3 không quyết được, và cũng không cần: mục tiêu chỉ là đồng ý về giá trị của nút không lỗi.`}]},
      {t:"Cần hơn hai phần ba nút đúng", view: need, beats:[
        {bar:{a:[3, 4, "accent", "4", 70]},
         cap:`Với ba nút và một nút lỗi, Hình 8-6 cho thấy không ô nào có đa số: thuật toán thất bại. Lamport và cộng sự chứng minh cần 2f + 1 nút đúng, tổng 3f + 1.`},
        {bar:{b:[7, 7, "violet", "7", 70]},
         cap:`Petrov giải thích con số cho PBFT: f nút có thể nói dối, và f nút khác có thể chỉ im lặng (chia mạng, bảo trì) mà không hỏng. Phần trả lời đúng vẫn phải áp đảo phần sai.`}]},
      {t:"PBFT: ba pha kiểm chéo", view: pbft, beats:[
        {msg:[[0, 1.8, 1, 2.6, "yêu cầu", "accent"], [1, 3.2, 2, 4, "pre-prepare", "violet"]],
         cap:`Mỗi view có một nút <b>chính</b> (số v mod N), còn lại là phụ. Pre-prepare: nút chính gửi yêu cầu kèm số thứ tự, mã view và mã băm (digest) có chữ ký. Nút phụ kiểm tra view và digest.`},
        {msg:[[2, 5, 1, 5.8, "prepare", "accent"]], ev:[[2, 6.4, "đủ 2f prepare", "green", 0, 0]],
         cap:`Prepare: mỗi nút phụ gửi digest (không cần gửi lại nội dung) cho <b>mọi</b> nút. Chỉ đi tiếp khi nhận 2f prepare khớp từ các nút khác nhau.`},
        {msg:[[2, 7.4, 0, 8.2, "f + 1 trả lời", "green"]],
         cap:`Commit: phát commit, chờ 2f + 1 commit khớp, rồi thi hành và trả lời. Khách chỉ tin kết quả khi có f + 1 câu trả lời giống nhau, vì ít nhất một trong số đó từ nút đúng.`}]},
    ]});
};

const sceneBFTFail = () => {
  const silent = V3("seq", {lanes:[["Khách"], ["Chính"], ["Phụ"]], T:10, X0:96, gap:92});
  const views = V3("grid", {rows:["view 0", "view 1"], cols:["chính", "trạng thái"], X0:200, cw:100, ch:34, gy:14, Y0:140, size:13});
  const fake = V3("graph", {nodes:{R:[110, 200, "nút dậy", 30], F:[250, 60, "nút lỗi", 30], G:[390, 200, "nút đúng", 30]}, edges:[["F", "R"], ["G", "R"], ["F", "G"]], directed: false});
  const ckpt = V3("grid", {rows:["#100", "#200"], cols:["digest", "xác nhận"], X0:200, cw:100, ch:34, gy:14, Y0:140, size:13});
  const cost = V3("chart", {x:[0, 10], y:[0, 10], xl:"số nút →", yl:"↑ số tin mỗi bước", xt:[], yt:[]});
  return mix3({
    idleTitle:"Chính hỏng, nhật ký phình, tin bùng nổ", tick: 3100,
    idle:"PBFT phải chịu được chính nút chính nói dối hay im lặng, phải cho nút hỏng phục hồi mà không bị lừa, và trả giá bằng số tin lớn.",
    acts:[
      {fail:true, t:"Lỗi 1 · nút chính im lặng", view: silent, beats:[
        {msg:[[0, 1.8, 1, 2.6, "yêu cầu", "accent"]], ev:[[1, 3.6, "im", "red", 1, 0]],
         cap:`Khách gửi yêu cầu cho nút chính. Nút chính lỗi: không chuyển tiếp, hoặc chuyển tiếp sai.`},
        {ev:[[0, 6, "chờ mãi", "red", 0, 0]],
         cap:`Không có pre-prepare thì nút phụ không làm gì, và không yêu cầu nào được thi hành.`}]},
      {fix:true, t:"Cách 1 · đổi view, đổi nút chính", view: views, beats:[
        {c:{"0,0":["P0", "red"], "0,1":["hỏng", "red"]},
         cap:`Nút phụ thấy nút chính không hoạt động thì ngừng trả lời mọi tin khác (trừ checkpoint và đổi view) và phát tin <b>đổi view</b>.`},
        {c:{"1,0":["P1", "green"], "1,1":["đủ 2f", "green"]}, cp:1,
         cap:`Nút chính của view mới (v mod N) nhận đủ 2f tin đổi view thì mở view mới. Cái giá: trong lúc đổi view hệ không phục vụ.`}]},
      {fail:true, t:"Lỗi 2 · phục hồi từ trạng thái giả", view: fake, beats:[
        {n:{R:{tone:"amber"}}, tg:[["R", "thiếu nhật ký", "amber", 0]],
         cap:`Một nút mất kết nối một thời gian, giờ cần lấy lại trạng thái từ các nút khác.`},
        {pk:[["F", "R", "", "red", 0]], n:{F:{tone:"red"}, R:{tone:"red"}},
         cap:`Petrov: nút phục hồi phải kiểm được trạng thái nhận về có đúng không, nếu không thì phục hồi thành đường tấn công. Còn giữ mọi tin để phòng thì nhật ký phình mãi.`}]},
      {fix:true, t:"Cách 2 · điểm kiểm tra ổn định", view: ckpt, beats:[
        {c:{"0,0":["a1f3", "violet"], "0,1":["3 / 4", "green"]},
         cap:`Mỗi N yêu cầu, nút chính phát số thứ tự mới nhất và digest của trạng thái, chờ 2f + 1 nút xác nhận. Các xác nhận đó là <b>bằng chứng</b> của checkpoint.`},
        {c:{"1,0":["7c02", "violet"], "1,1":["3 / 4", "green"]}, cp:1,
         cap:`Có bằng chứng thì bỏ được mọi tin pre-prepare, prepare, commit cũ hơn; nút phục hồi so digest để biết trạng thái thật. Cái giá: tính digest tốn, nên chỉ làm định kỳ.`}]},
      {fail:true, t:"Lỗi 3 · số tin tăng theo bình phương", view: cost, beats:[
        {ln:{a:[[[1, 0.4], [4, 1.6], [7, 2.8], [10, 4]], "accent", "leader", "", 1]},
         cap:`Thuật toán có leader như Raft: leader gửi tới từng nút, số tin tăng tuyến tính.`},
        {ln:{b:[[[1, 0.2], [4, 2], [6, 4.5], [8, 7.6], [10, 9.8]], "red", "PBFT", "", 1]},
         cap:`Petrov: phần lớn thuật toán Byzantine cần cỡ N² tin mỗi bước vì mọi nút phải kiểm chéo nhau.`}]},
      {fix:true, t:"Cách 3 · chỉ dùng khi không tin nhau", view: cost, beats:[
        {ln:{a:[[[1, 0.4], [4, 1.6], [7, 2.8], [10, 4]], "green", "", "", 1]},
         cap:`Petrov: phần lớn trường hợp chỉ cần xác thực và mã hoá liên lạc giữa các nút; dùng thuật toán thường. Chỉ khi các phần của hệ không tin nhau (Kleppmann nhắc blockchain) mới cần PBFT.`}]},
    ]});
};
/* =====================================================================
   Ôn tập
   ===================================================================== */
function quizHTML(el){
  const Q = [
    ["Thuật toán luôn quyết null, bất kể đề xuất gì. Nó vi phạm tính chất nào?", ["Đồng ý", "Hợp lệ", "Kết thúc"], 1, "Hợp lệ loại các lời giải tầm thường (DDIA tr.387, bản Việt tr.474; DBI tr.301)."],
    ["2PC thoả ba tính chất an toàn của đồng thuận. Nó thiếu tính chất nào?", ["Đồng ý", "Toàn vẹn", "Kết thúc"], 2, "Điều phối chết thì các bên nghi vấn phải chờ nó dậy (DDIA tr.387, bản Việt tr.475)."],
    ["Kết quả FLP nói gì?", ["Không bao giờ đạt được đồng thuận", "Trong hệ hoàn toàn bất đồng bộ, không thuật toán tất định nào đảm bảo kết thúc nếu một nút có thể sập", "Cần 3f + 1 nút"], 1, "Dùng hết giờ hoặc số ngẫu nhiên là thoát được (DDIA bản Việt tr.473; DBI tr.210)."],
    ["Cần chịu 2 nút sập (không Byzantine). Tối thiểu bao nhiêu nút?", ["3", "5", "7"], 1, "Cần đa số còn sống: 2f + 1 (DDIA tr.391, bản Việt tr.485; DBI tr.309)."],
    ["Phát tán thứ tự toàn phần tương đương với gì?", ["Gửi tốt nhất có thể", "Nhiều vòng đồng thuận liên tiếp", "Đồng hồ Lamport"], 1, "Mỗi vòng quyết tin kế tiếp (DDIA tr.388, bản Việt tr.477; DBI tr.306)."],
    ["Trong đồng bộ ảo, đổi view đóng vai trò gì?", ["Bức tường: tin gửi trong view cũ giao xong trước khi đổi", "Chọn leader mới", "Xoá nhật ký"], 0, "DS tr.369; DBI tr.303."],
    ["Follower trong ZAB nhận đề xuất kỳ 4 trong khi đã hứa với kỳ 5. Nó làm gì?", ["Nhận vì đến trước", "Từ chối", "Chuyển cho leader mới"], 1, "An toàn của ZAB dựa vào việc chỉ nhận từ leader của kỳ đã lập (DBI tr.305)."],
    ["Trong Paxos, P2 nhận lời hứa kèm (1, V1) từ một bên chấp nhận. P2 phải đề xuất gì?", ["Giá trị của mình", "V1", "null"], 1, "Đề xuất giá trị của đề xuất số lớn nhất trong các lời hứa (DBI tr.307)."],
    ["Hai bên đề xuất Paxos cứ bác nhau. Petrov gợi ý gì?", ["Tăng số bên chấp nhận", "Lùi lại một khoảng ngẫu nhiên", "Bỏ pha 1"], 1, "DBI tr.311."],
    ["Flexible Paxos với N = 5, pha 2 chỉ cần 2 nút. Pha 1 cần bao nhiêu?", ["3", "4", "5"], 1, "Q₁ + Q₂ > N, nên Q₁ = N − Q₂ + 1 = 4 (DBI tr.318)."],
    ["Fast Paxos với f = 1 cần bao nhiêu bên chấp nhận?", ["3", "4", "5"], 1, "3f + 1 bên, phiếu 2f + 1 (DBI tr.313)."],
    ["PBFT: khách cần bao nhiêu câu trả lời giống nhau để tin kết quả?", ["1", "f + 1", "2f + 1"], 1, "Ít nhất một trong số đó từ nút đúng (DBI tr.327 đến 329)."],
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
   Nội dung các bước. Nguồn: DBI = Petrov Ch.14 Consensus (FLP ở Ch.8);
   DDIA = Kleppmann ấn bản 1, Ch.9 "Total Order Broadcast" và "Fault-Tolerant Consensus"
   (bản Việt là ấn bản 2: Ch.10 Consistency and Consensus; lỗi Byzantine ở Ch.9);
   DS = Tanenbaum & van Steen 2e §8.2.3 Agreement in Faulty Systems, §8.4 Reliable Group Communication.
   Trang là trang PDF.
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
const failBody = ({sym, cause, fixes, after = ""}) =>
  note("fail", `<b>Biểu hiện.</b> ${sym}`) +
  `<h4 class="sec">Nguyên nhân</h4><p>${cause}</p>` +
  `<h4 class="sec">Cách khắc phục</h4><ol class="fixes">${fixes.map(([nm, how, cost], i) => `<li><b>Cách ${i + 1} · ${nm}.</b> ${how}${cost ? `<span class="cost">Cái giá: ${cost}</span>` : ""}</li>`).join("")}</ol>` + after;
const thin = html => note("deep", `<b>Nguồn mỏng.</b> ${html}`);
const D9 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.10"}];
const D8 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.9"}];

const STEPS = [
 { short:"Đồng thuận", tag:"11.1 Cơ chế", cls:"", title:"Nhiều nút, một quyết định",
   scene: sceneCons,
   body:`<p>Chương 10 kết thúc ở chỗ: commit hai pha kẹt khi điều phối chết, và cách sửa đúng là thay điều phối bằng một nhóm <b>đồng thuận</b>. Kleppmann chỉ ra nhiều bài toán thật ra là một: bầu leader không bị chia đôi não, khoá và lease, ràng buộc duy nhất (hai người giành một tên, một ghế), so sánh rồi đặt chịu lỗi, nhật ký chung, commit nguyên tử. Có lời giải cho một bài là có lời giải cho các bài kia.</p>
     <p>Phát biểu chuẩn: một hoặc nhiều nút <b>đề xuất</b> giá trị, thuật toán <b>quyết</b> một giá trị. Bốn tính chất: đồng ý (không hai nút quyết khác nhau), toàn vẹn (không quyết hai lần), hợp lệ (giá trị được ai đó đề xuất), kết thúc (nút không sập cuối cùng quyết). Ba cái đầu là an toàn, cái cuối là sống.</p>
     <p>Kết thúc đòi hỏi đa số nút còn chạy và nối được với nhau. Phần lớn cài đặt giữ an toàn kể cả khi mất đa số: hệ ngừng phục vụ chứ không quyết sai. Các thuật toán nổi tiếng: Viewstamped Replication, Paxos, Raft, Zab.</p>`,
   src:[D9(386,"Ch.9 Fault-Tolerant Consensus",472),D9(387,"Ch.9 uniform agreement, integrity, validity, termination",474),D9(388,"Ch.9 cần đa số để kết thúc",475),["DBI",300,"Ch.14 Consensus"],["DBI",301,"Ch.14 agreement, validity, termination"],["DS",350,"§8.2.3 Agreement in Faulty Systems"]] },

 { short:"Lỗi: không kết thúc", tag:"11.1 Lỗi và cách sửa", cls:"fail", title:"Quyết được, nhưng có kết thúc không?",
   scene: sceneConsFail,
   body: failBody({
     sym:`Hệ đứng im không quyết gì: chờ một nút đã chết, hoặc các nút cứ nghi nhau rồi làm lại mãi.`,
     cause:`Cử một nút "độc tài" quyết hết thì thoả mọi tính chất an toàn, nhưng nút đó hỏng là hết đường, như 2PC. Sâu hơn, kết quả <b>FLP</b> (Fischer, Lynch, Paterson 1985): trong mô hình hoàn toàn bất đồng bộ, không dùng đồng hồ, không thuật toán tất định nào đảm bảo kết thúc nếu dù chỉ một nút có thể sập, vì không phân biệt được nút chậm với nút chết. Tanenbaum và van Steen diễn đạt: "không thể phân biệt kẻ chết với người sống".`,
     fixes:[["Đa số quyết", `chỉ chờ một đa số; hai đa số luôn có nút chung nên không bỏ sót quyết định cũ.`, `cần 2f + 1 nút để chịu f lỗi; phía thiểu số khi chia mạng phải chờ.`],
            ["Hết giờ để nghi", `cho thuật toán dùng hết giờ để nghi một nút đã sập, kể cả nghi sai; thuật toán giữ an toàn, bộ dò lỗi lo phần sống.`, `nghi sai gây bầu lại vô ích; mạng trễ biến động thì khó chỉnh hết giờ.`],
            ["Ngẫu nhiên", `Kleppmann (bản Việt): cho dùng số ngẫu nhiên cũng đủ thoát FLP; các nút chờ những khoảng ngẫu nhiên khác nhau.`, `xui vẫn trùng, thêm vòng.`]],
     after: note("tip", `FLP không nói đồng thuận là bất khả thi, chỉ nói không đảm bảo kết thúc trong thời gian giới hạn trong mô hình đó. Thực tế hệ có phần nào đồng bộ nên đồng thuận chạy được (DBI tr.211; DDIA bản Việt tr.473).`) }),
   src:[D9(387,"Ch.9 dictator, 30 feet bùn",475),D9(375,"Ch.9 FLP",473),["DBI",210,"Ch.8 FLP Impossibility"],["DBI",300,"Ch.14 bộ dò lỗi lo phần sống"],["DS",353,"§8.2.3 Fischer và cộng sự"],D9(391,"Ch.9 Limitations of consensus",485)] },

 { short:"Phát tán toàn phần", tag:"11.2 Cơ chế", cls:"", title:"Mọi nút nhận cùng chuỗi tin",
   scene: sceneTOB,
   body:`<p><b>Phát tán thứ tự toàn phần</b> (total order broadcast, atomic broadcast) có hai tính chất: giao tin cậy (tin tới một nút thì tới mọi nút) và giao cùng thứ tự. Petrov xây dần: phát tán tốt nhất có thể, rồi phát tán tin cậy (thêm chuyển tiếp), rồi thêm thứ tự.</p>
     <p>Đó chính là cái cần cho sao chép: mỗi tin là một lần ghi, mọi bản sao áp dụng cùng thứ tự thì giữ nhất quán (sao chép máy trạng thái). Cũng là một <b>nhật ký</b>: giao tin là nối thêm vào nhật ký. Kleppmann chỉ ra nó tương đương với nhiều vòng đồng thuận liên tiếp; ZooKeeper và etcd thật ra cài phát tán toàn phần.</p>
     <p>Từ nhật ký có thể dựng thao tác tuyến tính: muốn giành tên người dùng thì nối một tin xin tên, đọc lại nhật ký, ai đến trước thì thắng. Để đọc cũng tuyến tính, đưa cả lần đọc qua nhật ký (etcd) hoặc hỏi vị trí mới nhất rồi chờ tới đó (<code>sync()</code> của ZooKeeper).</p>`,
   src:[D9(370,"Ch.9 Total Order Broadcast",477),D9(371,"Ch.9 Using total order broadcast, zxid",480),D9(372,"Ch.9 linearizable storage từ total order broadcast",476),D9(388,"Ch.9 consensus và total order broadcast",477),["DBI",301,"Ch.14 Broadcast"],["DBI",302,"Ch.14 Atomic Broadcast"]] },

 { short:"Lỗi: lệch thứ tự", tag:"11.2 Lỗi và cách sửa", cls:"fail", title:"Nguồn sập, thứ tự lệch nhau",
   scene: sceneTOBFail,
   body: failBody({
     sym:`Một số bản sao có bản ghi mà bản khác không có; hoặc mọi bản có cùng các bản ghi mà giá trị cuối khác nhau.`,
     cause:`Phát tán tốt nhất có thể để nguồn tự gửi tới từng nút; nguồn sập giữa chừng thì hỏng trong im lặng. Và dù mọi tin đều tới, nếu không ràng buộc thứ tự thì mỗi nút áp dụng theo lúc nhận, các bản sao lệch nhau.`,
     fixes:[["Chuyển tiếp", `thấy nguồn sập thì mọi nút đã nhận tin chuyển tiếp cho mọi nút khác.`, `cỡ N² tin; vẫn không có thứ tự.`],
            ["Một bên xếp thứ tự", `mọi tin qua một leader đánh số; mọi nút giao theo số.`, `phụ thuộc việc phát hiện leader chết; leader là điểm nghẽn, mở rộng bằng chia phân vùng.`],
            ["Số nhiệm kỳ", `leader chỉ duy nhất trong một kỳ; kỳ lớn hơn thắng, tin của leader kỳ cũ bị từ chối.`, `mỗi quyết định cần đa số xác nhận rằng chưa có kỳ mới.`]],
     after: note("tip", `Kleppmann gọi đây là vòng luẩn quẩn: bầu leader cần đồng thuận, mà đồng thuận lại cần leader. Lối thoát là hai vòng bỏ phiếu bằng đa số có giao nhau: một để bầu, một cho mỗi đề xuất (DDIA tr.389 đến 390, bản Việt tr.482).`) }),
   src:[["DBI",301,"Ch.14 best effort broadcast"],["DBI",302,"Ch.14 reliable broadcast, N²"],["DBI",303,"Ch.14 sequencer"],["DS",370,"§8.4 Message Ordering"],D9(389,"Ch.9 Single-leader replication and consensus",482),D9(390,"Ch.9 Epoch numbering and quorums",482)] },

 { short:"Đồng bộ ảo", tag:"11.3 Cơ chế", cls:"", title:"Nhóm thay đổi, tin vẫn đều",
   scene: sceneVS,
   body:`<p>Phát tán toàn phần giao tin cho một nhóm cố định. <b>Đồng bộ ảo</b> (virtual synchrony, Birman và Joseph 1987) làm điều đó cho nhóm <b>động</b>. Mọi thành viên có cùng <b>view</b> (danh sách nhóm); mỗi tin gắn với view lúc gửi. Thành viên vào, ra hay hỏng là đổi view, được báo cho cả nhóm.</p>
     <p>Tầng truyền tách <b>nhận</b> và <b>giao</b>: tin nhận rồi nằm chờ tới khi mọi thành viên đã có (tin <b>ổn định</b>) mới giao. Tin gửi trong một view chỉ giao trong chính view đó; đổi view là bức tường mà tin không vượt qua. Tanenbaum và van Steen liệt kê thứ tự giao: không thứ tự, FIFO, nhân quả, và có thể thêm toàn phần; đồng bộ ảo cộng thứ tự toàn phần là <b>phát tán nguyên tử</b>.</p>
     <p>Petrov ghi nhận: dù chặt chẽ về kỹ thuật, đồng bộ ảo không được dùng rộng rãi trong hệ thương mại. Ý tưởng view và đổi view thì sống tiếp trong các giao thức sau (số view của Viewstamped Replication, PBFT).</p>`,
   src:[["DBI",303,"Ch.14 Virtual Synchrony"],["DBI",304,"Ch.14 ít được dùng"],["DS",368,"§8.4 Virtual Synchrony, nhận và giao"],["DS",369,"§8.4 đổi view là rào chắn"],["DS",370,"§8.4 bốn kiểu thứ tự"],["DS",371,"§8.4 atomic multicasting"]] },

 { short:"Lỗi: rời nhóm", tag:"11.3 Lỗi và cách sửa", cls:"fail", title:"Người gửi rời nhóm giữa chừng",
   scene: sceneVSFail,
   body: failBody({
     sym:`Sau khi một thành viên hỏng, các thành viên còn lại không thống nhất về những tin cuối cùng của nó.`,
     cause:`Gửi nhóm thực chất là gửi lần lượt tới từng thành viên qua TCP. Người gửi sập giữa chừng thì có thành viên nhận, có thành viên không, đúng lúc nhóm sắp đổi view.`,
     fixes:[["Chuyển tiếp tin chưa ổn định", `nhận thông báo đổi view thì gửi lại mọi tin chưa ổn định cho view mới, rồi phát flush; nhận flush của mọi nút thì cài view mới (hệ Isis).`, `hỏng nếu có nút sập ngay lúc đổi view; phải cho báo đổi view chồng nhau.`],
            ["Coi như chưa gửi", `tin của người gửi đã sập được giao tới mọi nút còn lại hoặc không nút nào; Hình 8-13 chọn không giao.`, `tin mất; người gửi phải cập nhật trạng thái rồi vào nhóm lại.`]],
     after: thin(`Chi tiết cài đặt chỉ có trong Tanenbaum và van Steen (Isis, Birman và cộng sự 1991); Petrov chỉ mô tả mô hình. Kleppmann không trình bày đồng bộ ảo.`) }),
   src:[["DS",369,"§8.4 Hình 8-13"],["DS",372,"§8.4 Implementing Virtual Synchrony, tin ổn định"],["DS",373,"§8.4 flush, Hình 8-17"],["DBI",303,"Ch.14 tin chờ tới khi giao thành công"]] },

 { short:"ZAB", tag:"11.4 Cơ chế", cls:"", title:"Giao thức phát tán của ZooKeeper",
   scene: sceneZAB,
   body:`<p><b>ZAB</b> (ZooKeeper Atomic Broadcast) là cài đặt phát tán nguyên tử phổ biến nhất. Nút là leader hoặc follower. Thời gian chia thành các <b>kỳ</b> đánh số tăng; mỗi kỳ chỉ một leader. Leader dự kiến có thể do bất kỳ thuật toán bầu nào chọn ra: an toàn do các bước sau đảm bảo, bầu tốt chỉ là tối ưu hiệu năng.</p>
     <p>Ba pha. <b>Khám phá</b>: hỏi kỳ mới nhất, đề xuất kỳ lớn hơn; follower báo giao dịch cuối của kỳ trước và thôi nhận đề xuất kỳ cũ. <b>Đồng bộ</b>: đưa follower chậm theo kịp, giao trước các đề xuất đã commit của leader cũ. <b>Phát tán</b>: gửi đề xuất, chờ đa số xác nhận, commit; giống 2PC không có huỷ.</p>
     <p>Khách nối tới bất kỳ nút nào; nút không phải leader chuyển yêu cầu ghi cho leader. Petrov nhấn mạnh hiệu quả: mỗi ghi chỉ hai vòng tin, và phục hồi chỉ cần truyền phần thiếu từ một nút mới nhất.</p>`,
   src:[["DBI",304,"Ch.14 Zookeeper Atomic Broadcast"],["DBI",305,"Ch.14 Broadcast phase, Hình 14-2"],["DBI",306,"Ch.14 hiệu quả của ZAB"],D9(371,"Ch.9 ZooKeeper, zxid",480),D9(389,"Ch.9 Zab làm thẳng total order broadcast",480)] },

 { short:"Lỗi: leader cũ", tag:"11.4 Lỗi và cách sửa", cls:"fail", title:"Leader cũ chưa biết mình bị thay",
   scene: sceneZABFail,
   body: failBody({
     sym:`Hai nút cùng tưởng mình là leader; hoặc sau khi leader sập, các follower giữ những lịch sử khác nhau.`,
     cause:`Leader bị nghi là chết có thể chỉ dừng lâu (GC, mạng). Trong lúc đó kỳ mới đã có leader. Khi leader cũ tỉnh dậy nó vẫn gửi đề xuất. Còn leader sập giữa lúc phát tán thì mỗi follower nhận tới một chỗ khác nhau.`,
     fixes:[["Chỉ nhận từ leader của kỳ", `follower chỉ xác nhận đề xuất của leader thuộc kỳ đã lập; đề xuất kỳ cũ bị bỏ.`, `mọi tin mang số kỳ, mọi nút lưu kỳ đã hứa.`],
            ["Đồng bộ từ nút mới nhất", `nhờ thứ tự toàn phần, leader chọn nút có đề xuất commit cao nhất và chỉ truyền từ nút đó.`, `chưa đồng bộ xong thì chưa nhận ghi mới.`],
            ["Mất đa số thì rời ghế", `leader không nhận nhịp tim từ đa số follower thì thôi làm leader và bầu lại.`, `mạng chập chờn gây bầu lại thừa.`]] }),
   src:[["DBI",304,"Ch.14 epoch, Discovery"],["DBI",305,"Ch.14 an toàn, heartbeat, đề xuất commit cao nhất"],["DBI",306,"Ch.14 phục hồi từ một nút"],D9(390,"Ch.9 kỳ lớn hơn thắng",482)] },

 { short:"Paxos", tag:"11.5 Cơ chế", cls:"", title:"Paxos: hai pha, một giá trị",
   scene: scenePaxos,
   body:`<p>Paxos do Lamport đưa ra trong "The Part-Time Parliament" (1998), viết lại bằng thuật ngữ đơn giản trong "Paxos Made Simple" (2001). Ba vai: <b>đề xuất</b>, <b>chấp nhận</b>, <b>học</b>. Mỗi đề xuất có giá trị và số đề xuất duy nhất, tăng đơn điệu.</p>
     <p><b>Pha 1</b>: gửi <code>Prepare(n)</code> tới một đa số. Bên chấp nhận chưa trả lời Prepare nào lớn hơn thì hứa không nhận đề xuất nhỏ hơn n, và gửi kèm đề xuất đã nhận trước đó nếu có. <b>Pha 2</b>: đủ đa số lời hứa thì gửi <code>Accept!(n, v)</code>, với v là giá trị của đề xuất số lớn nhất trong các lời hứa, hoặc giá trị của mình nếu không có. Bên chấp nhận nhận trừ khi đã hứa với số lớn hơn.</p>
     <p>Hai đa số bất kỳ có nút chung nên giá trị đã được chọn luôn được vòng sau thấy. Petrov: Paxos an toàn với mọi số lỗi, sống khi có tối đa f lỗi trong 2f + 1 nút. Quorum chỉ là số phải chờ; gửi cho nhiều nút hơn vẫn được.</p>`
     + thin(`Bài "Paxos Made Simple" không có trong thư mục nguồn; nội dung theo trình bày của Petrov, vốn dựa trên bài đó. Kleppmann chỉ nêu Paxos ở mức ý tưởng chung.`),
   src:[["DBI",306,"Ch.14 Paxos, ba vai"],["DBI",307,"Ch.14 Paxos Algorithm, Prepare, Promise"],["DBI",308,"Ch.14 Quorums in Paxos"],["DBI",309,"Ch.14 an toàn, 2f + 1"],D9(388,"Ch.9 Paxos trong các thuật toán đồng thuận",472)] },

 { short:"Lỗi: tranh đề xuất", tag:"11.5 Lỗi và cách sửa", cls:"fail", title:"Hai bên đề xuất cùng lúc",
   scene: scenePaxosFail,
   body: failBody({
     sym:`Hai bên học thấy hai giá trị khác nhau; hoặc không giá trị nào được chọn dù mọi nút đều sống.`,
     cause:`Bên đề xuất có thể sập sau khi mới ghi giá trị vào một phần bên chấp nhận; bên đề xuất mới không biết. Nếu nó tự chọn giá trị thì có thể ghi đè một giá trị đã được chọn. Và hai bên đề xuất có thể liên tục Prepare với số lớn hơn, làm Accept của nhau bị bác.`,
     fixes:[["Dùng giá trị của số lớn nhất", `pha 2 phải đề xuất giá trị kèm trong lời hứa có số lớn nhất. Petrov phân tích ba kịch bản: vòng sau tiếp tục V1, vòng sau chọn giá trị mới khi V1 chưa tới đa số, và bên chấp nhận giữ V1 sập.`, `khách nối với bên đề xuất cũ có thể không biết kết quả.`],
            ["Lùi ngẫu nhiên", `bị bác thì ngủ một khoảng ngẫu nhiên trước khi thử lại.`, `thêm độ trễ.`],
            ["Một leader đề xuất", `chọn một bên đề xuất đặc biệt; bước đầu của Multi-Paxos.`, `leader chết thì phải chọn lại.`]] }),
   src:[["DBI",307,"Ch.14 chọn giá trị của đề xuất lớn nhất"],["DBI",309,"Ch.14 Failure Scenarios"],["DBI",310,"Ch.14 Hình 14-4, 14-5"],["DBI",311,"Ch.14 Hình 14-6, đề xuất tranh nhau, random backoff"],["DBI",312,"Ch.14 Multi-Paxos, leader"]] },

 { short:"Biến thể Paxos", tag:"11.6 Cơ chế", cls:"", title:"Bốn cách làm Paxos rẻ hơn",
   scene: sceneVar,
   body:`<p><b>Multi-Paxos</b>: một leader chạy pha 1 một lần rồi chỉ dùng pha 2 cho mỗi giá trị. Paxos một quyết định giống thanh ghi ghi một lần; Multi-Paxos là nhật ký chỉ ghi thêm. Nhật ký áp vào cấu trúc chính, chụp ảnh rồi cắt bớt. Kleppmann: hầu hết hệ dùng Paxos thật ra dùng Multi-Paxos.</p>
     <p><b>Fast Paxos</b>: bên đề xuất gửi thẳng tới bên chấp nhận, bớt một chặng, đổi lại cần 3f + 1 bên và 2f + 1 phiếu. <b>EPaxos</b>: không có leader cố định; mỗi lệnh có leader riêng, mang danh sách lệnh có thể đụng nó; khớp thì commit theo đường nhanh, lệch thì thêm một vòng. <b>Flexible Paxos</b>: chỉ cần nhóm pha 1 giao nhóm pha 2, Q₁ + Q₂ > N.</p>
     <p>Petrov còn giới thiệu cách nhìn tổng quát của Howard và Mortier (2019): các thanh ghi ghi một lần với trạng thái quorum Any, Maybe v, None, Decided v. Ông nói rõ đây là phát triển mới, chưa thấy cài đặt thực tế.</p>`,
   src:[["DBI",312,"Ch.14 Multi-Paxos"],["DBI",313,"Ch.14 write-once register, Fast Paxos"],["DBI",315,"Ch.14 Egalitarian Paxos"],["DBI",316,"Ch.14 fast path, slow path"],["DBI",317,"Ch.14 Flexible Paxos"],["DBI",318,"Ch.14 Q₁ + Q₂ > N; Generalized Solution"],D9(389,"Ch.9 Multi-Paxos",480)] },

 { short:"Lỗi: cái giá tăng tốc", tag:"11.6 Lỗi và cách sửa", cls:"fail", title:"Mỗi cách tăng tốc có một giá",
   scene: sceneVarFail,
   body: failBody({
     sym:`Đọc ở leader thấy dữ liệu cũ; độ trễ tăng vọt khi tải cao dù dùng Fast Paxos; một nút CPU đầy trong khi các nút khác rảnh.`,
     cause:`Leader cũ chưa biết đã có leader mới nên trả về giá trị cũ, phá tính tuyến tính. Ở vòng nhanh, hai bên đề xuất gửi hai giá trị, bên chấp nhận nhận lẫn lộn và không giá trị nào đủ phiếu. Và mọi ghi đều qua một leader.`,
     fixes:[["Hợp đồng thuê", `bên chấp nhận hứa không nhận leader khác trong thời hạn thuê; còn hạn thì leader đọc tại chỗ.`, `là tối ưu chứ không phải bảo đảm đúng; dựa vào đồng hồ lệch có giới hạn.`],
            ["Quay về vòng cổ điển", `điều phối thấy va chạm thì chạy lại pha đề xuất.`, `thêm vòng; Fast Paxos có thể chậm hơn bản cổ điển khi tải cao.`],
            ["Chia leader", `EPaxos cho mỗi lệnh một leader; hoặc chia phân vùng, mỗi phân vùng một leader.`, `theo dõi phụ thuộc; thao tác xuyên phân vùng cần commit nguyên tử.`]],
     after: thin(`EPaxos, Flexible Paxos và lời giải tổng quát chỉ có trong Petrov; Kleppmann ấn bản 2 nhắc quorum hai pha không nhất thiết là đa số (bản Việt tr.482).`) }),
   src:[["DBI",312,"Ch.14 leases"],["DBI",314,"Ch.14 collisions"],["DBI",315,"Ch.14 leader nút cổ chai, phân vùng"],D9(390,"Ch.9 quorum không phải luôn là đa số",482)] },

 { short:"Byzantine", tag:"11.7 Cơ chế", cls:"", title:"Khi có nút nói dối",
   scene: sceneBFT,
   body:`<p>Mọi thuật toán trước giả định nút làm đúng giao thức. <b>Lỗi Byzantine</b>: nút gửi thông tin sai hoặc mâu thuẫn, do lỗi phần mềm, phần cứng, cấu hình, dữ liệu hỏng, hay cố ý. Lamport và cộng sự (1982) chứng minh: với f nút lỗi cần 2f + 1 nút đúng, tổng <b>3f + 1</b>. Tanenbaum và van Steen minh hoạ bằng bốn tiến trình, một nói dối.</p>
     <p><b>PBFT</b> (Castro và Liskov 1999): mỗi view có một nút chính (v mod N). Ba pha sau yêu cầu của khách: <b>pre-prepare</b> (nút chính gửi yêu cầu, số thứ tự, digest có chữ ký), <b>prepare</b> (mọi nút phụ phát digest cho mọi nút, chờ 2f khớp), <b>commit</b> (phát commit, chờ 2f + 1 khớp). Khách tin kết quả khi có f + 1 câu trả lời giống nhau. Đọc chỉ cần một vòng, chờ 2f + 1 trả lời giống nhau.</p>
     <p>Kleppmann ghi các thuật toán chịu lỗi Byzantine dùng trong blockchain, nằm ngoài phạm vi sách; trong một trung tâm dữ liệu do một tổ chức quản lý, nút thường được coi là trung thực.</p>`,
   src:[["DBI",326,"Ch.14 Byzantine Consensus"],["DBI",327,"Ch.14 PBFT, 3f + 1, view"],["DBI",328,"Ch.14 pre-prepare, prepare, commit"],["DBI",329,"Ch.14 f + 1 trả lời, đọc một vòng"],["DS",351,"§8.2.3 Byzantine agreement"],["DS",353,"§8.2.3 3k + 1"],D8(326,"Ch.8 Byzantine Faults",420),D9(388,"Ch.9 dưới một phần ba nút Byzantine",472)] },

 { short:"Lỗi: chính hỏng", tag:"11.7 Lỗi và cách sửa", cls:"fail", title:"Chính hỏng, nhật ký phình, tin bùng nổ",
   scene: sceneBFTFail,
   body: failBody({
     sym:`Yêu cầu của khách không bao giờ được thi hành; nút phục hồi mang trạng thái sai; hệ chậm hẳn khi thêm nút.`,
     cause:`Nút chính có thể chính là nút lỗi. Nút phục hồi không kiểm được trạng thái nhận về thì phục hồi thành đường tấn công, còn giữ mọi tin để phòng thì nhật ký phình mãi. Và mọi nút phải kiểm chéo nhau nên số tin cỡ N² mỗi bước.`,
     fixes:[["Đổi view", `nút phụ thấy nút chính không hoạt động thì phát đổi view; nút chính mới nhận 2f tin đổi view thì mở view mới.`, `hệ ngừng phục vụ lúc đổi.`],
            ["Checkpoint ổn định", `mỗi N yêu cầu, phát số thứ tự và digest trạng thái, chờ 2f + 1 xác nhận làm bằng chứng; bỏ tin cũ hơn.`, `tính digest tốn nên chỉ làm định kỳ.`],
            ["Chỉ dùng khi cần", `Petrov: phần lớn trường hợp chỉ cần xác thực và mã hoá liên lạc; PBFT cho khi các phần của hệ không tin nhau.`, `phải đánh giá đúng mô hình tin cậy.`]],
     after: note("tip", `Tanenbaum và van Steen nhắc thêm hướng BAR (Byzantine, Altruism, Rationality): nút của các tổ chức khác nhau thường không ác ý mà "hợp lý", như báo hết giờ khi việc đó rẻ hơn (DS tr.354).`) }),
   src:[["DBI",329,"Ch.14 view change"],["DBI",330,"Ch.14 Recovery and Checkpointing"],["DBI",326,"Ch.14 N² tin"],["DS",354,"§8.2.3 BAR"]] },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 11",
   html: quizHTML,
   body:`<p>Mười hai câu chốt lại chương, mỗi câu gắn với một lỗi đã gặp. Chọn đáp án để xem giải thích và chỗ đọc trong sách.</p>`
     + lab(`Viết Paxos một quyết định khoảng 150 dòng (Go hoặc Python), ba bên chấp nhận chạy như tiến trình riêng nói chuyện qua kênh. Chạy hai bên đề xuất cùng lúc, có và không có lùi ngẫu nhiên, đếm số vòng tới khi quyết. Giết bên đề xuất sau khi ghi cho đúng một bên chấp nhận và kiểm tra vòng sau chọn giá trị nào.`)
     + lab(`Dựng ZooKeeper ba nút bằng Docker, ghi liên tục rồi <code>kill</code> leader. Xem <code>zxid</code> (64 bit, phần cao là kỳ) trước và sau khi bầu lại; dừng tạm leader bằng <code>docker pause</code> rồi tiếp tục để thấy nó tự rời ghế.`)
     + lab(`Viết bài toán Byzantine của Lamport cho N = 4, f = 1 như Hình 8-5, rồi chạy lại với N = 3 để thấy thuật toán thất bại.`)
     + note("tip", `<b>Chương sau.</b> Chương 12 đi sâu Raft: bầu leader, sao chép nhật ký, an toàn, thay đổi thành viên, ảnh chụp, đọc tuyến tính, và các lỗi kinh điển khi làm lab Raft.`),
   src:[D9(386,"Ch.9 Fault-Tolerant Consensus",472),["DBI",300,"Ch.14 Consensus"],["DS",350,"§8.2.3 Agreement in Faulty Systems"],["DS",368,"§8.4 Reliable Group Communication"]] },
];
const LEARN = [["Bài toán đồng thuận", 1], ["Phát tán toàn phần", 3], ["Đồng bộ ảo", 5], ["ZAB", 7], ["Paxos", 9], ["Biến thể Paxos", 11], ["Byzantine", 13]];

"use strict";
/* ch16.js: Chương 16, Chịu lỗi, khôi phục và kiểm thử.
   Mỗi đơn vị (16.1–16.6) có hai bước: bước khái niệm, rồi bước "Lỗi và cách sửa".
   Nguồn chính: DS = Tanenbaum và van Steen 2e, Ch.8 (§8.1.3, §8.2, §8.6); DDIA = Kleppmann ấn bản 1, Ch.8 và Ch.1
   (bản Việt ấn bản 2, Ch.9 và Ch.2). Trang sách là trang PDF.
   Không nhắc lại phần đã dạy: mô hình lỗi (1.5), Byzantine và PBFT (11.7), Chandy–Lamport (3.7), kiểm thử Raft (12.11).
   Không đặt tên toàn cục trùng thuộc tính của window (top, name, status, parent, self, location…). */

/* =====================================================================
   16.1 Che lỗi bằng dư thừa
   ===================================================================== */
const TMR1 = {A1:[90, 60, "A1", 24], A2:[90, 160, "A2", 24], A3:[90, 260, "A3", 24], V:[260, 160, "bỏ phiếu", 34], B:[420, 160, "B", 26]};
const TMR1E = [["A1", "V"], ["A2", "V"], ["A3", "V"], ["V", "B"]];
const sceneRed = () => {
  const kinds = V3("grid", {rows:["thông tin", "thời gian", "vật lý"], cols:["ví dụ"], X0:240, cw:150, ch:34, gy:10, Y0:115, size:13});
  const tmr = V3("graph", {nodes: TMR1, edges: TMR1E, directed: true});
  const kk = V3("grid", {rows:["im lặng", "nói sai"], cols:["k = 1", "k = 2"], X0:200, cw:84, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Giấu lỗi bằng phần thừa", tick: 3000,
    idle:"Tanenbaum và van Steen (DS §8.1.3): một hệ chịu lỗi cố giấu lỗi khỏi các tiến trình khác. Kỹ thuật chính là dư thừa.",
    acts:[
      {t:"Ba kiểu dư thừa", view: kinds, beats:[
        {c:{"0,0":["Hamming", "accent"]},
         cap:`Dư thừa thông tin: thêm bit để sửa được bit hỏng, ví dụ mã Hamming trên đường truyền nhiễu.`},
        {c:{"1,0":["làm lại", "violet"]}, cp:1,
         cap:`Dư thừa thời gian: làm lại một việc khi cần, như chạy lại giao dịch bị huỷ. Hợp với lỗi thoáng qua và lỗi chập chờn.`},
        {c:{"2,0":["thêm máy", "green"]}, cp:1,
         cap:`Dư thừa vật lý: thêm thiết bị hay tiến trình để cả hệ chạy tiếp khi vài phần hỏng. Máy bay 747 có bốn động cơ, bay được bằng ba.`}]},
      {t:"TMR: ba bản và bộ bỏ phiếu", view: tmr, beats:[
        {pk:[["A1", "V", "", "accent", 0], ["A2", "V", "", "red", 0], ["A3", "V", "", "accent", 0]], n:{A2:{tone:"red", t:"✕"}},
         cap:`Mỗi thiết bị nhân ba. A2 hỏng và đưa ra kết quả sai.`},
        {n:{V:{tone:"green"}}, pk:[["V", "B", "", "green", 0]], tg:[["V", "2 trên 3", "green", 1]],
         cap:`Bộ bỏ phiếu lấy giá trị có ít nhất hai đầu vào giống nhau. Lỗi của A2 bị che hoàn toàn: B nhận đúng như khi không có lỗi.`}]},
      {t:"Cần bao nhiêu bản", view: kk, beats:[
        {c:{"0,0":["2", "accent"], "0,1":["3", "accent"]},
         cap:`Hệ chịu được k lỗi nếu chạy đúng khi k thành phần hỏng. Tiến trình hỏng kiểu im lặng: k + 1 bản là đủ, lấy câu trả lời của bản còn sống.`},
        {c:{"1,0":["3", "violet"], "1,1":["5", "violet"]}, cp:1,
         cap:`Tiến trình nói sai (Byzantine) mà có bộ bỏ phiếu: cần 2k + 1 bản để k + 1 câu đúng thắng k câu sai. Để các bản tự thống nhất với nhau thì cần 3k + 1 (11.7).`}]},
    ]});
};

const TMR3 = {A1:[70, 60, "A1", 22], A2:[70, 160, "A2", 22], A3:[70, 260, "A3", 22],
              V1:[250, 60, "V1", 22], V2:[250, 160, "V2", 22], V3:[250, 260, "V3", 22],
              B1:[430, 60, "B1", 22], B2:[430, 160, "B2", 22], B3:[430, 260, "B3", 22]};
const TMR3E = [["A1", "V1"], ["A1", "V2"], ["A1", "V3"], ["A2", "V1"], ["A2", "V2"], ["A2", "V3"], ["A3", "V1"], ["A3", "V2"], ["A3", "V3"], ["V1", "B1"], ["V2", "B2"], ["V3", "B3"]];
const GRP = {C:[250, 60, "điều phối", 32], W1:[90, 240, "W1", 26], W2:[250, 260, "W2", 26], W3:[410, 240, "W3", 26]};
const sceneRedFail = () => {
  const one = V3("graph", {nodes: TMR1, edges: TMR1E, directed: true});
  const three = V3("graph", {nodes: TMR3, edges: TMR3E, directed: true, cam:{pitch: 1.3}});
  const two = V3("grid", {rows:["bản 1", "bản 2", "bản 3"], cols:["trả lời"], X0:240, cw:150, ch:34, gy:10, Y0:115, size:13});
  const grp = V3("graph", {nodes: GRP, edges:[["C", "W1"], ["C", "W2"], ["C", "W3"], ["W2", "W1"], ["W2", "W3"]], directed: true,
                           e0:{"W2-W1":{hide:true}, "W2-W3":{hide:true}}});
  return mix3({
    idleTitle:"Phần thừa cũng có thể hỏng", tick: 3100,
    idle:"Ba cách đặt dư thừa sai: một bộ bỏ phiếu duy nhất, số bản không đủ để phân xử, và một nhóm treo vào một điều phối viên.",
    acts:[
      {fail:true, t:"Lỗi 1 · một bộ bỏ phiếu duy nhất", view: one, beats:[
        {pk:[["A1", "V", "", "accent", 0], ["A2", "V", "", "accent", 0], ["A3", "V", "", "accent", 0]], n:{V:{tone:"red", t:"✕"}},
         cap:`Cả ba bản A đều đúng, nhưng bộ bỏ phiếu cũng là một linh kiện và nó hỏng.`},
        {pk:[["V", "B", "", "red", 0]], n:{B:{tone:"red"}},
         cap:`B nhận giá trị sai. Ba bản A không cứu được gì: bộ bỏ phiếu là điểm hỏng duy nhất.`}]},
      {fix:true, t:"Cách 1 · mỗi tầng ba bộ bỏ phiếu", view: three, beats:[
        {n:{V1:{tone:"red", t:"✕"}, B1:{tone:"red"}},
         cap:`Mỗi bộ bỏ phiếu nhận cả ba đầu vào. V1 hỏng thì chỉ B1 nhận sai, y như khi chính B1 hỏng.`},
        {n:{B2:{tone:"green"}, B3:{tone:"green"}}, tg:[["B2", "2 trên 3", "green", 1]],
         cap:`B2 và B3 vẫn đúng, tầng bỏ phiếu sau loại B1. Cái giá: gấp ba linh kiện, cộng ba bộ bỏ phiếu mỗi tầng.`}]},
      {fail:true, t:"Lỗi 2 · hai bản trả lời khác nhau", view: two, beats:[
        {c:{"0,0":["42", "accent"], "1,0":["17", "red"]},
         cap:`Hai bản sao, một bản hỏng kiểu nói sai. Hai câu trả lời khác nhau mà không có cách nào biết câu nào đúng. k + 1 bản chỉ đủ khi bản hỏng im lặng.`}]},
      {fix:true, t:"Cách 2 · 2k + 1 bản, theo đa số", view: two, beats:[
        {c:{"0,0":["42", "green"], "1,0":["17", "red"], "2,0":["42", "green"]},
         cap:`Thêm một bản: hai câu 42 thắng một câu 17. Điều kiện ngầm: mọi yêu cầu tới mọi bản theo cùng thứ tự (phát tán nguyên tử, 11.2). Cái giá: thêm một máy cho mỗi lỗi muốn chịu.`}]},
      {fail:true, t:"Lỗi 3 · điều phối chết, nhóm đứng", view: grp, beats:[
        {pk:[["C", "W1", "", "accent", 0], ["C", "W3", "", "accent", 0]],
         cap:`Nhóm phân cấp: điều phối viên nhận việc và chia cho các tiến trình làm.`},
        {n:{C:{tone:"red", dash:true, t:"✕"}}, e:{"C-W1":{cut:true}, "C-W2":{cut:true}, "C-W3":{cut:true}},
         cap:`Điều phối viên sập: cả nhóm dừng hẳn, dù ba tiến trình làm việc vẫn sống.`}]},
      {fix:true, t:"Cách 3 · bầu lại hoặc nhóm phẳng", view: grp, n0:{C:{tone:"red", dash:true, t:"✕"}}, e0:{"C-W1":{cut:true}, "C-W2":{cut:true}, "C-W3":{cut:true}}, beats:[
        {n:{W2:{tone:"green"}}, e:{"W2-W1":{hide:false, tone:"green"}, "W2-W3":{hide:false, tone:"green"}}, tg:[["W2", "điều phối mới", "green", 1]],
         cap:`Các bản dự phòng bầu một điều phối mới (Chương 5). Hoặc dùng nhóm phẳng: không ai làm chủ, một bản chết thì nhóm chỉ nhỏ đi. Cái giá: bầu lại mất thời gian; nhóm phẳng phải bỏ phiếu cho mọi quyết định.`}]},
    ]});
};

/* =====================================================================
   16.2 Checkpoint và đường khôi phục
   ===================================================================== */
const sceneCkpt = () => {
  const bf = V3("grid", {rows:["lùi lại", "tiến tới"], cols:["ví dụ"], X0:240, cw:150, ch:34, gy:14, Y0:140, size:13});
  const disk = V3("grid", {rows:["đĩa 1", "đĩa 2"], cols:["khối 7"], X0:240, cw:150, ch:34, gy:14, Y0:140, size:13});
  const line = V3("seq", {lanes:[["P1"], ["P2"]], T:10, X0:110, gap:110});
  return mix3({
    idleTitle:"Quay về một trạng thái đúng", tick: 3000,
    idle:"Che lỗi chưa đủ: tiến trình đã hỏng phải trở về trạng thái đúng. DS §8.6 nói về hai việc: chụp trạng thái định kỳ (checkpoint) và ghi nhật ký tin nhắn.",
    acts:[
      {t:"Lùi lại hay tiến tới", view: bf, beats:[
        {c:{"0,0":["gửi lại", "accent"]},
         cap:`Khôi phục lùi (backward recovery): đưa hệ về một trạng thái đúng đã ghi trước đó. Gói tin mất thì gửi lại, tức là quay về lúc đang gửi gói đó.`},
        {c:{"1,0":["mã xoá", "violet"]}, cp:1,
         cap:`Khôi phục tiến (forward recovery): đi tới một trạng thái đúng mới. Mã xoá (n, k) dựng lại gói mất từ k gói bất kỳ đã tới. Phải biết trước lỗi nào sẽ xảy ra, nên khôi phục lùi phổ biến hơn.`}]},
      {t:"Bộ lưu trữ bền: hai đĩa", view: disk, beats:[
        {c:{"0,0":["v2", "accent"], "1,0":["v1", "base"]},
         cap:`Checkpoint phải nằm trên bộ lưu trữ bền (stable storage): sống qua cả sập máy lẫn hỏng một đĩa. Cách làm: hai đĩa, mỗi khối có hai bản. Ghi đĩa 1 trước và đọc lại để kiểm.`},
        {c:{"1,0":["v2", "green"]}, cp:1,
         cap:`Rồi mới ghi khối đó sang đĩa 2. Khi đọc, hai đĩa luôn có ít nhất một bản đúng.`}]},
      {t:"Đường khôi phục", view: line, beats:[
        {ev:[[0, 1.2, "c", "accent"], [1, 1.2, "c", "accent", 0, false]], msg:[[0, 3.2, 1, 4.4, "m", "accent"]],
         cap:`Mỗi tiến trình tự chụp trạng thái của mình (chấm "c"). P1 gửi tin m cho P2.`},
        {ev:[[0, 5.6, "c", "green"], [1, 7, "c", "green", 0, false]], tg:[[0, 5.6, "đường KP", "green", 1]],
         cap:`Hai checkpoint sau ghi cả lần gửi lẫn lần nhận m: chúng ghép thành một trạng thái toàn cục nhất quán. Bộ checkpoint nhất quán gần nhất gọi là đường khôi phục (recovery line).`}]},
    ]});
};

const sceneCkptFail = () => {
  const dom = V3("seq", {lanes:[["P1"], ["P2"]], T:10, X0:110, gap:110});
  const co = V3("seq", {lanes:[["Điều phối"], ["P1"], ["P2"]], T:10, X0:110, gap:92});
  const disk = V3("grid", {rows:["đĩa 1", "đĩa 2"], cols:["khối 7"], X0:240, cw:150, ch:34, gy:14, Y0:140, size:13});
  const tp = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ việc làm được mỗi giây", xt:[], yt:[]});
  return mix3({
    idleTitle:"Lùi mãi, ghi dở, chụp quá dày", tick: 3100,
    idle:"Ba cái giá của checkpoint: tự chụp riêng lẻ có thể lùi dây chuyền về tận đầu, sập giữa lúc ghi làm hỏng bản chụp, và chụp nhiều thì chậm.",
    acts:[
      {fail:true, t:"Lỗi 1 · hiệu ứng domino", view: dom, beats:[
        {ev:[[0, 1.2, "c1", "accent"], [1, 1.2, "c1", "accent", 0, false]], msg:[[1, 2.4, 0, 3.4, "m1", "violet"]],
         cap:`P1 và P2 tự chụp không hẹn nhau. P2 gửi m1 sau khi chụp c1.`},
        {ev:[[0, 4.6, "c2", "accent"]], msg:[[0, 5.6, 1, 6.6, "m", "accent"]],
         cap:`P1 nhận m1 rồi chụp c2, sau đó gửi m. P2 nhận m rồi mới chụp.`},
        {ev:[[1, 7.4, "c2", "accent", 0, false], [1, 9.6, "sập", "red", 0, false]],
         cap:`P2 sập và lùi về c2. Nhưng c2 ghi lần nhận m mà không ai ghi lần gửi m, nên P2 phải lùi tiếp về c1.`},
        {tg:[[0, 1.2, "về đầu", "red", 1]],
         cap:`c1 của P2 không có lần gửi m1, mà c2 của P1 lại ghi lần nhận m1. P1 cũng phải lùi về c1: cả hệ lùi dây chuyền về trạng thái ban đầu.`}]},
      {fix:true, t:"Cách 1 · checkpoint phối hợp", view: co, beats:[
        {msg:[[0, 1.8, 1, 2.6, "REQUEST", "accent"], [0, 1.8, 2, 3.0, "", "accent"]], ev:[[1, 2.6, "", "green"], [2, 3.0, "", "green", 0, false]],
         cap:`Điều phối viên gửi CHECKPOINT_REQUEST. Mỗi tiến trình chụp ngay, rồi giữ lại các tin định gửi đi.`},
        {msg:[[1, 4.2, 0, 5.0, "ok", "green"], [2, 4.2, 0, 5.4, "", "green"]], span:[[2, 3.0, 7.6, "giữ tin", "amber"]],
         cap:`Mỗi tiến trình báo đã chụp. Không tin nào tới sau lúc chụp được tính vào bản chụp, nên các bản chụp luôn nhất quán.`},
        {msg:[[0, 7.0, 1, 7.8, "DONE", "green"], [0, 7.0, 2, 7.6, "", "green"]],
         cap:`Đủ xác nhận thì gửi CHECKPOINT_DONE, các tiến trình chạy tiếp. Cái giá: mọi tiến trình bị chặn trong lúc chụp. Bản không chặn dùng thuật toán chụp toàn cục ở 3.7.`}]},
      {fail:true, t:"Lỗi 2 · sập khi đang ghi bản chụp", view: disk, beats:[
        {c:{"0,0":["v2", "accent"], "1,0":["v1", "red"]},
         cap:`Máy sập sau khi ghi khối 7 vào đĩa 1, trước khi kịp ghi sang đĩa 2. Hai bản khác nhau.`}]},
      {fix:true, t:"Cách 2 · so khối, chép từ đĩa 1", view: disk, beats:[
        {c:{"0,0":["v2", "accent"], "1,0":["v2", "green"]},
         cap:`Khi khởi động lại, so hai đĩa từng khối. Khác nhau thì tin đĩa 1, vì đĩa 1 luôn được ghi trước. Khối hỏng tự nhiên (sai checksum) thì dựng lại từ đĩa kia. Cái giá: gấp đôi đĩa, mỗi lần ghi thành hai lần ghi.`}]},
      {fail:true, t:"Lỗi 3 · chụp dày thì chậm", view: tp, beats:[
        {ln:{a:[[[0, 8], [1.4, 8], [1.6, 2], [2.4, 2], [2.6, 8], [3.6, 8], [3.8, 2], [4.6, 2], [4.8, 8], [5.8, 8], [6, 2], [6.8, 2], [7, 8], [8, 8], [8.2, 2], [9, 2], [9.2, 8], [10, 8]], "red", "", false, true]},
         cap:`Mỗi lần ghi trạng thái xuống bộ lưu trữ bền là một lần hụt việc. Muốn khôi phục được tới gần lúc sập thì phải chụp rất dày.`}]},
      {fix:true, t:"Cách 3 · chụp thưa, ghi nhật ký", view: tp, beats:[
        {ln:{a:[[[0, 8], [4.6, 8], [4.8, 2], [5.6, 2], [5.8, 8], [10, 8]], "green", "", false, true]},
         cap:`Chụp thưa, ghi thêm nhật ký các tin nhận được. Khôi phục thì nạp bản chụp rồi phát lại tin (16.3). Cái giá: mỗi tin phải ghi nhật ký.`}]},
    ]});
};

/* =====================================================================
   16.3 Ghi nhật ký tin nhắn
   ===================================================================== */
const sceneLog = () => {
  const pw = V3("seq", {lanes:[["P"], ["Q"]], T:10, X0:110, gap:110});
  const side = V3("grid", {rows:["phía gửi", "phía nhận"], cols:["ghi tin khi"], X0:240, cw:150, ch:34, gy:14, Y0:140, size:13});
  const rp = V3("seq", {lanes:[["Nhật ký"], ["Q"]], T:10, X0:110, gap:110});
  return mix3({
    idleTitle:"Chụp ít, phát lại nhiều", tick: 3000,
    idle:"Ý chính của DS §8.6.3: nếu phát lại được các tin đã gửi thì vẫn về được trạng thái nhất quán mà không phải nạp nó từ bộ lưu trữ bền. Lấy bản chụp làm điểm xuất phát rồi phát lại tin.",
    acts:[
      {t:"Mô hình tất định từng đoạn", view: pw, beats:[
        {msg:[[0, 1.8, 1, 2.6, "m1", "violet"]], span:[[1, 2.6, 5.4, "tất định", "green"]],
         cap:`Mỗi đoạn chạy bắt đầu bằng một sự kiện không tất định, ví dụ nhận tin. Từ đó tới sự kiện không tất định kế tiếp, tiến trình chạy hoàn toàn tất định.`},
        {msg:[[0, 5.8, 1, 6.6, "m2", "violet"]], span:[[1, 6.6, 9.4, "", "green"]],
         cap:`Ghi lại mọi sự kiện không tất định là đủ để phát lại toàn bộ quá trình chạy, cho ra đúng kết quả cũ.`}]},
      {t:"Ghi ở phía gửi hay phía nhận", view: side, beats:[
        {c:{"0,0":["trước gửi", "accent"]},
         cap:`Ghi phía gửi (sender-based): tiến trình ghi tin vào nhật ký trước khi gửi đi.`},
        {c:{"1,0":["trước áp", "violet"]}, cp:1,
         cap:`Ghi phía nhận (receiver-based): tiến trình nhận ghi tin trước khi giao cho ứng dụng. Bên nhận sập thì nạp bản chụp gần nhất rồi phát lại các tin đã gửi tới nó.`}]},
      {t:"Phát lại từ bản chụp", view: rp, beats:[
        {ev:[[1, 1.2, "c", "accent", 0, false], [1, 3.8, "sập", "red", 0, false]],
         cap:`Q chụp ở c, nhận thêm vài tin, rồi sập.`},
        {msg:[[0, 5.4, 1, 6.2, "m1", "green"], [0, 7.8, 1, 8.6, "m2", "green"]],
         cap:`Q nạp c rồi phát lại m1, m2 từ nhật ký theo đúng thứ tự cũ. Q về được trạng thái sau c mà không cần chụp thêm.`}]},
    ]});
};

const sceneLogFail = () => {
  const orph = V3("seq", {lanes:[["P"], ["R"], ["Q"]], T:10, X0:110, gap:92});
  const ord = V3("grid", {rows:["trước sập", "phát lại"], cols:["tin 1", "tin 2"], X0:200, cw:100, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Tiến trình mồ côi, phát lại sai", tick: 3100,
    idle:"Phát lại chỉ đúng khi nhật ký có đủ những gì đã ảnh hưởng tới tiến trình khác, và khi các sự kiện được phát lại theo đúng thứ tự cũ.",
    acts:[
      {fail:true, t:"Lỗi 1 · tiến trình mồ côi", view: orph, beats:[
        {msg:[[0, 1.8, 2, 3.0, "m1", "accent"], [1, 3.6, 2, 4.4, "m2", "amber"]],
         cap:`Q nhận m1 từ P (đã ghi nhật ký) và m2 từ R (chưa ghi).`},
        {msg:[[2, 5.6, 1, 6.4, "m3", "accent"]], ev:[[2, 7.4, "sập", "red", 0, false]],
         cap:`Q gửi m3 cho R, rồi sập.`},
        {ev:[[2, 9.4, "dậy", "amber", 0, false]], tg:[[1, 6.4, "mồ côi", "red", 1]],
         cap:`Q dậy, chỉ phát lại được m1. Không có m2 thì Q không gửi lại m3. R đang giữ m3 mà Q không còn nhớ: R thành tiến trình mồ côi.`}]},
      {fix:true, t:"Cách 1 · ghi bi quan", view: orph, beats:[
        {msg:[[0, 1.8, 2, 3.0, "m1", "accent"], [1, 3.6, 2, 4.4, "m2", "accent"]], ev:[[2, 5.2, "ghi m2", "green", 0, false]],
         cap:`Sau khi nhận một tin chưa ghi, Q không được gửi gì trước khi tin đó nằm trên bộ lưu trữ bền.`},
        {msg:[[2, 6.4, 1, 7.2, "m3", "green"]],
         cap:`Nhờ vậy không ai phụ thuộc vào một tin không phát lại được. Cái giá: mỗi lần gửi chờ một lần ghi đĩa. Thực tế chọn cách này vì nó đơn giản (Elnozahy và cộng sự, 2002).`}]},
      {fix:true, t:"Cách 2 · ghi lạc quan", view: orph, beats:[
        {msg:[[0, 1.8, 2, 3.0, "m1", "accent"], [1, 3.6, 2, 4.4, "m2", "amber"], [2, 5.6, 1, 6.4, "m3", "accent"]], ev:[[2, 7.4, "sập", "red", 0, false]],
         cap:`Gửi ngay, không chờ ghi. Việc khó dồn về sau khi có sập.`},
        {ev:[[1, 8.6, "lùi lại", "amber"]],
         cap:`Sau khi Q sập, R bị lùi về trạng thái trước khi nhận m3, nên không còn phụ thuộc vào m2. Cái giá: phải theo dõi quan hệ phụ thuộc giữa các tin, khó làm.`}]},
      {fail:true, t:"Lỗi 2 · phát lại ra thứ tự khác", view: ord, beats:[
        {c:{"0,0":["m1", "accent"], "0,1":["m2", "accent"]},
         cap:`Trước khi sập, Q nhận m1 rồi mới nhận m2.`},
        {c:{"1,0":["m2", "red"], "1,1":["m1", "red"]}, cp:1,
         cap:`Chỉ có bản chụp, không có nhật ký. Sau khi nạp lại, thời gian truyền khác đi nên tin tới theo thứ tự khác. Q phản ứng khác trước, và bên ngoài thấy hai câu trả lời khác nhau.`}]},
      {fix:true, t:"Cách 3 · ghi sự kiện không tất định", view: ord, beats:[
        {c:{"0,0":["m1", "accent"], "0,1":["m2", "accent"], "1,0":["m1", "green"], "1,1":["m2", "green"]},
         cap:`Nhật ký ghi tin kèm thứ tự giao. Phát lại theo đúng thứ tự đó thì Q đi lại đúng con đường cũ. Cái giá: phải ghi mọi sự kiện không tất định, không chỉ tin nhắn.`}]},
    ]});
};

/* =====================================================================
   16.4 Recovery-oriented computing
   ===================================================================== */
const ROC = {R:[90, 160, "yêu cầu", 30], C1:[330, 60, "giỏ hàng", 30], C2:[400, 170, "tìm kiếm", 30], C3:[300, 270, "thanh toán", 30]};
const sceneROC = () => {
  const g = V3("graph", {nodes: ROC, edges:[["R", "C1"], ["R", "C2"], ["R", "C3"]], directed: true});
  const env = V3("grid", {rows:["bộ đệm", "bộ nhớ", "thứ tự tin"], cols:["lần chạy lại"], X0:240, cw:150, ch:34, gy:10, Y0:115, size:13});
  return mix3({
    idleTitle:"Khởi động lại thay vì sửa", tick: 3000,
    idle:"Recovery-oriented computing (DS §8.6.4): tối ưu cho việc khôi phục nhanh có thể rẻ hơn nhiều so với cố làm một hệ không bao giờ hỏng.",
    acts:[
      {t:"Khởi động lại một phần", view: g, beats:[
        {pk:[["R", "C2", "", "accent", 0]], n:{C2:{tone:"red", t:"✕"}},
         cap:`Thành phần tìm kiếm hỏng. Bước đầu là khoanh đúng thành phần có lỗi.`},
        {n:{C2:{tone:"amber", t:"tìm kiếm"}}, tg:[["C2", "khởi động lại", "amber", 1]],
         cap:`Xoá mọi thể hiện của thành phần đó cùng các luồng đang chạy trên nó, rồi khởi động lại. Các thành phần khác chạy tiếp.`},
        {n:{C2:{tone:"green"}}, pk:[["R", "C2", "", "green", 0]],
         cap:`Các yêu cầu đang dở thường chỉ việc chạy lại.`}]},
      {t:"Chạy lại trong môi trường khác", view: env, beats:[
        {c:{"0,0":["lớn hơn", "accent"], "1,0":["xoá về 0", "accent"]},
         cap:`Biến thể thứ hai: nạp checkpoint rồi chạy tiếp, nhưng đổi môi trường. Cho thêm bộ đệm, xoá bộ nhớ về 0 trước khi cấp phát.`},
        {c:{"2,0":["đảo lại", "violet"]}, cp:1,
         cap:`Đổi thứ tự giao tin khi không ảnh hưởng ngữ nghĩa. Nhắm vào lỗi phần mềm: phần mềm chạy rất tất định, nên đổi môi trường có thể tránh được lỗi, dù không sửa gì cả.`}]},
    ]});
};

const sceneROCFail = () => {
  const g = V3("graph", {nodes: ROC, edges:[["R", "C1"], ["R", "C2"], ["R", "C3"], ["C2", "C1"], ["C2", "C3"]], directed: true});
  const again = V3("grid", {rows:["lần 1", "lần 2", "lần 3"], cols:["kết quả"], X0:240, cw:150, ch:34, gy:10, Y0:115, size:13});
  return mix3({
    idleTitle:"Khởi động lại chưa chắc đã cứu", tick: 3100,
    idle:"Hai giới hạn: thành phần dính chặt nhau thì không khởi động lại riêng được, và chạy lại đúng như cũ thì gặp lại đúng lỗi cũ.",
    acts:[
      {fail:true, t:"Lỗi 1 · thành phần dính chặt nhau", view: g, beats:[
        {n:{C2:{tone:"red", t:"✕"}},
         cap:`Tìm kiếm hỏng. Giỏ hàng và thanh toán đều gọi thẳng vào nó.`},
        {n:{C1:{tone:"red", dash:true}, C3:{tone:"red", dash:true}}, e:{"C2-C1":{tone:"red"}, "C2-C3":{tone:"red"}},
         cap:`Khởi động lại tìm kiếm làm hai thành phần kia hỏng theo. Cuối cùng phải khởi động lại cả máy chủ, và khôi phục kiểu truyền thống lại hiệu quả hơn.`}]},
      {fix:true, t:"Cách 1 · tách rời các thành phần", view: g, beats:[
        {n:{C2:{tone:"amber"}}, e:{"C2-C1":{hide:true}, "C2-C3":{hide:true}}, tg:[["C2", "khởi động lại", "amber", 1]],
         cap:`Thiết kế để các thành phần ít hoặc không phụ thuộc nhau, thì khởi động lại một cái không kéo theo cái khác. Cái giá: phải thiết kế lại; bản thân việc khoanh vùng lỗi cũng không dễ.`}]},
      {fail:true, t:"Lỗi 2 · chạy lại, hỏng y như cũ", view: again, beats:[
        {c:{"0,0":["hỏng", "red"]},
         cap:`Một lỗi phần mềm làm tiến trình sập. Nạp checkpoint và chạy lại.`},
        {c:{"1,0":["hỏng", "red"], "2,0":["hỏng", "red"]}, cp:1,
         cap:`Cùng trạng thái, cùng đầu vào, cùng môi trường thì ra cùng lỗi. Khôi phục lùi không hứa lỗi sẽ không lặp lại.`}]},
      {fix:true, t:"Cách 2 · đổi môi trường rồi chạy", view: again, beats:[
        {c:{"0,0":["hỏng", "red"], "1,0":["ổn", "green"]},
         cap:`Lần chạy lại có thêm bộ đệm và thứ tự giao tin khác: lần này qua được. Cái giá: lỗi gốc vẫn còn; cần ghi lại để sửa sau.`}]},
    ]});
};

/* =====================================================================
   16.5 Mô hình hệ thống và thực tế
   ===================================================================== */
const sceneModel = () => {
  const axes = V3("grid", {rows:["thời gian", "lỗi nút"], cols:["hay dùng"], X0:240, cw:150, ch:34, gy:14, Y0:140, size:13});
  const props = V3("grid", {rows:["duy nhất", "tăng dần", "có trả lời"], cols:["loại"], X0:240, cw:150, ch:34, gy:10, Y0:115, size:13});
  const sv = V3("seq", {lanes:[["Khách A"], ["Khoá"], ["Khách B"]], T:10, X0:110, gap:92});
  return mix3({
    idleTitle:"Thuật toán được phép giả định gì", tick: 3000,
    idle:"Kleppmann (DDIA Ch.8): thuật toán không nên phụ thuộc chi tiết phần cứng, nên ta mô tả bằng một mô hình hệ thống, tức những gì thuật toán được phép giả định.",
    acts:[
      {t:"Hai trục của mô hình", view: axes, beats:[
        {c:{"0,0":["bán ĐB", "accent"]},
         cap:`Về thời gian có ba mô hình: đồng bộ (trễ có giới hạn), bất đồng bộ (không giả định gì), và bán đồng bộ: thường đúng giới hạn, thỉnh thoảng vượt.`},
        {c:{"1,0":["sập, dậy", "violet"]}, cp:1,
         cap:`Về nút: sập hẳn (crash-stop), sập rồi dậy (crash-recovery, đĩa còn, RAM mất), và Byzantine. Gần thực tế nhất là bán đồng bộ cộng sập rồi dậy.`}]},
      {t:"An toàn và sống", view: props, beats:[
        {c:{"0,0":["an toàn", "accent"], "1,0":["an toàn", "accent"]},
         cap:`Ví dụ cấp fencing token (5.4): không hai yêu cầu nhận cùng token, token sau lớn hơn token trước. Hai tính chất an toàn (safety): không điều gì xấu xảy ra.`},
        {c:{"2,0":["sống", "green"]}, cp:1,
         cap:`Nút xin token mà không sập thì cuối cùng nhận được trả lời: tính chất sống (liveness), thường có chữ "cuối cùng". Nhất quán cuối cùng cũng là tính chất sống.`}]},
      {t:"Vi phạm an toàn không gỡ được", view: sv, beats:[
        {msg:[[0, 1.8, 1, 2.6, "xin", "accent"], [1, 3.8, 0, 4.6, "33", "green"]],
         cap:`A xin token và nhận 33.`},
        {msg:[[2, 5.2, 1, 6.0, "xin", "accent"], [1, 7.2, 2, 8.0, "33", "red"]], tg:[[1, 7.2, "trùng token", "red", 1]],
         cap:`B cũng nhận 33. Chỉ ra được đúng thời điểm an toàn bị vi phạm, và hỏng thì đã hỏng. Thuật toán phải giữ an toàn trong mọi trường hợp, kể cả khi mọi nút sập.`}]},
    ]});
};

const QN = {K:[250, 60, "khách", 28], N1:[90, 240, "N1", 26], N2:[250, 260, "N2", 26], N3:[410, 240, "N3", 26]};
const sceneModelFail = () => {
  const pkt = V3("seq", {lanes:[["Gửi"], ["Nhận"]], T:10, X0:110, gap:110});
  const ntp = V3("grid", {rows:["NTP 1", "NTP 2", "NTP 3"], cols:["giờ báo", "dùng?"], X0:200, cw:100, ch:34, gy:10, Y0:115, size:13});
  const qg = V3("graph", {nodes: QN, edges:[["K", "N1"], ["K", "N2"], ["K", "N3"]], directed: true});
  return mix3({
    idleTitle:"Nói dối nhẹ và đĩa mất trí", tick: 3100,
    idle:"Ta giả định nút không đáng tin nhưng trung thực. Thực tế vẫn có những kiểu nói dối nhẹ do phần cứng, lỗi phần mềm, cấu hình sai, và những điều mô hình coi là không thể.",
    acts:[
      {fail:true, t:"Lỗi 1 · gói hỏng lọt qua checksum", view: pkt, beats:[
        {msg:[[0, 1.8, 1, 3.0, "x=5", "accent"]], tg:[[1, 3.0, "đọc ra x=7", "red", 1]],
         cap:`Gói tin bị hỏng do phần cứng hay lỗi driver, router. Checksum của TCP, UDP thường bắt được, nhưng đôi khi lọt.`}]},
      {fix:true, t:"Cách 1 · checksum ở tầng ứng dụng", view: pkt, beats:[
        {msg:[[0, 1.8, 1, 3.0, "x=5", "accent"]], ev:[[1, 4.2, "sai checksum", "red", 0, false]],
         cap:`Giao thức ứng dụng tự kèm checksum. Bên nhận phát hiện gói hỏng.`},
        {msg:[[1, 5.4, 0, 6.2, "gửi lại", "amber"], [0, 7.4, 1, 8.2, "x=5", "green"]],
         cap:`Bỏ gói, xin gửi lại. Cái giá: đây không phải chịu lỗi Byzantine; kẻ tấn công cố ý vẫn qua được.`}]},
      {fail:true, t:"Lỗi 2 · một máy chủ NTP báo sai", view: ntp, beats:[
        {c:{"2,0":["13:47", "red"], "2,1":["có", "red"]},
         cap:`Máy chỉ đồng bộ với NTP 3, mà NTP 3 bị cấu hình sai. Đồng hồ nhảy theo giờ sai.`}]},
      {fix:true, t:"Cách 2 · hỏi nhiều máy chủ", view: ntp, beats:[
        {c:{"0,0":["10:00", "green"], "1,0":["10:00", "green"], "2,0":["13:47", "red"]},
         cap:`Cấu hình nhiều máy chủ NTP. Khách hỏi tất cả, ước lượng sai số của từng máy.`},
        {c:{"0,1":["có", "green"], "1,1":["có", "green"], "2,1":["bỏ", "red"]}, cp:1,
         cap:`Đa số đồng ý một khoảng giờ, máy lệch bị coi là ngoại lai và bị bỏ. Cái giá: phải có đa số máy chủ đúng.`}]},
      {fail:true, t:"Lỗi 3 · nút mất dữ liệu, quorum vỡ", view: qg, beats:[
        {pk:[["K", "N1", "", "accent", 0], ["K", "N2", "", "accent", 0]], tg:[["N2", "đã ghi x", "green", 1]],
         cap:`Ghi x vào N1, N2: đủ quorum 2 trên 3.`},
        {n:{N2:{tone:"red", t:"✕"}}, tg:[["N2", "mất đĩa", "red", 1]],
         cap:`Đĩa của N2 bị xoá do hỏng hay cấu hình sai. N2 dậy với dữ liệu trống: một nút mất trí nhớ.`},
        {n:{N2:{tone:"amber", t:"N2"}}, pk:[["K", "N2", "", "red", 0], ["K", "N3", "", "red", 0]], tg:[["K", "không thấy x", "red", 1]],
         cap:`Đọc từ N2, N3: không nút nào có x. Quorum dựa vào việc nút nhớ những gì nó đã nhận; giả định đó vỡ thì thuật toán sai.`}]},
      {fix:true, t:"Cách 3 · coi là nút mới, chép lại", view: qg, beats:[
        {n:{N2:{tone:"amber"}}, pk:[["K", "N1", "", "green", 0]], tg:[["N2", "chép từ N1", "amber", 1]],
         cap:`N2 không trả lời như một bản đầy đủ cho tới khi chép lại xong từ bản sao khác, như thêm follower mới (6.2). Cái giá: chép tốn băng thông, và trong lúc đó cụm chỉ còn hai bản đủ.`}]},
    ]});
};

/* =====================================================================
   16.6 Chaos và tiêm lỗi
   ===================================================================== */
const CH = {K:[90, 160, "khách", 28], A:[330, 60, "nút A", 28], B:[410, 180, "nút B", 28], C:[290, 270, "nút C", 28]};
const sceneChaos = () => {
  const g = V3("graph", {nodes: CH, edges:[["K", "A"], ["K", "B"], ["K", "C"]], directed: true});
  const two = V3("grid", {rows:["an toàn", "sống"], cols:["đo gì"], X0:240, cw:150, ch:34, gy:14, Y0:140, size:13});
  const av = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ ghi thành công mỗi giây", xt:[], yt:[]});
  return mix3({
    idleTitle:"Cố ý gây lỗi để kiểm chịu lỗi", tick: 3000,
    idle:"Kleppmann (DDIA Ch.1): nhiều lỗi nghiêm trọng nằm ở chỗ xử lý lỗi kém. Cố ý gây lỗi thì phần chịu lỗi luôn được chạy thật và được kiểm.",
    acts:[
      {t:"Giết một nút giữa lúc chạy", view: g, beats:[
        {pk:[["K", "A", "", "accent", 0], ["K", "B", "", "accent", 0], ["K", "C", "", "accent", 0]],
         cap:`Khách ghi liên tục vào cụm ba nút.`},
        {n:{A:{tone:"red", t:"✕"}}, e:{"K-A":{cut:true}}, tg:[["A", "kill -9", "red", 1]],
         cap:`Công cụ chaos giết ngẫu nhiên một tiến trình, như Chaos Monkey của Netflix. Hoặc cắt mạng, làm chậm mạng bằng tc netem.`},
        {pk:[["K", "B", "", "green", 0], ["K", "C", "", "green", 0]],
         cap:`Cụm phải tự chuyển sang các nút còn lại. Nếu không, ta vừa tìm ra lỗi trước khi nó tự xảy ra lúc 3 giờ sáng.`}]},
      {t:"Đo cả an toàn lẫn sống", view: two, beats:[
        {c:{"0,0":["ghi mất", "accent"]},
         cap:`An toàn: số lần ghi đã được báo OK mà sau đó mất. Phải bằng 0.`},
        {c:{"1,0":["giây hỏng", "violet"]}, cp:1,
         cap:`Sống: thời gian không sẵn sàng lâu nhất sau mỗi lần gây lỗi. Được phép lớn hơn 0, miễn là có giới hạn.`}]},
      {t:"Thời gian không sẵn sàng", view: av, beats:[
        {ln:{a:[[[0, 8], [3, 8], [3.2, 0.4], [4.6, 0.4], [5, 8], [10, 8]], "accent", "", false, true]}, pt:{k:[3.2, 0.4, "kill -9", "red", 22]},
         cap:`Giết một nút: ghi thành công rơi về gần 0 trong lúc cụm phát hiện lỗi và chọn nút mới, rồi hồi lại.`},
        {pt:{d:[5, 8, "hồi lại", "green", -18]},
         cap:`Khoảng giữa hai điểm là thời gian không sẵn sàng. Chạy nhiều lần, ghi giá trị lớn nhất.`}]},
    ]});
};

const sceneChaosFail = () => {
  const path = V3("grid", {rows:["đường vui", "xử lý lỗi"], cols:["đã chạy"], X0:240, cw:150, ch:34, gy:14, Y0:140, size:13});
  const lost = V3("seq", {lanes:[["Khách"], ["Cụm"]], T:10, X0:110, gap:110});
  const seed = V3("grid", {rows:["lần 1", "lần 2", "lần 3"], cols:["kết quả"], X0:240, cw:150, ch:34, gy:10, Y0:115, size:13});
  return mix3({
    idleTitle:"Thử lỗi mà vẫn không thấy lỗi", tick: 3100,
    idle:"Ba cách làm chaos mà không tìm ra gì: không bao giờ gây lỗi, chỉ kiểm dịch vụ còn trả lời, và gặp lỗi một lần rồi không tái hiện được.",
    acts:[
      {fail:true, t:"Lỗi 1 · chỉ kiểm đường vui", view: path, beats:[
        {c:{"0,0":["mỗi ngày", "green"], "1,0":["chưa lần", "red"]},
         cap:`Đoạn code xử lý lỗi chỉ chạy khi có lỗi thật, nên hầu như chưa bao giờ chạy. Lỗi trong đó lộ ra đúng lúc tệ nhất.`}]},
      {fix:true, t:"Cách 1 · gây lỗi thường xuyên", view: path, beats:[
        {c:{"0,0":["mỗi ngày", "green"], "1,0":["mỗi ngày", "green"]},
         cap:`Gây lỗi có chủ ý và đều đặn, ở môi trường thử, có khi ở môi trường thật. Cái giá: lỗi gây ra là lỗi thật; cần giới hạn phạm vi và có cách dừng.`}]},
      {fail:true, t:"Lỗi 2 · chỉ kiểm còn trả lời", view: lost, beats:[
        {msg:[[0, 1.8, 1, 2.6, "ghi x", "accent"], [1, 3.8, 0, 4.6, "OK", "green"]], ev:[[1, 5.6, "kill -9", "red", 0, false]],
         cap:`Ghi x được báo OK. Nút giữ x bị giết trước khi x kịp nhân bản.`},
        {msg:[[0, 6.8, 1, 7.6, "đọc x", "accent"], [1, 8.8, 0, 9.6, "trống", "red"]],
         cap:`Cụm vẫn trả lời, bảng theo dõi xanh. Nhưng ghi đã OK đã mất: vi phạm an toàn mà không ai thấy.`}]},
      {fix:true, t:"Cách 2 · ghi lịch sử, kiểm sau", view: lost, beats:[
        {msg:[[0, 1.8, 1, 2.6, "ghi x", "accent"], [1, 3.8, 0, 4.6, "OK", "green"]], ev:[[0, 5.6, "ghi lịch sử", "green"]],
         cap:`Khách ghi lại mọi thao tác: bắt đầu, kết thúc, kết quả.`},
        {msg:[[0, 6.8, 1, 7.6, "đọc x", "accent"], [1, 8.8, 0, 9.6, "trống", "red"]], ev:[[0, 9.6, "bắt được", "green"]],
         cap:`Hết lượt chạy, bộ kiểm đọc lịch sử: x đã OK mà đọc ra trống. Kiểm cả tính tuyến tính hoá (7.8). Cái giá: lịch sử dài thì kiểm lâu.`}]},
      {fail:true, t:"Lỗi 3 · lỗi không tái hiện được", view: seed, beats:[
        {c:{"0,0":["lỗi", "red"]},
         cap:`Một lượt chaos báo mất ghi. Chạy lại để gỡ lỗi.`},
        {c:{"1,0":["ổn", "amber"], "2,0":["ổn", "amber"]}, cp:1,
         cap:`Lỗi xảy ra theo một thứ tự giết và cắt mạng ngẫu nhiên, lần sau không gặp lại. Không tái hiện được thì không sửa được.`}]},
      {fix:true, t:"Cách 3 · cố định seed ngẫu nhiên", view: seed, beats:[
        {c:{"0,0":["lỗi", "red"], "1,0":["lỗi", "red"], "2,0":["lỗi", "red"]},
         cap:`Mọi lựa chọn ngẫu nhiên của bộ gây lỗi lấy từ một seed, in seed ra khi lỗi. Chạy lại với seed đó là gặp lại lỗi. Cái giá: mạng giả lập không giống hết mạng thật.`}]},
    ]});
};

/* =====================================================================
   Ôn tập
   ===================================================================== */
function quizHTML(el){
  const Q = [
    ["Chạy lại một giao dịch bị huỷ là kiểu dư thừa nào?", ["Thông tin", "Thời gian", "Vật lý"], 1, "DS tr.345: dư thừa thời gian, hợp với lỗi thoáng qua và chập chờn."],
    ["Trong TMR, vì sao mỗi tầng cần ba bộ bỏ phiếu chứ không phải một?", ["Để chạy nhanh hơn", "Vì bộ bỏ phiếu cũng là linh kiện, có thể hỏng; một bộ là điểm hỏng duy nhất", "Vì mỗi bộ chỉ nhận được một đầu vào"], 1, "DS tr.346 đến 347."],
    ["Các bản sao có thể nói sai, và có bộ bỏ phiếu lấy đa số. Muốn chịu k lỗi cần bao nhiêu bản?", ["k + 1", "2k + 1", "3k + 1"], 1, "DS tr.350. Còn để các bản tự thống nhất với nhau, không có bộ bỏ phiếu tin cậy, thì cần 3k + 1 (11.7)."],
    ["Nhóm phân cấp so với nhóm phẳng:", ["Nhóm phân cấp không có điểm hỏng duy nhất", "Nhóm phân cấp quyết nhanh nhưng mất điều phối viên là cả nhóm dừng; nhóm phẳng không có điểm hỏng duy nhất nhưng phải bỏ phiếu", "Hai loại như nhau"], 1, "DS tr.348."],
    ["Mã xoá (n, k) dựng lại gói mất từ các gói khác là khôi phục kiểu gì?", ["Khôi phục lùi", "Khôi phục tiến", "Checkpoint"], 1, "DS tr.383: gửi lại là khôi phục lùi, mã xoá là khôi phục tiến."],
    ["Hiệu ứng domino xảy ra khi nào?", ["Khi checkpoint phối hợp", "Khi mỗi tiến trình tự chụp riêng, các bản chụp không ghép thành trạng thái nhất quán nên phải lùi dây chuyền", "Khi dùng hai đĩa"], 1, "DS tr.386 đến 387, Hình 8-25."],
    ["Trong bộ lưu trữ bền hai đĩa, hai bản của một khối khác nhau sau khi sập. Tin bản nào?", ["Đĩa 2", "Đĩa 1, vì đĩa 1 luôn được ghi trước", "Bản mới hơn theo đồng hồ"], 1, "DS tr.384 đến 385, Hình 8-23."],
    ["R giữ tin m3 do Q gửi trước khi sập, nhưng sau khi dậy Q không gửi lại m3. R là gì?", ["Tiến trình mồ côi", "Điều phối viên", "Bộ bỏ phiếu"], 0, "DS tr.389 đến 390, Hình 8-26."],
    ["Ghi nhật ký bi quan tránh tiến trình mồ côi bằng cách nào?", ["Lùi các tiến trình phụ thuộc sau khi có sập", "Sau khi nhận một tin chưa ghi, tiến trình không gửi gì cho tới khi tin đó nằm trên bộ lưu trữ bền", "Không ghi gì cả"], 1, "DS tr.391. Lạc quan thì lùi tiến trình mồ côi sau khi có sập."],
    ["Lỗi phần mềm làm sập lại đúng chỗ cũ sau mỗi lần nạp checkpoint. Recovery-oriented computing gợi ý gì?", ["Chụp dày hơn", "Chạy lại trong môi trường khác: thêm bộ đệm, xoá bộ nhớ, đổi thứ tự giao tin", "Thêm bộ bỏ phiếu"], 1, "DS tr.392 (Qin và cộng sự, 2005)."],
    ["\"Không hai yêu cầu nhận cùng một fencing token\" là tính chất gì?", ["Sống (liveness)", "An toàn (safety)", "Sẵn sàng"], 1, "DDIA tr.330 đến 331: vi phạm an toàn chỉ ra được thời điểm, và không gỡ được."],
    ["Lượt chaos giết nút ngẫu nhiên, dịch vụ vẫn trả lời. Còn phải kiểm gì?", ["Không cần gì thêm", "Không ghi nào đã báo OK bị mất, đọc lại lịch sử sau lượt chạy", "Chỉ CPU"], 1, "Giáo án DIS-15: số ghi mất phải bằng 0 với ghi đã được xác nhận."],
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
   Nội dung các bước. DS = Tanenbaum và van Steen 2e Ch.8 (bản Việt, song ngữ trùng trang).
   DDIA = Kleppmann ấn bản 1 Ch.8 (bản Việt ấn bản 2, Ch.9) và Ch.1 (bản Việt Ch.2). Trang sách là trang PDF.
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
const failBody = ({sym, cause, fixes, after = ""}) =>
  note("fail", `<b>Biểu hiện.</b> ${sym}`) +
  `<h4 class="sec">Nguyên nhân</h4><p>${cause}</p>` +
  `<h4 class="sec">Cách khắc phục</h4><ol class="fixes">${fixes.map(([nm, how, cost], i) => `<li><b>Cách ${i + 1} · ${nm}.</b> ${how}${cost ? `<span class="cost">Cái giá: ${cost}</span>` : ""}</li>`).join("")}</ol>` + after;
const thin = html => note("deep", `<b>Nguồn mỏng.</b> ${html}`);
const K8 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.9"}];

const STEPS = [
 { short:"Dư thừa", tag:"16.1 Cơ chế", cls:"", title:"Che lỗi bằng dư thừa",
   scene: sceneRed,
   body:`<p>DS phân biệt ba chữ: <b>fault</b> (nguyên nhân), <b>error</b> (phần trạng thái sai có thể dẫn tới hỏng) và <b>failure</b> (hệ không giữ được lời hứa). Lỗi có thể thoáng qua, chập chờn hoặc vĩnh viễn. Chịu lỗi nghĩa là vẫn phục vụ được khi có lỗi. Khi đó hệ đáng tin cậy theo bốn nghĩa: sẵn sàng, tin cậy, an toàn và dễ bảo trì. Một hệ sập 1 ms mỗi giờ có độ sẵn sàng trên 99,9999% nhưng vẫn rất không tin cậy.</p>
     <p>Kỹ thuật chính là <b>dư thừa</b>: thông tin (mã Hamming), thời gian (làm lại), vật lý (thêm máy). <b>TMR</b> nhân ba mỗi thiết bị và đặt ba bộ bỏ phiếu sau mỗi tầng, nên lỗi của một bản bị che hoàn toàn.</p>
     <p>Với tiến trình, dư thừa vật lý là <b>nhóm tiến trình</b>: gửi tới nhóm là mọi thành viên đều nhận. Nhóm <b>phẳng</b> không có điểm hỏng duy nhất nhưng phải bỏ phiếu. Nhóm <b>phân cấp</b> quyết nhanh nhưng mất điều phối là dừng. Hệ <b>chịu được k lỗi</b> cần k + 1 bản nếu bản hỏng im lặng, 2k + 1 bản nếu bản hỏng nói sai và có bộ bỏ phiếu lấy đa số. Mọi bản cũng phải nhận yêu cầu theo cùng thứ tự.</p>`
     + note("tip", `<b>Không nhắc lại.</b> Các mô hình lỗi crash, omission, timing, Byzantine ở 1.5; đồng thuận Byzantine 3k + 1 và PBFT ở 11.7; nhân bản primary-backup và quorum ở 6.9.`),
   src:[["DS",341,"§8.1.1 Basic Concepts: dependability"],["DS",342,"§8.1.1 fault, error, failure"],["DS",345,"§8.1.3 Failure Masking by Redundancy"],["DS",346,"§8.1.3 TMR, Hình 8-2"],["DS",347,"§8.2 Process Resilience, nhóm"],["DS",348,"§8.2.1 nhóm phẳng và phân cấp, Hình 8-3"],["DS",350,"§8.2.2 k fault tolerant: k + 1 và 2k + 1"]] },

 { short:"Lỗi: dư thừa sai", tag:"16.1 Lỗi và cách sửa", cls:"fail", title:"Phần thừa cũng có thể hỏng",
   scene: sceneRedFail,
   body: failBody({
     sym:`Ba bản thiết bị mà vẫn ra kết quả sai; hai bản sao trả lời khác nhau và không biết tin bản nào; điều phối viên sập là cả nhóm dừng.`,
     cause:`Phần dư thừa đặt sai chỗ để lại điểm hỏng duy nhất: bộ bỏ phiếu, điều phối viên. Hai bản không đủ để phân xử khi một bản nói sai. Dư thừa cũng không cứu được lỗi chung: cùng một phần mềm có lỗi chạy trên mọi bản thì mọi bản hỏng như nhau (DDIA).`,
     fixes:[["Nhân ba cả bộ bỏ phiếu", `mỗi tầng ba bộ, mỗi bộ nhận cả ba đầu vào; bộ bỏ phiếu hỏng chỉ như một thiết bị hỏng và bị tầng sau loại.`, `gấp ba linh kiện, cộng thêm bộ bỏ phiếu.`],
            ["2k + 1 bản, theo đa số", `đủ bản để k + 1 câu đúng thắng k câu sai.`, `thêm một máy cho mỗi lỗi muốn chịu; cần mọi bản nhận yêu cầu cùng thứ tự.`],
            ["Bầu lại điều phối, hoặc nhóm phẳng", `các bản dự phòng bầu điều phối mới (Chương 5); hoặc không có chủ.`, `bầu lại mất thời gian; nhóm phẳng phải bỏ phiếu mọi quyết định.`]] }),
   src:[["DS",346,"§8.1.3 bộ bỏ phiếu cũng có thể hỏng"],["DS",347,"§8.1.3 TMR đệ quy"],["DS",348,"§8.2.1 mất điều phối viên"],["DS",350,"§8.2.2 bầu primary mới; 2k + 1 khi nói sai"],K8(327,"Ch.8 lỗi phần mềm chạy trên mọi nút",422)] },

 { short:"Checkpoint", tag:"16.2 Cơ chế", cls:"", title:"Checkpoint và đường khôi phục",
   scene: sceneCkpt,
   body:`<p>Khôi phục là thay trạng thái sai bằng trạng thái đúng. <b>Khôi phục lùi</b> đưa hệ về một trạng thái đúng đã ghi trước đó; mỗi lần ghi là một <b>checkpoint</b>. <b>Khôi phục tiến</b> đi tới một trạng thái đúng mới, như mã xoá (n, k), nhưng phải biết trước lỗi nào sẽ xảy ra. Khôi phục lùi dùng được chung cho mọi ứng dụng nên phổ biến hơn. Đổi lại, nó tốn kém, không hứa lỗi sẽ không lặp lại, và có những thứ không lùi được: tiền đã ra khỏi máy ATM, lệnh <code>rm -fr *</code> gõ nhầm thư mục.</p>
     <p>Checkpoint nằm trên <b>bộ lưu trữ bền</b>: hai đĩa, ghi và kiểm đĩa 1 trước rồi mới ghi đĩa 2.</p>
     <p>Muốn khôi phục cả hệ thì các checkpoint phải ghép thành một <b>trạng thái toàn cục nhất quán</b>: nếu P ghi đã nhận tin thì phải có Q ghi đã gửi tin đó. Bộ checkpoint nhất quán gần nhất là <b>đường khôi phục</b>. Tự chụp không hẹn nhau (<b>independent</b>) có thể buộc lùi dây chuyền. Chụp <b>phối hợp</b> (coordinated) thì luôn nhất quán: giao thức chặn hai pha, hoặc thuật toán chụp toàn cục không chặn ở 3.7.</p>`
     + lab(`Viết ba tiến trình Go trao tin ngẫu nhiên, mỗi tiến trình tự chụp trạng thái theo đồng hồ riêng và ghi kèm cặp (i, m) như DS mô tả. Giết một tiến trình, tính đường khôi phục, đếm số tiến trình phải lùi. Thay bằng checkpoint phối hợp hai pha và so số lần lùi.`),
   src:[["DS",382,"§8.6.1 backward và forward recovery"],["DS",383,"§8.6.1 mã xoá, giới hạn của khôi phục lùi"],["DS",384,"§8.6.1 Stable Storage"],["DS",385,"§8.6.1 hai đĩa, Hình 8-23"],["DS",386,"§8.6.2 Checkpointing, đường khôi phục, Hình 8-24"],["DS",388,"§8.6.2 Coordinated Checkpointing, incremental snapshot"]] },

 { short:"Lỗi: domino", tag:"16.2 Lỗi và cách sửa", cls:"fail", title:"Lùi mãi, ghi dở, chụp quá dày",
   scene: sceneCkptFail,
   body: failBody({
     sym:`Một tiến trình sập mà cả hệ lùi về trạng thái ban đầu; sau khi sập, bản chụp trên hai đĩa khác nhau; hệ chậm hẳn vì chụp liên tục.`,
     cause:`Chụp không hẹn nhau thì checkpoint mới nhất của các tiến trình có thể không nhất quán. Mỗi lần lùi lại phá tính nhất quán với tiến trình khác, nên lùi tiếp. Ghi một khối lên hai đĩa là hai bước, sập ở giữa là lệch. Chi phí lớn nhất của checkpoint là ghi trạng thái xuống bộ lưu trữ bền.`,
     fixes:[["Checkpoint phối hợp", `điều phối viên gửi CHECKPOINT_REQUEST, mỗi tiến trình chụp và giữ tin gửi đi, báo xong; đủ xác nhận thì gửi CHECKPOINT_DONE. Bản cải tiến chỉ hỏi các tiến trình phụ thuộc (incremental snapshot).`, `các tiến trình bị chặn trong lúc chụp; cần đồng bộ toàn cục.`],
            ["So hai đĩa khi khởi động", `khối khác nhau thì chép từ đĩa 1 sang đĩa 2; khối sai checksum thì dựng lại từ đĩa kia.`, `gấp đôi đĩa, mỗi lần ghi thành hai.`],
            ["Chụp thưa, ghi nhật ký tin", `khôi phục bằng bản chụp cộng phát lại tin (16.3).`, `phải ghi nhật ký mọi tin nhận.`]] }),
   src:[["DS",386,"§8.6.2 Independent Checkpointing, Hình 8-25 hiệu ứng domino"],["DS",387,"§8.6.2 phụ thuộc INT(m), phối hợp đơn giản hơn"],["DS",385,"§8.6.1 khôi phục bộ lưu trữ bền"],["DS",388,"§8.6.2 giao thức chặn hai pha"],["DS",384,"§8.6.1 checkpoint kết hợp ghi nhật ký"]] },

 { short:"Nhật ký tin", tag:"16.3 Cơ chế", cls:"", title:"Ghi nhật ký tin và phát lại",
   scene: sceneLog,
   body:`<p>Checkpoint đắt, nên nhiều hệ chụp thưa và <b>ghi nhật ký tin nhắn</b>. Ghi <b>phía gửi</b>: ghi trước khi gửi. Ghi <b>phía nhận</b>: ghi trước khi giao cho ứng dụng. Khôi phục thì nạp bản chụp gần nhất rồi phát lại các tin. Phát lại còn giúp làm việc với thế giới bên ngoài: không cần chụp ngay trước mỗi lần người dùng nhập liệu.</p>
     <p>Phát lại đúng nhờ <b>mô hình tất định từng đoạn</b> (piecewise deterministic): mỗi đoạn chạy bắt đầu bằng một sự kiện không tất định như nhận tin, phần còn lại tất định. Ghi đủ các sự kiện không tất định là phát lại được toàn bộ quá trình chạy.</p>
     <p>Một tin là <b>bền</b> khi đã nằm trên bộ lưu trữ bền. Gọi DEP(m) là các tiến trình phụ thuộc vào việc giao tin m, COPY(m) là các tiến trình giữ bản sao m chưa bền. Tiến trình Q là <b>mồ côi</b> nếu Q thuộc DEP(m) mà mọi tiến trình trong COPY(m) đều đã sập: Q phụ thuộc vào một tin không ai phát lại được. Ghi <b>bi quan</b> chặn điều đó từ trước; ghi <b>lạc quan</b> lùi tiến trình mồ côi sau khi có sập.</p>`,
   src:[["DS",383,"§8.6.1 kết hợp checkpoint và ghi nhật ký"],["DS",384,"§8.6.1 sender-based, receiver-based logging; phát lại"],["DS",388,"§8.6.3 Message Logging"],["DS",389,"§8.6.3 piecewise deterministic, tiến trình mồ côi"],["DS",390,"§8.6.3 tin bền, DEP(m), COPY(m)"],["DS",391,"§8.6.3 bi quan và lạc quan"]] },

 { short:"Lỗi: mồ côi", tag:"16.3 Lỗi và cách sửa", cls:"fail", title:"Tiến trình mồ côi, phát lại sai thứ tự",
   scene: sceneLogFail,
   body: failBody({
     sym:`Sau khi một tiến trình khôi phục, tiến trình khác giữ một tin mà bên gửi không còn nhớ đã gửi; hệ sau khôi phục trả lời khác lúc trước.`,
     cause:`Một tin chưa bền đã ảnh hưởng tới tiến trình khác, rồi mọi bản sao của nó mất trong lần sập. Hoặc chỉ có checkpoint mà không có nhật ký: thời gian truyền thay đổi nên tin tới theo thứ tự khác lúc trước.`,
     fixes:[["Ghi bi quan", `sau khi nhận một tin chưa bền, không gửi gì cho tới khi tin đó đã ghi; mỗi tin chưa bền có tối đa một tiến trình phụ thuộc.`, `mỗi lần gửi chờ một lần ghi đĩa. Elnozahy và cộng sự (2002): thực tế chuộng cách này vì đơn giản hơn nhiều.`],
            ["Ghi lạc quan", `sau khi sập, lùi mọi tiến trình mồ côi về trạng thái trước khi phụ thuộc.`, `phải theo dõi quan hệ phụ thuộc giữa các tin, khó cài đặt.`],
            ["Ghi mọi sự kiện không tất định", `nhật ký giữ cả thứ tự giao; phát lại theo đúng thứ tự đó.`, `phải biết hết các nguồn không tất định của chương trình, không chỉ tin nhắn.`]] }),
   src:[["DS",389,"§8.6.3 tiến trình mồ côi, Hình 8-26"],["DS",390,"§8.6.3 điều kiện tránh mồ côi"],["DS",391,"§8.6.3 pessimistic và optimistic logging"],["DS",384,"§8.6.1 chỉ checkpoint: tin tới theo thứ tự khác"]] },

 { short:"Khởi động lại", tag:"16.4 Cơ chế", cls:"", title:"Recovery-oriented computing",
   scene: sceneROC,
   body:`<p>Một hướng khác: đơn giản là bắt đầu lại. Tối ưu cho việc khôi phục có thể rẻ hơn nhiều so với cố làm hệ không hỏng trong thời gian dài. DS gọi đây là <b>recovery-oriented computing</b>.</p>
     <p>Biến thể thứ nhất là <b>khởi động lại một phần</b> hệ thống, đã được thử với máy chủ Internet. Điều kiện: khoanh đúng thành phần có lỗi, rồi xoá mọi thể hiện của nó cùng các luồng đang chạy trên nó, thường chỉ việc chạy lại các yêu cầu đang dở. Các thành phần phải ít phụ thuộc nhau.</p>
     <p>Biến thể thứ hai là nạp checkpoint rồi chạy tiếp trong <b>môi trường đã đổi</b>: thêm bộ đệm, xoá bộ nhớ về 0 trước khi cấp phát, đổi thứ tự giao tin khi không ảnh hưởng ngữ nghĩa. Cách này nhắm vào lỗi phần mềm. Phần mềm chạy rất tất định, nên đổi môi trường có thể tránh được lỗi dù không sửa gì.</p>`
     + note("tip", `<b>Nối với chương trước.</b> Vòng reconcile ở 13.7 và Pod bị xoá rồi tạo lại ở 13.8 là cùng tinh thần: khởi động lại thay vì cứu tiến trình đang hỏng. Saga và outbox (15.2, 15.3) giúp yêu cầu dở chạy lại an toàn.`),
   src:[["DS",391,"§8.6.4 Recovery-Oriented Computing, khởi động lại"],["DS",392,"§8.6.4 chạy lại trong môi trường đã đổi"]] },

 { short:"Lỗi: khởi động lại", tag:"16.4 Lỗi và cách sửa", cls:"fail", title:"Khởi động lại không phải lúc nào cũng cứu",
   scene: sceneROCFail,
   body: failBody({
     sym:`Khởi động lại một thành phần kéo theo cả máy chủ; tiến trình sập đúng chỗ cũ sau mỗi lần nạp lại checkpoint.`,
     cause:`Các thành phần phụ thuộc chặt nên không khoanh được vùng lỗi; bản thân việc khoanh vùng lỗi cũng không dễ. Khôi phục lùi không hứa lỗi sẽ không lặp lại: cùng trạng thái, cùng đầu vào, cùng môi trường thì ra cùng kết quả.`,
     fixes:[["Tách rời thành phần", `thiết kế để ít hoặc không phụ thuộc, khởi động lại một cái không kéo cái khác; nếu vẫn phụ thuộc chặt thì dùng khôi phục truyền thống.`, `phải thiết kế lại.`],
            ["Đổi môi trường khi chạy lại", `thêm bộ đệm, xoá bộ nhớ, đổi thứ tự giao tin.`, `không sửa lỗi gốc; cần ghi lại để sửa sau.`]] }),
   src:[["DS",391,"§8.6.4 cần thành phần tách rời, khoanh vùng lỗi"],["DS",392,"§8.6.4 đổi môi trường, không sửa gì"],["DS",383,"§8.6.1 không hứa lỗi không lặp lại"]] }
   ,

 { short:"Mô hình", tag:"16.5 Cơ chế", cls:"", title:"Mô hình hệ thống, an toàn và sống",
   scene: sceneModel,
   body:`<p>Thuật toán phân tán được viết cho một <b>mô hình hệ thống</b>. Về thời gian: đồng bộ, bán đồng bộ, bất đồng bộ (1.4). Về nút: sập hẳn, sập rồi dậy, Byzantine (1.5). Kleppmann cho rằng bán đồng bộ cộng sập rồi dậy là mô hình hữu ích nhất cho hệ thật.</p>
     <p>Đúng nghĩa là gì: ta viết ra các tính chất. <b>An toàn</b> (safety): không điều gì xấu xảy ra. Khi bị vi phạm, chỉ ra được đúng thời điểm, và không gỡ được. <b>Sống</b> (liveness): điều tốt cuối cùng sẽ xảy ra. Lúc này chưa đúng nhưng vẫn còn hy vọng. Thuật toán phải giữ an toàn trong mọi trường hợp của mô hình. Tính sống thì được kèm điều kiện, ví dụ đa số nút còn sống và mạng cuối cùng hồi phục.</p>
     <p>Mô hình là phiên bản đơn giản của thực tế. Byzantine: ta giả định nút không đáng tin nhưng trung thực. Chịu lỗi Byzantine chỉ đáng giá ở hàng không vũ trụ hoặc giữa các tổ chức không tin nhau. Nó không cứu được lỗi phần mềm giống nhau trên mọi nút, cũng không thay được xác thực, mã hoá, tường lửa.</p>`,
   src:[K8(326,"Ch.8 Byzantine Faults: không đáng tin nhưng trung thực",420),K8(327,"Ch.8 khi nào cần chịu lỗi Byzantine",421),K8(328,"Ch.8 System Model and Reality",424),K8(329,"Ch.8 các mô hình thời gian và lỗi nút",424),K8(330,"Ch.8 tính đúng, an toàn và sống",425),K8(331,"Ch.8 Safety and liveness",426)] },

 { short:"Lỗi: thực tế", tag:"16.5 Lỗi và cách sửa", cls:"fail", title:"Nói dối nhẹ và đĩa mất trí nhớ",
   scene: sceneModelFail,
   body: failBody({
     sym:`Một giá trị bị đổi trên đường truyền mà không ai báo lỗi; đồng hồ nhảy vài giờ; dữ liệu đã ghi đủ quorum mà đọc không thấy.`,
     cause:`Mô hình giả định nút trung thực và bộ lưu trữ bền sống qua mọi lần sập. Thực tế có kiểu nói dối nhẹ: gói hỏng lọt qua checksum TCP, máy chủ NTP cấu hình sai. Có cả những điều mô hình coi là không thể: đĩa bị xoá, firmware không nhận ổ khi khởi động. Nút mất trí nhớ phá điều kiện giao nhau của quorum.`,
     fixes:[["Checksum ở tầng ứng dụng", `bên nhận kiểm và bỏ gói hỏng; kiểm tra miền giá trị và giới hạn độ dài đầu vào.`, `không chống được kẻ tấn công cố ý; đây không phải chịu lỗi Byzantine.`],
            ["Nhiều máy chủ NTP", `hỏi tất cả, ước lượng sai số, bỏ máy lệch khỏi đa số.`, `phải có đa số máy chủ đúng.`],
            ["Nút mất trạng thái thì chép lại trước khi phục vụ", `coi như nút mới: chép bản chụp và đuổi theo nhật ký như thêm follower (6.2). Code vẫn nên xử lý điều "không thể" xảy ra, dù chỉ là dừng lại để người vận hành dọn.`, `tốn băng thông; trong lúc chép cụm bớt một bản đủ.`]] }),
   src:[K8(328,"Ch.8 Weak forms of lying: checksum, kiểm đầu vào, NTP",423),K8(331,"Ch.8 Mapping system models to the real world: đĩa mất, quorum vỡ",427),K8(332,"Ch.8 code cho điều \"không thể\"",427),["DDIA",177,"Ch.5 Setting Up New Followers",{vi:229, viLabel:"Ch.6"}]] },

 { short:"Chaos", tag:"16.6 Cơ chế", cls:"", title:"Chaos và tiêm lỗi",
   scene: sceneChaos,
   body:`<p>Lỗi hiếm khi xảy ra nên code xử lý lỗi hiếm khi chạy. Kleppmann: nhiều lỗi nghiêm trọng thực chất là do xử lý lỗi kém. <b>Cố ý gây lỗi</b>, ví dụ giết tiến trình ngẫu nhiên không báo trước như Chaos Monkey của Netflix, giúp phần chịu lỗi luôn được chạy và kiểm. Chaos engineering là cả một ngành làm việc này.</p>
     <p>Mỗi lượt chaos đo hai thứ, đúng theo cặp tính chất ở 16.5. <b>An toàn</b>: số lần ghi đã báo OK mà bị mất, phải bằng 0. <b>Sống</b>: thời gian không sẵn sàng lâu nhất, phải có giới hạn. Công cụ: <code>kill -9</code>, <code>tc netem</code> làm chậm và rớt gói, <code>nft</code> chặn gói để cắt mạng.</p>`
     + lab(`(Theo giáo án DIS-15.) Chạy cụm KV ba nút của bạn, khách ghi liên tục 60 giây; cứ 2 giây <code>kill -9</code> một nút ngẫu nhiên. Ghi thời gian không sẵn sàng lớn nhất và số ghi đã xác nhận bị mất (phải bằng 0). Lặp lại với <code>tc netem delay 200ms loss 5%</code> trên một nút.`)
     + note("tip", `<b>Đã gặp.</b> Kiểm thử Raft kiểu 6.5840 với mạng giả lập ở 12.11; xoá Pod leader trên Kubernetes ở 13.8; kiểm tuyến tính hoá tự động ở 7.8.`)
     + thin(`Jepsen, Porcupine và các lệnh <code>make chaos-raft</code>, <code>make crash-store</code> của Ouroboros không có trong bản sao đang làm. Phần chaos dựa vào DDIA Ch.1 và giáo án DIS-15, DIS-19.`),
   src:[["DDIA",29,"Ch.1 cố ý gây lỗi, Chaos Monkey",{vi:61, viLabel:"Ch.2"}],K8(330,"Ch.8 an toàn và sống",425)] },

 { short:"Lỗi: chaos mù", tag:"16.6 Lỗi và cách sửa", cls:"fail", title:"Thử lỗi mà vẫn không thấy lỗi",
   scene: sceneChaosFail,
   body: failBody({
     sym:`Hệ sập đúng lúc có sự cố thật vì code xử lý lỗi có lỗi; chaos chạy xanh mà dữ liệu đã mất; một lỗi chỉ gặp một lần.`,
     cause:`Code xử lý lỗi không được chạy thường xuyên. Bộ kiểm chỉ đo tính sống (còn trả lời), không đo an toàn (ghi đã OK có còn không). Lựa chọn ngẫu nhiên của bộ gây lỗi không được ghi lại.`,
     fixes:[["Gây lỗi có chủ ý, thường xuyên", `chạy chaos như một phần kiểm thử thường ngày.`, `lỗi gây ra là lỗi thật; cần giới hạn phạm vi và có cách dừng.`],
            ["Ghi lịch sử, kiểm sau lượt chạy", `khách ghi mọi thao tác với thời điểm bắt đầu, kết thúc, kết quả; bộ kiểm tìm ghi đã OK mà mất và kiểm tuyến tính hoá (7.8).`, `lịch sử dài thì kiểm lâu.`],
            ["Cố định seed", `mọi lựa chọn ngẫu nhiên lấy từ một seed, in seed khi lỗi để chạy lại đúng kịch bản.`, `mạng giả lập không giống hết mạng thật.`]] }),
   src:[["DDIA",29,"Ch.1 lỗi do xử lý lỗi kém",{vi:60, viLabel:"Ch.2"}],K8(331,"Ch.8 vi phạm an toàn chỉ ra được thời điểm",426)],
   },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 16",
   html: quizHTML,
   body:`<p>Mười hai câu chốt lại chương. Chọn đáp án để xem giải thích và chỗ đọc.</p>`
     + lab(`Dựng bộ lưu trữ bền hai tệp: mỗi khối ghi tệp 1, fsync, đọc lại kiểm, rồi ghi tệp 2. Giết tiến trình ở điểm ngẫu nhiên hàng nghìn lần và viết trình khôi phục so từng khối; chứng minh không bao giờ mất khối đã ghi xong.`)
     + lab(`Thêm ghi nhật ký phía nhận vào dịch vụ KV: ghi tin trước khi áp. Giết dịch vụ, nạp bản chụp, phát lại nhật ký; so trạng thái với một bản không bao giờ sập.`)
     + note("tip", `<b>Chương sau.</b> Chương 17 ghép tất cả vào bài toán thiết kế hệ thống: từ một máy tới hàng triệu người dùng.`),
   src:[["DS",340,"Ch.8 Fault Tolerance"],["DS",392,"§8.7 Summary"],K8(328,"Ch.8 System Model and Reality",424)] },
];
const LEARN = [["Dư thừa", 1], ["Checkpoint", 3], ["Nhật ký tin", 5], ["Khởi động lại", 7], ["Mô hình hệ thống", 9], ["Chaos", 11]];

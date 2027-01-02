/* =====================================================================
   12.1 Máy trạng thái sao chép và Hình 2
   ===================================================================== */
const PENT5 = {A:[250, 50, "A", 24], B:[420, 125, "B", 24], C:[360, 250, "C", 24], D:[140, 250, "D", 24], E:[80, 125, "E", 24]};
const RSMN = {K:[250, 270, "khách", 26], L:[250, 60, "leader", 32], A:[90, 170, "S2", 28], B:[410, 170, "S3", 28]};
const sceneRSM = () => {
  const flow = V3("graph", {nodes: RSMN, edges:[["K", "L"], ["L", "A"], ["L", "B"]], directed: true});
  const logs = V3("grid", {rows:["S1", "S2", "S3"], cols:["#1", "#2", "#3", "x ="], X0:170, cw:70, ch:34, gy:10, Y0:130, size:13});
  const fig2 = V3("grid", {rows:["term·phiếu·log", "commitIndex", "lastApplied", "next, match"], cols:["thuộc loại"], X0:240, cw:150, ch:34, gy:10, Y0:120, size:13});
  return mix3({
    idleTitle:"Cùng lệnh, cùng thứ tự, cùng kết quả", tick: 3000,
    idle:"Raft (Ongaro và Ousterhout, 2014) được thiết kế để dễ hiểu. Nó giữ một nhật ký sao chép; mọi máy chủ áp cùng các lệnh theo cùng thứ tự vào cùng một máy trạng thái.",
    acts:[
      {t:"Lệnh đi qua leader vào nhật ký", view: flow, beats:[
        {pk:[["K", "L", "", "accent", 0]],
         cap:`Khách gửi lệnh tới leader. Mô-đun đồng thuận nối lệnh vào nhật ký của leader.`},
        {pk:[["L", "A", "", "accent", 0], ["L", "B", "", "accent", 0]], n:{A:{tone:"accent"}, B:{tone:"accent"}},
         cap:`Leader gửi lệnh cho các máy chủ khác. Khi lệnh đã an toàn (đã commit), mỗi máy áp nó vào <b>máy trạng thái</b> của mình và leader trả kết quả cho khách.`}]},
      {t:"Cùng nhật ký thì cùng trạng thái", view: logs, beats:[
        {c:{"0,0":["x←3", "accent"], "1,0":["x←3", "accent"], "2,0":["x←3", "accent"], "0,1":["y←1", "accent"], "1,1":["y←1", "accent"], "2,1":["y←1", "accent"], "0,2":["x←2", "accent"], "1,2":["x←2", "accent"], "2,2":["x←2", "accent"]},
         cap:`Bài báo Raft (mục 2): mỗi nhật ký chứa cùng lệnh theo cùng thứ tự, nên mỗi máy trạng thái xử lý cùng một chuỗi lệnh.`},
        {c:{"0,3":["2", "green"], "1,3":["2", "green"], "2,3":["2", "green"]}, cp:1,
         cap:`Máy trạng thái tất định nên cùng chuỗi lệnh cho cùng kết quả. Việc của thuật toán đồng thuận chỉ là giữ các nhật ký giống nhau.`}]},
      {t:"Hình 2: trạng thái của một máy", view: fig2, beats:[
        {c:{"0,0":["bền, mọi máy", "violet"]},
         cap:`Hình 2 của bài báo gói cả thuật toán trong một trang. Trạng thái <b>bền</b>: currentTerm, votedFor, log[]; phải ghi xuống đĩa trước khi trả lời RPC.`},
        {c:{"1,0":["tạm, mọi máy", "accent"], "2,0":["tạm, mọi máy", "accent"], "3,0":["tạm, leader", "green"]}, cp:1,
         cap:`Trạng thái <b>tạm</b>: commitIndex (chỉ số lớn nhất biết đã commit) và lastApplied ở mọi máy; nextIndex[], matchIndex[] cho từng follower chỉ ở leader. Thêm hai RPC: RequestVote và AppendEntries.`}]},
    ]});
};

const sceneRSMFail = () => {
  const nd = V3("grid", {rows:["S1", "S2", "S3"], cols:["lệnh", "x ="], X0:200, cw:100, ch:34, gy:10, Y0:130, size:13});
  const early = V3("seq", {lanes:[["S2"], ["Leader"], ["S3"]], T:10, X0:96, gap:92});
  const idx = V3("grid", {rows:["log tới", "commitIndex", "lastApplied"], cols:["chỉ số"], X0:230, cw:120, ch:34, gy:10, Y0:130, size:13});
  return mix3({
    idleTitle:"Cùng nhật ký mà vẫn lệch", tick: 3100,
    idle:"Nhật ký giống nhau chỉ đủ khi lệnh tất định và chỉ được áp khi đã chắc. Vi phạm một trong hai điều đó là các bản sao lệch nhau dù Raft chạy đúng.",
    acts:[
      {fail:true, t:"Lỗi 1 · lệnh không tất định", view: nd, beats:[
        {c:{"0,0":["x←rand()", "accent"], "1,0":["x←rand()", "accent"], "2,0":["x←rand()", "accent"]},
         cap:`Lệnh trong nhật ký là "gán x một số ngẫu nhiên" (hay giờ hiện tại).`},
        {c:{"0,1":["7", "red"], "1,1":["2", "red"], "2,1":["9", "red"]}, cp:1,
         cap:`Mỗi máy tự tính nên ra một giá trị. Kleppmann gặp đúng lỗi này ở sao chép theo câu lệnh với <code>NOW()</code>, <code>RAND()</code> (Chương 6).`}]},
      {fix:true, t:"Cách 1 · leader ghi sẵn giá trị", view: nd, beats:[
        {c:{"0,0":["x←7", "green"], "1,0":["x←7", "green"], "2,0":["x←7", "green"]},
         cap:`Leader tính giá trị một lần và ghi giá trị cụ thể vào nhật ký, không ghi lời gọi hàm.`},
        {c:{"0,1":["7", "green"], "1,1":["7", "green"], "2,1":["7", "green"]}, cp:1,
         cap:`Mọi máy áp cùng một giá trị. Cái giá: phải rà mọi nguồn không tất định (giờ, ngẫu nhiên, thứ tự duyệt map) trong máy trạng thái.`}]},
      {fail:true, t:"Lỗi 2 · áp lệnh trước khi commit", view: early, beats:[
        {msg:[[1, 1.8, 0, 2.6, "#6 x←5", "accent"]], ev:[[0, 4, "áp ngay", "red", 0, 0]],
         cap:`Leader gửi #6 tới S2. S2 nóng vội áp luôn vào máy trạng thái.`},
        {ev:[[1, 5.2, "sập", "red", 1, 0]],
         cap:`Leader sập trước khi #6 tới đa số. #6 chưa commit.`},
        {msg:[[2, 6.6, 0, 7.4, "ghi đè #6", "violet"]],
         cap:`S3 thành leader mới, không có #6, và ghi đè ô đó ở S2. Nhưng máy trạng thái của S2 đã chạy x←5: không gỡ được.`}]},
      {fix:true, t:"Cách 2 · chỉ áp tới commitIndex", view: idx, beats:[
        {c:{"0,0":["#7", "accent"], "1,0":["#5", "green"], "2,0":["#5", "green"]},
         cap:`Hình 2: nếu commitIndex > lastApplied thì tăng lastApplied và áp log[lastApplied]. Mục #6, #7 chỉ nằm trong nhật ký, chưa đụng máy trạng thái.`},
        {c:{"1,0":["#7", "green"], "2,0":["#7", "green"]}, cp:1,
         cap:`Leader báo commitIndex mới trong AppendEntries thì follower mới áp. Cái giá: follower trễ một nhịp so với leader; đọc ở follower thấy giá trị cũ hơn.`}]},
    ]});
};

/* =====================================================================
   12.2 Bầu leader
   ===================================================================== */
const sceneElect = () => {
  const run = V3("seq", {lanes:[["S1"], ["S2"], ["S3"]], T:10, X0:96, gap:92});
  const tmo = V3("chart", {x:[0, 10], y:[0, 320], xl:"", yl:"↑ hết giờ bầu (ms)", xt:[[1.5, "S1"], [3.5, "S2"], [5.5, "S3"], [7.5, "S4"], [9.5, "S5"]], yt:[]});
  const vote = V3("grid", {rows:["S1", "S2", "S3"], cols:["term", "bầu cho"], X0:200, cw:92, ch:34, gy:10, Y0:130, size:13});
  return mix3({
    idleTitle:"Hết giờ thì ứng cử", tick: 3000,
    idle:"Mỗi máy chủ là follower, candidate hoặc leader. Thời gian chia thành term đánh số tăng, mỗi term có tối đa một leader. Follower không nghe thấy leader thì tự ứng cử.",
    acts:[
      {t:"Từ follower thành leader", view: run, beats:[
        {ev:[[2, 2, "hết giờ · term 2", "amber", 0, 0]], msg:[[2, 3, 1, 3.8, "RequestVote", "accent"], [2, 3, 0, 3.8, "", "accent"]],
         cap:`S3 không nhận nhịp tim trong một khoảng <b>hết giờ bầu</b>. Nó tăng term lên 2, thành candidate, tự bầu cho mình và gửi RequestVote.`},
        {msg:[[1, 5.6, 2, 6.4, "đồng ý", "green"], [0, 5.8, 2, 6.6, "", "green"]],
         cap:`Mỗi máy bầu cho tối đa một candidate trong một term, ai hỏi trước được trước (với điều kiện nhật ký của candidate đủ mới, mục 12.4).`},
        {msg:[[2, 7.8, 1, 8.6, "nhịp tim", "violet"], [2, 7.8, 0, 8.6, "", "violet"]],
         cap:`Đủ đa số phiếu thì thành leader và gửi nhịp tim (AppendEntries rỗng) để giữ quyền và chặn cuộc bầu khác.`}]},
      {t:"Hết giờ ngẫu nhiên, 150 tới 300 ms", view: tmo, beats:[
        {hl:{lo:[150, "150", "amber"], hi:[300, "300", "amber"]}, bar:{a:[1.5, 212, "accent", "", 40], b:[3.5, 168, "green", "", 40], c:[5.5, 285, "accent", "", 40], d:[7.5, 240, "accent", "", 40], e:[9.5, 195, "accent", "", 40]},
         cap:`Bài báo Raft (mục 5.2): mỗi máy chọn hết giờ ngẫu nhiên trong một khoảng cố định, ví dụ 150 tới 300 ms.`},
        {pt:{w:[3.5, 168, "S2 hết trước", "green"]},
         cap:`Thường chỉ một máy hết giờ trước, thắng cử và gửi nhịp tim trước khi máy khác kịp hết giờ.`}]},
      {t:"Mỗi term một phiếu", view: vote, beats:[
        {c:{"0,0":["2", "accent"], "0,1":["S3", "accent"], "1,0":["2", "accent"], "1,1":["S3", "accent"]},
         cap:`Term là đồng hồ logic: mọi tin mang term. Gặp term lớn hơn thì cập nhật và quay về follower; nhận yêu cầu với term cũ hơn thì từ chối.`},
        {c:{"2,0":["2", "accent"], "2,1":["S3", "green"]}, cp:1,
         cap:`S1, S2 đã bầu S3 ở term 2 (S3 tự bầu); một candidate khác cùng term 2 xin phiếu sẽ bị từ chối. Mỗi máy một phiếu mỗi term, nên mỗi term tối đa một leader (an toàn bầu cử).`}]},
    ]});
};

const sceneElectFail = () => {
  const split = V3("graph", {nodes: PENT5, edges:[["A", "B"], ["B", "C"], ["C", "D"], ["D", "E"], ["E", "A"]], directed: false});
  const rnd = V3("seq", {lanes:[["S1"], ["S2"], ["S3"]], T:10, X0:96, gap:92});
  const stale = V3("seq", {lanes:[["Leader cũ"], ["S2"], ["Leader mới"]], T:10, X0:110, gap:92});
  return mix3({
    idleTitle:"Chia phiếu và leader lỗi thời", tick: 3100,
    idle:"Bầu cử có thể không ra ai nếu nhiều máy cùng ứng cử, và leader cũ có thể chưa biết đã có term mới.",
    acts:[
      {fail:true, t:"Lỗi 1 · hai candidate chia đôi phiếu", view: split, beats:[
        {n:{A:{tone:"amber"}, C:{tone:"amber"}, E:{tone:"red", dash:true}}, tg:[["A", "ứng cử", "amber", 0], ["C", "ứng cử", "amber", 0]],
         cap:`A và C hết giờ gần như cùng lúc, cùng ứng cử term 5. E đang sập.`},
        {e:{"A-B":{tone:"amber"}, "C-D":{tone:"amber"}}, tg:[["B", "bầu A", "amber", 1], ["D", "bầu C", "amber", 1]],
         cap:`Mỗi bên 2 phiếu, không ai đủ 3. Cả hai hết giờ lại và tăng term. Bài báo: không có biện pháp thêm thì chia phiếu có thể lặp mãi.`}]},
      {fix:true, t:"Cách 1 · hết giờ ngẫu nhiên", view: rnd, beats:[
        {ev:[[0, 2, "hết giờ", "amber", 0, 0]], msg:[[0, 3, 1, 3.8, "RequestVote", "accent"], [0, 3, 2, 3.8, "", "accent"]],
         cap:`Mỗi lần bầu, mỗi máy chọn lại một hết giờ ngẫu nhiên. S1 hết trước.`},
        {msg:[[1, 5, 0, 5.8, "đồng ý", "green"]], ev:[[2, 6.8, "còn chờ", "violet", 0]],
         cap:`S1 thắng khi S3 còn chờ. Bài báo (mục 9.3): thêm chỉ 5 ms ngẫu nhiên đã giảm mạnh thời gian gián đoạn, trung vị 287 ms. Cái giá: hết giờ dài thì phát hiện leader chết chậm.`}]},
      {fail:true, t:"Lỗi 2 · leader cũ vẫn gửi", view: stale, beats:[
        {ev:[[0, 2, "cô lập", "amber", 0, 0]], msg:[[2, 3, 1, 3.8, "term 3", "violet"]],
         cap:`Leader term 2 bị cô lập một lúc. Phần còn lại bầu leader term 3.`},
        {msg:[[0, 5.6, 1, 6.4, "term 2", "red"]],
         cap:`Leader cũ hồi lại, vẫn tưởng mình là leader, gửi AppendEntries mang term 2.`}]},
      {fix:true, t:"Cách 2 · term cũ bị từ chối", view: stale, beats:[
        {ev:[[0, 2, "cô lập", "amber", 0, 0]], msg:[[2, 3, 1, 3.8, "term 3", "violet"], [0, 5.6, 1, 6.4, "term 2", "red"]],
         cap:`Bài báo (mục 5.1): máy nhận yêu cầu với term cũ thì từ chối.`},
        {msg:[[1, 7.4, 0, 8.2, "sai: 3", "green"]], ev:[[0, 9.4, "về follower", "green", 0, 0]],
         cap:`Câu trả lời mang term 3; leader cũ thấy term lớn hơn thì cập nhật và quay về follower. Cái giá: trong lúc cô lập, khách nối với leader cũ không ghi được gì.`}]},
    ]});
};

/* =====================================================================
   12.3 Sao chép nhật ký
   ===================================================================== */
const sceneRepl = () => {
  const ae = V3("seq", {lanes:[["S2"], ["Leader"], ["S3"]], T:10, X0:96, gap:92});
  const lm = V3("grid", {rows:["Leader", "S2"], cols:["#1", "#2", "#3", "#4"], X0:170, cw:70, ch:34, gy:14, Y0:140, size:13});
  const ni = V3("grid", {rows:["S2", "S3"], cols:["nextIndex", "matchIndex"], X0:180, cw:110, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"AppendEntries và tính khớp nhật ký", tick: 3000,
    idle:"Leader nhận lệnh, nối vào nhật ký, gửi AppendEntries song song cho mọi follower. Mục đã lên đa số thì commit. Mỗi mục mang term và chỉ số.",
    acts:[
      {t:"Gửi, xác nhận, commit", view: ae, beats:[
        {msg:[[1, 1.8, 2, 2.6, "#6 · prev (5, 2)", "accent"], [1, 1.8, 0, 2.6, "", "accent"]],
         cap:`AppendEntries mang các mục mới và <b>prevLogIndex, prevLogTerm</b>: chỉ số và term của mục ngay trước chúng (ở đây #5, term 2).`},
        {msg:[[2, 3.8, 1, 4.6, "ok", "green"]], ev:[[1, 5.4, "commit #6", "green", 1, 0]],
         cap:`Follower có mục #5 với term 2 thì nối thêm và trả ok. Leader và S3 là đa số: #6 commit, kéo theo mọi mục trước nó.`},
        {msg:[[1, 6.6, 0, 7.4, "commitIndex 6", "violet"], [1, 6.6, 2, 7.4, "", "violet"]],
         cap:`Leader báo commitIndex trong lần AppendEntries sau (cả nhịp tim); follower áp tới đó. Petrov: mục chỉ chảy từ leader sang follower, không bao giờ ngược lại.`}]},
      {t:"Cùng chỉ số, cùng term: khớp hết", view: lm, beats:[
        {c:{"0,0":["1", "accent"], "0,1":["1", "accent"], "0,2":["2", "accent"], "0,3":["2", "violet"], "1,0":["1", "accent"], "1,1":["1", "accent"], "1,2":["2", "accent"], "1,3":["2", "violet"]},
         cap:`<b>Tính khớp nhật ký</b> (mục 5.3): hai nhật ký có mục cùng chỉ số và cùng term thì chứa cùng lệnh, và mọi mục trước đó cũng giống nhau.`},
        {c:{"0,3":["2", "green"], "1,3":["2", "green"]}, cp:1,
         cap:`Lý do: leader chỉ tạo một mục cho một chỉ số trong một term; và kiểm tra prev là bước quy nạp. Nên so mục cuối là đủ, không cần so cả nhật ký.`}]},
      {t:"Leader theo dõi từng follower", view: ni, beats:[
        {c:{"0,0":["7", "accent"], "1,0":["7", "accent"]},
         cap:`Mới lên, leader đặt <b>nextIndex</b> của mọi follower bằng chỉ số cuối của mình cộng 1: lạc quan cho là ai cũng đã khớp.`},
        {c:{"0,1":["6", "green"], "1,0":["4", "amber"], "1,1":["3", "amber"]}, cp:1,
         cap:`<b>matchIndex</b> là mục cao nhất biết đã khớp. S3 tụt lại thì nextIndex của nó lùi dần. Leader commit N khi đa số matchIndex ≥ N và log[N] thuộc term hiện tại.`}]},
    ]});
};

const sceneReplFail = () => {
  const div = V3("grid", {rows:["Leader", "S2", "S3"], cols:["#1", "#2", "#3", "#4"], X0:170, cw:70, ch:34, gy:10, Y0:130, size:13});
  const back = V3("seq", {lanes:[["Leader"], ["S3"]], T:10, X0:96, gap:110});
  const late = V3("seq", {lanes:[["Leader"], ["S2"]], T:10, X0:96, gap:110});
  const keep = V3("grid", {rows:["S2 có", "AE cũ mang"], cols:["#5", "#6", "#7"], X0:200, cw:70, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Nhật ký follower lệch với leader", tick: 3100,
    idle:"Sau vài lần leader sập, nhật ký follower có thể thiếu mục, thừa mục chưa commit, hoặc cả hai. Leader phải đưa chúng về giống mình mà không làm mất mục đã commit.",
    acts:[
      {fail:true, t:"Lỗi 1 · thiếu mục và thừa mục", view: div, beats:[
        {c:{"0,0":["1", "accent"], "0,1":["4", "accent"], "0,2":["4", "accent"], "0,3":["5", "accent"], "1,0":["1", "accent"], "1,1":["4", "accent"], "2,0":["1", "accent"]},
         cap:`Leader term 5. S2 thiếu hai mục cuối (đã sập một lúc).`},
        {c:{"2,1":["2", "red"], "2,2":["2", "red"], "2,3":["2", "red"]}, cp:1,
         cap:`S3 từng là leader term 2, nhận lệnh vào nhật ký mình rồi sập trước khi commit. Các mục term 2 đó xung đột với leader.`}]},
      {fix:true, t:"Cách 1 · kiểm prev, lùi nextIndex", view: back, beats:[
        {msg:[[0, 1.8, 1, 2.6, "prev (3, 4)", "accent"], [1, 3.8, 0, 4.6, "sai", "red"]],
         cap:`Leader gửi với prev là #3 term 4. S3 có #3 nhưng term 2: không khớp, từ chối.`},
        {msg:[[0, 5.8, 1, 6.6, "prev (1, 1)", "accent"], [1, 7.8, 0, 8.6, "khớp", "green"]],
         cap:`Bị từ chối thì leader giảm nextIndex và thử lại, tới khi khớp (#1 term 1). Bài báo nêu tối ưu: follower trả về term xung đột và chỉ số đầu của term đó để leader nhảy qua cả term một lần. Cái giá: mỗi lần lùi một vòng mạng.`}]},
      {fix:true, t:"Cách 2 · xoá phần xung đột, ghi đè", view: div, beats:[
        {c:{"0,0":["1", "accent"], "0,1":["4", "accent"], "0,2":["4", "accent"], "0,3":["5", "accent"], "1,0":["1", "accent"], "1,1":["4", "accent"], "2,0":["1", "accent"], "2,1":["2", "red"], "2,2":["2", "red"], "2,3":["2", "red"]},
         cap:`Hình 2: mục đã có mà xung đột với mục mới (cùng chỉ số, khác term) thì xoá nó và mọi mục sau nó.`},
        {c:{"1,2":["4", "green"], "1,3":["5", "green"], "2,1":["4", "green"], "2,2":["4", "green"], "2,3":["5", "green"]}, cp:1,
         cap:`Rồi nối các mục của leader. Leader không bao giờ xoá hay ghi đè nhật ký của chính mình. Mục term 2 bị bỏ an toàn vì chưa từng commit (mục 12.4 giải thích vì sao chắc vậy).`}]},
      {fail:true, t:"Lỗi 2 · RPC cũ đến muộn cắt nhật ký", view: late, beats:[
        {msg:[[0, 1.8, 1, 6.2, "AE tới #5", "amber"], [0, 3, 1, 3.8, "AE tới #7", "accent"]],
         cap:`Leader gửi AE tới #5, rồi AE tới #7. Mạng đảo thứ tự: AE tới #7 đến trước, S2 có tới #7 và báo matchIndex 7.`},
        {ev:[[1, 7.4, "cắt sau #5?", "red", 0, 0]],
         cap:`AE cũ đến sau. Nếu S2 cứ cắt mọi thứ sau phần nó mang, #6, #7 biến mất trong khi leader đã tính chúng vào đa số.`}]},
      {fix:true, t:"Cách 3 · chỉ cắt khi có xung đột", view: keep, beats:[
        {c:{"0,0":["5", "accent"], "0,1":["5", "accent"], "0,2":["5", "accent"], "1,0":["5", "accent"]},
         cap:`Đúng chữ của Hình 2: chỉ xoá khi một mục đã có <b>xung đột</b> với mục mới; mục mới nào chưa có thì nối.`},
        {c:{"0,1":["5", "green"], "0,2":["5", "green"]}, cp:1,
         cap:`AE cũ không xung đột ô nào nên #6, #7 giữ nguyên. Cái giá: phải so từng mục thay vì cắt rồi chép, nhưng đây là lỗi kinh điển trong các bài lab Raft.`}]},
    ]});
};
/* =====================================================================
   12.4 Commit và an toàn
   ===================================================================== */
const sceneSafe = () => {
  const up = V3("grid", {rows:["ứng viên", "người bầu"], cols:["term cuối", "chỉ số", "phiếu"], X0:180, cw:84, ch:34, gy:14, Y0:140, size:13});
  const props = V3("grid", {rows:["Bầu cử", "Chỉ nối", "Khớp log", "Leader đủ", "Máy TT"], cols:["hứa gì"], X0:240, cw:150, ch:32, gy:8, Y0:105, size:13});
  const ov = V3("graph", {nodes: PENT5, edges:[["A", "B"], ["B", "C"], ["C", "D"], ["D", "E"], ["E", "A"]], directed: false});
  return mix3({
    idleTitle:"Leader mới luôn có mọi mục đã commit", tick: 3000,
    idle:"Bầu leader và sao chép nhật ký chưa đủ: một máy thiếu mục đã commit mà được bầu sẽ ghi đè chúng. Raft thêm một luật lúc bầu và một luật lúc commit.",
    acts:[
      {t:"Luật bầu: nhật ký phải đủ mới", view: up, beats:[
        {c:{"0,0":["3", "accent"], "0,1":["#9", "accent"], "1,0":["4", "accent"], "1,1":["#5", "accent"], "1,2":["từ chối", "red"]},
         cap:`Mục 5.4.1: so mục cuối. Term cuối lớn hơn thì mới hơn, bất kể dài ngắn. Ứng viên term cuối 3 gặp người bầu term cuối 4: bị từ chối dù nhật ký dài hơn.`},
        {c:{"0,0":["4", "green"], "0,1":["#6", "green"], "1,2":["đồng ý", "green"]}, cp:1,
         cap:`Cùng term cuối thì nhật ký dài hơn là mới hơn: #6 so với #5, đồng ý. Petrov: vì mục luôn chép theo thứ tự, so mục cuối là đủ.`}]},
      {t:"Năm điều Raft hứa", view: props, beats:[
        {c:{"0,0":["≤ 1 leader", "accent"], "1,0":["không xoá", "accent"], "2,0":["cùng tới i", "accent"]},
         cap:`Hình 3 của bài báo: tối đa một leader mỗi term; leader không xoá hay sửa nhật ký mình; hai nhật ký có mục cùng chỉ số và term thì giống hết tới đó.`},
        {c:{"3,0":["có mục cũ", "green"], "4,0":["cùng lệnh", "green"]}, cp:1,
         cap:`<b>Leader đầy đủ</b>: mục đã commit ở một term có trong nhật ký mọi leader term sau. <b>Máy trạng thái an toàn</b>: máy đã áp mục tại chỉ số i thì không máy nào áp mục khác tại i.`}]},
      {t:"Vì sao luật bầu là đủ", view: ov, beats:[
        {n:{A:{tone:"green"}, B:{tone:"green"}, C:{tone:"green"}}, tg:[["B", "đã có mục #7", "green", 0]],
         cap:`Mục #7 đã commit: nó nằm ở một đa số A, B, C.`},
        {n:{C:{tone:"violet"}, D:{tone:"violet"}, E:{tone:"violet"}}, tg:[["C", "chung: chặn ai thiếu #7", "violet", 1]],
         cap:`Leader tương lai cần phiếu của một đa số, ví dụ C, D, E. Hai đa số chung ít nhất C, và C chỉ bầu cho ai có nhật ký đủ mới như mình, nên leader đó có #7 (chứng minh ở mục 5.4.3).`}]},
    ]});
};

const sceneSafeFail = () => {
  const f8 = V3("grid", {rows:["S1", "S2", "S3", "S4", "S5"], cols:["#1", "#2", "#3"], X0:190, cw:84, ch:30, gy:8, Y0:105, size:13});
  return mix3({
    idleTitle:"Hình 8: mục ở đa số vẫn bị ghi đè", tick: 3100,
    idle:"Kịch bản nổi tiếng nhất của bài báo Raft. Mỗi ô ghi term của mục. Nó cho thấy vì sao leader không được commit mục của term cũ chỉ bằng cách đếm bản sao.",
    acts:[
      {fail:true, t:"Lỗi · đếm bản sao mục term cũ", view: f8, beats:[
        {c:{"0,0":["1", "accent"], "1,0":["1", "accent"], "2,0":["1", "accent"], "3,0":["1", "accent"], "4,0":["1", "accent"], "0,1":["2", "violet"], "1,1":["2", "violet"]},
         cap:`(a) S1 là leader term 2, chép mục #2 (term 2) được tới S2 thì sập.`},
        {c:{"4,1":["3", "amber"]},
         cap:`(b) S5 được bầu term 3 nhờ phiếu S3, S4 và chính nó; nhận một mục khác ở #2 rồi sập.`},
        {c:{"2,1":["2", "violet"], "0,2":["4", "accent"]},
         cap:`(c) S1 dậy, được bầu term 4, tiếp tục chép mục term 2 tới S3. Giờ mục term 2 ở đa số S1, S2, S3. Nếu S1 đếm đủ đa số rồi commit nó…`},
        {c:{"1,1":["3", "red"], "2,1":["3", "red"], "3,1":["3", "red"]}, cp:1,
         cap:`(d) …rồi sập, thì S5 vẫn được bầu (term cuối 3 lớn hơn 2, phiếu từ S2, S3, S4) và ghi đè #2 bằng mục term 3. Một mục đã "commit" biến mất.`}]},
      {fix:true, t:"Cách 1 · chỉ đếm mục term hiện tại", view: f8, beats:[
        {c:{"0,0":["1", "accent"], "1,0":["1", "accent"], "2,0":["1", "accent"], "3,0":["1", "accent"], "4,0":["1", "accent"], "0,1":["2", "violet"], "1,1":["2", "violet"], "2,1":["2", "violet"], "4,1":["3", "amber"], "0,2":["4", "green"]},
         cap:`Mục 5.4.2: Raft không bao giờ commit mục của term trước bằng cách đếm bản sao. Chỉ mục của term hiện tại mới được commit theo đa số.`},
        {c:{"1,2":["4", "green"], "2,2":["4", "green"], "0,1":["2", "green"], "1,1":["2", "green"], "2,1":["2", "green"]}, cp:1,
         cap:`(e) S1 chép mục term 4 lên đa số rồi mới commit. Giờ S5 không thể thắng (term cuối 3 nhỏ hơn 4), và mục #2 commit gián tiếp nhờ tính khớp nhật ký. Cái giá: mục cũ phải chờ có mục mới của term này.`}]},
      {fix:true, t:"Cách 2 · mục no-op đầu nhiệm kỳ", view: f8, beats:[
        {c:{"0,0":["1", "accent"], "1,0":["1", "accent"], "2,0":["1", "accent"], "3,0":["1", "accent"], "4,0":["1", "accent"], "0,1":["2", "violet"], "1,1":["2", "violet"], "0,2":["4 nop", "accent"]},
         cap:`Mục 8: mỗi leader mới commit ngay một mục rỗng (no-op) khi bắt đầu term, không chờ khách gửi lệnh.`},
        {c:{"1,2":["4 nop", "green"], "2,2":["4 nop", "green"], "2,1":["2", "green"], "0,1":["2", "green"], "1,1":["2", "green"]}, cp:1,
         cap:`No-op lên đa số là mọi mục trước nó commit, và leader biết chắc commitIndex của mình. Cái giá: thêm một vòng khi mới lên; đọc tuyến tính cũng dựa vào nó (mục 12.6).`}]},
    ]});
};

/* =====================================================================
   12.5 Lưu bền và khôi phục
   ===================================================================== */
const PARTS = {R:[250, 150, "Raft", 32], F:[90, 60, "FSM", 26], L:[410, 60, "log store", 28], S:[90, 250, "stable store", 28], P:[410, 250, "snapshot", 28]};
const sceneDur = () => {
  const st = V3("grid", {rows:["currentTerm", "votedFor", "log[]", "commitIndex", "lastApplied"], cols:["ghi đĩa?"], X0:240, cw:150, ch:32, gy:8, Y0:105, size:13});
  const fs = V3("seq", {lanes:[["Leader"], ["Follower"], ["Đĩa"]], T:10, X0:96, gap:92});
  const parts = V3("graph", {nodes: PARTS, edges:[["R", "F"], ["R", "L"], ["R", "S"], ["R", "P"]], directed: false});
  return mix3({
    idleTitle:"Ghi xuống đĩa trước khi trả lời", tick: 3000,
    idle:"Raft giả định máy có thể sập rồi dậy. Ba thứ phải sống qua lần sập đó: term hiện tại, phiếu đã bầu và nhật ký. Thiếu một thứ là mất an toàn.",
    acts:[
      {t:"Cái gì phải bền", view: st, beats:[
        {c:{"0,0":["bắt buộc", "violet"], "1,0":["bắt buộc", "violet"], "2,0":["bắt buộc", "violet"]},
         cap:`Hình 2: currentTerm, votedFor và log[] là trạng thái bền, cập nhật trên bộ nhớ bền trước khi trả lời RPC.`},
        {c:{"3,0":["tính lại", "accent"], "4,0":["tính lại", "accent"]}, cp:1,
         cap:`commitIndex, lastApplied là trạng thái tạm: sau khi dậy máy khởi đầu từ 0 và học lại từ leader (hoặc từ ảnh chụp, mục 12.7).`}]},
      {t:"fsync rồi mới trả lời", view: fs, beats:[
        {msg:[[0, 1.8, 1, 2.6, "AE #6", "accent"]],
         cap:`Follower nhận mục #6.`},
        {msg:[[1, 3.4, 2, 4.2, "ghi, fsync", "violet"], [2, 5.4, 1, 6.2, "xong", "violet"]],
         cap:`Ghi vào nhật ký trên đĩa và chờ fsync xong. Ghi vào bộ đệm của hệ điều hành là chưa đủ: mất điện là mất.`},
        {msg:[[1, 7.2, 0, 8, "ok", "green"]],
         cap:`Chỉ khi đó mới trả ok. Leader đếm ok này vào đa số nên nó phải là lời hứa thật.`}]},
      {t:"Raft trong một thư viện thật", view: parts, beats:[
        {n:{S:{tone:"violet"}, L:{tone:"violet"}}, tg:[["S", "term, phiếu", "violet", 1]],
         cap:`Jeffery dùng thư viện hashicorp/raft. Một phiên bản Raft gồm: <b>stable store</b> (BoltDB) giữ term hiện tại và phiếu đã bầu; <b>log store</b> giữ các lệnh.`},
        {n:{F:{tone:"green"}, P:{tone:"green"}},
         cap:`Thêm <b>FSM</b> (máy trạng thái của ứng dụng, Raft gọi Apply sau khi commit), <b>snapshot store</b> và một tầng truyền để nói chuyện với các máy khác.`}]},
    ]});
};

const sceneDurFail = () => {
  const vote = V3("seq", {lanes:[["Ứng viên A"], ["S2"], ["Ứng viên B"]], T:10, X0:110, gap:92});
  const vote2 = V3("seq", {lanes:[["Ứng viên A"], ["S2"], ["Ứng viên B"]], T:10, X0:110, gap:92});
  const ack = V3("seq", {lanes:[["S2"], ["Leader"], ["S3"]], T:10, X0:96, gap:92});
  const batch = V3("chart", {x:[0, 10], y:[0, 10], xl:"", yl:"↑ lệnh mỗi giây", xt:[[3, "từng mục"], [7, "gộp"]], yt:[]});
  return mix3({
    idleTitle:"Sập rồi dậy, quên mất lời hứa", tick: 3100,
    idle:"Một máy quên phiếu đã bầu sẽ bầu hai lần trong một term; một máy trả lời trước khi ghi đĩa sẽ làm mất mục đã commit.",
    acts:[
      {fail:true, t:"Lỗi 1 · quên phiếu, bầu hai lần", view: vote, beats:[
        {msg:[[0, 1.8, 1, 2.6, "xin phiếu t5", "accent"], [1, 4.8, 0, 5.6, "đồng ý", "green"]],
         cap:`S2 bầu A ở term 5, nhưng chỉ nhớ trong bộ nhớ.`},
        {ev:[[1, 6.2, "sập, dậy", "red", 1, 0]], msg:[[2, 6.8, 1, 7.6, "xin phiếu t5", "violet"], [1, 8.8, 2, 9.6, "đồng ý", "red"]],
         cap:`S2 sập rồi dậy, quên đã bầu, và bầu B cũng ở term 5. A, B mỗi bên có thể gom đa số: hai leader cùng term, phá an toàn bầu cử.`}]},
      {fix:true, t:"Cách 1 · lưu term và phiếu trước", view: vote2, beats:[
        {msg:[[0, 1.8, 1, 2.6, "xin phiếu t5", "accent"]], ev:[[1, 3.2, "ghi phiếu", "violet", 1, 0]], 
         cap:`Ghi currentTerm và votedFor xuống đĩa rồi mới trả lời đồng ý.`},
        {ev:[[1, 5.4, "sập, dậy", "amber", 1, 0]], msg:[[2, 6.4, 1, 7.2, "xin phiếu t5", "violet"], [1, 8.4, 2, 9.2, "đã bầu A", "green"]],
         cap:`Dậy đọc lại từ đĩa: đã bầu A ở term 5, từ chối B. Cái giá: mỗi lần bầu thêm một lần fsync.`}]},
      {fail:true, t:"Lỗi 2 · trả ok trước khi fsync", view: ack, beats:[
        {msg:[[1, 1.8, 0, 2.6, "AE #6", "accent"], [0, 3.6, 1, 4.4, "ok", "green"]], ev:[[1, 5, "commit #6", "green", 1, 0]],
         cap:`S2 trả ok khi #6 mới ở bộ nhớ. Leader và S2 là đa số: #6 commit, khách nhận thành công.`},
        {ev:[[0, 6.2, "sập: mất #6", "red", 0, 0], [1, 7, "sập", "red", 1, 0]],
         cap:`S2 mất điện, mất #6; leader cũng sập. S2 và S3 bầu leader mới, không ai có #6: một lần ghi đã báo thành công biến mất.`}]},
      {fix:true, t:"Cách 2 · fsync trước, gộp nhiều mục", view: batch, beats:[
        {bar:{a:[3, 2.5, "accent", "", 70]},
         cap:`Luôn fsync trước khi trả lời. Một fsync mất cỡ mili giây trên SSD, nên fsync riêng từng mục giới hạn thông lượng.`},
        {bar:{b:[7, 8, "green", "", 70]},
         cap:`Gộp nhiều mục vào một lần ghi và một lần fsync (nhóm commit). Cái giá: mục chờ gom thêm chút độ trễ. Hiệu năng ở mục 12.10.`}]},
    ]});
};

/* =====================================================================
   12.6 Khách và đọc tuyến tính
   ===================================================================== */
const CLN = {K:[250, 260, "khách", 26], A:[90, 110, "S2", 28], L:[250, 50, "leader", 32], B:[410, 110, "S3", 28]};
const sceneCli = () => {
  const route = V3("graph", {nodes: CLN, edges:[["K", "A"], ["K", "L"], ["A", "L"], ["L", "B"]], directed: true});
  const dedup = V3("seq", {lanes:[["Khách"], ["Leader"], ["Máy TT"]], T:10, X0:96, gap:92});
  const ri = V3("seq", {lanes:[["S2"], ["Leader"], ["S3"]], T:10, X0:96, gap:92});
  return mix3({
    idleTitle:"Khách gửi lệnh và đọc đúng", tick: 3000,
    idle:"Mục 8 của bài báo: khách tìm leader, mỗi lệnh có số thứ tự để chạy đúng một lần, và đọc phải kiểm leader còn là leader.",
    acts:[
      {t:"Tìm tới leader", view: route, beats:[
        {pk:[["K", "A", "", "accent", 0]], tg:[["A", "không phải leader", "amber", 0]],
         cap:`Khách nối ngẫu nhiên một máy. Máy đó không phải leader thì từ chối và chỉ chỗ leader gần nhất nó biết (AppendEntries có mã leader).`},
        {pk:[["K", "L", "", "green", 0]], n:{L:{tone:"green"}},
         cap:`Khách gửi lại thẳng tới leader. Leader sập thì khách hết giờ và thử máy khác.`}]},
      {t:"Mỗi lệnh một số thứ tự", view: dedup, beats:[
        {msg:[[0, 1.8, 1, 2.6, "số 12", "accent"], [1, 3.4, 2, 4.2, "áp", "violet"]],
         cap:`Khách gán số thứ tự duy nhất cho mỗi lệnh. Máy trạng thái nhớ số mới nhất đã xử lý của từng khách và câu trả lời.`},
        {msg:[[0, 5.4, 1, 6.2, "lại 12", "amber"], [2, 7.2, 1, 8, "trả lời cũ", "green"]],
         cap:`Khách không nhận trả lời nên gửi lại. Thấy số 12 đã chạy, máy trạng thái trả câu trả lời cũ, không chạy lần nữa.`}]},
      {t:"Đọc: chắc mình còn là leader", view: ri, beats:[
        {ev:[[1, 2.6, "mốc 9", "accent", 1, 0]],
         cap:`Leader đã có no-op của term này commit (mục 12.4) nên biết commitIndex. Nó ghi lại chỉ số đó làm mốc đọc.`},
        {msg:[[1, 3.4, 2, 4.2, "nhịp tim", "violet"], [1, 3.4, 0, 4.2, "", "violet"], [2, 5.4, 1, 6.2, "ok", "green"]],
         cap:`Gửi nhịp tim và chờ đa số trả lời: chưa có leader nào mới thay nó.`},
        {ev:[[1, 7.4, "trả x", "green", 1, 0]],
         cap:`Áp tới mốc rồi trả giá trị. Không phải ghi gì vào nhật ký. Cách này thường gọi là ReadIndex (luận án của Ongaro).`}]},
    ]});
};

const sceneCliFail = () => {
  const twice = V3("seq", {lanes:[["Khách"], ["Leader"]], T:10, X0:96, gap:110});
  const tbl = V3("grid", {rows:["khách 7"], cols:["số cuối", "trả lời", "số 12 lại"], X0:180, cw:88, ch:34, gy:14, Y0:160, size:13});
  const stale = V3("seq", {lanes:[["Leader cũ"], ["Khách"], ["Leader mới"]], T:10, X0:110, gap:92});
  const hb = V3("seq", {lanes:[["Leader cũ"], ["Khách"], ["Leader mới"]], T:10, X0:110, gap:92});
  return mix3({
    idleTitle:"Chạy hai lần, đọc dữ liệu cũ", tick: 3100,
    idle:"Raft chỉ hứa về nhật ký. Hai lỗi nằm ở chỗ khách: gửi lại một lệnh đã chạy, và đọc ở một leader đã bị thay mà không biết.",
    acts:[
      {fail:true, t:"Lỗi 1 · gửi lại, lệnh chạy hai lần", view: twice, beats:[
        {msg:[[0, 1.8, 1, 2.6, "cộng 100", "accent"], [1, 3.8, 0, 4.6, "", "red", "lost"]],
         cap:`Leader commit và chạy "cộng 100", nhưng trả lời bị mất hoặc leader sập ngay sau commit.`},
        {msg:[[0, 5.8, 1, 6.6, "cộng 100", "amber"]], ev:[[1, 7.6, "số dư +200", "red", 0, 0]],
         cap:`Khách gửi lại. Raft coi đó là lệnh mới và chạy lần nữa.`}]},
      {fix:true, t:"Cách 1 · bảng số thứ tự theo khách", view: tbl, beats:[
        {c:{"0,0":["12", "accent"], "0,1":["ok", "accent"]},
         cap:`Máy trạng thái giữ, cho mỗi khách, số thứ tự lớn nhất đã chạy và câu trả lời. Bảng này nằm trong máy trạng thái nên cũng được sao chép và chụp ảnh.`},
        {c:{"0,2":["trả lại ok", "green"]}, cp:1,
         cap:`Lệnh trùng số thì trả lời ngay, không chạy. Cái giá: phải dọn bảng cho khách đã đi; khách gửi nhiều lệnh song song thì cần nhớ nhiều số.`}]},
      {fail:true, t:"Lỗi 2 · leader cũ trả dữ liệu cũ", view: stale, beats:[
        {ev:[[2, 2, "ghi x = 2", "violet", 0, 0]],
         cap:`Mạng chia: phía đa số bầu leader mới và ghi x = 2. Leader cũ ở phía thiểu số chưa biết.`},
        {msg:[[1, 3.4, 0, 4.2, "đọc x", "accent"], [0, 6, 1, 6.8, "x = 1", "red"]],
         cap:`Khách đọc ở leader cũ, nhận x = 1. Không ghi gì nên không đụng đa số, và lỗi đi qua lặng lẽ: đọc không tuyến tính.`}]},
      {fix:true, t:"Cách 2 · hỏi đa số trước khi trả lời", view: hb, beats:[
        {ev:[[2, 2, "ghi x = 2", "violet", 0, 0]], msg:[[1, 3.4, 0, 4.2, "đọc x", "accent"]],
         cap:`Bài báo mục 8: trước khi trả lời đọc, leader trao đổi nhịp tim với đa số.`},
        {ev:[[0, 6.2, "thiếu đa số", "green", 0, 0]],
         cap:`Leader cũ không gom được đa số, nên không trả lời; khách thử máy khác và gặp leader mới. Cái giá: mỗi lần đọc một vòng mạng. Cách thuê (lease) bỏ được vòng này nhưng, như bài báo nói, dựa vào thời gian để an toàn.`}]},
    ]});
};
/* =====================================================================
   12.7 Ảnh chụp và InstallSnapshot
   ===================================================================== */
const sceneSnap = () => {
  const cut = V3("grid", {rows:["trước", "sau"], cols:["≤ #5", "#6", "#7"], X0:180, cw:96, ch:34, gy:14, Y0:140, size:13});
  const saw = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ số mục trong nhật ký", xt:[], yt:[]});
  const inst = V3("seq", {lanes:[["Leader"], ["Máy mới"]], T:10, X0:96, gap:110});
  return mix3({
    idleTitle:"Chụp trạng thái, cắt nhật ký", tick: 3000,
    idle:"Nhật ký không thể dài mãi: tốn chỗ, và máy dậy phải phát lại từ đầu. Mục 7 của bài báo: chụp ảnh máy trạng thái rồi bỏ phần nhật ký ảnh đã gồm.",
    acts:[
      {t:"Ảnh chụp thay cho phần đầu nhật ký", view: cut, beats:[
        {c:{"0,0":["5 lệnh", "accent"], "0,1":["y←9", "accent"], "0,2":["x←4", "accent"]},
         cap:`Năm mục đầu đã commit và đã áp. Máy trạng thái hiện tại đã chứa toàn bộ kết quả của chúng.`},
        {c:{"1,0":["ảnh chụp", "violet"], "1,1":["y←9", "accent"], "1,2":["x←4", "accent"]}, cp:1,
         cap:`Mỗi máy tự chụp phần đã commit. Ảnh kèm <b>chỉ số và term cuối được gồm</b> (#5 và term của nó) để kiểm tra khớp cho mục #6, và cấu hình cụm mới nhất. Rồi cắt #1 tới #5.`}]},
      {t:"Chụp khi vượt ngưỡng", view: saw, beats:[
        {hl:{t:[8, "ngưỡng", "amber"]}, ln:{a:[[[0, 0.4], [3, 8], [3.01, 1], [6, 8]], "accent", "", "", 1]},
         cap:`Bài báo: chụp khi nhật ký tới một kích thước cố định. hashicorp/raft (Jeffery) kiểm mỗi SnapshotInterval, mặc định 2 phút, và chụp khi đã có SnapshotThreshold mục mới, mặc định 8192.`},
        {ln:{b:[[[6, 8], [6.01, 1], [9, 8]], "accent", "", "", 1]},
         cap:`Chụp quá thường thì tốn đĩa và CPU; quá thưa thì nhật ký dài và máy dậy chậm. Ảnh có thể để trên S3 để máy mới tự tải, đỡ việc cho leader.`}]},
      {t:"Máy tụt quá xa nhận cả ảnh", view: inst, beats:[
        {msg:[[0, 1.8, 1, 2.6, "AE prev #3", "accent"], [1, 3.8, 0, 4.6, "không có #3", "red"]],
         cap:`Máy mới hay máy tụt lại cần mục #3, nhưng leader đã cắt mất #3 khi chụp.`},
        {msg:[[0, 5.8, 1, 6.6, "ảnh ≤ #5", "violet"]],
         cap:`Leader gửi RPC <b>InstallSnapshot</b>: cả ảnh, gửi theo từng khúc. Follower thay trạng thái của mình bằng ảnh, giữ lại phần nhật ký sau #5 nếu có và khớp, bỏ phần còn lại.`},
        {msg:[[0, 7.8, 1, 8.6, "AE #6, #7", "green"]],
         cap:`Rồi AppendEntries bình thường từ #6. Đây là lần duy nhất dữ liệu đi từ leader xuống dưới dạng không phải mục nhật ký.`}]},
    ]});
};

const sceneSnapFail = () => {
  const block = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ độ trễ ghi", xt:[], yt:[]});
  const order = V3("grid", {rows:["ảnh trên đĩa", "nhật ký"], cols:["đúng thứ tự", "sai thứ tự"], X0:200, cw:100, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Chụp ảnh làm đứng hệ và mất dữ liệu", tick: 3100,
    idle:"Chụp ảnh tưởng là việc nền, nhưng làm vụng thì chặn mọi lần ghi trong lúc chụp, hoặc để lại một ảnh và một nhật ký không khớp nhau.",
    acts:[
      {fail:true, t:"Lỗi 1 · chụp ảnh chặn mọi lần ghi", view: block, beats:[
        {ln:{a:[[[0, 1], [3, 1], [3.01, 9], [5, 9], [5.01, 1], [10, 1]], "red", "", "", 1]},
         cap:`Máy trạng thái bị khoá trong lúc ghi ảnh ra đĩa. Với vài GB dữ liệu, mọi lần ghi đứng chờ vài giây.`}]},
      {fix:true, t:"Cách 1 · sao chép khi ghi", view: block, beats:[
        {ln:{a:[[[0, 1], [3, 1], [3.5, 1.8], [5, 1.4], [10, 1]], "green", "", "", 1]},
         cap:`Bài báo: dùng kỹ thuật copy-on-write để vẫn nhận ghi trong lúc chụp, ví dụ <code>fork</code> trên Linux tạo ảnh bộ nhớ của cả máy trạng thái. Cái giá: tốn thêm bộ nhớ cho các trang bị sửa trong lúc chụp.`}]},
      {fail:true, t:"Lỗi 2 · cắt nhật ký trước khi ảnh bền", view: order, beats:[
        {c:{"1,1":["đã cắt ≤ #5", "red"]},
         cap:`Máy cắt nhật ký tới #5 rồi mới ghi ảnh, và sập giữa chừng.`},
        {c:{"0,1":["dở dang", "red"]}, cp:1,
         cap:`Dậy thì không có ảnh dùng được mà #1 tới #5 cũng đã mất: trạng thái hỏng, phải lấy lại từ máy khác nếu còn.`}]},
      {fix:true, t:"Cách 2 · ảnh bền xong mới cắt", view: order, beats:[
        {c:{"0,0":["ghi, fsync", "green"]},
         cap:`Ghi ảnh ra tệp tạm, fsync, đổi tên nguyên tử thành ảnh chính thức.`},
        {c:{"1,0":["rồi mới cắt", "green"]}, cp:1,
         cap:`Petrov: ảnh và nhật ký phải nhất quán với nhau, thay ảnh và cắt đoạn nhật ký phải làm nguyên tử. Sập ở bất kỳ bước nào cũng còn hoặc ảnh cũ với nhật ký đủ, hoặc ảnh mới.`}]},
    ]});
};

/* =====================================================================
   12.8 Thay đổi thành viên
   ===================================================================== */
const sceneMem = () => {
  const cfg = V3("grid", {rows:["C cũ", "C cũ,mới", "C mới"], cols:["thành viên", "quyết cần"], X0:190, cw:110, ch:34, gy:10, Y0:130, size:13});
  const jc = V3("seq", {lanes:[["Máy cũ"], ["Máy mới"], ["Leader"]], T:10, X0:96, gap:92});
  const one = V3("graph", {nodes:{A:[90, 80, "S1", 26], B:[250, 50, "S2", 26], C:[410, 80, "S3", 26], D:[250, 240, "S4 mới", 30]}, edges:[["A", "B"], ["B", "C"], ["A", "D"], ["C", "D"]], directed: false});
  return mix3({
    idleTitle:"Đổi cụm khi cụm đang chạy", tick: 3000,
    idle:"Thay máy hỏng, thêm máy để chịu được nhiều lỗi hơn: cấu hình cụm phải đổi mà không dừng hệ, và không lúc nào được có hai đa số tách rời nhau.",
    acts:[
      {t:"Ba cấu hình liên tiếp", view: cfg, beats:[
        {c:{"0,0":["S1, S2, S3", "accent"], "0,1":["2 / 3", "accent"], "2,0":["S1 tới S5", "green"], "2,1":["3 / 5", "green"]},
         cap:`Cụm đi từ ba máy lên năm máy.`},
        {c:{"1,0":["cả hai", "violet"], "1,1":["đa số cả hai", "violet"]}, cp:1,
         cap:`Mục 6: Raft đi qua cấu hình chuyển tiếp <b>đồng thuận chung</b> C cũ,mới. Ở đó mọi quyết định (bầu, commit) cần đa số riêng của C cũ <b>và</b> đa số riêng của C mới.`}]},
      {t:"Cấu hình đi trong nhật ký", view: jc, beats:[
        {msg:[[2, 1.8, 1, 2.6, "C cũ,mới", "violet"], [2, 1.8, 0, 2.6, "", "violet"]],
         cap:`Cấu hình là một mục đặc biệt trong nhật ký. Máy dùng cấu hình mới nhất trong nhật ký của mình ngay khi nối, không chờ commit.`},
        {ev:[[2, 4, "commit chung", "green", 0, 0]], msg:[[2, 5.4, 1, 6.2, "C mới", "green"], [2, 5.4, 0, 6.2, "", "green"]],
         cap:`C cũ,mới commit thì không còn ai quyết được chỉ với C cũ. Leader nối tiếp C mới.`},
        {ev:[[2, 8, "commit mới", "green", 0, 0]],
         cap:`C mới commit là xong; máy không có trong C mới có thể tắt. Leader không có trong C mới thì quay về follower sau khi commit C mới.`}]},
      {t:"Hoặc đổi từng máy một", view: one, beats:[
        {n:{A:{tone:"accent"}, B:{tone:"accent"}}, tg:[["B", "đa số của 3: 2 máy", "accent", 0]],
         cap:`Luận án của Ongaro đơn giản hoá: chỉ thêm hoặc bớt <b>một</b> máy mỗi lần. Đa số của 3 là 2.`},
        {n:{C:{tone:"green"}, D:{tone:"green"}}, tg:[["D", "đa số của 4: 3 máy", "green", 1]],
         cap:`Đa số của 4 là 3. Hai máy và ba máy trong bốn máy luôn có máy chung, nên không thể có hai leader. hashicorp/raft làm đúng vậy: <code>AddVoter</code>, <code>RemoveServer</code> từng máy (Jeffery).`}]},
    ]});
};

const sceneMemFail = () => {
  const two = V3("grid", {rows:["S1", "S2", "S3", "S4", "S5"], cols:["đang dùng", "bầu cho"], X0:200, cw:90, ch:30, gy:8, Y0:105, size:13});
  const catchup = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ mục máy mới có", xt:[], yt:[]});
  return mix3({
    idleTitle:"Hai đa số cùng một lúc", tick: 3100,
    idle:"Không thể đổi cấu hình trên mọi máy cùng lúc. Có một khoảng máy này dùng cấu hình cũ, máy kia dùng cấu hình mới, và Hình 10 của bài báo cho thấy chuyện gì xảy ra.",
    acts:[
      {fail:true, t:"Lỗi 1 · đổi thẳng sang cấu hình mới", view: two, beats:[
        {c:{"0,0":["cũ (3)", "accent"], "1,0":["cũ (3)", "accent"], "2,0":["mới (5)", "violet"], "3,0":["mới (5)", "violet"], "4,0":["mới (5)", "violet"]},
         cap:`Đi từ ba máy lên năm máy. S1, S2 chưa đổi; S3, S4, S5 đã đổi.`},
        {c:{"0,1":["S1", "red"], "1,1":["S1", "red"], "2,1":["S5", "red"], "3,1":["S5", "red"], "4,1":["S5", "red"]}, cp:1,
         cap:`S1 thắng với 2 trên 3 của cấu hình cũ; S5 thắng với 3 trên 5 của cấu hình mới. Hai leader cùng term.`}]},
      {fix:true, t:"Cách 1 · đồng thuận chung", view: two, beats:[
        {c:{"0,0":["cũ,mới", "green"], "1,0":["cũ,mới", "green"], "2,0":["cũ,mới", "green"], "3,0":["cũ,mới", "green"], "4,0":["cũ,mới", "green"]},
         cap:`Đi qua C cũ,mới: muốn thắng phải có đa số của cả ba máy cũ và năm máy mới.`},
        {c:{"0,1":["S5", "green"], "1,1":["S5", "green"], "2,1":["S5", "green"], "3,1":["S5", "green"]}, cp:1,
         cap:`S5 có 2/3 máy cũ và 4/5 máy mới. S1 không còn đủ cho cả hai. Cái giá: phức tạp, hai bước commit.`}]},
      {fix:true, t:"Cách 2 · thêm bớt từng máy", view: two, beats:[
        {c:{"0,0":["3 máy", "green"], "1,0":["3 máy", "green"], "2,0":["4 máy", "green"], "3,0":["4 máy", "green"], "4,0":["—", ""]},
         cap:`Chỉ thêm S4, chờ commit, rồi mới thêm S5. Đa số của cấu hình 3 và cấu hình 4 luôn giao nhau.`},
        {c:{}, cp:1,
         cap:`Cái giá: muốn thay nhiều máy phải đi nhiều bước; và cách này có một lỗi tinh vi khi đổi cấu hình liền sau khi bầu, Ongaro sửa bằng cách bắt leader commit một mục của term mình trước.`}]},
      {fail:true, t:"Lỗi 2 · máy mới trống làm chậm commit", view: catchup, beats:[
        {ln:{a:[[[0, 0], [4, 2.5], [8, 5], [10, 6.2]], "red", "máy mới", "", 1], b:[[[0, 9], [10, 9.4]], "accent", "leader", "", 0]},
         cap:`Máy mới vào với nhật ký rỗng. Nó được tính vào đa số mà phải chép lại toàn bộ nhật ký; trong lúc đó các mục mới khó đủ đa số.`}]},
      {fix:true, t:"Cách 3 · vào dạng không bỏ phiếu", view: catchup, beats:[
        {ln:{a:[[[0, 0], [2, 5], [3.5, 8.6], [10, 9.4]], "green", "đuổi kịp", "", 1], b:[[[0, 9], [10, 9.4]], "accent", "", "", 0]},
         cap:`Bài báo: máy mới vào như thành viên <b>không bỏ phiếu</b>, nhận nhật ký nhưng không tính vào đa số, tới khi đuổi kịp mới đổi cấu hình. Cái giá: thêm một trạng thái phải quản lý.`}]},
    ]});
};

/* =====================================================================
   12.9 Sống: PreVote và CheckQuorum
   ===================================================================== */
const TRIL = {N1:[90, 220, "nút 1", 28], N2:[250, 50, "nút 2", 28], N3:[410, 220, "nút 3 leader", 34]};
const sceneLive = () => {
  const iso = V3("graph", {nodes: PENT5, edges:[["A", "B"], ["B", "C"], ["C", "D"], ["D", "E"], ["E", "A"]], directed: false});
  const pv = V3("seq", {lanes:[["S3"], ["S2"], ["Leader"]], T:10, X0:96, gap:92});
  const cq = V3("grid", {rows:["nghe từ S2", "nghe từ S3", "nghe từ S4"], cols:["10 giây qua"], X0:230, cw:130, ch:34, gy:10, Y0:130, size:13});
  return mix3({
    idleTitle:"An toàn rồi, còn phải chạy được", tick: 3000,
    idle:"Raft gốc luôn an toàn, nhưng có những lỗi mạng làm cụm bầu đi bầu lại mãi. Ba cơ chế thêm: PreVote, CheckQuorum và bỏ qua RequestVote khi còn nghe leader.",
    acts:[
      {t:"Máy bị cô lập tăng term mãi", view: iso, beats:[
        {n:{E:{tone:"amber", dash:true}}, e:{"D-E":{tone:"red", cut:true}, "E-A":{tone:"red", cut:true}}, tg:[["E", "term 4, 5, 6…", "amber", 0]],
         cap:`E bị cắt khỏi cụm. Không nghe nhịp tim nên nó hết giờ, tăng term, ứng cử, thua vì không ai trả lời, rồi lại tăng term.`},
        {e:{"D-E":{tone:"green"}, "E-A":{tone:"green"}}, tg:[["A", "term 3", "accent", 1]],
         cap:`Khi nối lại, E mang term rất lớn. Leader A thấy term lớn hơn trong trả lời của E thì phải thôi làm leader, dù E không thể thắng vì nhật ký cũ.`}]},
      {t:"PreVote: hỏi thử trước khi tăng term", view: pv, beats:[
        {msg:[[0, 1.8, 1, 2.6, "bầu được không?", "amber"]],
         cap:`Trước khi tăng term thật, S3 gửi một lời <b>bầu thử</b> với term sẽ dùng, không đổi term của ai.`},
        {msg:[[2, 3.2, 1, 4, "nhịp tim", "violet"], [1, 5.2, 0, 6, "không", "green"]],
         cap:`S2 vẫn đang nghe nhịp tim của leader nên trả lời không. S3 không đủ đa số thì không tăng term; khi nối lại nó không làm leader mất chức.`}]},
      {t:"CheckQuorum: leader tự kiểm đa số", view: cq, beats:[
        {c:{"0,0":["không", "red"], "1,0":["không", "red"], "2,0":["có", "green"]},
         cap:`Leader năm máy chỉ còn nghe được một follower trong một khoảng hết giờ bầu.`},
        {c:{}, cp:1,
         cap:`Không có đa số thì leader tự quay về follower. Khách không bị kẹt với một leader ở phía thiểu số, và kết hợp với PreVote thì follower không bỏ phiếu cho ai khi vừa nghe leader thật.`}]},
    ]});
};

const sceneLiveFail = () => {
  const dis = V3("seq", {lanes:[["Leader"], ["S2"], ["S3"]], T:10, X0:96, gap:92});
  const cf = V3("graph", {nodes: TRIL, edges:[["N1", "N2"], ["N2", "N3"], ["N1", "N3"]], directed: false});
  return mix3({
    idleTitle:"Một đường mạng hỏng, cả cụm bầu mãi", tick: 3100,
    idle:"Kleppmann: Raft có những trường hợp biên khó chịu khi chỉ một liên kết mạng chập chờn: quyền leader nhảy qua lại hoặc leader liên tục bị buộc thôi, và hệ không tiến được.",
    acts:[
      {fail:true, t:"Lỗi 1 · máy trở lại hạ leader", view: dis, beats:[
        {ev:[[2, 2, "cô lập, t9", "amber", 0, 0]],
         cap:`S3 bị cô lập một lúc và đã tăng term lên 9. Cụm vẫn ở term 3.`},
        {msg:[[2, 3.6, 1, 4.4, "RequestVote t9", "red"], [1, 5.6, 0, 6.4, "term 9", "red"]], ev:[[0, 7.4, "thôi leader", "red", 0, 0]],
         cap:`S3 nối lại và xin phiếu với term 9. Mọi máy nâng lên term 9, leader mất chức; S3 không thắng được vì nhật ký cũ. Cụm mất một lượt bầu vô ích.`}]},
      {fix:true, t:"Cách 1 · PreVote", view: dis, beats:[
        {ev:[[2, 2, "chỉ bầu thử", "amber", 0, 0]],
         cap:`Có PreVote, S3 chỉ bầu thử khi cô lập, không đạt đa số nên term vẫn là 3.`},
        {msg:[[2, 3.6, 1, 4.4, "bầu thử", "amber"], [1, 5.6, 2, 6.4, "không", "green"]],
         cap:`Nối lại cũng chỉ bầu thử, bị từ chối vì S2 đang nghe leader. Leader giữ ghế. Cái giá: thêm một vòng trước mỗi cuộc bầu thật.`}]},
      {fail:true, t:"Lỗi 2 · sự cố Cloudflare 11/2020", view: cf, beats:[
        {e:{"N1-N3":{tone:"red", cut:true}},
         cap:`Ngày 2/11/2020, một switch của Cloudflare hỏng một phần: nút 1 không tới được leader (nút 3) nhưng vẫn tới được nút 2. Cụm etcd ba nút.`},
        {n:{N1:{tone:"amber"}}, tg:[["N1", "ứng cử liên tục", "amber", 0], ["N2", "vẫn theo nút 3", "accent", 0]],
         cap:`Nút 1 liên tục ứng cử, nút 2 vẫn bầu nút 3, không ra leader nào nút 1 tới được. Cloudflare: bầu cử chặn mọi lần ghi, cụm chỉ đọc tới khi switch tự hồi khoảng 6 phút sau; hệ quả kéo theo làm API suy giảm 6 giờ 33 phút.`}]},
      {fix:true, t:"Cách 2 · còn leader thì bỏ qua phiếu", view: cf, beats:[
        {e:{"N1-N3":{tone:"red", cut:true}, "N2-N3":{tone:"green"}}, tg:[["N2", "vừa nghe leader: bỏ qua", "green", 0]],
         cap:`Mục 6 của bài báo: máy bỏ qua RequestVote nếu nhận được trong khoảng hết giờ bầu tối thiểu kể từ lần nghe leader hiện tại. Thêm PreVote và CheckQuorum (etcd có cả hai tuỳ chọn) thì nút 1 không làm rối được cụm.`},
        {n:{N3:{tone:"green"}},
         cap:`Leader nút 3 vẫn có đa số (nó và nút 2) nên tiếp tục phục vụ ghi; nút 1 chỉ đơn giản là tụt lại. Cái giá: một nút bị cắt một phần thì đứng ngoài, không tự đứng ra được.`}]},
    ]});
};
/* =====================================================================
   12.10 Hiệu năng
   ===================================================================== */
const FRD = {K:[250, 260, "khách", 26], A:[100, 140, "follower", 30], L:[250, 50, "leader", 32], B:[400, 140, "S3", 28]};
const scenePerf = () => {
  const bat = V3("seq", {lanes:[["S2"], ["Leader"], ["S3"]], T:10, X0:96, gap:92});
  const pipe = V3("seq", {lanes:[["Leader"], ["S2"]], T:10, X0:96, gap:110});
  const fr = V3("graph", {nodes: FRD, edges:[["K", "A"], ["A", "L"], ["L", "B"]], directed: false});
  return mix3({
    idleTitle:"Nhanh hơn mà không bớt an toàn", tick: 3000,
    idle:"Mỗi lệnh cần một vòng mạng tới đa số và một lần fsync. Ba kỹ thuật làm Raft nhanh hơn mà không đổi luật an toàn: gộp lô, gửi nối đuôi, và đọc ở follower.",
    acts:[
      {t:"Gộp lô: một RPC chở nhiều mục", view: bat, beats:[
        {ev:[[1, 2, "35 lệnh chờ", "accent", 1, 0]],
         cap:`Trong lúc chờ vòng trước, leader gom các lệnh mới đến.`},
        {msg:[[1, 3, 2, 3.8, "AE #6 tới #40", "violet"], [1, 3, 0, 3.8, "", "violet"], [2, 5.2, 1, 6, "ok", "green"]], ev:[[1, 7, "commit 35 lệnh", "green", 1, 0]],
         cap:`Một AppendEntries mang cả lô, một lần fsync ở mỗi máy, một lần đếm đa số. Thông lượng tăng gần theo kích thước lô; độ trễ mỗi lệnh tăng chút vì chờ gom.`}]},
      {t:"Nối đuôi: gửi tiếp không chờ", view: pipe, beats:[
        {msg:[[0, 1.8, 1, 2.6, "#6", "accent"], [0, 2.8, 1, 3.6, "#7", "accent"], [0, 3.8, 1, 4.6, "#8", "accent"]],
         cap:`Leader gửi lô sau ngay khi lô trước vừa đi, dựa trên nextIndex lạc quan. Petrov: leader có thể gửi nhiều tin song song như một tối ưu hiệu năng.`},
        {msg:[[1, 6, 0, 6.8, "ok #6", "green"], [1, 7.4, 0, 8.2, "ok #8", "green"]],
         cap:`Trả lời về theo đuôi. Bị từ chối thì lùi nextIndex như thường. Mục trùng lặp không phá thứ tự vì mỗi mục có chỉ số và term riêng.`}]},
      {t:"Đọc ở follower", view: fr, beats:[
        {pk:[["K", "A", "", "accent", 0], ["A", "L", "", "violet", 1]], tg:[["A", "hỏi mốc đọc", "violet", 0]],
         cap:`Follower nhận lệnh đọc, hỏi leader commitIndex hiện tại (leader tự kiểm đa số như mục 12.6).`},
        {n:{A:{tone:"green"}}, tg:[["A", "áp tới mốc, trả lời", "green", 1]],
         cap:`Follower chờ áp tới mốc đó rồi tự trả lời. Leader chỉ trả một con số, phần đọc dữ liệu chia cho các follower.`}]},
    ]});
};

const scenePerfFail = () => {
  const stop = V3("seq", {lanes:[["Leader"], ["S2"]], T:10, X0:96, gap:110});
  const par = V3("seq", {lanes:[["Đĩa leader"], ["Leader"], ["S2"]], T:10, X0:110, gap:92});
  const load = V3("chart", {x:[0, 10], y:[0, 10], xl:"", yl:"↑ tải", xt:[[2, "N1"], [4, "N2"], [6, "N3"], [8, "N4"]], yt:[]});
  return mix3({
    idleTitle:"Raft chậm vì chờ từng bước", tick: 3100,
    idle:"Cài Raft theo đúng từng dòng của Hình 2 thì đúng nhưng chậm: mỗi lệnh chờ một vòng mạng, một fsync, và mọi dữ liệu dồn qua một leader.",
    acts:[
      {fail:true, t:"Lỗi 1 · gửi một mục rồi đứng chờ", view: stop, beats:[
        {msg:[[0, 1.8, 1, 2.6, "#6", "accent"], [1, 3.8, 0, 4.6, "ok", "green"], [0, 5.8, 1, 6.6, "#7", "accent"], [1, 7.8, 0, 8.6, "ok", "green"]],
         cap:`Mỗi mục tốn trọn một vòng mạng. Vòng 1 ms thì tối đa khoảng 1000 lệnh mỗi giây, chưa kể fsync, dù CPU và mạng gần như nhàn.`}]},
      {fix:true, t:"Cách 1 · gộp lô và nối đuôi", view: stop, beats:[
        {msg:[[0, 1.8, 1, 2.6, "#6–40", "violet"], [0, 3.4, 1, 4.2, "#41–70", "violet"], [1, 6, 0, 6.8, "ok 40", "green"], [1, 7.8, 0, 8.6, "ok 70", "green"]],
         cap:`Gộp nhiều mục mỗi RPC và gửi lô sau không chờ lô trước. Cái giá: lô to thì độ trễ đuôi tăng; nối đuôi cần xử lý trả lời đến lệch thứ tự.`}]},
      {fix:true, t:"Cách 2 · ghi đĩa song song với gửi", view: par, beats:[
        {msg:[[1, 1.8, 2, 2.6, "AE #6", "accent"], [1, 1.8, 0, 2.6, "fsync #6", "violet"]],
         cap:`Leader gửi AppendEntries cho follower cùng lúc với việc ghi đĩa của chính nó, thay vì ghi xong mới gửi.`},
        {msg:[[2, 4, 1, 4.8, "ok", "green"], [0, 4.2, 1, 5, "", "violet"]], ev:[[1, 6, "đếm đa số", "green", 1, 0]],
         cap:`Leader chỉ được tính mình vào đa số khi đĩa của nó xong. Thậm chí có thể commit khi đa số follower đã ghi dù leader chưa xong. Cái giá: mã phức tạp hơn.`}]},
      {fail:true, t:"Lỗi 2 · một nhóm Raft cho mọi dữ liệu", view: load, beats:[
        {bar:{a:[2, 9, "red", "leader", 40], b:[4, 3, "accent", "", 40], c:[6, 3, "accent", "", 40], d:[8, 3, "accent", "", 40]},
         cap:`Mọi lần ghi qua một leader; thêm máy không tăng thông lượng ghi (Kleppmann: mỗi máy thêm còn làm thuật toán chậm hơn).`}]},
      {fix:true, t:"Cách 3 · nhiều nhóm Raft theo vùng", view: load, beats:[
        {bar:{a:[2, 5, "green", "", 40], b:[4, 5, "green", "", 40], c:[6, 5, "green", "", 40], d:[8, 5, "green", "", 40]},
         cap:`Jeffery: CockroachDB viết MultiRaft, chia dữ liệu thành các vùng, mỗi vùng một nhóm đồng thuận; leader của các vùng rải trên nhiều máy. Cái giá: giao dịch nhiều vùng cần commit nguyên tử (Chương 10).`}]},
    ]});
};

/* =====================================================================
   12.11 Kiểm thử Raft kiểu 6.5840
   ===================================================================== */
const sceneTest = () => {
  const net = V3("graph", {nodes:{A:[90, 210, "S1", 28], B:[250, 50, "S2", 28], C:[410, 210, "S3", 28]}, edges:[["A", "B"], ["B", "C"], ["A", "C"]], directed: false});
  const chaos = V3("seq", {lanes:[["S1"], ["S2"], ["S3"]], T:10, X0:96, gap:92});
  const hist = V3("grid", {rows:["ghi x=1", "ghi x=2", "đọc x"], cols:["xong lúc", "kết quả"], X0:200, cw:96, ch:34, gy:10, Y0:130, size:13});
  return mix3({
    idleTitle:"Mạng giả, hỗn loạn và kiểm tuyến tính", tick: 3000,
    idle:"Lỗi của Raft nằm ở các thứ tự sự kiện hiếm. Cách kiểm thử của khoá MIT 6.5840: thay mạng thật bằng mạng giả điều khiển được, gây lỗi ngẫu nhiên, rồi kiểm lịch sử thao tác.",
    acts:[
      {t:"Mạng giả điều khiển được", view: net, beats:[
        {e:{"A-B":{tone:"amber", text:"mất 10%"}, "B-C":{tone:"violet", text:"trễ"}},
         cap:`Mọi RPC đi qua một mạng giả trong bộ nhớ: có thể làm rơi, làm trễ, nhân đôi hay đảo thứ tự tin theo xác suất.`},
        {e:{"A-C":{tone:"red", cut:true}},
         cap:`Có thể cắt từng liên kết hay chia cụm. Kleppmann (ấn bản 2) gọi đây là tiêm lỗi; Jepsen làm việc này với hệ thật.`}]},
      {t:"Gây hỗn loạn liên tục", view: chaos, beats:[
        {ev:[[1, 2.4, "giết leader", "red", 1, 0]],
         cap:`Kịch bản hỗn loạn: khách ghi liên tục trong khi bộ kiểm thử ngẫu nhiên giết máy, khởi động lại, chia mạng, nối lại.`},
        {ev:[[0, 5, "chia mạng", "amber", 0, 0], [2, 7.4, "nối lại", "green", 0, 0]],
         cap:`Sau mỗi bước, kiểm bất biến: mỗi term tối đa một leader, mục đã commit không bao giờ đổi, mọi máy cuối cùng hội tụ cùng nhật ký.`}]},
      {t:"Kiểm lịch sử có tuyến tính không", view: hist, beats:[
        {c:{"0,0":["t1", "accent"], "0,1":["ok", "accent"], "1,0":["t3", "accent"], "1,1":["ok", "accent"]},
         cap:`Ghi lại thời điểm bắt đầu, kết thúc và kết quả của mọi thao tác.`},
        {c:{"2,0":["t5", "accent"], "2,1":["1", "red"]}, cp:1,
         cap:`Đọc bắt đầu sau khi ghi x=2 đã xong mà trả 1: không có thứ tự tuần tự nào giải thích được. Bộ kiểm tuyến tính (như Porcupine) tìm kiếm thứ tự đó và báo lỗi.`}]},
    ]});
};

const sceneTestFail = () => {
  const seeds = V3("grid", {rows:["mạng tốt", "mạng xấu"], cols:["lần chạy", "trượt"], X0:200, cw:100, ch:34, gy:14, Y0:140, size:13});
  const rep = V3("grid", {rows:["seed 17", "seed 17", "seed 17"], cols:["lần", "kết quả"], X0:200, cw:100, ch:34, gy:10, Y0:130, size:13});
  return mix3({
    idleTitle:"Qua bài kiểm thử mà vẫn sai", tick: 3100,
    idle:"Raft chạy đúng trên mạng tốt gần như mọi lần. Lỗi thật chỉ lộ ra ở một thứ tự sự kiện hiếm, và khi lộ ra thì khó tái hiện.",
    acts:[
      {fail:true, t:"Lỗi 1 · chỉ thử trên mạng tốt", view: seeds, beats:[
        {c:{"0,0":["50", "accent"], "0,1":["0", "green"]},
         cap:`Năm mươi lần chạy trên mạng tốt, không lần nào trượt.`},
        {c:{"1,0":["50", "accent"], "1,1":["3", "red"]}, cp:1,
         cap:`Bật mất tin, trễ, chia mạng: 3 lần trượt. Ví dụ RPC cũ đến muộn cắt nhật ký (mục 12.3) chỉ xảy ra khi mạng đảo thứ tự.`}]},
      {fix:true, t:"Cách 1 · chạy nhiều lần trên mạng xấu", view: seeds, beats:[
        {c:{"0,0":["50", "accent"], "0,1":["0", "green"], "1,0":["50", "accent"], "1,1":["3", "red"]},
         cap:`Luôn chạy bộ kiểm thử với mạng không tin cậy, và chạy nhiều lần với nhiều seed (ví dụ 50).`},
        {c:{"1,0":["500", "accent"]}, cp:1,
         cap:`Lỗi hiếm cần nhiều lần mới lộ. Cái giá: thời gian chạy; nên chạy song song và để chạy đêm.`}]},
      {fail:true, t:"Lỗi 2 · trượt rồi không tái hiện được", view: rep, beats:[
        {c:{"0,0":["1", "accent"], "0,1":["trượt", "red"]},
         cap:`Một lần trượt trên máy CI. Chạy lại cùng seed thì qua, vì lập lịch luồng và thời gian thật khác đi.`},
        {c:{"1,0":["2", "accent"], "1,1":["qua", "amber"], "2,0":["3", "accent"], "2,1":["qua", "amber"]}, cp:1,
         cap:`Không tái hiện được thì không sửa được, và lỗi đó sẽ quay lại trên hệ thật.`}]},
      {fix:true, t:"Cách 2 · mô phỏng tất định", view: rep, beats:[
        {c:{"0,0":["1", "accent"], "0,1":["trượt", "red"], "1,0":["2", "accent"], "1,1":["trượt", "red"], "2,0":["3", "accent"], "2,1":["trượt", "red"]},
         cap:`Kleppmann (ấn bản 2): kiểm thử mô phỏng tất định thay mạng, I/O và đồng hồ bằng đồ giả do bộ mô phỏng điều khiển; cùng seed là cùng thứ tự sự kiện, nên lần trượt chạy lại y hệt.`},
        {c:{}, cp:1,
         cap:`FoundationDB và TigerBeetle dùng cách này. Cái giá: mọi nguồn không tất định phải đi qua lớp giả; với Go phải tránh tự gọi giờ hệ thống hay tự mở goroutine ngoài tầm kiểm soát.`}]},
      {fix:true, t:"Cách 3 · kiểm bất biến và mô hình", view: seeds, beats:[
        {c:{"0,0":["bất biến", "violet"], "0,1":["mỗi bước", "violet"], "1,0":["TLA+", "violet"], "1,1":["mô hình", "violet"]},
         cap:`Kiểm bất biến sau mỗi bước thay vì chỉ kiểm kết quả cuối. Kleppmann: kiểm mô hình bằng TLA+ tìm được lỗi trong đặc tả; bài báo Raft có đặc tả TLA+ khoảng 400 dòng.`},
        {c:{}, cp:1,
         cap:`Cái giá: mô hình không chạy code thật, có thể lệch khỏi phần cài đặt. Nên dùng kết hợp: mô hình cho thuật toán, mô phỏng và tiêm lỗi cho code.`}]},
    ]});
};
/* =====================================================================
   Ôn tập
   ===================================================================== */
function quizHTML(el){
  const Q = [
    ["Thứ gì phải ghi xuống đĩa trước khi máy Raft trả lời RPC?", ["commitIndex và lastApplied", "currentTerm, votedFor và log[]", "nextIndex và matchIndex"], 1, "Trạng thái bền trong Hình 2 của bài báo; hashicorp/raft giữ term và phiếu trong stable store (DSGO tr.152)."],
    ["Vì sao hết giờ bầu được chọn ngẫu nhiên, ví dụ 150 tới 300 ms?", ["Để tiết kiệm mạng", "Để hiếm khi hai máy cùng ứng cử, tránh chia phiếu lặp mãi", "Để leader sống lâu hơn"], 1, "Bài báo mục 5.2; DBI tr.325."],
    ["Một máy nhận AppendEntries mang term nhỏ hơn term của nó. Nó làm gì?", ["Nối các mục", "Từ chối và trả về term của mình", "Tự ứng cử"], 1, "Bài báo mục 5.1; người gửi thấy term lớn hơn thì quay về follower."],
    ["AppendEntries có prevLogIndex 5, prevLogTerm 2, nhưng mục #5 của follower có term 3. Follower làm gì?", ["Ghi đè #5", "Từ chối; leader giảm nextIndex rồi gửi lại", "Chấp nhận và bỏ qua"], 1, "Kiểm tra khớp nhật ký, bài báo mục 5.3; DBI tr.325."],
    ["Ứng viên có mục cuối term 3 chỉ số 9; người bầu có mục cuối term 4 chỉ số 5. Người bầu làm gì?", ["Đồng ý vì nhật ký ứng viên dài hơn", "Từ chối vì term cuối của mình lớn hơn", "Đồng ý nếu chưa bầu ai"], 1, "Luật bầu, bài báo mục 5.4.1; DBI tr.323."],
    ["Leader term 4 thấy một mục term 2 đã nằm ở đa số. Nó có được commit mục đó ngay không?", ["Có, đa số là đủ", "Không; chỉ commit theo đa số mục của term hiện tại, mục cũ commit gián tiếp", "Chỉ khi mọi máy có"], 1, "Hình 8, bài báo mục 5.4.2."],
    ["Một máy bầu cho A ở term 5, sập, dậy và bầu cho B cũng term 5. Thiếu điều gì?", ["Lưu votedFor bền trước khi trả lời", "Hết giờ ngẫu nhiên", "Ảnh chụp"], 0, "Hình 2; hashicorp/raft lưu phiếu trong BoltDB (DSGO tr.152)."],
    ["Khách gửi lại lệnh vì mất trả lời. Làm sao tránh chạy hai lần?", ["Leader bỏ qua mọi lệnh gửi lại", "Gán số thứ tự cho mỗi lệnh; máy trạng thái nhớ số mới nhất và câu trả lời của từng khách", "Chờ lâu hơn"], 1, "Bài báo mục 8."],
    ["Leader nhận lệnh đọc. Để đọc tuyến tính mà không ghi vào nhật ký, nó cần gì?", ["Không cần gì", "Đã commit no-op của term mình, và trao đổi nhịp tim với đa số trước khi trả lời", "Hỏi khách term hiện tại"], 1, "Bài báo mục 8; DDIA bản Việt tr.484 nhắc etcd làm như vậy."],
    ["Follower tụt sau mà leader đã cắt các mục nó cần. Leader làm gì?", ["Bỏ follower đó", "Gửi InstallSnapshot", "Gửi lại từ #1"], 1, "Bài báo mục 7; DSGO tr.152 về snapshot store."],
    ["Vì sao không đổi thẳng cụm 3 máy sang 5 máy?", ["Vì tốn mạng", "Vì có lúc có hai đa số rời nhau và hai leader cùng term", "Vì máy mới chưa có term"], 1, "Bài báo mục 6, Hình 10."],
    ["Máy bị cô lập tăng term lên 9 rồi nối lại, làm leader mất chức. Cơ chế nào chặn được?", ["Ảnh chụp", "PreVote", "Gộp lô"], 1, "PreVote: bầu thử, không tăng term khi chưa đủ đa số."],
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
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
const failBody = ({sym, cause, fixes, after = ""}) =>
  note("fail", `<b>Biểu hiện.</b> ${sym}`) +
  `<h4 class="sec">Nguyên nhân</h4><p>${cause}</p>` +
  `<h4 class="sec">Cách khắc phục</h4><ol class="fixes">${fixes.map(([nm, how, cost], i) => `<li><b>Cách ${i + 1} · ${nm}.</b> ${how}${cost ? `<span class="cost">Cái giá: ${cost}</span>` : ""}</li>`).join("")}</ol>` + after;
const thin = html => note("deep", `<b>Nguồn mỏng.</b> ${html}`);
const RP = html => note("tip", `<b>Bài báo Raft.</b> ${html}`);
const D9 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.10"}];

const STEPS = [
 { short:"Máy trạng thái", tag:"12.1 Cơ chế", cls:"", title:"Cùng lệnh, cùng thứ tự, cùng kết quả",
   scene: sceneRSM,
   body:`<p>Chương 11 cho thấy đồng thuận cần một leader, hai vòng đa số giao nhau và số nhiệm kỳ. Raft (Ongaro và Ousterhout, 2014) gói các ý đó thành một thuật toán được thiết kế trước hết để <b>dễ hiểu</b>. Trong nghiên cứu người dùng của bài báo, sinh viên làm bài kiểm tra Raft được trung bình 25,7 trên 60 điểm, so với 20,8 cho Paxos.</p>
     <p>Mô hình là <b>máy trạng thái sao chép</b>: mỗi máy có một nhật ký lệnh và một máy trạng thái. Mô-đun đồng thuận giữ các nhật ký giống nhau; máy trạng thái tất định nên cùng nhật ký cho cùng kết quả. Petrov: Raft biến leader thành khái niệm hạng nhất. Jeffery: Raft chạy trong etcd (nền của Kubernetes), Consul, và Kafka đang chuyển từ ZooKeeper sang; cụm nên có 3 hoặc 5 máy, chịu được (N − 1)/2 máy hỏng.</p>
     <p>Hình 2 của bài báo tóm cả thuật toán trong một trang: trạng thái bền (currentTerm, votedFor, log[]), trạng thái tạm (commitIndex, lastApplied; nextIndex[], matchIndex[] ở leader), hai RPC (RequestVote, AppendEntries) và các luật cho từng vai. Cả chương này là đọc kỹ trang đó.</p>`
     + thin(`Nguồn chính của chương là bài báo Raft bản mở rộng, không có trong thư mục sách. Mình đọc bản trên mạng; số trang ghi theo bản 18 trang của bài. Sách chỉ có tổng quan (Petrov) và cách dùng thư viện (Jeffery). Phần luận án của Ongaro (ReadIndex, đổi từng máy, PreVote) và lab MIT 6.5840 cũng không có trong thư mục.`),
   src:[["DBI",321,"Ch.14 Raft"],["DBI",322,"Ch.14 Candidate, Leader, Follower, term"],["DSGO",146,"Ch.8 Coordinate Your Services with Consensus"],["DSGO",148,"Ch.8 Log Replication, 3 hoặc 5 máy"],["DSGO",156,"Ch.8 FSM: Apply, Snapshot, Restore"]] },

 { short:"Lỗi: lệch dù cùng log", tag:"12.1 Lỗi và cách sửa", cls:"fail", title:"Cùng nhật ký mà vẫn lệch",
   scene: sceneRSMFail,
   body: failBody({
     sym:`Các bản sao có nhật ký giống hệt nhau mà giá trị khác nhau; hoặc một bản sao chứa thay đổi mà các bản khác không có.`,
     cause:`Raft chỉ hứa nhật ký giống nhau. Nếu lệnh trong nhật ký không tất định (giờ hiện tại, số ngẫu nhiên, thứ tự duyệt map), mỗi máy tính ra một kết quả. Nếu máy áp lệnh ngay khi nhận thay vì khi đã commit, một mục sau đó bị ghi đè vẫn để lại dấu vết trong máy trạng thái.`,
     fixes:[["Ghi giá trị, không ghi lời gọi", `leader tính một lần rồi ghi giá trị cụ thể vào nhật ký.`, `phải rà mọi nguồn không tất định trong máy trạng thái.`],
            ["Chỉ áp tới commitIndex", `Hình 2: khi commitIndex > lastApplied thì tăng lastApplied và áp log[lastApplied]; hashicorp/raft chỉ gọi Apply của FSM sau khi commit.`, `follower trễ một nhịp, đọc ở follower thấy giá trị cũ hơn.`]] }),
   src:[["DSGO",156,"Ch.8 Raft gọi Apply sau khi commit"],["DBI",324,"Ch.14 commit rồi mới áp vào máy trạng thái"]] },

 { short:"Bầu leader", tag:"12.2 Cơ chế", cls:"", title:"Hết giờ thì ứng cử",
   scene: sceneElect,
   body:`<p>Mỗi máy là <b>follower</b>, <b>candidate</b> hoặc <b>leader</b>; mọi máy khởi đầu là follower. Thời gian chia thành <b>term</b> đánh số tăng, mỗi term bắt đầu bằng một cuộc bầu và có tối đa một leader. Term là đồng hồ logic: mọi tin mang term, gặp term lớn hơn thì cập nhật và quay về follower, gặp term cũ hơn thì từ chối.</p>
     <p>Follower không nhận nhịp tim (AppendEntries rỗng) trong một khoảng <b>hết giờ bầu</b> thì tăng term, thành candidate, tự bầu mình và gửi RequestVote. Mỗi máy bầu tối đa một candidate mỗi term, ai hỏi trước được trước. Đủ đa số là leader; nhận AppendEntries của một leader có term ≥ mình thì quay về follower; không ai thắng thì hết giờ và bầu lại.</p>
     <p>Jeffery nêu một công dụng chỉ cần phần bầu: nhiều bản của một bộ chạy job, chỉ leader chạy job, leader chết thì Raft bầu bản khác.</p>`
     + RP(`Mục 5.1 (tr.5), 5.2 (tr.5 đến 6): hết giờ bầu chọn ngẫu nhiên trong khoảng cố định, ví dụ 150 đến 300 ms.`),
   src:[["DBI",322,"Ch.14 term, đổi term khi thấy lớn hơn"],["DBI",323,"Ch.14 Leader election, Periodic heartbeats"],["DSGO",147,"Ch.8 Leader Election, term là đồng hồ logic"],["DSGO",148,"Ch.8 chỉ dùng Raft để bầu leader"],D9(390,"Ch.9 term number, epoch",482)] },

 { short:"Lỗi: chia phiếu", tag:"12.2 Lỗi và cách sửa", cls:"fail", title:"Chia phiếu và leader lỗi thời",
   scene: sceneElectFail,
   body: failBody({
     sym:`Cụm không có leader một lúc lâu, log đầy các cuộc bầu liên tiếp; hoặc một leader cũ vẫn nhận ghi trong khi đã có leader mới.`,
     cause:`Nhiều follower hết giờ cùng lúc thì cùng ứng cử và chia phiếu; không có biện pháp thêm thì chia phiếu có thể lặp mãi. Một leader bị cô lập hay dừng lâu thì không biết term đã tăng.`,
     fixes:[["Hết giờ ngẫu nhiên", `mỗi lần chọn lại hết giờ ngẫu nhiên; một máy thường hết trước và thắng. Bài báo (mục 9.3, tr.15): chỉ thêm 5 ms ngẫu nhiên, thời gian gián đoạn trung vị còn 287 ms.`, `hết giờ dài thì phát hiện leader chết chậm.`],
            ["Term cũ bị từ chối", `máy nhận yêu cầu với term cũ thì từ chối và trả term mới; leader cũ thấy thì quay về follower.`, `leader cũ không ghi được gì nhưng vẫn có thể trả lời đọc cũ (mục 12.6).`]],
     after: RP(`Mục 5.6 (tr.10): broadcastTime ≪ electionTimeout ≪ MTBF. Gửi tới mọi máy mất khoảng 0,5 đến 20 ms, hết giờ bầu cỡ 10 đến 500 ms, máy hỏng trung bình vài tháng một lần. Jeffery hạ các hết giờ trong kiểm thử để bầu xong dưới một giây.`) }),
   src:[["DBI",325,"Ch.14 Failure Scenarios, split vote, randomized timers"],["DSGO",147,"Ch.8 vote splitting"],["DSGO",153,"Ch.8 chỉnh HeartbeatTimeout, ElectionTimeout"]] },

 { short:"Sao chép nhật ký", tag:"12.3 Cơ chế", cls:"", title:"AppendEntries và tính khớp nhật ký",
   scene: sceneRepl,
   body:`<p>Leader nối lệnh vào nhật ký, gửi <b>AppendEntries</b> song song tới mọi follower, gửi lại vô hạn nếu không có trả lời. Mục đã lên đa số là <b>commit</b>; commit một mục là commit mọi mục trước nó. Leader báo commitIndex trong các AppendEntries sau, follower áp tới đó.</p>
     <p>AppendEntries mang <b>prevLogIndex, prevLogTerm</b> của mục ngay trước các mục mới. Follower không có mục khớp thì từ chối. Nhờ đó có <b>tính khớp nhật ký</b>: hai nhật ký có mục cùng chỉ số và term thì giống hết tới đó. Petrov: lặp lại tin không phá thứ tự vì mỗi mục có chỉ số và term riêng.</p>
     <p>Leader giữ cho mỗi follower <b>nextIndex</b> (mục kế tiếp sẽ gửi, khởi đầu bằng chỉ số cuối của leader cộng 1) và <b>matchIndex</b> (mục cao nhất biết đã khớp).</p>`
     + RP(`Mục 5.3 (tr.6 đến 8), Hình 6 và 7.`),
   src:[["DBI",323,"Ch.14 Log replication, AppendEntries"],["DBI",324,"Ch.14 Hình 14-11, commit"],["DBI",325,"Ch.14 khử trùng, kiểm prev"],["DSGO",148,"Ch.8 Log Replication, commit offset"]] },

 { short:"Lỗi: log lệch", tag:"12.3 Lỗi và cách sửa", cls:"fail", title:"Nhật ký follower lệch với leader",
   scene: sceneReplFail,
   body: failBody({
     sym:`Follower thiếu mục, có mục thừa của term cũ, hoặc mất mục đã khớp sau một lần mạng đảo thứ tự.`,
     cause:`Leader sập trước khi chép xong để lại những nhật ký lệch: thiếu ở máy đã sập, thừa ở máy từng là leader rồi sập trước khi commit. Và một AppendEntries cũ đến muộn nếu được xử lý bằng cách "cắt hết rồi chép" sẽ xoá các mục mới hơn mà leader đã tính vào đa số.`,
     fixes:[["Kiểm prev, lùi nextIndex", `bị từ chối thì giảm nextIndex và gửi lại tới khi khớp. Tối ưu trong bài báo: follower trả term xung đột và chỉ số đầu của term đó để nhảy cả term một lần.`, `mỗi lần lùi một vòng mạng.`],
            ["Xoá phần xung đột, ghi đè", `mục đã có mà cùng chỉ số khác term thì xoá nó và mọi mục sau, rồi nối mục của leader. Leader không bao giờ xoá nhật ký của chính mình.`, `chỉ an toàn nhờ luật ở 12.4.`],
            ["Chỉ cắt khi thật sự xung đột", `mục chưa có thì nối, mục đã có và khớp thì giữ; AE cũ đến muộn không làm mất gì.`, `phải so từng mục.`]] }),
   src:[["DBI",325,"Ch.14 từ chối khi mục trước không khớp"],["DBI",326,"Ch.14 tìm điểm chung, bỏ mục chưa commit sau đó"]] },

 { short:"An toàn", tag:"12.4 Cơ chế", cls:"", title:"Leader mới luôn có mọi mục đã commit",
   scene: sceneSafe,
   body:`<p>Bầu và chép chưa đủ: một máy thiếu mục đã commit mà làm leader sẽ ghi đè chúng. Raft thêm <b>luật bầu</b>: người bầu từ chối nếu nhật ký của mình mới hơn của ứng viên. So mục cuối: term cuối lớn hơn là mới hơn; cùng term thì dài hơn là mới hơn. Petrov: nhờ đó follower không bao giờ phải đưa leader theo kịp, mục chỉ chảy từ leader xuống.</p>
     <p>Hình 3 liệt kê năm tính chất: an toàn bầu cử, leader chỉ nối, khớp nhật ký, <b>leader đầy đủ</b>, máy trạng thái an toàn. Lập luận cho leader đầy đủ: mục đã commit nằm ở một đa số, leader sau cần phiếu của một đa số, hai đa số có máy chung, và máy chung đó chỉ bầu cho ai có nhật ký đủ mới.</p>
     <p>Kleppmann (ấn bản 2): Raft chỉ cho máy có nhật ký ít nhất bằng đa số làm leader; còn Kafka có tuỳ chọn "unclean leader election" cho bất kỳ bản sao nào lên, đổi tính sẵn sàng lấy việc lý thuyết đồng thuận không còn áp dụng.</p>`
     + RP(`Mục 5.4.1 (tr.8), Hình 3 (tr.5), lập luận an toàn mục 5.4.3 (tr.9).`),
   src:[["DBI",323,"Ch.14 Leader Role in Raft, so mục cuối"],["DBI",326,"Ch.14 bốn bảo đảm của Raft"],D9(390,"Ch.9 hai vòng bỏ phiếu giao nhau",483),D9(390,"ấn bản 2: unclean leader election",484)] },

 { short:"Lỗi: Hình 8", tag:"12.4 Lỗi và cách sửa", cls:"fail", title:"Hình 8: mục ở đa số vẫn bị ghi đè",
   scene: sceneSafeFail,
   body: failBody({
     sym:`Một lần ghi đã báo thành công (vì mục đã ở đa số) về sau biến mất.`,
     cause:`Leader term 4 thấy mục term 2 đã ở đa số và commit nó. Nhưng một máy có mục term 3 ở cùng chỉ số vẫn có thể thắng cử (term cuối 3 lớn hơn 2) và ghi đè mục đó. Có ở đa số chưa có nghĩa là an toàn nếu mục thuộc term cũ.`,
     fixes:[["Chỉ đếm mục của term hiện tại", `leader chỉ commit theo đa số mục của term mình; mục cũ commit gián tiếp nhờ tính khớp nhật ký. Hình 2 viết đúng điều kiện này: log[N].term == currentTerm.`, `mục cũ chờ tới khi có mục mới của term này.`],
            ["No-op đầu nhiệm kỳ", `leader mới commit ngay một mục rỗng (mục 8 của bài báo), kéo các mục cũ commit theo.`, `thêm một vòng khi mới lên.`]],
     after: RP(`Mục 5.4.2 và Hình 8 (tr.8): "Raft never commits log entries from previous terms by counting replicas."`) }),
   src:[["DBI",324,"Ch.14 commit một mục là commit mọi mục trước"],["DBI",326,"Ch.14 mục đã commit không bị lùi"]] },

 { short:"Lưu bền", tag:"12.5 Cơ chế", cls:"", title:"Ghi xuống đĩa trước khi trả lời",
   scene: sceneDur,
   body:`<p>Raft giả định máy có thể sập rồi dậy. Ba thứ phải bền: <b>currentTerm</b> (không quay lại term cũ), <b>votedFor</b> (không bầu hai lần trong một term), <b>log[]</b> (không mất mục đã báo ok). Chúng phải nằm trên bộ nhớ bền trước khi máy trả lời RPC; ghi vào bộ đệm hệ điều hành chưa đủ, phải fsync.</p>
     <p>commitIndex và lastApplied là trạng thái tạm, học lại từ leader sau khi dậy; máy trạng thái dựng lại từ ảnh chụp và nhật ký.</p>
     <p>Jeffery dùng hashicorp/raft: một phiên bản Raft gồm FSM, <b>log store</b> (ông dùng lại chính nhật ký tự viết ở phần đầu sách), <b>stable store</b> là BoltDB giữ term và phiếu, snapshot store và tầng truyền. Thường khởi động một máy tự bầu mình (bootstrap), chờ nó làm leader rồi thêm các máy khác.</p>`
     + RP(`Hình 2 (tr.4), phần "Persistent state on all servers".`),
   src:[["DSGO",151,"Ch.8 Set Up Raft: FSM, log store, stable store, snapshot store, transport"],["DSGO",152,"Ch.8 stable store giữ term và phiếu"],["DSGO",154,"Ch.8 bootstrap rồi thêm máy"],["DBI",323,"Ch.14 follower báo đã lưu bền"]] },

 { short:"Lỗi: quên lời hứa", tag:"12.5 Lỗi và cách sửa", cls:"fail", title:"Sập rồi dậy, quên mất lời hứa",
   scene: sceneDurFail,
   body: failBody({
     sym:`Hai leader cùng term; hoặc một lần ghi đã báo thành công biến mất sau khi vài máy mất điện.`,
     cause:`Máy giữ votedFor trong bộ nhớ, sập, dậy và bầu lần nữa trong cùng term. Máy trả ok cho AppendEntries trước khi fsync; leader đếm ok đó vào đa số, commit, rồi máy mất điện và mất mục.`,
     fixes:[["Lưu term và phiếu trước", `ghi currentTerm, votedFor xuống đĩa rồi mới trả lời đồng ý.`, `thêm một fsync mỗi lần bầu.`],
            ["fsync trước khi trả ok, gộp nhiều mục", `luôn fsync nhật ký trước khi trả lời; gộp nhiều mục vào một lần ghi và một lần fsync.`, `gom mục thêm chút độ trễ.`]] }),
   src:[["DSGO",152,"Ch.8 BoltDB stable store"],["DBI",323,"Ch.14 xác nhận nghĩa là đã lưu bền"]] },

 { short:"Khách và đọc", tag:"12.6 Cơ chế", cls:"", title:"Khách gửi lệnh và đọc đúng",
   scene: sceneCli,
   body:`<p>Khách gửi mọi yêu cầu tới leader; máy khác từ chối và chỉ chỗ leader. Raft muốn <b>tuyến tính</b>: mỗi thao tác như xảy ra tức thời một lần, giữa lúc gửi và lúc nhận trả lời.</p>
     <p>Để mỗi lệnh chạy <b>đúng một lần</b> dù khách gửi lại, khách gán số thứ tự duy nhất cho mỗi lệnh; máy trạng thái nhớ số mới nhất đã chạy và câu trả lời của từng khách. Petrov: Raft không bao giờ báo mục chưa commit là đã commit, nhưng có thể báo mục đã commit là còn đang chạy; khách gửi lại tới khi được, và bảng số thứ tự làm việc đó an toàn.</p>
     <p>Đọc không cần ghi vào nhật ký nhưng phải chắc leader còn là leader và biết commitIndex mới nhất: leader commit no-op đầu term, ghi lại commitIndex làm mốc, trao đổi nhịp tim với đa số, chờ áp tới mốc rồi trả lời. Luận án của Ongaro gọi là ReadIndex. Kleppmann: đọc tuyến tính trong etcd làm như vậy. Jeffery thì cho đọc thẳng nhật ký cục bộ và ghi rõ đó là nhất quán lỏng.</p>`
     + RP(`Mục 8 (tr.13).`),
   src:[["DBI",325,"Ch.14 mục đã commit có thể còn bị thấy là đang chạy"],["DSGO",155,"Ch.8 Read: nhất quán lỏng không qua Raft"],D9(391,"ấn bản 2: đọc tuyến tính phải qua đa số, như etcd",484)] },

 { short:"Lỗi: đọc cũ", tag:"12.6 Lỗi và cách sửa", cls:"fail", title:"Chạy hai lần, đọc dữ liệu cũ",
   scene: sceneCliFail,
   body: failBody({
     sym:`Số dư bị cộng hai lần sau một lần mạng chập; một lần đọc trả giá trị cũ dù lần ghi mới đã báo xong.`,
     cause:`Raft coi lệnh gửi lại là lệnh mới. Và leader cũ ở phía thiểu số không biết mình bị thay; đọc không đụng nhật ký nên không cần đa số, lỗi đi qua lặng lẽ.`,
     fixes:[["Bảng số thứ tự theo khách", `máy trạng thái giữ số lớn nhất đã chạy và câu trả lời cho mỗi khách; bảng nằm trong máy trạng thái nên được sao chép và chụp ảnh.`, `phải dọn bảng cho khách đã đi.`],
            ["Hỏi đa số trước khi trả lời đọc", `nhịp tim tới đa số trước mỗi lần đọc (hoặc mỗi lô đọc).`, `một vòng mạng mỗi lần đọc.`],
            ["Hợp đồng thuê", `đọc tại chỗ khi chắc chưa ai thay mình trong thời hạn thuê; LeaderLeaseTimeout của hashicorp/raft không phải thứ này: nó chỉ khiến leader mất đa số tự rời ghế; muốn kiểm trước khi đọc thì gọi VerifyLeader.`, `bài báo: an toàn lúc đó dựa vào thời gian.`]] }),
   src:[["DSGO",153,"Ch.8 LeaderLeaseTimeout"],D9(391,"Ch.9 Limitations of consensus",485)] },

 { short:"Ảnh chụp", tag:"12.7 Cơ chế", cls:"", title:"Chụp trạng thái, cắt nhật ký",
   scene: sceneSnap,
   body:`<p>Nhật ký không thể dài mãi. Mỗi máy tự chụp ảnh máy trạng thái (phần đã commit) kèm chỉ số và term cuối được gồm, và cấu hình mới nhất; rồi bỏ phần nhật ký đó. Follower tụt quá xa (hay máy mới) nhận cả ảnh qua RPC <b>InstallSnapshot</b>.</p>
     <p>Jeffery: Snapshot() trả về trạng thái tại một thời điểm, Restore() dựng lại FSM từ ảnh. hashicorp/raft kiểm mỗi SnapshotInterval (mặc định 2 phút) và chụp khi đã có SnapshotThreshold mục mới (mặc định 8192). Ảnh có thể để trên S3 để máy mới tự tải thay vì kéo hết từ leader. Petrov: Multi-Paxos cũng làm vậy; ảnh và nhật ký phải khớp nhau, thay ảnh và cắt nhật ký phải nguyên tử.</p>`
     + RP(`Mục 7 (tr.11 đến 12), Hình 12 và 13.`),
   src:[["DSGO",152,"Ch.8 snapshot store, khôi phục máy mới"],["DSGO",156,"Ch.8 Snapshot(), Restore()"],["DSGO",157,"Ch.8 SnapshotInterval, SnapshotThreshold"],["DBI",313,"Ch.14 ảnh và nhật ký nhất quán, cắt nguyên tử"]] },

 { short:"Lỗi: chụp vụng", tag:"12.7 Lỗi và cách sửa", cls:"fail", title:"Chụp ảnh làm đứng hệ và mất dữ liệu",
   scene: sceneSnapFail,
   body: failBody({
     sym:`Độ trễ ghi vọt lên vài giây theo chu kỳ; hoặc máy dậy sau sập thì trạng thái hỏng.`,
     cause:`Khoá máy trạng thái trong lúc ghi ảnh vài GB làm mọi lần ghi đứng chờ. Cắt nhật ký trước khi ảnh bền, rồi sập giữa chừng, thì mất cả hai.`,
     fixes:[["Sao chép khi ghi", `bài báo: dùng copy-on-write, như fork trên Linux, để vẫn nhận ghi trong lúc chụp.`, `tốn bộ nhớ cho trang bị sửa.`],
            ["Ảnh bền xong mới cắt", `ghi tệp tạm, fsync, đổi tên nguyên tử; rồi mới cắt nhật ký.`, `cần thêm chỗ trên đĩa trong lúc chụp.`]] }),
   src:[["DBI",313,"Ch.14 thay ảnh nguyên tử với cắt nhật ký"],["DSGO",157,"Ch.8 Persist, Release"]] },

 { short:"Đổi thành viên", tag:"12.8 Cơ chế", cls:"", title:"Đổi cụm khi cụm đang chạy",
   scene: sceneMem,
   body:`<p>Không thể đổi cấu hình trên mọi máy cùng lúc. Bài báo dùng <b>đồng thuận chung</b>: cụm đi qua cấu hình C cũ,mới, trong đó bầu và commit cần đa số riêng của cả hai. Cấu hình là mục nhật ký đặc biệt, có hiệu lực ngay khi nối. C cũ,mới commit rồi mới nối C mới.</p>
     <p>Ba chi tiết: máy mới vào như thành viên không bỏ phiếu để đuổi kịp trước; leader không có trong C mới quay về follower sau khi commit C mới; máy bị bỏ ra có thể làm rối bầu cử (mục 12.9).</p>
     <p>Luận án của Ongaro đơn giản hơn: chỉ thêm hoặc bớt một máy mỗi lần, vì đa số của N và N + 1 luôn giao nhau. Jeffery: hashicorp/raft cho thêm máy bằng <code>AddVoter</code>, bỏ máy bằng <code>RemoveServer</code>; bỏ leader thì có cuộc bầu mới.</p>`
     + RP(`Mục 6 (tr.10 đến 11), Hình 10 và 11.`)
     + thin(`Cách đổi từng máy một và lỗi đi kèm (sửa bằng cách bắt leader commit một mục của term mình trước) nằm trong luận án của Ongaro, không có trong thư mục; Kleppmann ấn bản 2 chỉ nhắc rằng có các mở rộng tái cấu hình.`),
   src:[["DSGO",164,"Ch.8 Join: AddVoter; Leave: RemoveServer"],["DSGO",154,"Ch.8 bootstrap một máy rồi thêm máy"],D9(391,"Ch.9 thành viên động khó hơn",484)] },

 { short:"Lỗi: hai đa số", tag:"12.8 Lỗi và cách sửa", cls:"fail", title:"Hai đa số cùng một lúc",
   scene: sceneMemFail,
   body: failBody({
     sym:`Hai leader cùng term trong lúc thêm máy; hoặc thêm máy làm cụm ngừng commit một lúc.`,
     cause:`Đổi thẳng từ ba lên năm máy: máy chưa đổi tính đa số trên ba, máy đã đổi tính trên năm, hai đa số rời nhau. Và máy mới với nhật ký rỗng được tính vào đa số ngay.`,
     fixes:[["Đồng thuận chung", `đi qua C cũ,mới, quyết định cần đa số của cả hai cấu hình.`, `phức tạp, hai bước commit.`],
            ["Thêm bớt từng máy", `mỗi lần một máy, chờ commit rồi mới đổi tiếp.`, `nhiều bước khi thay nhiều máy.`],
            ["Vào dạng không bỏ phiếu", `máy mới nhận nhật ký mà không tính vào đa số tới khi đuổi kịp.`, `thêm một trạng thái phải quản lý.`]] }),
   src:[["DSGO",164,"Ch.8 AddVoter từng máy"]] },

 { short:"Sống", tag:"12.9 Cơ chế", cls:"", title:"An toàn rồi, còn phải chạy được",
   scene: sceneLive,
   body:`<p>Raft gốc luôn an toàn, nhưng chỉ sống khi mạng đủ tốt. Kleppmann: nếu chỉ một liên kết chập chờn, Raft có thể rơi vào cảnh quyền leader nhảy qua lại hoặc leader liên tục bị buộc thôi, hệ không tiến được.</p>
     <p>Ba cơ chế. <b>PreVote</b>: trước khi tăng term thật, hỏi thử xem có được bầu không; máy đang nghe leader thì trả lời không. <b>CheckQuorum</b>: leader không nghe được đa số trong một khoảng hết giờ bầu thì tự thôi. <b>Bỏ qua RequestVote</b> nếu vừa nghe leader trong khoảng hết giờ bầu tối thiểu: bài báo đặt luật này cho máy bị bỏ ra khỏi cụm.</p>`
     + thin(`PreVote và CheckQuorum mô tả chi tiết trong luận án của Ongaro (mục 9.6), không có trong thư mục; etcd có cả hai tuỳ chọn. Sự cố Cloudflare lấy từ bài phân tích của Cloudflare (blog, 27/11/2020).`),
   src:[D9(391,"Ch.9 Raft có trường hợp biên khó chịu",485),["DBI",325,"Ch.14 hết giờ ngẫu nhiên giảm chia phiếu"]] },

 { short:"Lỗi: bầu mãi", tag:"12.9 Lỗi và cách sửa", cls:"fail", title:"Một đường mạng hỏng, cả cụm bầu mãi",
   scene: sceneLiveFail,
   body: failBody({
     sym:`Leader liên tục bị hạ, cụm không ghi được dù đa số máy vẫn khoẻ và nối được với nhau.`,
     cause:`Một máy bị cô lập tăng term liên tục; khi nối lại, term lớn của nó buộc leader thôi dù nó không thể thắng. Ngày 2/11/2020, một switch hỏng một phần làm nút 1 của cụm etcd ba nút không tới được leader nhưng vẫn tới được nút 2; nút 1 ứng cử liên tục, cụm chỉ đọc tới khi switch tự hồi khoảng 6 phút sau.`,
     fixes:[["PreVote", `chỉ tăng term khi bầu thử đạt đa số.`, `thêm một vòng trước mỗi cuộc bầu thật.`],
            ["Bỏ qua RequestVote khi còn leader, thêm CheckQuorum", `máy vừa nghe leader không bầu cho ai; leader mất đa số thì tự thôi.`, `máy bị cắt một phần đứng ngoài, không tự đứng ra được.`]] }),
   src:[D9(391,"Ch.9 một liên kết chập chờn làm leader nhảy qua lại",485)] },

 { short:"Hiệu năng", tag:"12.10 Cơ chế", cls:"", title:"Nhanh hơn mà không bớt an toàn",
   scene: scenePerf,
   body:`<p>Mỗi lệnh cần một vòng tới đa số và một fsync. Ba kỹ thuật giữ nguyên luật an toàn: <b>gộp lô</b> nhiều mục vào một AppendEntries và một fsync; <b>nối đuôi</b>, gửi lô sau không chờ lô trước (Petrov: gửi song song như một tối ưu hiệu năng); <b>đọc ở follower</b>: follower hỏi leader mốc đọc, áp tới đó rồi tự trả lời.</p>
     <p>Kleppmann nhắc giới hạn gốc: mọi thao tác phải tới một đa số, nên thêm máy không tăng thông lượng ghi, mỗi máy thêm còn làm chậm. Hướng mở rộng thật là chia dữ liệu: CockroachDB có MultiRaft, mỗi vùng khoá một nhóm Raft (Jeffery).</p>`
     + thin(`Không sách nào trong thư mục đi sâu phần này. Ghi đĩa song song với gửi và đọc ở follower theo luận án của Ongaro (Ch.10 và mục 6.4), không có trong thư mục.`),
   src:[["DBI",325,"Ch.14 gửi nhiều tin song song"],["DSGO",148,"Ch.8 MultiRaft"],D9(391,"ấn bản 2: thêm máy không tăng thông lượng",485)] },

 { short:"Lỗi: chờ từng bước", tag:"12.10 Lỗi và cách sửa", cls:"fail", title:"Raft chậm vì chờ từng bước",
   scene: scenePerfFail,
   body: failBody({
     sym:`Thông lượng thấp trong khi CPU, đĩa và mạng gần như rảnh.`,
     cause:`Cài đúng từng dòng của Hình 2 theo kiểu gửi một mục, chờ trả lời, rồi gửi tiếp: mỗi mục tốn trọn một vòng mạng và một fsync. Và cả hệ dồn qua một leader.`,
     fixes:[["Gộp lô và nối đuôi", `nhiều mục mỗi RPC, gửi lô sau không chờ.`, `lô to thì độ trễ đuôi tăng.`],
            ["Ghi đĩa song song với gửi", `leader gửi AppendEntries trong lúc ghi đĩa của nó; chỉ tính mình vào đa số khi đĩa xong.`, `mã phức tạp hơn.`],
            ["Nhiều nhóm Raft", `chia khoá thành vùng, mỗi vùng một nhóm, leader rải trên nhiều máy.`, `giao dịch nhiều vùng cần commit nguyên tử.`]] }),
   src:[["DSGO",148,"Ch.8 MultiRaft của CockroachDB"],["DBI",315,"Ch.14 chia phân vùng để bớt tải leader"]] },

 { short:"Kiểm thử Raft", tag:"12.11 Cơ chế", cls:"", title:"Mạng giả, hỗn loạn và kiểm tuyến tính",
   scene: sceneTest,
   body:`<p>Lỗi Raft sống trong các thứ tự sự kiện hiếm. Cách của khoá MIT 6.5840: mọi RPC đi qua một <b>mạng giả</b> làm rơi, trễ, đảo thứ tự hay chia cụm theo xác suất; một bộ kiểm thử <b>hỗn loạn</b> giết máy, khởi động lại, chia và nối mạng trong khi khách ghi liên tục; sau mỗi bước kiểm <b>bất biến</b> (mỗi term tối đa một leader, mục đã commit không đổi); cuối cùng kiểm <b>tuyến tính</b> cả lịch sử bằng công cụ như Porcupine.</p>
     <p>Kleppmann (ấn bản 2) đặt các kỹ thuật này cạnh nhau: kiểm mô hình bằng ngôn ngữ đặc tả như TLA+; tiêm lỗi (Jepsen, Chaos Monkey của Netflix); và kiểm thử mô phỏng tất định, thay mạng, I/O và đồng hồ bằng đồ giả để mọi lần trượt chạy lại được (FoundationDB, TigerBeetle).</p>`
     + thin(`Phần mạng giả và bộ kiểm thử theo lab Raft của MIT 6.5840 và khung kiểm thử trong dự án Ouroboros (nhánh khung-go-ouroboros); không có trong sách. Phần kỹ thuật kiểm thử theo Kleppmann ấn bản 2, bản Việt tr.428 đến 431, không có ở ấn bản 1.`),
   src:[["DDIA",29,"Ch.1 cố ý gây lỗi, Chaos Monkey",{vi:61,viLabel:"Ch.2"}],["DBI",326,"Ch.14 Raft dùng trong CockroachDB, etcd, Consul"]] },

 { short:"Lỗi: test ảo", tag:"12.11 Lỗi và cách sửa", cls:"fail", title:"Qua bài kiểm thử mà vẫn sai",
   scene: sceneTestFail,
   body: failBody({
     sym:`Bộ kiểm thử xanh trên máy mình, thỉnh thoảng đỏ trên CI, chạy lại thì xanh.`,
     cause:`Mạng tốt hiếm khi tạo ra thứ tự sự kiện gây lỗi. Khi lỗi lộ ra, lập lịch luồng và thời gian thật khác đi ở lần chạy sau nên không tái hiện được.`,
     fixes:[["Chạy nhiều lần trên mạng xấu", `luôn bật mất tin, trễ, chia mạng; chạy hàng chục tới hàng trăm seed.`, `tốn thời gian chạy.`],
            ["Mô phỏng tất định", `mọi nguồn không tất định đi qua lớp giả do seed điều khiển; lần trượt chạy lại y hệt.`, `phải thiết kế mã cho điều đó từ đầu.`],
            ["Kiểm bất biến và mô hình", `kiểm bất biến sau mỗi bước; kiểm mô hình đặc tả bằng TLA+ (bài báo Raft có đặc tả khoảng 400 dòng).`, `mô hình có thể lệch khỏi code.`]] }),
   src:[["DDIA",29,"Ch.1 tiêm lỗi có chủ ý",{vi:61,viLabel:"Ch.2"}]] },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 12",
   html: quizHTML,
   body:`<p>Mười hai câu chốt lại chương, mỗi câu gắn với một lỗi đã gặp. Chọn đáp án để xem giải thích và chỗ đọc.</p>`
     + lab(`Làm lab Raft của MIT 6.5840 (3A bầu leader, 3B sao chép nhật ký, 3C lưu bền, 3D ảnh chụp). Chạy mỗi phần ít nhất 50 lần với <code>-race</code>; mọi lần trượt ghi lại seed và nhật ký sự kiện.`)
     + lab(`Tái hiện Hình 8: viết một bài kiểm thử ép đúng chuỗi sập và bầu của Hình 8, chạy với luật commit sai (đếm mục term cũ) để thấy mục bị ghi đè, rồi sửa luật và chạy lại.`)
     + lab(`Dựng cụm etcd ba nút bằng Docker, dùng <code>tc</code> hoặc <code>iptables</code> cắt đúng một liên kết như sự cố Cloudflare; quan sát term và leader khi tắt và bật <code>--pre-vote</code>.`)
     + note("tip", `<b>Chương sau.</b> Chương 13 dựng một dịch vụ khoá giá trị nhân bản hoàn chỉnh trên Raft: máy trạng thái, khử trùng khách, đọc tuyến tính, ảnh chụp và chia shard.`),
   src:[["DBI",321,"Ch.14 Raft"],["DSGO",146,"Ch.8 Coordinate Your Services with Consensus"],D9(389,"Ch.9 Raft trong các thuật toán đồng thuận",483)] },
];
const LEARN = [["Máy trạng thái", 1], ["Bầu leader", 3], ["Sao chép nhật ký", 5], ["An toàn", 7], ["Lưu bền", 9], ["Khách và đọc", 11], ["Ảnh chụp", 13], ["Đổi thành viên", 15], ["Sống", 17], ["Hiệu năng", 19], ["Kiểm thử", 21]];

/* =====================================================================
   13.1 Nhật ký commit
   ===================================================================== */
const LOGU = {C:[250, 150, "nhật ký", 34], W:[90, 60, "WAL", 26], R:[410, 60, "Raft", 26], J:[90, 250, "ext journal", 28], X:[410, 250, "Redux", 26]};
const sceneLog = () => {
  const si = V3("grid", {rows:["index", "store"], cols:["#0", "#1", "#2"], X0:170, cw:92, ch:34, gy:14, Y0:140, size:13});
  const seg = V3("chart", {x:[0, 10], y:[0, 10], xl:"base offset →", yl:"↑ cỡ đoạn", xt:[[2, "0"], [5, "16"], [8, "32"]], yt:[]});
  const uses = V3("graph", {nodes: LOGU, edges:[["C", "W"], ["C", "R"], ["C", "J"], ["C", "X"]], directed: false});
  return mix3({
    idleTitle:"Nhật ký: chỉ ghi thêm, đánh số", tick: 3000,
    idle:"Jeffery: nhật ký là công cụ quan trọng nhất khi xây dịch vụ phân tán. Một dãy bản ghi chỉ ghi thêm, mỗi bản ghi một offset tăng dần.",
    acts:[
      {t:"Store giữ dữ liệu, index giữ vị trí", view: si, beats:[
        {c:{"1,0":["m0", "accent"], "1,1":["m1", "accent"], "1,2":["m2", "accent"]},
         cap:`<b>Store</b> là tệp nối thêm các bản ghi, mỗi bản ghi có độ dài đứng trước để biết đọc bao nhiêu byte.`},
        {c:{"0,0":["0→0", "violet"], "0,1":["1→19", "violet"], "0,2":["2→41", "violet"]}, cp:1,
         cap:`<b>Index</b> ánh xạ offset sang vị trí trong store, mỗi mục cỡ cố định 12 byte (offset 4 byte, vị trí 8 byte), được ánh xạ vào bộ nhớ (mmap) nên tra rất nhanh.`}]},
      {t:"Đầy thì mở đoạn mới", view: seg, beats:[
        {hl:{m:[8, "cỡ tối đa", "amber"]}, bar:{a:[2, 8, "accent", "", 50], b:[5, 8, "accent", "", 50]},
         cap:`Đĩa không vô hạn nên nhật ký chia thành các <b>đoạn</b> (segment), mỗi đoạn một cặp store và index, đặt tên theo offset đầu (base offset).`},
        {bar:{c:[8, 3, "green", "đang ghi", 50]},
         cap:`Chỉ đoạn <b>đang hoạt động</b> nhận ghi. Đầy thì tạo đoạn mới làm đoạn hoạt động. Đoạn cũ chỉ đọc, và có thể xoá ở nền khi không cần nữa.`}]},
      {t:"Cùng một ý tưởng ở khắp nơi", view: uses, beats:[
        {n:{W:{tone:"accent"}, J:{tone:"accent"}},
         cap:`Hệ tệp ext ghi thay đổi về metadata vào journal trước rồi mới áp (mặc định không ghi nội dung tệp vào journal); PostgreSQL ghi WAL rồi mới áp vào tệp dữ liệu, và chép WAL qua mạng để sao chép.`},
        {n:{R:{tone:"green"}, X:{tone:"green"}},
         cap:`Raft đưa nhật ký vào máy trạng thái của mỗi nút; Redux ghi thay đổi rồi áp bằng hàm thuần. Cùng một công cụ: lưu, chia sẻ và xử lý dữ liệu có thứ tự.`}]},
    ]});
};

const sceneLogFail = () => {
  const gap = V3("grid", {rows:["index"], cols:["#0", "#1", "cuối tệp"], X0:180, cw:88, ch:34, gy:14, Y0:160, size:13});
  const disk = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ đĩa dùng", xt:[], yt:[]});
  const idx = V3("chart", {x:[0, 10], y:[0, 14], xl:"", yl:"↑ byte mỗi mục index", xt:[[2.5, "8 byte"], [7.5, "4 byte"]], yt:[]});
  return mix3({
    idleTitle:"Tắt đột ngột, đĩa đầy, index phình", tick: 3100,
    idle:"Ba chỗ hỏng thường gặp khi tự viết nhật ký: dậy không tìm được bản ghi cuối, đĩa đầy vì nhật ký dài mãi, và index tốn chỗ khi có hàng tỷ bản ghi.",
    acts:[
      {fail:true, t:"Lỗi 1 · tắt đột ngột, index hở cuối", view: gap, beats:[
        {c:{"0,0":["0→0", "accent"], "0,1":["1→19", "accent"], "0,2":["000…", "amber"]},
         cap:`Tệp index được nới ra cỡ tối đa trước khi mmap (sau khi map không nới được nữa). Mục cuối không còn nằm ở cuối tệp.`},
        {c:{"0,2":["000…", "red"]}, cp:1,
         cap:`Dậy, dịch vụ tìm offset kế tiếp bằng cách đọc 12 byte cuối của index, và gặp toàn số 0. Jeffery: khoảng trống này làm dịch vụ không khởi động lại đúng.`}]},
      {fix:true, t:"Cách 1 · tắt êm, cắt index vừa khít", view: gap, beats:[
        {c:{"0,0":["0→0", "accent"], "0,1":["1→19", "green"], "0,2":["", ""]},
         cap:`Khi đóng: đồng bộ vùng mmap xuống tệp, flush tệp xuống bộ nhớ bền, rồi cắt tệp về đúng lượng dữ liệu. Mục cuối lại nằm ở cuối.`},
        {c:{}, cp:1,
         cap:`Cái giá: chỉ cứu được lần tắt êm. Máy mất điện vẫn để lại khoảng trống, nên khi dậy cần thêm cách dò mục cuối hợp lệ (ví dụ đọc tuần tự store rồi dựng lại index).`}]},
      {fail:true, t:"Lỗi 2 · nhật ký dài mãi, đĩa đầy", view: disk, beats:[
        {hl:{f:[9, "đĩa đầy", "red"]}, ln:{a:[[[0, 1], [5, 5], [9, 9]], "red", "", "", 1]},
         cap:`Ghi thêm mãi mà không xoá gì thì đến lúc hết đĩa, và dịch vụ ngừng nhận ghi.`}]},
      {fix:true, t:"Cách 2 · xoá cả đoạn cũ", view: disk, beats:[
        {hl:{f:[9, "đĩa đầy", "red"]}, ln:{a:[[[0, 1], [3, 4], [3.01, 2], [6, 5], [6.01, 3], [10, 6]], "green", "", "", 1]},
         cap:`Truncate(lowest) xoá mọi đoạn có offset cao nhất nhỏ hơn mốc đã xử lý hoặc đã lưu trữ. Xoá theo đoạn nên chỉ là xoá tệp. Cái giá: phải biết chắc bản ghi đã được dùng hay đã chụp ảnh (Raft, Chương 12).`}]},
      {fail:true, t:"Lỗi 3 · index tốn chỗ", view: idx, beats:[
        {bar:{a:[2.5, 12, "red", "8 + 8", 60]},
         cap:`Lưu offset tuyệt đối 8 byte. Jeffery: 4 byte nghe chẳng bao nhiêu, cho tới khi nhân với số bản ghi; LinkedIn ghi hàng nghìn tỷ bản ghi mỗi ngày.`}]},
      {fix:true, t:"Cách 3 · offset tương đối trong đoạn", view: idx, beats:[
        {bar:{a:[2.5, 12, "accent", "8 + 8", 60], b:[7.5, 8, "green", "4 + 8", 60]},
         cap:`Index lưu offset tương đối với base offset của đoạn, đủ trong 4 byte (uint32); offset thật bằng base cộng tương đối. Cái giá: đoạn không được quá 2³² bản ghi.`}]},
    ]});
};

/* =====================================================================
   13.2 Máy trạng thái sao chép thật
   ===================================================================== */
const WRP = {K:[70, 240, "khách", 26], R:[230, 240, "Raft", 30], F:[400, 240, "FSM", 26], S:[400, 70, "store", 28], P:[150, 70, "bản sao", 28]};
const sceneWrap = () => {
  const layers = V3("graph", {nodes: WRP, edges:[["K", "R"], ["R", "P"], ["R", "F"], ["F", "S"]], directed: true});
  const flow = V3("seq", {lanes:[["Khách"], ["Raft"], ["Store"]], T:10, X0:96, gap:92});
  const enc = V3("grid", {rows:["byte đầu", "phần còn lại"], cols:["chứa gì"], X0:230, cw:150, ch:34, gy:14, Y0:150, size:13});
  return mix3({
    idleTitle:"Bọc kho lưu trữ sau nhật ký Raft", tick: 3000,
    idle:"Ghi chú kiến trúc Ouroboros: lớp phân tán không viết lại kho lưu trữ, nó bọc bên ngoài. Mọi lần ghi đi qua nhật ký Raft rồi mới áp vào kho; kho không biết mình được nhân bản.",
    acts:[
      {t:"Ba tầng, mỗi tầng một việc", view: layers, beats:[
        {pk:[["K", "R", "", "accent", 0], ["R", "P", "", "accent", 1]],
         cap:`Khách gửi lệnh vào Raft. Raft chép lệnh tới các bản sao và chờ đa số.`},
        {pk:[["R", "F", "", "green", 0], ["F", "S", "", "green", 1]], n:{S:{tone:"green"}},
         cap:`Commit xong, Raft gọi <code>Apply</code> của FSM; FSM giải mã lệnh và gọi kho lưu trữ. Kho chỉ thấy các lời gọi Put, Get bình thường.`}]},
      {t:"Một lần ghi đi hết đường", view: flow, beats:[
        {msg:[[0, 1.8, 1, 2.6, "Append", "accent"]], ev:[[1, 3.4, "chép tới đa số", "violet", 1, 0]],
         cap:`Jeffery: Append() không ghi thẳng vào nhật ký cục bộ mà gọi <code>raft.Apply</code>, chờ tối đa một khoảng hết giờ.`},
        {msg:[[1, 4.4, 2, 5.2, "fsm.Apply", "green"], [1, 6.6, 0, 7.4, "offset 42", "green"]],
         cap:`Đã commit thì FSM ghi vào kho và trả offset; kết quả của Apply đi ngược về khách qua future của Raft.`}]},
      {t:"Lệnh mã hoá thành byte", view: enc, beats:[
        {c:{"0,0":["loại lệnh", "violet"]},
         cap:`Raft chỉ chép mảng byte, không hiểu nội dung. Byte đầu là loại lệnh (Jeffery mới có AppendRequestType nhưng viết để thêm loại khác dễ dàng).`},
        {c:{"1,0":["protobuf", "accent"]}, cp:1,
         cap:`Phần sau là yêu cầu đã mã hoá. FSM đọc byte đầu để chọn hàm xử lý. Thêm loại lệnh là thêm một nhánh, không đụng Raft.`}]},
    ]});
};

const sceneWrapFail = () => {
  const bypass = V3("grid", {rows:["S1", "S2", "S3"], cols:["qua Raft", "ghi tắt"], X0:200, cw:100, ch:34, gy:10, Y0:130, size:13});
  const cyc = V3("graph", {nodes:{A:[110, 200, "máy A", 30], B:[390, 200, "máy B", 30], M:[250, 60, "bản ghi m", 30]}, edges:[["A", "B"], ["M", "A"]], directed: true});
  const lead = V3("graph", {nodes:{A:[110, 200, "follower", 30], B:[390, 200, "follower", 30], L:[250, 60, "leader", 32]}, edges:[["L", "A"], ["L", "B"]], directed: true});
  return mix3({
    idleTitle:"Đường tắt và nhân bản vòng tròn", tick: 3100,
    idle:"Hai cách hỏng khi gắn nhân bản vào một kho có sẵn: một lối ghi đi vòng qua Raft, và để các máy tự chép lẫn nhau khi chưa có leader.",
    acts:[
      {fail:true, t:"Lỗi 1 · một lối ghi đi tắt", view: bypass, beats:[
        {c:{"0,0":["x = 1", "accent"], "1,0":["x = 1", "accent"], "2,0":["x = 1", "accent"]},
         cap:`Mọi lệnh ghi đi qua Raft, ba bản giống nhau.`},
        {c:{"0,1":["y = 5", "red"]}, cp:1,
         cap:`Một đoạn mã quản trị (dọn dẹp, nhập dữ liệu) gọi thẳng kho trên S1. Không có trong nhật ký nên không bản nào khác có, và ảnh chụp của S1 khác S2.`}]},
      {fix:true, t:"Cách 1 · mọi lần ghi qua raft.Apply", view: bypass, beats:[
        {c:{"0,0":["x = 1", "accent"], "1,0":["x = 1", "accent"], "2,0":["x = 1", "accent"], "0,1":["", ""]},
         cap:`Kho chỉ có một cửa ghi: FSM. Lệnh quản trị cũng thành một loại lệnh trong nhật ký.`},
        {c:{"0,1":["y = 5", "green"], "1,1":["y = 5", "green"], "2,1":["y = 5", "green"]}, cp:1,
         cap:`Mọi bản áp cùng lệnh. Cái giá: mọi ghi chịu độ trễ của đồng thuận, kể cả việc vặt.`}]},
      {fail:true, t:"Lỗi 2 · hai máy chép lẫn nhau mãi", view: cyc, beats:[
        {pk:[["M", "A", "", "accent", 0], ["A", "B", "", "accent", 1]],
         cap:`Jeffery cố ý làm sai ở Chương 7: khi phát hiện nhau, mỗi máy kéo dữ liệu của máy kia về. A có m, B chép m.`},
        {pk:[["B", "A", "", "red", 0]], tg:[["A", "m, m, m…", "red", 0]],
         cap:`A lại kéo bản m của B về như bản ghi mới, cứ thế vòng tròn: chỉ ghi một bản ghi mà đọc ra vô số bản.`}]},
      {fix:true, t:"Cách 2 · một leader, chép một chiều", view: lead, beats:[
        {pk:[["L", "A", "", "green", 0], ["L", "B", "", "green", 0]], n:{L:{tone:"green"}},
         cap:`Chương 8 sửa bằng Raft: chỉ leader nhận ghi, follower chỉ chép từ leader. Cái giá: mọi ghi qua một máy, và cần bầu lại khi leader chết.`}]},
    ]});
};

/* =====================================================================
   13.3 Khám phá dịch vụ và nhân bản nhật ký
   ===================================================================== */
const sceneDisc = () => {
  const gos = V3("graph", {nodes:{A:[90, 80, "A", 26], B:[250, 50, "B", 26], C:[410, 80, "C", 26], D:[160, 250, "D", 26], N:[360, 250, "mới", 28]}, edges:[["A", "B"], ["B", "C"], ["A", "D"], ["C", "N"], ["D", "N"]], directed: false});
  const join = V3("seq", {lanes:[["Serf"], ["Máy cũ"], ["Máy mới"]], T:10, X0:96, gap:92});
  const reg = V3("grid", {rows:["proglog-0", "proglog-1", "proglog-2"], cols:["địa chỉ", "trạng thái"], X0:200, cw:100, ch:34, gy:10, Y0:130, size:13});
  return mix3({
    idleTitle:"Máy tự tìm thấy nhau", tick: 3000,
    idle:"Khám phá dịch vụ: giữ một danh sách cập nhật các máy, địa chỉ và sức khoẻ của chúng. Jeffery nhúng nó vào chính dịch vụ bằng thư viện Serf thay vì chạy một cụm riêng.",
    acts:[
      {t:"Tin lan như bệnh dịch", view: gos, beats:[
        {pk:[["N", "C", "", "accent", 0]], n:{N:{tone:"accent"}},
         cap:`Máy mới tham gia bằng cách liên lạc với một máy đã có (địa chỉ cấu hình sẵn). Serf không có sổ đăng ký trung tâm như ZooKeeper hay Consul.`},
        {pk:[["C", "B", "", "green", 0], ["B", "A", "", "green", 1]], n:{A:{tone:"green"}, B:{tone:"green"}, C:{tone:"green"}},
         cap:`Tin về thành viên lan qua giao thức gossip, như Jeffery ví: một con zombie lây cho cả đàn. Serf cũng dò lỗi và báo khi máy rời hay chết.`}]},
      {t:"Sự kiện tham gia kích hoạt nhân bản", view: join, beats:[
        {msg:[[0, 1.8, 1, 2.6, "Join(mới)", "violet"]],
         cap:`Máy cũ nhận sự kiện từ Serf và gọi hàm Join của bộ xử lý.`},
        {msg:[[1, 3.6, 2, 4.4, "Consume", "accent"], [2, 5.6, 1, 6.4, "bản ghi", "green"]],
         cap:`Ở Chương 7, bộ nhân bản kết nối tới máy mới và chạy vòng lặp kéo (pull): đọc bản ghi từ máy kia, ghi vào nhật ký mình. Jeffery: khám phá đơn lẻ vô dụng, giá trị là các sự kiện nó kích hoạt.`}]},
      {t:"Mỗi máy biết ai đang ở đâu", view: reg, beats:[
        {c:{"0,0":[":8400", "accent"], "1,0":[":8400", "accent"], "2,0":[":8400", "accent"], "0,1":["sống", "green"], "1,1":["sống", "green"]},
         cap:`Danh sách thành viên: tên, địa chỉ RPC (gửi kèm dưới dạng tag), trạng thái.`},
        {c:{"2,1":["rời", "amber"]}, cp:1,
         cap:`Máy rời cụm thì Serf phát sự kiện rời, bộ xử lý gọi Leave để ngừng nhân bản từ máy đó (về sau là RemoveServer của Raft).`}]},
    ]});
};

const sceneDiscFail = () => {
  const lb = V3("graph", {nodes:{K:[250, 260, "khách", 26], L:[250, 140, "bộ cân bằng", 34], A:[100, 40, "S1", 24], B:[250, 30, "S2", 24], C:[400, 40, "S3", 24]}, edges:[["K", "L"], ["L", "A"], ["L", "B"], ["L", "C"]], directed: true});
  const emb = V3("graph", {nodes:{A:[100, 90, "S1 + Serf", 32], B:[400, 90, "S2 + Serf", 32], C:[250, 240, "S3 + Serf", 32]}, edges:[["A", "B"], ["B", "C"], ["A", "C"]], directed: false});
  const lag = V3("seq", {lanes:[["Khách"], ["Máy A"], ["Máy B"]], T:10, X0:96, gap:92});
  return mix3({
    idleTitle:"Thêm hạ tầng, thêm chỗ hỏng", tick: 3100,
    idle:"Hai lỗi khi gắn khám phá và nhân bản: dựa vào một hạ tầng riêng làm điểm hỏng, và quên rằng nhân bản bất đồng bộ thì bản sao trễ hơn.",
    acts:[
      {fail:true, t:"Lỗi 1 · mọi thứ qua một bộ cân bằng", view: lb, beats:[
        {pk:[["K", "L", "", "accent", 0], ["L", "B", "", "accent", 1]],
         cap:`Kiểu cũ: khách gọi một bộ cân bằng tải (nginx, ELB) có địa chỉ cố định.`},
        {n:{L:{tone:"red", dash:true}}, e:{"K-L":{tone:"red", cut:true}},
         cap:`Jeffery: bộ cân bằng tải thêm chi phí, thêm độ trễ, là điểm hỏng đơn lẻ và phải cập nhật mỗi khi co giãn. Hàng trăm dịch vụ là hàng trăm bộ cân bằng và bản ghi DNS.`}]},
      {fix:true, t:"Cách 1 · nhúng khám phá vào dịch vụ", view: emb, beats:[
        {e:{"A-B":{tone:"green"}, "B-C":{tone:"green"}, "A-C":{tone:"green"}},
         cap:`Mỗi máy chạy một nút Serf; khách hỏi chính các máy để biết cụm (mục 13.4). Không có cụm riêng phải vận hành; Consul cũng xây trên Serf.`},
        {n:{C:{tone:"red", dash:true}}, e:{"B-C":{tone:"red", cut:true}, "A-C":{tone:"red", cut:true}},
         cap:`Một máy chết thì các máy còn lại tự biết qua gossip. Cái giá: dịch vụ phải mang thêm mã khám phá; Jeffery vẫn dùng bộ cân bằng làm ranh giới tin cậy khi khách là người ngoài.`}]},
      {fail:true, t:"Lỗi 2 · đọc bản sao ngay sau khi ghi", view: lag, beats:[
        {msg:[[0, 1.8, 1, 2.6, "ghi m", "accent"], [1, 3.8, 0, 4.6, "offset 0", "green"]],
         cap:`Ghi vào máy A thành công.`},
        {msg:[[0, 5.4, 2, 6.2, "đọc 0", "accent"]], ev:[[2, 7, "chưa có", "red", 0, 0]],
         cap:`Đọc ngay ở máy B: nhân bản kiểu kéo là bất đồng bộ, B chưa kịp chép. Bài kiểm thử của Jeffery phải chờ một khoảng cho đủ.`}]},
      {fix:true, t:"Cách 2 · đọc ở leader, chờ commit", view: lag, beats:[
        {msg:[[0, 1.8, 1, 2.6, "ghi m", "accent"], [1, 3.8, 0, 4.6, "offset 0", "green"]],
         cap:`Với Raft (Chương 12), ghi chỉ báo xong khi đã ở đa số.`},
        {msg:[[0, 5.4, 1, 6.2, "đọc 0", "accent"], [1, 7.4, 0, 8.2, "m", "green"]],
         cap:`Cần đọc mới nhất thì đọc ở leader qua Raft; chấp nhận cũ thì đọc follower. Jeffery gọi đó là đánh đổi giữa nhất quán chặt và nhất quán lỏng.`}]},
    ]});
};

/* =====================================================================
   13.4 Cân bằng tải phía khách
   ===================================================================== */
const PKN = {K:[250, 260, "khách", 26], L:[250, 50, "leader", 32], A:[90, 130, "follower 1", 30], B:[410, 130, "follower 2", 30]};
const sceneLB = () => {
  const three = V3("grid", {rows:["proxy phía server", "LB bên ngoài", "phía khách"], cols:["ai chọn máy"], X0:240, cw:150, ch:34, gy:10, Y0:130, size:13});
  const res = V3("seq", {lanes:[["Khách"], ["Một máy"]], T:10, X0:96, gap:110});
  const pick = V3("graph", {nodes: PKN, edges:[["K", "L"], ["K", "A"], ["K", "B"]], directed: true});
  return mix3({
    idleTitle:"Ghi tới leader, đọc rải ra follower", tick: 3000,
    idle:"Dịch vụ một người ghi nhiều người đọc: ghi phải tới leader, đọc có thể chia cho các follower. Jeffery viết resolver và picker riêng cho gRPC để khách tự làm việc đó.",
    acts:[
      {t:"Ba cách cân bằng tải", view: three, beats:[
        {c:{"0,0":["proxy", "accent"], "1,0":["dịch vụ LB", "accent"]},
         cap:`<b>Proxy phía server</b> (phổ biến nhất, ví dụ ELB): là ranh giới tin cậy. <b>Bộ cân bằng bên ngoài</b>: biết mọi máy, quyết rất chính xác nhưng tốn công vận hành.`},
        {c:{"2,0":["khách", "green"]}, cp:1,
         cap:`<b>Phía khách</b>: khách hỏi danh sách máy rồi tự chọn, gọi thẳng, không qua chặng trung gian: nhanh hơn, nhưng chỉ dùng khi tin khách.`}]},
      {t:"Resolver: hỏi cụm có những máy nào", view: res, beats:[
        {msg:[[0, 1.8, 1, 2.6, "GetServers", "accent"]],
         cap:`gRPC đưa địa chỉ cho <b>resolver</b>. Resolver của Jeffery gọi một RPC GetServers của chính dịch vụ (lấy từ cấu hình Raft).`},
        {msg:[[1, 4, 0, 4.8, "3 máy, leader = 0", "green"]],
         cap:`Trả về địa chỉ từng máy và máy nào là leader. Kafka làm tương tự với endpoint metadata. Mặc định gRPC dùng resolver DNS.`}]},
      {t:"Picker: chọn máy theo loại lời gọi", view: pick, beats:[
        {pk:[["K", "L", "", "violet", 0]], tg:[["L", "Produce", "violet", 0]],
         cap:`<b>Picker</b> chọn máy cho từng RPC. Produce (ghi) đi tới leader.`},
        {pk:[["K", "A", "", "green", 0], ["K", "B", "", "green", 1]], tg:[["A", "Consume", "green", 1], ["B", "Consume", "green", 1]],
         cap:`Consume (đọc) chia vòng tròn (round-robin) cho các follower, bớt tải cho leader.`}]},
    ]});
};

const sceneLBFail = () => {
  const rr = V3("graph", {nodes: PKN, edges:[["K", "L"], ["K", "A"], ["K", "B"]], directed: true});
  const stale = V3("seq", {lanes:[["Khách"], ["Leader cũ"], ["Leader mới"]], T:10, X0:96, gap:92});
  return mix3({
    idleTitle:"Gửi nhầm máy", tick: 3100,
    idle:"Round-robin của gRPC coi mọi máy như nhau (gRPC mặc định là pick_first, round_robin phải tự bật). Với dịch vụ có leader, một phần lời gọi ghi sẽ tới follower; và leader đổi thì khách phải biết.",
    acts:[
      {fail:true, t:"Lỗi 1 · round-robin gửi ghi nhầm", view: rr, beats:[
        {pk:[["K", "A", "", "red", 0]], tg:[["A", "không phải leader", "red", 0]],
         cap:`Hai phần ba lời gọi Produce rơi vào follower, bị từ chối hoặc phải chuyển tiếp. Jeffery: round-robin không xét gì về yêu cầu, khách hay máy.`}]},
      {fix:true, t:"Cách 1 · picker xét loại RPC", view: rr, beats:[
        {pk:[["K", "L", "", "green", 0]], tg:[["L", "mọi Produce", "green", 0]],
         cap:`Picker đọc tên phương thức: Produce tới máy được đánh dấu leader, Consume chia cho follower. Cái giá: khách phải biết vai của từng máy.`}]},
      {fail:true, t:"Lỗi 2 · leader đổi, khách không biết", view: stale, beats:[
        {ev:[[1, 2.2, "thôi làm leader", "amber", 1, 0]],
         cap:`Leader cũ bị thay. Danh sách trong khách vẫn đánh dấu nó là leader.`},
        {msg:[[0, 3.6, 1, 4.4, "Produce", "accent"], [1, 5.6, 0, 6.4, "lỗi", "red"]],
         cap:`Mọi lời ghi thất bại cho tới khi khách cập nhật danh sách.`}]},
      {fix:true, t:"Cách 2 · resolver hỏi lại khi lỗi", view: stale, beats:[
        {msg:[[0, 1.8, 1, 2.6, "Produce", "accent"], [1, 3.8, 0, 4.6, "lỗi", "red"]],
         cap:`Mất kết nối thì gRPC gọi ResolveNow, resolver hỏi lại GetServers. Kết nối còn sống mà máy kia báo "không phải leader" thì khách phải tự yêu cầu làm mới.`},
        {msg:[[0, 5.6, 2, 6.4, "Produce", "green"]],
         cap:`Danh sách mới có leader mới; picker gửi đúng chỗ. Cái giá: lời gọi đầu sau khi đổi vẫn thất bại; khách cần thử lại có giới hạn.`}]},
    ]});
};
/* =====================================================================
   13.5 Bảo mật giữa các dịch vụ
   ===================================================================== */
const sceneSec = () => {
  const tls = V3("seq", {lanes:[["Khách"], ["Máy chủ"]], T:10, X0:96, gap:110});
  const mtls = V3("seq", {lanes:[["Khách"], ["Máy chủ"]], T:10, X0:96, gap:110});
  const acl = V3("grid", {rows:["root", "nobody"], cols:["produce", "consume"], X0:200, cw:100, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Mã hoá, xác thực, phân quyền", tick: 3000,
    idle:"Jeffery chia bảo mật giữa các dịch vụ làm ba bước: mã hoá dữ liệu trên đường truyền, xác thực để biết khách là ai, và phân quyền để biết khách được làm gì.",
    acts:[
      {t:"TLS: máy chủ chứng minh mình là ai", view: tls, beats:[
        {msg:[[0, 1.8, 1, 2.6, "chào, bộ mã hỗ trợ", "accent"], [1, 3.8, 0, 4.6, "chứng chỉ", "violet"]],
         cap:`Bắt tay TLS: hai bên chọn bộ mã, máy chủ gửi chứng chỉ có chữ ký số của một CA mà khách tin.`},
        {ev:[[0, 5.8, "kiểm chữ ký CA", "green", 0, 0]], msg:[[0, 7, 1, 7.8, "khoá phiên", "green"]],
         cap:`Khách kiểm chữ ký, rồi hai bên sinh khoá đối xứng cho phiên. Từ đây mọi byte được mã hoá. Thư viện TLS lo phần này; việc của ta là có chứng chỉ và bảo gRPC dùng chúng.`}]},
      {t:"mTLS: khách cũng trình chứng chỉ", view: mtls, beats:[
        {msg:[[1, 1.8, 0, 2.6, "chứng chỉ máy chủ", "violet"], [0, 3.8, 1, 4.6, "chứng chỉ khách", "violet"]],
         cap:`Xác thực hai chiều: máy chủ đòi khách trình chứng chỉ do CA của mình ký. Jeffery: nhiều công ty dùng mTLS cho liên lạc giữa các dịch vụ nội bộ.`},
        {ev:[[1, 6, "biết khách là root", "green", 0, 0]],
         cap:`Không cần CA thương mại: tự vận hành CA bằng CFSSL (công cụ Cloudflare mở mã, dùng cho dịch vụ nội bộ của họ). Tên trong chứng chỉ khách là danh tính dùng để phân quyền.`}]},
      {t:"ACL: ai được làm gì với cái gì", view: acl, beats:[
        {c:{"0,0":["được", "green"], "0,1":["được", "green"]},
         cap:`Danh sách kiểm soát truy cập: mỗi dòng là "chủ thể A được làm hành động B trên đối tượng C". root được ghi và đọc nhật ký.`},
        {c:{"1,0":["không", "red"], "1,1":["không", "red"]}, cp:1,
         cap:`nobody đã xác thực nhưng không có quyền. Jeffery dùng thư viện Casbin, bọc trong một gói riêng để có thể đổi công cụ mà không sửa khắp nơi.`}]},
    ]});
};

const sceneSecFail = () => {
  const mitm = V3("seq", {lanes:[["Bob"], ["Mallory"], ["PayPal"]], T:10, X0:96, gap:92});
  const fake = V3("graph", {nodes:{F:[90, 220, "khách giả", 30], S:[250, 60, "máy chủ", 30], K:[410, 220, "khách thật", 30]}, edges:[["F", "S"], ["K", "S"]], directed: true});
  const acl = V3("grid", {rows:["khách đọc", "khách ghi"], cols:["produce", "consume"], X0:200, cw:100, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Nghe lén, mạo danh, vượt quyền", tick: 3100,
    idle:"Ba bước bảo mật chặn ba kiểu tấn công khác nhau. Thiếu bước nào là để hở đúng kiểu tấn công đó.",
    acts:[
      {fail:true, t:"Lỗi 1 · kẻ đứng giữa sửa tin", view: mitm, beats:[
        {msg:[[0, 1.8, 1, 2.6, "gửi Alice 100", "accent"]],
         cap:`Ví dụ của Jeffery: Bob chuyển tiền cho Alice qua PayPal. Kết nối không mã hoá, và Mallory ngồi giữa.`},
        {msg:[[1, 3.8, 2, 4.6, "gửi Mallory 100", "red"]],
         cap:`Mallory đọc được và sửa luôn tài khoản nhận. Hai bên tưởng đang nói trực tiếp với nhau.`}]},
      {fix:true, t:"Cách 1 · TLS cho mọi kết nối", view: mitm, beats:[
        {msg:[[0, 1.8, 1, 2.6, "dữ liệu mã hoá", "green"], [1, 3.8, 2, 4.6, "", "green"]],
         cap:`Mã hoá và kiểm chứng chỉ máy chủ: Mallory chỉ thấy byte vô nghĩa, sửa thì bị phát hiện. Cái giá: quản lý chứng chỉ, xoay vòng khi hết hạn.`}]},
      {fail:true, t:"Lỗi 2 · ai cũng gọi được máy chủ", view: fake, beats:[
        {pk:[["F", "S", "", "red", 0]], n:{F:{tone:"red"}},
         cap:`TLS một chiều chỉ xác thực máy chủ. Một tiến trình lạ trong mạng nội bộ gọi Produce y như khách thật.`}]},
      {fix:true, t:"Cách 2 · mTLS với CA nội bộ", view: fake, beats:[
        {e:{"F-S":{tone:"red", cut:true}}, pk:[["K", "S", "", "green", 0]], n:{K:{tone:"green"}},
         cap:`Máy chủ chỉ nhận khách có chứng chỉ do CA nội bộ ký. Jeffery gợi ý thử: dùng chứng chỉ của một CA khác và xem bài kiểm thử trượt. Cái giá: phát và thu hồi chứng chỉ cho mọi khách.`}]},
      {fail:true, t:"Lỗi 3 · khách thật làm quá quyền", view: acl, beats:[
        {c:{"0,0":["được", "red"], "0,1":["được", "green"]},
         cap:`Khách đã xác thực nhưng chỉ cần đọc. Không phân quyền thì nó vẫn ghi được, và một lỗi ở khách đó làm bẩn cả nhật ký.`}]},
      {fix:true, t:"Cách 3 · ACL theo từng hành động", view: acl, beats:[
        {c:{"0,0":["không", "green"], "0,1":["được", "green"], "1,0":["được", "green"], "1,1":["được", "green"]},
         cap:`Kiểm ACL trong mỗi RPC: chủ thể lấy từ chứng chỉ, hành động là tên phương thức. Cái giá: phải duy trì bảng quyền; ACL đơn giản có thể là map hay tệp CSV.`}]},
    ]});
};

/* =====================================================================
   13.6 Quan sát
   ===================================================================== */
const sceneObs = () => {
  const met = V3("chart", {x:[0, 10], y:[0, 10], xl:"ms →", yl:"↑ số yêu cầu", xt:[[1, "5"], [3, "10"], [5, "50"], [7, "100"], [9, "500"]], yt:[]});
  const lg = V3("grid", {rows:["thời điểm", "phương thức", "mã kết quả", "thời gian", "request id"], cols:["giá trị"], X0:240, cw:150, ch:30, gy:8, Y0:105, size:13});
  const tr = V3("seq", {lanes:[["Cổng API"], ["Dịch vụ"], ["Kho"]], T:10, X0:96, gap:92});
  return mix3({
    idleTitle:"Số đo, nhật ký và vết", tick: 3000,
    idle:"Jeffery: quan sát được là đo được hệ hiểu tới đâu từ đầu ra bên ngoài, để gỡ cả những lỗi chưa từng gặp. Ba loại dữ liệu: số đo, nhật ký có cấu trúc, và vết.",
    acts:[
      {t:"Số đo: đếm, phân phối, mức", view: met, beats:[
        {bar:{a:[1, 4, "accent", "", 40], b:[3, 8, "accent", "", 40], c:[5, 5, "accent", "", 40], d:[7, 2, "accent", "", 40], e:[9, 0.8, "red", "", 40]},
         cap:`<b>Histogram</b> cho phân phối, như độ trễ; từ đó tính phân vị. <b>Counter</b> đếm sự kiện, thường dùng để ra tốc độ. <b>Gauge</b> là mức hiện tại, như dung lượng đã dùng.`},
        {pt:{p:[9, 0.8, "p99 nằm đây", "red"]},
         cap:`Bốn tín hiệu vàng của Google: độ trễ, lưu lượng, lỗi, độ bão hoà. Số đo là con số nên có thể giảm độ phân giải theo thời gian để rẻ hơn.`}]},
      {t:"Nhật ký có cấu trúc", view: lg, beats:[
        {c:{"0,0":["10:02:11", "accent"], "1,0":["Produce", "accent"], "2,0":["OK", "green"]},
         cap:`Mỗi dòng nhật ký là các cặp tên, giá trị theo một lược đồ nhất quán (JSON), để chương trình đọc được.`},
        {c:{"3,0":["4.2 ms", "accent"], "4,0":["a91f", "violet"]}, cp:1,
         cap:`Request id ghép các dòng của cùng một yêu cầu đi qua nhiều dịch vụ. Jeffery đưa nhật ký qua Kafka để xử lý tuỳ ý (BigQuery để truy vấn, kho đối tượng để lưu lâu), và khuyên thà ghi hơi nhiều.`}]},
      {t:"Vết: một yêu cầu qua ba dịch vụ", view: tr, beats:[
        {msg:[[0, 1.8, 1, 2.6, "span: Produce", "accent"]],
         cap:`Một vết gồm các span, có quan hệ cha con. Đầu tiên đo rộng: mỗi dịch vụ một span ở cửa vào và cửa ra.`},
        {msg:[[1, 3.4, 2, 4.2, "span: ghi kho", "violet"], [2, 6.6, 1, 7.4, "", "violet"], [1, 8, 0, 8.8, "", "accent"]],
         cap:`Rồi đo sâu các lời gọi quan trọng bên trong. Ở đây span ghi kho chiếm phần lớn thời gian. Gắn thêm thẻ như mã người dùng để tìm đúng yêu cầu bị phàn nàn (Jaeger, OpenCensus).`}]},
    ]});
};

const sceneObsFail = () => {
  const avg = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ độ trễ", xt:[], yt:[]});
  const fl = V3("grid", {rows:["văn bản tự do", "có cấu trúc"], cols:["truy vấn được?"], X0:240, cw:150, ch:34, gy:14, Y0:150, size:13});
  const wh = V3("seq", {lanes:[["Cổng API"], ["Dịch vụ"], ["Kho"]], T:10, X0:96, gap:92});
  return mix3({
    idleTitle:"Có dữ liệu mà vẫn mù", tick: 3100,
    idle:"Ba cách thu dữ liệu sai làm cho lúc có sự cố vẫn không biết chuyện gì xảy ra: số trung bình che đuôi, nhật ký không truy vấn được, và không biết yêu cầu chậm ở đâu.",
    acts:[
      {fail:true, t:"Lỗi 1 · số trung bình che phần đuôi", view: avg, beats:[
        {ln:{a:[[[0, 2], [5, 2.2], [10, 2.1]], "accent", "trung bình", "", 1]},
         cap:`Biểu đồ độ trễ trung bình phẳng lì, trong khi người dùng than chậm.`},
        {ln:{b:[[[0, 3], [4, 3.4], [5, 8.6], [7, 8.2], [10, 3.6]], "red", "p99", "", 1]},
         cap:`Một phần trăm yêu cầu chậm gấp nhiều lần, nhưng trung bình gần như không đổi.`}]},
      {fix:true, t:"Cách 1 · histogram và phân vị", view: avg, beats:[
        {ln:{a:[[[0, 2], [5, 2.2], [10, 2.1]], "accent", "p50", "", 1], b:[[[0, 3], [4, 3.4], [5, 8.6], [7, 8.2], [10, 3.6]], "red", "p99", "", 1]},
         cap:`Ghi độ trễ bằng histogram, vẽ và cảnh báo theo p50, p99. Theo dõi đủ bốn tín hiệu vàng. Cái giá: histogram tốn chỗ hơn một số đếm.`}]},
      {fail:true, t:"Lỗi 2 · nhật ký văn bản tự do", view: fl, beats:[
        {c:{"0,0":["phải grep", "red"]},
         cap:`"Lỗi khi ghi cho user 42 sau 3s" viết mỗi chỗ một kiểu: muốn đếm lỗi theo phương thức là phải viết biểu thức chính quy cho từng câu.`}]},
      {fix:true, t:"Cách 2 · nhật ký có cấu trúc", view: fl, beats:[
        {c:{"0,0":["phải grep", "red"], "1,0":["lọc được", "green"]},
         cap:`Cùng lược đồ cho mọi dòng, kèm request id. Tách được việc thu, chuyển, lưu và truy vấn. Cái giá: phải thống nhất tên trường giữa các đội.`}]},
      {fail:true, t:"Lỗi 3 · không biết chậm ở đâu", view: wh, beats:[
        {msg:[[0, 1.8, 1, 2.6, "", "accent"], [1, 3.4, 2, 4.2, "", "accent"], [2, 6.6, 1, 7.4, "", "accent"], [1, 8, 0, 8.8, "", "accent"]], ev:[[0, 9.4, "1,2 s ?", "red", 0, 0]],
         cap:`Cổng API đo được 1,2 giây. Mỗi dịch vụ có nhật ký riêng, nhưng không ai ghép được chúng thành một câu chuyện.`}]},
      {fix:true, t:"Cách 3 · vết xuyên dịch vụ", view: wh, beats:[
        {msg:[[0, 1.8, 1, 2.6, "trace a91f", "violet"], [1, 3.4, 2, 4.2, "trace a91f", "violet"], [2, 6.6, 1, 7.4, "", "violet"], [1, 8, 0, 8.8, "", "violet"]], ev:[[2, 5.4, "900 ms ở đây", "green", 0, 0]],
         cap:`Truyền mã vết theo mọi lời gọi; mỗi dịch vụ ghi span của mình. Nhìn một vết là thấy span nào chiếm thời gian. Cái giá: phải lấy mẫu vì lưu mọi vết rất tốn.`}]},
    ]});
};

/* =====================================================================
   13.7 Vòng reconcile
   ===================================================================== */
const CTL = {S:[90, 70, "kho (etcd)", 32], C:[250, 150, "controller", 34], A:[410, 70, "agent máy 1", 32], B:[410, 240, "agent máy 2", 32]};
const sceneRec = () => {
  const dif = V3("grid", {rows:["mong muốn", "thực tế", "việc phải làm"], cols:["số bản chạy"], X0:240, cw:150, ch:34, gy:10, Y0:130, size:13});
  const loop = V3("chart", {x:[0, 10], y:[0, 6], xl:"thời gian →", yl:"↑ số bản", xt:[], yt:[]});
  const arch = V3("graph", {nodes: CTL, edges:[["S", "C"], ["C", "A"], ["C", "B"]], directed: true});
  return mix3({
    idleTitle:"Khai báo mong muốn, hệ tự lo", tick: 3000,
    idle:"Ghi chú kiến trúc Ouroboros: người dùng không ra lệnh \"chạy container ở máy 3\", mà khai báo \"tôi muốn luôn có 3 bản\". Một vòng lặp so mong muốn với thực tế và sửa chênh lệch, mãi mãi.",
    acts:[
      {t:"So mong muốn với thực tế", view: dif, beats:[
        {c:{"0,0":["3", "violet"], "1,0":["2", "amber"]},
         cap:`Đọc mong muốn từ kho; hỏi các agent trên từng máy xem thực tế đang chạy bao nhiêu.`},
        {c:{"2,0":["chạy thêm 1", "green"]}, cp:1,
         cap:`Tính chênh lệch và ra lệnh sửa đúng phần chênh. Rồi ngủ một giây và lặp lại. Jeffery: với Kubernetes, bạn nói muốn gì, nó lo cách làm.`}]},
      {t:"Đổi mong muốn từ 3 thành 5", view: loop, beats:[
        {hl:{d:[3, "mong muốn 3", "violet"]}, ln:{a:[[[0, 3], [4, 3]], "accent", "", "", 1]},
         cap:`Ổn định ở 3 bản.`},
        {hl:{e:[5, "mong muốn 5", "green"]}, ln:{b:[[[4, 3], [5.5, 4], [7, 5], [10, 5]], "green", "", "", 1]},
         cap:`Người dùng sửa thành 5. Không ai ra lệnh gì thêm: vòng sau thấy thiếu 2 và chạy thêm, cho tới khi thực tế khớp.`}]},
      {t:"Mong muốn lưu ở đâu", view: arch, beats:[
        {pk:[["S", "C", "", "violet", 0]], n:{S:{tone:"violet"}},
         cap:`Mong muốn phải bền và nhất quán, nên lưu trong kho có Raft. Kubernetes lưu vào etcd; trong Ouroboros là cụm kho 3 máy dựng ở mục 13.2.`},
        {pk:[["C", "A", "", "green", 0], ["C", "B", "", "green", 0]],
         cap:`Controller ra lệnh cho agent trên từng máy. Kubernetes là ý tưởng này lặp lại ở hàng chục chỗ: Deployment, ReplicaSet, Service, mỗi cái một vòng reconcile.`}]},
    ]});
};

const sceneRecFail = () => {
  const dup = V3("chart", {x:[0, 10], y:[0, 7], xl:"thời gian →", yl:"↑ số bản", xt:[], yt:[]});
  const two = V3("graph", {nodes:{A:[110, 70, "controller 1", 34], B:[390, 70, "controller 2", 34], M:[250, 240, "máy", 30]}, edges:[["A", "M"], ["B", "M"]], directed: true});
  return mix3({
    idleTitle:"Vòng lặp chạy lại thì hỏng", tick: 3100,
    idle:"Ghi chú Ouroboros: phần khó nhất là làm vòng reconcile idempotent, chạy lại 100 lần phải ra cùng kết quả như một lần, vì nó sẽ chạy lại mãi.",
    acts:[
      {fail:true, t:"Lỗi 1 · \"chạy thêm 1\" mỗi vòng", view: dup, beats:[
        {hl:{d:[3, "mong muốn", "violet"]}, ln:{a:[[[0, 2], [2, 2]], "accent", "", "", 1]},
         cap:`Thiếu một bản, vòng lặp ra lệnh "chạy thêm 1". Container cần vài giây để lên.`},
        {ln:{b:[[[2, 2], [3, 2], [5, 4], [7, 6]], "red", "", "", 1]},
         cap:`Vòng sau thực tế vẫn là 2 (bản mới chưa báo chạy), lại ra lệnh thêm 1; rồi thêm nữa. Cuối cùng có 6 bản.`}]},
      {fix:true, t:"Cách 1 · tên cố định, không ra lệnh", view: dup, beats:[
        {hl:{d:[3, "mong muốn", "violet"]}, ln:{a:[[[0, 2], [2, 2], [3.5, 3], [10, 3]], "green", "", "", 1]},
         cap:`Mỗi bản có tên cố định (web-0, web-1, web-2) và trạng thái "đang khởi động" ghi lại. Vòng sau thấy web-2 đã được giao thì không giao nữa. Cái giá: phải lưu cả trạng thái trung gian.`}]},
      {fail:true, t:"Lỗi 2 · hai controller cùng chạy", view: two, beats:[
        {pk:[["A", "M", "", "red", 0], ["B", "M", "", "red", 0]],
         cap:`Chạy hai bản controller cho sẵn sàng cao, cả hai cùng thấy thiếu và cùng sửa: gấp đôi việc, hoặc giành nhau.`}]},
      {fix:true, t:"Cách 2 · bầu một controller làm việc", view: two, beats:[
        {n:{A:{tone:"green"}, B:{tone:"amber", dash:true}}, pk:[["A", "M", "", "green", 0]], tg:[["B", "chờ", "amber", 0]],
         cap:`Jeffery: dùng Raft (hay một lease trong etcd) chỉ để bầu leader, như nhiều bộ chạy job mà chỉ leader chạy. Leader chết thì bản kia lên. Cái giá: thời gian chuyển đổi khi bầu lại.`}]},
    ]});
};

/* =====================================================================
   13.8 Triển khai và thử lỗi trên Kubernetes
   ===================================================================== */
const PODS = {P0:[90, 80, "proglog-0", 32], P1:[410, 80, "proglog-1", 32], P2:[250, 240, "proglog-2", 32]};
const sceneK8s = () => {
  const ss = V3("grid", {rows:["tên mạng", "ổ đĩa", "thứ tự lên", "cập nhật cuốn"], cols:["StatefulSet cho"], X0:240, cw:150, ch:32, gy:8, Y0:115, size:13});
  const dns = V3("graph", {nodes: PODS, edges:[["P0", "P1"], ["P1", "P2"], ["P0", "P2"]], directed: false});
  const boot = V3("seq", {lanes:[["proglog-1"], ["proglog-2"], ["proglog-0"]], T:10, X0:110, gap:92});
  return mix3({
    idleTitle:"Dịch vụ có trạng thái trên K8s", tick: 3000,
    idle:"Jeffery đóng gói dịch vụ bằng Helm chart với hai tài nguyên: một StatefulSet và một Service không đầu (headless). Ảnh Docker dựng từ scratch, chỉ chứa tệp chạy.",
    acts:[
      {t:"Vì sao StatefulSet", view: ss, beats:[
        {c:{"0,0":["ổn định, duy nhất", "violet"], "1,0":["bền, theo Pod", "violet"]},
         cap:`Mỗi máy cần tên ổn định (proglog-0, -1, -2) và ổ đĩa bền gắn theo nó qua các lần khởi động lại; ổ đến từ PersistentVolumeClaim.`},
        {c:{"2,0":["0 trước", "green"], "3,0":["có thứ tự", "green"]}, cp:1,
         cap:`Lên theo thứ tự để máy đầu khởi tạo cụm; cập nhật cuốn có thứ tự để cụm luôn có leader. Dịch vụ không trạng thái (API dùng Postgres) thì dùng Deployment.`}]},
      {t:"Mỗi Pod một bản ghi DNS", view: dns, beats:[
        {tg:[["P0", "proglog-0.proglog…", "accent", 0]],
         cap:`Service không đầu không cân bằng tải về một IP. Kubernetes tạo bản ghi DNS riêng cho từng Pod, dạng proglog-{id}.proglog.{namespace}.svc.cluster.local.`},
        {e:{"P0-P1":{tone:"green"}, "P1-P2":{tone:"green"}, "P0-P2":{tone:"green"}},
         cap:`Dịch vụ tự khám phá nhau (Serf, Raft) bằng các tên đó. Dùng Service không đầu khi dịch vụ có cơ chế khám phá riêng.`}]},
      {t:"Máy đầu khởi tạo, máy sau tham gia", view: boot, beats:[
        {ev:[[2, 2, "bootstrap", "violet", 0, 0]],
         cap:`Init container sinh cấu hình: proglog-0 bật bootstrap, tự làm leader của cụm một máy.`},
        {msg:[[0, 3.6, 2, 4.4, "tham gia", "accent"], [1, 5.6, 2, 6.4, "tham gia", "accent"]],
         cap:`Các máy sau không bootstrap mà tham gia qua proglog-0 (StartJoinAddrs). Leader gọi AddVoter cho từng máy.`}]},
    ]});
};

const sceneK8sFail = () => {
  const vol = V3("grid", {rows:["Deployment", "StatefulSet"], cols:["Pod dời máy", "dữ liệu"], X0:200, cw:100, ch:34, gy:14, Y0:140, size:13});
  const kill = V3("seq", {lanes:[["Khách"], ["proglog-0"], ["proglog-1"]], T:10, X0:110, gap:92});
  const adv = V3("graph", {nodes: PODS, edges:[["P0", "P1"], ["P1", "P2"], ["P0", "P2"]], directed: false});
  return mix3({
    idleTitle:"Pod chết, ổ mất, địa chỉ sai", tick: 3100,
    idle:"Triển khai thử nghiệm: xoá Pod leader, cắt mạng một Pod, và xem cụm có tự hồi hay không. Ba lỗi hay gặp lần đầu.",
    acts:[
      {fail:true, t:"Lỗi 1 · dùng Deployment, mất ổ", view: vol, beats:[
        {c:{"0,0":["tên mới", "red"], "0,1":["mất", "red"]},
         cap:`Pod của Deployment mang tên ngẫu nhiên; dời sang máy khác thì ổ cục bộ ở lại máy cũ. Raft thấy một máy lạ với nhật ký rỗng.`}]},
      {fix:true, t:"Cách 1 · StatefulSet kèm PVC", view: vol, beats:[
        {c:{"0,0":["tên mới", "red"], "0,1":["mất", "red"], "1,0":["giữ tên", "green"], "1,1":["gắn lại", "green"]},
         cap:`Pod giữ tên và ổ đĩa đi theo nó; dậy là có nhật ký và term cũ (Chương 12). Cái giá: ổ mạng chậm hơn ổ cục bộ, và co cụm phải xử lý ổ thừa.`}]},
      {fail:true, t:"Lỗi 2 · xoá Pod leader", view: kill, beats:[
        {ev:[[1, 2, "kubectl delete", "red", 1, 0]],
         cap:`Xoá Pod leader. Kubernetes tạo lại nó, nhưng trong lúc đó cụm phải bầu leader mới.`},
        {msg:[[0, 3.6, 1, 4.4, "Produce", "accent"], [1, 5.6, 0, 6.4, "lỗi", "red"]],
         cap:`Khách vẫn gửi vào Pod cũ, đang khởi động lại hay đã không còn là leader.`}]},
      {fix:true, t:"Cách 2 · kiểm sức khoẻ và resolver", view: kill, beats:[
        {ev:[[1, 2, "probe: chưa sẵn sàng", "amber", 1, 0]],
         cap:`Jeffery cài grpc_health_probe: Kubernetes chỉ đưa Pod vào phục vụ khi nó trả lời kiểm tra sức khoẻ.`},
        {msg:[[0, 4, 2, 4.8, "Produce", "green"]],
         cap:`Resolver phía khách (mục 13.4) hỏi lại và gửi tới leader mới. Cái giá: vài giây không ghi được trong lúc bầu.`}]},
      {fail:true, t:"Lỗi 3 · quảng bá địa chỉ cục bộ", view: adv, beats:[
        {tg:[["P1", "tôi ở ::8400", "red", 0]], e:{"P0-P1":{tone:"red", cut:true}, "P1-P2":{tone:"red", cut:true}},
         cap:`Raft lấy địa chỉ cục bộ của tầng truyền làm địa chỉ quảng bá, nên máy báo "tôi ở ::8400". Máy khác không gọi tới được.`}]},
      {fix:true, t:"Cách 3 · quảng bá tên miền đầy đủ", view: adv, beats:[
        {tg:[["P1", "proglog-1.proglog…:8400", "green", 0]], e:{"P0-P1":{tone:"green"}, "P1-P2":{tone:"green"}},
         cap:`Đặt địa chỉ quảng bá là tên miền đầy đủ của Pod từ Service không đầu. Cái giá: thêm một tham số cấu hình phải đặt đúng ở mọi nơi.`}]},
    ]});
};
/* =====================================================================
   Ôn tập
   ===================================================================== */
function quizHTML(el){
  const Q = [
    ["Vì sao chỉ mục của nhật ký lưu offset tương đối dạng uint32 thay vì offset tuyệt đối?", ["Để đọc nhanh hơn", "Để mỗi mục chỉ mục nhỏ hơn: 4 byte thay vì 8", "Để không cần base offset"], 1, "DSGO tr.45: offset tương đối so với base offset của segment, mỗi mục chỉ mục 12 byte (4 offset, 8 vị trí)."],
    ["Máy chủ log bị tắt đột ngột. Lúc mở lại, chỉ mục có phần đuôi toàn số 0. Vì sao?", ["Đĩa hỏng", "Tệp chỉ mục được nới sẵn trước khi mmap, và không ai cắt lại khi đóng", "Raft xoá mất"], 1, "DSGO tr.44: nới tệp tới kích thước tối đa trước khi mmap; Close mới cắt về đúng kích thước."],
    ["Một API ghi thẳng vào kho mà không qua Raft. Hậu quả?", ["Không sao, chỉ nhanh hơn", "Các bản sao lệch nhau, vì thay đổi không có trong nhật ký", "Leader bị bầu lại"], 1, "Mọi thay đổi phải đi qua nhật ký đã thống nhất; kho bên dưới không biết mình được nhân bản."],
    ["Vì sao Jeffery không dùng bộ cân bằng tải đứng giữa cho dịch vụ nội bộ?", ["Vì nó không hỗ trợ gRPC", "Vì nó thêm chi phí, độ trễ và một điểm hỏng duy nhất", "Vì nó không biết leader"], 1, "DSGO tr.120: khám phá dịch vụ nhúng trong dịch vụ thay cho bộ cân bằng tải."],
    ["Round-robin gửi một lệnh ghi tới follower. Cách sửa trong DSGO?", ["Tăng số leader", "Picker chọn leader cho ghi, follower cho đọc", "Tắt follower"], 1, "DSGO tr.178: resolver tìm máy và vai trò, picker chọn theo loại RPC."],
    ["TLS một chiều đã chặn được gì, và chưa chặn được gì?", ["Chặn nghe lén và sửa tin; chưa biết khách là ai", "Chặn mọi tấn công", "Chưa chặn được gì"], 0, "DSGO tr.84 đến 86: mã hoá trên đường truyền và xác thực máy chủ; mTLS mới xác thực khách."],
    ["Khách đã qua mTLS mà vẫn không ghi được. Lý do hợp lý?", ["Chứng chỉ hết hạn", "ACL chỉ cho chủ thể đó đọc", "Mạng chậm"], 1, "DSGO tr.96: xác thực xong mới tới phân quyền: chủ thể A được làm hành động B trên đối tượng C."],
    ["Độ trễ trung bình phẳng mà người dùng than chậm. Nên đo gì?", ["Tổng số yêu cầu", "Histogram và phân vị như p99", "Số máy"], 1, "DSGO tr.108; DDIA Ch.1 về phân vị và độ trễ đuôi."],
    ["Làm sao biết một yêu cầu chậm ở dịch vụ nào trong ba dịch vụ?", ["Đọc nhật ký từng máy", "Vết phân tán: span ở mỗi dịch vụ, cùng một mã vết", "Tăng số đo counter"], 1, "DSGO tr.111: đo rộng trước, rồi đo sâu."],
    ["Vòng reconcile ra lệnh \"chạy thêm 1\" mỗi vòng và cuối cùng có 6 bản. Sửa thế nào?", ["Ngủ lâu hơn giữa các vòng", "Tính chênh lệch từ trạng thái tuyệt đối có tên cố định, ghi cả trạng thái đang khởi động", "Chỉ chạy vòng một lần"], 1, "Vòng lặp phải idempotent: chạy 100 lần ra như chạy một lần."],
    ["Vì sao dịch vụ log dùng StatefulSet chứ không dùng Deployment?", ["StatefulSet rẻ hơn", "Cần tên mạng ổn định, ổ đĩa bền theo Pod và thứ tự lên", "Deployment không chạy được gRPC"], 1, "DSGO tr.207 đến 208."],
    ["Các máy trong cụm báo địa chỉ ::8400 và không gọi được nhau. Sửa thế nào?", ["Mở tường lửa", "Quảng bá tên miền đầy đủ của Pod qua Service không đầu", "Đổi cổng"], 1, "DSGO tr.215: đặt địa chỉ quảng bá Raft bằng FQDN."],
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
   Nội dung các bước. Nguồn chính: DSGO = Jeffery, Distributed Services with Go,
   Ch.3 và Ch.5 đến Ch.10. Phần reconcile dựa vào ghi chú kiến trúc Ouroboros
   (ouroboros-KIEN-TRUC.md, Nấc 9 và Nấc 11), nguồn mỏng. Trang sách là trang PDF.
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
const failBody = ({sym, cause, fixes, after = ""}) =>
  note("fail", `<b>Biểu hiện.</b> ${sym}`) +
  `<h4 class="sec">Nguyên nhân</h4><p>${cause}</p>` +
  `<h4 class="sec">Cách khắc phục</h4><ol class="fixes">${fixes.map(([nm, how, cost], i) => `<li><b>Cách ${i + 1} · ${nm}.</b> ${how}${cost ? `<span class="cost">Cái giá: ${cost}</span>` : ""}</li>`).join("")}</ol>` + after;
const thin = html => note("deep", `<b>Nguồn mỏng.</b> ${html}`);
const OU = html => note("tip", `<b>Ghi chú Ouroboros.</b> ${html}`);
const D1 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.2"}];
const D9 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.10"}];

const STEPS = [
 { short:"Commit log", tag:"13.1 Cơ chế", cls:"", title:"Nhật ký là cấu trúc trung tâm",
   scene: sceneLog,
   body:`<p>Chương 12 dừng ở thuật toán Raft. Chương này dựng một dịch vụ thật quanh nó, theo cuốn <i>Distributed Services with Go</i> của Travis Jeffery: một dịch vụ nhật ký (proglog) có nhân bản, khám phá, cân bằng tải, bảo mật, quan sát và chạy trên Kubernetes. Nhiều phần trong đó áp dụng y nguyên cho một kho khoá giá trị.</p>
     <p>Viên gạch đầu tiên là <b>commit log</b>: chuỗi bản ghi chỉ nối thêm, sắp theo thời gian, mỗi bản ghi có một offset tăng dần. Jeffery nhắc rằng nhật ký ghi trước (WAL) của cơ sở dữ liệu, nhật ký của Raft và cả Redux ở frontend đều là ý tưởng này: lưu chuỗi thay đổi, phát lại để dựng trạng thái.</p>
     <p>Nhật ký thật được chia thành các <b>segment</b>. Chỉ segment cuối (segment hoạt động) nhận ghi; khi đầy thì mở segment mới. Mỗi segment gồm một <b>store</b> (tệp chứa bản ghi, mỗi bản ghi có tiền tố độ dài 8 byte) và một <b>index</b> (tệp ánh xạ offset sang vị trí trong store, mỗi mục 12 byte, ánh xạ vào bộ nhớ bằng mmap để đọc nhanh). Đọc offset n là: chọn segment theo base offset, tra index, đọc store.</p>
     <p>Segment còn giúp dọn dẹp: xoá dữ liệu cũ là xoá nguyên cả segment, không phải sửa giữa tệp.</p>`
     + lab(`Viết store và index theo DSGO Ch.3 (tr.37 đến 48), rồi ghép thành segment và log. Kiểm thử: nối 1.000 bản ghi với segment nhỏ để buộc mở nhiều segment, đóng log, mở lại, và đọc đúng từng offset.`),
   src:[["DSGO",34,"Ch.3 The Log Is a Powerful Tool"],["DSGO",35,"Ch.3 WAL, Raft, Redux"],["DSGO",36,"Ch.3 segment, active segment"],["DSGO",38,"Ch.3 store và tiền tố độ dài"],["DSGO",43,"Ch.3 index 12 byte, mmap"],["DSGO",48,"Ch.3 segment"],D9(371,"Ch.9 Using total order broadcast",478)] },

 { short:"Lỗi: log hỏng", tag:"13.1 Lỗi và cách sửa", cls:"fail", title:"Nhật ký hỏng sau khi tắt máy hoặc đầy đĩa",
   scene: sceneLogFail,
   body: failBody({
     sym:`Ba triệu chứng: mở lại sau khi máy tắt đột ngột thì không biết offset cuối là gì; đĩa đầy và mọi lệnh ghi lỗi; chỉ mục chiếm nhiều chỗ hơn cần.`,
     cause:`Để mmap, tệp index phải được nới tới kích thước tối đa trước; nếu tiến trình chết mà không đóng đúng cách thì phần đuôi chỉ toàn số 0 và mục cuối thật bị lẫn trong đó. Nhật ký chỉ nối thêm thì lớn mãi. Mỗi mục index lưu offset 8 byte trong khi chỉ cần khoảng cách tới base offset.`,
     fixes:[["Đóng đúng cách, cắt index", `Close đồng bộ mmap, đẩy dữ liệu xuống đĩa rồi cắt tệp index về đúng kích thước đã dùng; lần mở sau đọc mục cuối là biết offset kế tiếp.`, `phải xử lý tín hiệu tắt; máy mất điện vẫn cần kiểm tra lại khi mở.`],
            ["Truncate theo offset", `xoá các segment mà offset cao nhất nhỏ hơn mốc cho phép (DSGO tr.58), dựa trên dung lượng hoặc thời gian giữ.`, `bản ghi cũ mất hẳn; người đọc chậm có thể đọc hụt.`],
            ["Offset tương đối uint32", `index lưu offset so với base offset của segment, 4 byte thay vì 8.`, `mỗi segment giới hạn khoảng 4 tỉ bản ghi, thừa đủ.`]] }),
   src:[["DSGO",44,"Ch.3 nới tệp trước khi mmap, tắt đột ngột"],["DSGO",45,"Ch.3 offset tương đối uint32"],["DSGO",57,"Ch.3 Lowest và HighestOffset"],["DSGO",58,"Ch.3 Truncate"]] },

 { short:"Máy trạng thái thật", tag:"13.2 Cơ chế", cls:"", title:"Bọc kho sau nhật ký Raft",
   scene: sceneWrap,
   body:`<p>Bước 12.1 nói về mô hình máy trạng thái sao chép. Ở đây ta lắp nó thật: kho (log ở 13.1, hay một storage engine bất kỳ) nằm dưới, Raft nằm trên. Lệnh ghi đến leader, leader nối vào nhật ký Raft, khi đa số đã có thì commit, và mỗi máy gọi <code>Apply</code> của FSM để áp lệnh vào kho của mình.</p>
     <p>Jeffery dùng thư viện hashicorp/raft. Ta cung cấp năm thứ: FSM (Apply, Snapshot, Restore), kho nhật ký Raft (ông dùng lại chính commit log ở 13.1), kho bền cho term và phiếu bầu, kho snapshot, và tầng truyền (ông dồn Raft và gRPC chung một cổng bằng cmux, phân biệt bằng một byte đầu).</p>
     <p>Điểm thiết kế quan trọng: kho <b>không biết</b> mình được nhân bản. Mọi chuyện nhân bản nằm ở tầng bọc ngoài, nên có thể thay kho mà không đụng tới Raft.</p>`
     + OU(`Nấc 9 của kiến trúc Ouroboros làm đúng như vậy: ouro-dist bọc ouro-store mà không viết lại nó, đa số 2 trên 3.`),
   src:[["DSGO",149,"Ch.8 Implement Raft"],["DSGO",151,"Ch.8 log store, stable store"],["DSGO",154,"Ch.8 bootstrap"],["DSGO",156,"Ch.8 FSM Apply"],["DSGO",157,"Ch.8 Snapshot, Restore"],["DBI",321,"Ch.14 Raft"],D9(371,"Ch.9 Using total order broadcast",478)] },

 { short:"Lỗi: đường vòng", tag:"13.2 Lỗi và cách sửa", cls:"fail", title:"Bản sao lệch dù đã có Raft",
   scene: sceneWrapFail,
   body: failBody({
     sym:`Có Raft mà các bản sao vẫn khác nhau; hoặc dữ liệu chạy vòng giữa các máy và nhân đôi mãi.`,
     cause:`Một đường ghi đi thẳng vào kho (API quản trị, công cụ nhập dữ liệu, lệnh xoá tay) thì thay đổi đó không có trong nhật ký Raft, nên chỉ một máy có. Khi tự viết nhân bản bằng cách cho mỗi máy kéo dữ liệu từ mọi máy khác, bản ghi máy A chép sang B lại bị B chép ngược về A: nhân bản vòng tròn (DSGO tr.144).`,
     fixes:[["Mọi lệnh ghi qua raft.Apply", `kho chỉ có một cổng ghi là FSM.Apply; các đường ghi khác bị gỡ hoặc đổi thành lệnh gửi qua leader.`, `ghi nào cũng tốn một vòng đa số.`],
            ["Một leader, một chiều", `bỏ kiểu ai cũng kéo của ai; leader nhân bản xuống follower theo nhật ký có offset.`, `ghi phụ thuộc leader còn sống.`]] }),
   src:[["DSGO",143,"Ch.7 nhân bản bất đồng bộ"],["DSGO",144,"Ch.7 nhân bản vòng tròn"],["DSGO",146,"Ch.8 Raft thay nhân bản tự viết"]] },

 { short:"Khám phá", tag:"13.3 Cơ chế", cls:"", title:"Các máy tìm thấy nhau",
   scene: sceneDisc,
   body:`<p>Một máy mới bật lên cần biết ai đang trong cụm. Cách cũ: một sổ đăng ký trung tâm, và một bộ cân bằng tải đứng giữa. Jeffery nhúng việc khám phá vào chính dịch vụ, dùng <b>Serf</b> (thư viện của HashiCorp, nền của Consul).</p>
     <p>Serf lan tin theo kiểu gossip: mỗi máy định kỳ trao đổi với vài máy ngẫu nhiên, tin về thành viên mới hay máy chết lan ra cả cụm mà không cần máy trung tâm. Ông ví với đàn zombie: không cần thủ lĩnh, tin vẫn lan.</p>
     <p>Sự kiện Join và Leave của Serf được nối vào tầng trên. Ở Chương 7 sách là bộ nhân bản kéo dữ liệu; ở Chương 8 là <code>AddVoter</code> và <code>RemoveServer</code> của Raft. Mỗi máy gắn thẻ (tag) địa chỉ RPC của mình để máy khác gọi tới.</p>`
     + note("tip", `<b>DDIA.</b> Kleppmann lưu ý khám phá dịch vụ tự nó không cần đồng thuận: DNS đọc không tuyến tính mà vẫn đủ dùng. Bầu leader mới cần đồng thuận.`),
   src:[["DSGO",119,"Ch.7 Server-to-Server Service Discovery"],["DSGO",121,"Ch.7 Serf"],["DSGO",122,"Ch.7 gossip"],["DSGO",129,"Ch.7 nhân bản kích hoạt bởi khám phá"],["DSGO",164,"Ch.8 AddVoter, RemoveServer"],D9(394,"Ch.9 Service discovery",488)] },

 { short:"Lỗi: đọc trượt", tag:"13.3 Lỗi và cách sửa", cls:"fail", title:"Khám phá chậm hoặc đọc trượt",
   scene: sceneDiscFail,
   body: failBody({
     sym:`Mọi yêu cầu đi qua một bộ cân bằng tải và nó sập kéo theo cả dịch vụ; hoặc khách ghi xong đọc ngay ở máy khác thì không thấy.`,
     cause:`Bộ cân bằng tải đứng giữa thêm chi phí, độ trễ và một điểm hỏng duy nhất (DSGO tr.120). Nhân bản bất đồng bộ nghĩa là follower luôn trễ một chút; bài kiểm thử của Jeffery phải ngủ một lúc trước khi đọc ở máy khác (tr.143).`,
     fixes:[["Nhúng khám phá vào dịch vụ", `mỗi máy chạy Serf, khách lấy danh sách máy từ chính cụm (13.4) và gọi thẳng.`, `mỗi dịch vụ phải mang thư viện khám phá.`],
            ["Đọc ở leader hoặc chờ commit", `đọc cần thấy ghi của chính mình thì gửi tới leader; follower chỉ trả lời khi đã áp tới một offset khách đưa ra.`, `leader gánh thêm đọc; chờ commit làm chậm.`]] }),
   src:[["DSGO",120,"Ch.7 load balancer: chi phí, độ trễ, điểm hỏng"],["DSGO",143,"Ch.7 bất đồng bộ cần chờ trong test"],["DSGO",155,"Ch.8 relaxed reads"]] },

 { short:"Cân bằng tải", tag:"13.4 Cơ chế", cls:"", title:"Cân bằng tải phía khách",
   scene: sceneLB,
   body:`<p>Jeffery liệt kê ba cách: bộ cân bằng tải phía máy chủ (proxy đứng giữa, như ELB, hợp làm ranh giới tin cậy với khách bên ngoài), cân bằng tải bên ngoài (một dịch vụ cho khách biết nên gọi ai), và <b>cân bằng tải phía khách</b>: khách tự biết danh sách máy và tự chọn. Dịch vụ nội bộ chọn cách thứ ba.</p>
     <p>gRPC tách việc này làm hai: <b>resolver</b> tìm danh sách máy (mặc định là DNS; ông viết resolver gọi RPC <code>GetServers</code> để lấy danh sách máy kèm cờ ai là leader, giống endpoint metadata của Kafka), và <b>picker</b> chọn một máy cho từng lời gọi.</p>
     <p>Picker của ông gửi Produce tới leader và rải Consume qua các follower theo vòng tròn, để leader không gánh hết việc đọc.</p>`,
   src:[["DSGO",175,"Ch.9 ba chiến lược cân bằng tải"],["DSGO",176,"Ch.9 proxy phía máy chủ, ranh giới tin cậy"],["DSGO",177,"Ch.9 resolver, round-robin"],["DSGO",178,"Ch.9 GetServers, metadata kiểu Kafka"],["DSGO",187,"Ch.9 picker"]] },

 { short:"Lỗi: gửi sai máy", tag:"13.4 Lỗi và cách sửa", cls:"fail", title:"Ghi tới follower, gọi leader cũ",
   scene: sceneLBFail,
   body: failBody({
     sym:`Một phần lệnh ghi bị từ chối kiểu "không phải leader"; sau khi leader đổi, mọi lệnh ghi lỗi một lúc dài.`,
     cause:`Round-robin không biết vai trò từng máy, nên cứ ba lệnh ghi thì hai rơi vào follower (DSGO tr.177 nêu đúng vấn đề này). Danh sách máy và cờ leader trong resolver được lấy một lần, leader đổi thì khách vẫn gọi máy cũ.`,
     fixes:[["Picker theo loại RPC", `Produce tới máy đang được đánh dấu leader, Consume rải qua follower.`, `follower trả dữ liệu trễ một chút.`],
            ["Resolver hỏi lại khi có lỗi", `mất kết nối thì gRPC gọi ResolveNow, lấy lại GetServers; lỗi "không phải leader" không tự kích hoạt, phải tự gọi hoặc lấy định kỳ.`, `thêm lưu lượng metadata; vẫn có vài giây lỗi trong lúc bầu.`]] }),
   src:[["DSGO",177,"Ch.9 vấn đề của round-robin"],["DSGO",187,"Ch.9 picker"],["DSGO",188,"Ch.9 picker chọn leader và follower"]] },

 { short:"Bảo mật", tag:"13.5 Cơ chế", cls:"", title:"Mã hoá, xác thực, phân quyền",
   scene: sceneSec,
   body:`<p>Jeffery chia bảo mật giữa các dịch vụ làm ba bước. <b>Mã hoá dữ liệu trên đường truyền</b> chặn nghe lén và sửa tin (ví dụ Bob gửi tiền cho Alice qua PayPal, Mallory đứng giữa). <b>Xác thực</b> trả lời "bạn là ai". <b>Phân quyền</b> trả lời "bạn được làm gì".</p>
     <p>TLS lo bước một và xác thực máy chủ: bắt tay chọn bộ mã, máy chủ trình chứng chỉ do một CA khách tin ký, rồi hai bên dùng khoá phiên. <b>mTLS</b> bắt cả khách trình chứng chỉ; nhiều công ty dùng nó cho dịch vụ nội bộ. Không cần CA thương mại: ông tự vận hành CA bằng CFSSL của Cloudflare.</p>
     <p>Phân quyền dùng <b>ACL</b>, mỗi dòng có dạng "chủ thể A được làm hành động B trên đối tượng C". Chủ thể lấy từ tên chung trong chứng chỉ khách. Ông dùng thư viện Casbin nhưng bọc trong một gói riêng để dễ thay.</p>`
     + lab(`Dựng CA bằng CFSSL, phát chứng chỉ cho máy chủ và hai khách root, nobody. Viết bài kiểm thử: khách không có chứng chỉ bị từ chối khi bắt tay; nobody bắt tay được nhưng Produce trả về PermissionDenied.`),
   src:[["DSGO",84,"Ch.5 ba bước, ví dụ kẻ đứng giữa"],["DSGO",85,"Ch.5 bắt tay TLS"],["DSGO",86,"Ch.5 mTLS, phân quyền"],["DSGO",87,"Ch.5 CA riêng với CFSSL"],["DSGO",96,"Ch.5 ACL"],["DSGO",97,"Ch.5 Casbin"]] },

 { short:"Lỗi: bị nghe, bị giả", tag:"13.5 Lỗi và cách sửa", cls:"fail", title:"Nghe lén, mạo danh, vượt quyền",
   scene: sceneSecFail,
   body: failBody({
     sym:`Dữ liệu bị đọc hoặc sửa trên đường đi; một tiến trình lạ ghi được vào dịch vụ; một khách chỉ cần đọc lại xoá được dữ liệu.`,
     cause:`Thiếu một trong ba bước. Không mã hoá thì ai ở giữa cũng đọc được. TLS một chiều chỉ xác thực máy chủ, máy chủ không biết khách là ai. Xác thực mà không phân quyền thì mọi khách đã qua cửa đều có toàn quyền.`,
     fixes:[["TLS cho mọi kết nối", `bật TLS cả cho lưu lượng nội bộ, kể cả kết nối Raft giữa các máy.`, `quản lý và xoay vòng chứng chỉ.`],
            ["mTLS với CA nội bộ", `máy chủ chỉ nhận khách có chứng chỉ do CA mình ký; thử bằng chứng chỉ của CA khác để thấy kiểm thử trượt.`, `phải phát, thu hồi chứng chỉ cho mọi khách.`],
            ["ACL theo từng hành động", `kiểm quyền trong mỗi RPC, chủ thể lấy từ chứng chỉ; quyền tối thiểu cho từng khách.`, `phải duy trì bảng quyền.`]] }),
   src:[["DSGO",84,"Ch.5 kẻ đứng giữa"],["DSGO",86,"Ch.5 mTLS"],["DSGO",96,"Ch.5 ACL"],["DSGO",100,"Ch.5 Authorizer trong máy chủ, khách root và nobody"]] },

 { short:"Quan sát", tag:"13.6 Cơ chế", cls:"", title:"Số đo, nhật ký và vết",
   scene: sceneObs,
   body:`<p>Jeffery định nghĩa khả năng quan sát là mức hiểu được trạng thái bên trong từ đầu ra bên ngoài, đủ để gỡ cả những lỗi chưa từng nghĩ tới. Ba loại dữ liệu bổ sung nhau.</p>
     <p><b>Số đo</b>: counter (đếm, thường đổi ra tốc độ), histogram (phân phối, ra phân vị), gauge (mức hiện tại). Số đo là con số nên rẻ, giảm độ phân giải được theo thời gian; dùng để đặt SLI, SLO, SLA và cảnh báo. Google gợi ý bốn tín hiệu vàng: độ trễ, lưu lượng, lỗi, độ bão hoà.</p>
     <p><b>Nhật ký có cấu trúc</b>: mỗi dòng là các cặp tên, giá trị theo lược đồ nhất quán, kèm request id. <b>Vết</b>: một yêu cầu thành cây span qua nhiều dịch vụ; đo rộng trước (cửa vào, cửa ra của mỗi dịch vụ), rồi đo sâu các lời gọi quan trọng. Ông dùng zap cho nhật ký và OpenCensus cho số đo, vết.</p>`
     + note("tip", `<b>DDIA.</b> Kleppmann giải thích vì sao trung bình đánh lừa: phân vị cao (p99, p999) là trải nghiệm của những người dùng chậm nhất, thường là khách có nhiều dữ liệu nhất.`),
   src:[["DSGO",107,"Ch.6 Make Your Service Observable"],["DSGO",108,"Ch.6 counter, histogram, gauge; SLI, SLO, SLA"],["DSGO",109,"Ch.6 bốn tín hiệu vàng, nhật ký"],["DSGO",110,"Ch.6 nhật ký có cấu trúc"],["DSGO",111,"Ch.6 vết, span, đo rộng rồi sâu"],["DSGO",112,"Ch.6 OpenCensus"],D1(36,"Ch.1 phân vị thay vì trung bình",56)] },

 { short:"Lỗi: mù khi sự cố", tag:"13.6 Lỗi và cách sửa", cls:"fail", title:"Có dữ liệu mà vẫn không biết gì",
   scene: sceneObsFail,
   body: failBody({
     sym:`Bảng theo dõi xanh mà người dùng than chậm; có sự cố thì phải grep nhật ký nhiều máy hàng giờ; biết là chậm mà không biết dịch vụ nào chậm.`,
     cause:`Trung bình che phần đuôi. Nhật ký văn bản tự do không truy vấn được. Nhật ký và số đo của từng dịch vụ không nối được với nhau theo một yêu cầu.`,
     fixes:[["Histogram và phân vị", `đo độ trễ bằng histogram, cảnh báo theo p99; theo dõi đủ bốn tín hiệu vàng.`, `histogram tốn chỗ hơn một số đếm.`],
            ["Nhật ký có cấu trúc kèm request id", `cùng lược đồ cho mọi dịch vụ; đưa qua Kafka để lưu và truy vấn ở nơi khác.`, `phải thống nhất tên trường.`],
            ["Vết xuyên dịch vụ", `truyền mã vết qua mọi lời gọi; gắn thẻ như mã người dùng để tìm đúng yêu cầu bị phàn nàn.`, `phải lấy mẫu vì lưu hết vết rất tốn.`]] }),
   src:[["DSGO",108,"Ch.6 histogram"],["DSGO",110,"Ch.6 request id, Kafka cho nhật ký"],["DSGO",111,"Ch.6 gắn thẻ vết"],D1(37,"Ch.1 độ trễ đuôi",56)] },

 { short:"Reconcile", tag:"13.7 Cơ chế", cls:"", title:"Trạng thái mong muốn và vòng reconcile",
   scene: sceneRec,
   body:`<p>Khi đã có kho nhân bản, ta dùng chính nó để điều khiển hệ. Người dùng không ra lệnh "chạy container ở máy 3", mà khai báo <b>trạng thái mong muốn</b> ("luôn có 3 bản"). Một <b>controller</b> chạy vòng lặp: đọc mong muốn từ kho, hỏi các agent trên từng máy xem thực tế ra sao, tính chênh lệch, ra lệnh sửa phần chênh, ngủ một chút, lặp lại.</p>
     <p>Kubernetes chạy đúng mô hình này. Jeffery tóm: bạn nói với Kubernetes trạng thái muốn có, nó lo cách đạt tới; trạng thái đó lưu trong etcd, một kho có Raft. Mỗi loại tài nguyên (Deployment, ReplicaSet, StatefulSet, Service) có một vòng reconcile riêng.</p>
     <p>Lợi ích: hệ tự hồi phục. Máy chết làm thực tế lệch khỏi mong muốn, và vòng sau tự sửa; không cần ai chạy kịch bản khắc phục.</p>`
     + OU(`Nấc 11 của kiến trúc Ouroboros: vòng lặp mong muốn, thực tế, chênh lệch, ngủ một giây và lặp; mong muốn lưu trong ouro-store đã nhân bản ở Nấc 9, giống Kubernetes với etcd.`)
     + thin(`Sách trong thư mục không có chương riêng về vòng reconcile; DSGO chỉ nói trạng thái mong muốn ở mức một đoạn (tr.195). Phần còn lại lấy từ ghi chú kiến trúc Ouroboros của bạn.`),
   src:[["DSGO",195,"Ch.10 Kubernetes và trạng thái mong muốn"],["DSGO",148,"Ch.8 bầu leader cho bộ chạy job"],D9(392,"Ch.9 Membership and Coordination Services",488)] },

 { short:"Lỗi: chạy thừa", tag:"13.7 Lỗi và cách sửa", cls:"fail", title:"Vòng lặp chạy lại thì hỏng",
   scene: sceneRecFail,
   body: failBody({
     sym:`Mong muốn 3 bản mà cụm có 6; hoặc hai controller giành nhau, bản chạy lên rồi bị tắt liên tục.`,
     cause:`Vòng lặp ra lệnh tương đối ("chạy thêm 1") dựa trên thực tế chưa kịp cập nhật, nên vòng sau lặp lại lệnh. Chạy nhiều bản controller cho sẵn sàng cao mà không phân ai làm, mỗi bản đều sửa cùng một chênh lệch.`,
     fixes:[["Trạng thái tuyệt đối, tên cố định", `mỗi bản có tên (web-0, web-1, web-2) và ghi cả trạng thái đang khởi động; vòng sau thấy đã giao thì không giao lại. Chạy 100 lần ra như một lần.`, `phải lưu trạng thái trung gian và dọn khi khởi động thất bại.`],
            ["Bầu một controller", `dùng Raft hay lease trong etcd chỉ để bầu leader; chỉ leader chạy vòng lặp, như bộ chạy job ở DSGO tr.148.`, `vài giây không ai reconcile khi bầu lại.`]] })
     + OU(`Ghi chú kiến trúc nhận phần khó nhất là làm vòng reconcile idempotent.`),
   src:[["DSGO",148,"Ch.8 Raft chỉ để bầu leader cho bộ chạy job"],["DSGO",207,"Ch.10 tên mạng ổn định của StatefulSet"]] },

 { short:"Kubernetes", tag:"13.8 Cơ chế", cls:"", title:"Triển khai dịch vụ có trạng thái",
   scene: sceneK8s,
   body:`<p>Jeffery đóng gói proglog thành ảnh Docker dựng từ scratch (chỉ chứa tệp chạy) và một Helm chart với hai tài nguyên.</p>
     <p><b>StatefulSet</b> thay vì Deployment, vì dịch vụ có dữ liệu cần: tên mạng ổn định và duy nhất, ổ đĩa bền gắn theo từng Pod (PersistentVolumeClaim tên datadir), lên và co theo thứ tự, cập nhật cuốn có thứ tự. Dịch vụ không trạng thái, như một API dùng Postgres, thì Deployment là đủ.</p>
     <p><b>Service không đầu</b> không gom về một IP mà tạo bản ghi DNS cho từng Pod: <code>proglog-{id}.proglog.{namespace}.svc.cluster.local</code>. Một init container sinh cấu hình: proglog-0 bật bootstrap, các Pod sau tham gia qua địa chỉ của proglog-0. Probe kiểm tra sức khoẻ dùng grpc_health_probe.</p>`
     + lab(`Dựng cụm Kind, cài chart, rồi thử lỗi: xoá Pod leader và đo bao lâu ghi lại được; cắt mạng một Pod bằng NetworkPolicy và kiểm tra cụm vẫn ghi khi còn đa số.`),
   src:[["DSGO",195,"Ch.10 Deploy Applications with Kubernetes Locally"],["DSGO",207,"Ch.10 tính năng của StatefulSet"],["DSGO",208,"Ch.10 Deployment và StatefulSet, PVC datadir"],["DSGO",210,"Ch.10 init container, bootstrap, join"],["DSGO",214,"Ch.10 grpc_health_probe, kiểu Service"],["DSGO",215,"Ch.10 Service không đầu, DNS từng Pod"]] },

 { short:"Lỗi: Pod chết", tag:"13.8 Lỗi và cách sửa", cls:"fail", title:"Pod chết, ổ mất, địa chỉ sai",
   scene: sceneK8sFail,
   body: failBody({
     sym:`Pod khởi động lại với nhật ký rỗng; xoá Pod leader thì khách lỗi một lúc dài; các máy trong cụm không gọi được nhau.`,
     cause:`Deployment cho Pod tên ngẫu nhiên và không gắn ổ theo Pod. Khách vẫn gọi Pod cũ trong lúc nó khởi động lại hoặc đã mất vai trò leader. Raft lấy địa chỉ cục bộ của tầng truyền làm địa chỉ quảng bá nên máy tự báo là ::8400.`,
     fixes:[["StatefulSet và PVC", `Pod giữ tên, ổ đi theo Pod, dậy là có nhật ký và term cũ.`, `ổ mạng chậm hơn ổ cục bộ; co cụm để lại ổ thừa.`],
            ["Probe và resolver", `readiness probe với grpc_health_probe để chỉ phục vụ khi sẵn sàng; resolver phía khách lấy lại leader (13.4).`, `vài giây không ghi được trong lúc bầu.`],
            ["Quảng bá FQDN", `đặt địa chỉ quảng bá Raft bằng tên miền đầy đủ của Pod.`, `thêm cấu hình phải đúng ở mọi nơi.`]] }),
   src:[["DSGO",208,"Ch.10 Deployment và StatefulSet"],["DSGO",210,"Ch.10 probe"],["DSGO",214,"Ch.10 grpc_health_probe"],["DSGO",215,"Ch.10 quảng bá FQDN thay ::8400"]] },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 13",
   html: quizHTML,
   body:`<p>Mười hai câu chốt lại chương, mỗi câu gắn với một lỗi đã gặp. Chọn đáp án để xem giải thích và chỗ đọc.</p>`
     + lab(`Làm trọn proglog theo DSGO từ Ch.3 tới Ch.10: commit log, gRPC, mTLS và ACL, quan sát, Serf, Raft, cân bằng tải phía khách, Kubernetes.`)
     + lab(`Thay commit log bằng một kho khoá giá trị (map có snapshot) dưới cùng lớp Raft để kiểm chứng kho không biết mình được nhân bản; thêm khử trùng lệnh bằng số thứ tự khách như ở 12.6.`)
     + lab(`Viết một controller nhỏ: mong muốn lưu trong kho Raft, agent giả trên ba tiến trình; sửa mong muốn từ 3 thành 5 và giết agent ngẫu nhiên, kiểm tra số bản luôn quay về mong muốn và không bao giờ vượt.`)
     + note("tip", `<b>Chương sau.</b> Chương 14 chuyển sang log phân tán và hệ hướng sự kiện: nhật ký làm nguồn sự thật, Kafka bên trong, giao nhận tin cậy, exactly-once và xử lý luồng.`),
   src:[["DSGO",34,"Ch.3 commit log"],["DSGO",146,"Ch.8 Raft"],["DSGO",195,"Ch.10 Kubernetes"]] },
];
const LEARN = [["Nhật ký commit", 1], ["Máy trạng thái thật", 3], ["Khám phá", 5], ["Cân bằng tải", 7], ["Bảo mật", 9], ["Quan sát", 11], ["Reconcile", 13], ["Kubernetes", 15]];

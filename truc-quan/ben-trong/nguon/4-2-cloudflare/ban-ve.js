/* Bản vẽ bài 4.2 Cloudflare. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const T="M454 620H826",A="M454 620H574",A2="M454 870H515V640H574",G="M706 620H826",R="M640 556V488",L="M452 370H515V600H574",K="M640 734V806";
const B="M194 620H574",Y="M130 556V488",X="M130 734V870H324";
const GX="M706 620H1334",XG="M1206 870H1400V734",PT="M706 620H1074",TG="M1206 620H1334",XT="M1140 806V734";
const CG="M1400 484V556",CL="M1336 370H1206",LI="M1074 370H956",IR="M826 370H704",D="M640 306V234";
const E1="M194 870H515V640H574",E2="M194 870H260V640H330",K1="M194 620H330",K2="M452 620H574",M="M390 806V734";
const H1="M706 620H826",H1b="M954 620H1074",H2="M706 640H765V870H826",H2b="M954 870H1020V640H1074";
return{
CHON:"px",TOAN:[5,-56,1500,1090],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 khach:["maytinh","Khách",0,99,[[0,390,620],[11,390,620],[12,130,620]],"Nối tới nơi gần nhất, tưởng mình đang nói chuyện với máy chủ của trang web.","mọi bài toán","Mô tả chung"],
 kh2:["maytinh","Khách khác",4,9,[[0,390,870]]],kh3:["maytinh","Khách ở xa",10,11,[[0,390,870]]],
 goc:["maychu","Máy gốc",0,99,[[0,890,620],[12,890,620],[13,1400,620]],"Vẫn là một máy như lúc đầu. Giờ nó chỉ còn nhận câu hỏi từ tầng trên, và nên chặn mọi kết nối không tới từ lớp biên.","mọi bài toán","Mô tả chung"],
 px:["proxy","Proxy",3,99,[[0,640,620]],"Giải mã TLS, tính khóa cache, tìm bản có sẵn, trượt thì đi lấy. Bản mới viết bằng Rust, một tiến trình nhiều luồng.","1, 9","Cloudflare công bố, 2022"],
 ram0:["redis","Cache",3,18,[[0,640,370]]],
 luat:["bang","Luật cache",6,99,[[0,390,370]],"Quyết định thứ gì được giữ, giữ bao lâu, và hai URL nào được coi là một.","2","RFC 9111 và tài liệu Cloudflare"],
 gom:["bangkhoa","Khóa gom",9,99,[[0,640,870]],"Ghi những file đang có người đi lấy. Ai tới sau thì xem ké, không hỏi gốc nữa.","3","RFC 9111 mục 4, Cloudflare công bố, 2019"],
 any:["bando","Anycast",12,99,[[0,130,370]],"Mọi nơi cùng quảng bá một dải địa chỉ. Router đưa khách tới nơi gần theo đường mạng.","4","Cloudflare công bố, 2011 và 2013"],
 b20:["cum","Biên khác",12,12,[[0,390,870]]],
 b2:["cum","Biên khác",13,99,[[0,1140,870]],"Một trong hàng trăm nơi giống hệt nơi này. Nơi nào cũng chạy đủ dịch vụ, chết thì khách sang nơi khác.","4, 5","Cloudflare công bố"],
 tren:["cum","Tầng trên",15,99,[[0,1140,620]],"Một nơi gần máy gốc. Nơi khác trượt thì hỏi nó, chỉ nó được hỏi gốc.","5","Cloudflare công bố, 2021"],
 chu:["nguoi","Chủ trang",16,99,[[0,1400,370]],"Sửa nội dung ở gốc rồi ra lệnh xóa theo URL hoặc theo nhãn.","6","Mô tả chung"],
 lenh:["loa","Lệnh xóa",18,99,[[0,1140,370]],"Tỏa lệnh tới mọi nơi. Trên bản vẽ chỉ vẽ đường tới một nơi cho đỡ rối.","6","Cloudflare công bố, 2023 và 2024"],
 cm:["so","Chỉ mục nhãn",18,99,[[0,890,370]],"Từ một nhãn tìm ra ngay các file phải xóa. Cloudflare gọi dịch vụ này là CacheDB, nằm trên RocksDB.","6","Cloudflare công bố, 2024"],
 ssd:["ssd","Đĩa SSD",19,99,[[0,640,370],[20,640,370],[21,640,120]],"Chỉ nhận file đã có người xin lần thứ hai.","7","Cloudflare công bố, 2020"],
 ram:["redis","RAM tạm",21,99,[[0,640,370]],"File mới nằm đây trước. Không ai xin lại thì bị đẩy ra, chưa hề chạm tới đĩa.","7","Cloudflare công bố, 2020"],
 ke:["macna","Kẻ tấn công",22,99,[[0,130,870]],"Điều khiển rất nhiều máy cùng bắn gói rác. Anycast làm đòn bị chia cho nhiều nơi.","8","Cloudflare công bố, 2026"],
 xdp:["khien","Lọc gói",24,99,[[0,390,620]],"Chương trình eBPF chạy ngay trong driver. Gói khớp dấu vân tay thì bị vứt trước khi nhân tốn công.","8","Cloudflare công bố, 2018"],
 dosd:["vantay","Dò mẫu",24,99,[[0,390,870]],"Xem một ít gói mẫu, tìm điểm chung của đợt tấn công, tự viết luật rồi đẩy xuống card mạng.","8","Cloudflare công bố, 2024"],
 h1:["ho","Hồ 1",25,26,[[0,890,620]]],h2:["ho","Hồ 2",25,26,[[0,890,870]]],
 ho:["ho","Hồ kết nối",27,99,[[0,890,620]],"Những kết nối đã mở sẵn, luồng nào cần cũng mượn được. Chỉ đưa lại khi khớp địa chỉ, cổng và chứng chỉ.","9","Cloudflare công bố, 2022"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[T,0,2,"d"],[A,3,11,"d"],[G,3,12,"d"],[R,3,99,"d"],[A2,4,11,"d"],[L,6,99,"b"],[K,9,99,"d"],[B,12,23,"d"],[Y,12,99,"b"],[X,12,12,"d"],
[GX,13,14,"d"],[XG,13,14,"d"],[PT,15,24,"d"],[TG,15,99,"d"],[XT,15,99,"d"],[CG,16,99,"b"],[CL,18,99,"b"],[LI,18,99,"b"],[IR,18,99,"b"],[D,21,99,"d"],
[E1,22,23,"t"],[E2,24,99,"t"],[K1,24,99,"d"],[K2,24,99,"d"],[M,24,99,"b"],[H1,25,99,"d"],[H1b,25,99,"d"],[H2,25,26,"d"],[H2b,25,26,"d"]],
LOI:{2:[390,620],5:[640,370],8:[890,620],11:[390,870],14:[1400,620],17:[640,370],20:[640,370],23:[640,620],26:[640,620]},
/* nhịp: [[đường, loại chấm y|g|t|c|x, trễ giây, dừng ở (0..1)]…] */
CHAY:{0:[[T,"y",0],[ng(T),"g",1.2]],1:[[T,"y",0],[ng(T),"g",1.1],[T,"y",2.2],[ng(T),"g",3.3],[T,"y",4.4],[ng(T),"g",5.5]],2:[[T,"y",0],[ng(T),"g",1.1],[T,"y",2.2],[ng(T),"g",3.3],[T,"y",4.4],[ng(T),"g",5.5]],
3:[[A,"y",0],[R,"y",.5],[G,"y",1],[ng(G),"g",1.6],[ng(A),"g",2.2],[A,"y",3.4],[R,"y",3.9],[ng(R),"g",4.4],[ng(A),"g",4.9]],
4:[[A,"y",0],[R,"y",.5],[ng(R),"g",1],[ng(A),"g",1.5]],5:[[A2,"y",0],[R,"y",.8],[ng(R),"x",1.3],[ng(A2),"x",1.8]],6:[[A,"y",0],[L,"g",.4],[R,"y",1.1],[ng(R),"g",1.6],[ng(A),"g",2.1]],
7:[[A,"y",0],[G,"y",.5],[ng(G),"g",1.1],[ng(A),"g",1.6]],8:[0,1,2,3,4].flatMap(i=>[[i%2?A2:A,"y",i*.15],[G,"x",.7+i*.18]]),9:[[A,"y",0],[K,"y",.5],[G,"y",.9],[A2,"y",.3],[K,"y",1.1],[ng(G),"g",1.6],[ng(A),"g",2.1],[ng(A2),"g",2.1]],
10:[[A,"y",0],[ng(A),"g",.6]],11:[[A,"y",0],[ng(A),"g",.6],[A2,"y",0],[ng(A2),"x",2.4]],12:[[Y,"g",0],[B,"y",.3],[ng(B),"g",1.2],[X,"y",2.4],[ng(X),"g",3.2]],
13:[[GX,"y",0],[ng(GX),"g",1.3],[XG,"y",.3],[ng(XG),"g",1.4]],14:[0,1,2,3].flatMap(i=>[[GX,"x",i*.3],[XG,"x",.15+i*.3]]),15:[[PT,"y",0],[XT,"y",.2],[TG,"y",.9],[ng(TG),"g",1.3],[ng(PT),"g",1.8],[ng(XT),"g",1.8]],
16:[[CG,"g",0],[PT,"y",.6],[ng(PT),"g",1.5]],17:[[CG,"g",0],[R,"y",.4],[ng(R),"x",1]],18:[[CG,"g",0],[CL,"g",.5],[LI,"g",1],[IR,"g",1.5],[R,"y",2.3],[PT,"y",2.8],[TG,"y",3.6],[ng(TG),"g",4],[ng(PT),"g",4.4]],
19:[[PT,"y",0],[ng(PT),"g",.9],[R,"g",1.7]],20:[0,1,2,3,4].map(i=>[R,"x",i*.25]),21:[[PT,"y",0],[ng(PT),"g",.9],[R,"g",1.7],[R,"y",3],[D,"g",3.5]],
22:[[B,"y",0],[E1,"t",.2],[ng(B),"g",1.3]],23:[...[0,1,2,3,4,5].map(i=>[E1,"t",i*.2]),[B,"x",.3,.8],[B,"x",1,.7]],24:[...[0,1,2,3,4,5].map(i=>[E2,"t",i*.2]),[M,"g",.5],[K1,"y",.3],[K2,"y",.8],[ng(K2),"g",1.5],[ng(K1),"g",2]],
25:[[H1,"y",0],[H1b,"y",.5],[ng(H1b),"g",1],[ng(H1),"g",1.5]],26:[[H1,"y",0],[H1b,"y",.5],[H2,"x",.4],[H2b,"x",1],[H2,"x",1.3],[H2b,"x",1.9]],27:[[H1,"y",0],[H1b,"y",.5],[H1,"y",.4],[H1b,"y",.9],[ng(H1b),"g",1.5],[ng(H1),"g",2]],
28:[[Y,"g",0],[K1,"y",.3],[K2,"y",.8],[L,"g",1],[R,"y",1.4],[D,"y",1.9],[K,"y",2.4],[H1,"y",2.9],[H1b,"y",3.4],[TG,"y",3.9],[ng(TG),"g",4.4],[ng(H1b),"g",4.8],[ng(H1),"g",5.3],[ng(K2),"g",5.8],[ng(K1),"g",6.3],[E2,"t",1],[E2,"t",2],[E2,"t",3],[M,"g",2.5],[CL,"g",5],[LI,"g",5.5],[IR,"g",6]]},
VUNG:[["M306 -26H994Q1010 -26 1010 -10V1002Q1010 1018 994 1018H306Q290 1018 290 1002V-10Q290 -26 306 -26Z","Một nơi ở biên",306,16,13,"coban"]],
KH:{1:[270,250,760,760],12:[20,250,980,760],13:[540,250,970,760],19:[540,0,970,760],22:[20,250,760,760],25:[540,250,970,760]},
KYHIEU:[["maytinh","Máy người dùng"],["maychu","Máy gốc"],["proxy","Proxy"],["redis","Cache trong RAM"],["ssd","Đĩa SSD"],["bang","Bảng luật"],["bangkhoa","Khóa gom"],["bando","Anycast, nhiều nơi"],["cum","Một cụm máy"],["loa","Lệnh phát đi mọi nơi"],["so","Chỉ mục"],["khien","Bộ lọc gói"],["vantay","Dò mẫu chung"],["ho","Hồ kết nối"],["macna","Kẻ tấn công"]],
hinh:({el,C,D,R,luc})=>({
 maytinh:g=>{R(g,-44,-44,88,62,8);R(g,-34,-34,68,42,3,"k n2");D(g,"M-58 30H58L50 44H-50Z");D(g,"M-22 -18H8M-22 -6H20","n")},
 bando:g=>{C(g,0,0,54);el("ellipse",{cx:0,cy:0,rx:23,ry:54,class:"n"},g);D(g,"M-54 0H54M-46 -27H46M-46 27H46","n");[[-30,-22],[24,-30],[34,16],[-14,26]].forEach(([x,y])=>{D(g,`M${x} ${y+12}L${x-9} ${y-3}A10 10 0 1 1 ${x+9} ${y-3}Z`,"d")})},
 macna:g=>{D(g,"M-54 -30C-30 -44 30 -44 54 -30C54 8 36 30 14 24C6 20 -6 20 -14 24C-36 30 -54 8 -54 -30Z");D(g,"M-38 -12C-30 -22 -16 -18 -12 -6C-22 2 -34 0 -38 -12ZM38 -12C30 -22 16 -18 12 -6C22 2 34 0 38 -12Z","d");D(g,"M-22 46C-8 38 8 38 22 46","n")},
 loa:g=>{D(g,"M-46 -16H-22L20 -44V44L-22 16H-46Z");D(g,"M-34 16L-28 46H-12L-18 18","k n2");D(g,"M32 -18A26 26 0 0 1 32 18M42 -34A48 48 0 0 1 42 34","n")},
 ssd:g=>{R(g,-54,-40,108,80,8);[[-38,-26],[-8,-26],[-38,4],[-8,4]].forEach(([x,y])=>R(g,x,y,24,22,2,"k n2"));R(g,24,-26,18,52,2,"d");D(g,"M-34 40V48M-18 40V48M-2 40V48M14 40V48M30 40V48","n")},
 vantay:g=>{C(g,0,0,54);D(g,"M-30 26C-38 -34 38 -40 32 24M-18 34C-26 -18 24 -24 20 32M-6 38C-12 -4 10 -8 8 38","n")},
 ho:g=>{R(g,-54,-46,108,92,14);[-24,0,24].forEach((y,i)=>{D(g,`M-54 ${y}H-22M22 ${y}H54`,"n");R(g,-22,y-8,44,16,8,i==1?"d":"k n2")})}})
}})();

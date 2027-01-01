/* Bản vẽ bài 5.2 Discord. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const A="M196 620H324",T="M456 620H574",C1="M196 870H324",C2="M456 870H640V734",G="M706 620H824",H="M956 620H1074",P="M1206 620H1324";
const X1="M890 556V484",X2="M1140 556V484",X3="M1390 556V370H1206",NE="M1390 556V484",NB="M1324 370H1206",B1="M1140 734V806",B2="M1390 734V806";
const K="M390 734V806",KN="M456 870H574",SO="M324 870H196",Q="M390 556V484",Q1="M456 370H574",Q2="M706 370H824";
const nhieu=(d,k,n,b=.15)=>Array.from({length:n},(_,i)=>[d,k,i*b]);
return{
CHON:"guild",TOAN:[5,230,1500,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 an:["nguoi","An",0,99,[[0,130,620]],"Gõ một câu trong phòng chat. Không biết phòng có bao nhiêu người.","mọi bài toán","Mô tả chung"],
 chi:["nguoi","Chi",1,2,[[0,130,870]]],mb:["maychu","Máy chủ B",1,2,[[0,390,870]]],
 api:["cong","API",0,99,[[0,390,620]],"Nhận tin, kiểm quyền gửi, ghi vào kho, rồi báo cho guild. Cũng là nơi trả lời khi ai đó cuộn lại tin cũ.","mọi bài toán","Mô tả chung"],
 xem:["dam","Cả phòng",0,99,[[0,640,620],[2,640,620],[3,890,620],[4,890,370],[5,890,370],[6,1140,370]],"Những người đang mở app. Phải thấy tin theo cùng một thứ tự.","mọi bài toán","Mô tả chung"],
 guild:["guild","Guild",3,99,[[0,640,620]],"Đúng một tiến trình cho mỗi cộng đồng. Xếp thứ tự mọi tin, giữ trạng thái chung của phòng.","1","Discord, 2017 và 2023"],
 relay:["relay","Trạm",12,99,[[0,890,620]],"Giữ tối đa 15.000 phiên, kiểm quyền và phát thay cho guild. Phòng triệu người có khoảng 67 trạm.","4","Discord, 2023"],
 chia:["chia","Bộ chia",6,99,[[0,890,620],[11,890,620],[12,1140,620]],"Nhận một bản cho cả máy rồi phát cho từng phiên trong máy đó. Mỗi phiên luôn đi qua cùng một thợ để giữ thứ tự.","2","Discord, 2017: Manifold"],
 phien:["phien","Phiên",4,99,[[4,890,620],[5,890,620],[6,1140,620],[11,1140,620],[12,1390,620]],"Một tiến trình cho mỗi người đang mở app, giữ kết nối WebSocket.","1, 2","Discord, 2017"],
 bd:["nham","Bị động",9,99,[[0,1140,870],[11,1140,870],[12,1390,870]],"Người chưa bấm vào phòng. Chỉ nhận dấu có tin mới và lúc được nhắc tên.","3","Discord, 2023 và 2024"],
 nen:["nen","Bộ nén",15,99,[[0,1390,370]],"Một bộ nén cho cả kết nối, nhớ những gói đã gửi nên gói sau nhỏ hẳn đi.","5","Discord, 2024"],
 mot:["db","MongoDB",16,17,[[0,390,870]]],
 kho:["ngan","Kho tin",18,99,[[0,390,870],[23,390,870],[24,640,870]],"Tin cùng kênh nằm cạnh nhau, cắt thành ngăn 10 ngày. Ban đầu là Cassandra, từ 2022 là ScyllaDB.","6","Discord, 2017 và 2023"],
 so:["sotrong","Sổ trống",21,99,[[0,130,870]],"Nhớ ngăn nào của kênh nào không còn tin sống, để lần sau khỏi mở.","7","Discord, 2017"],
 dv:["gop","Lớp gộp",24,99,[[0,390,870]],"Nhiều người hỏi cùng một thứ thì chỉ đọc kho một lần. Cùng kênh thì vào cùng một máy.","8","Discord, 2023"],
 hd:["hangdoi","Hàng đợi",25,99,[[0,390,370]],"Giữ các tin chờ được đưa vào chỉ mục tìm kiếm. Tìm kiếm có hỏng thì tin vẫn nằm đây.","9","Discord, 2025"],
 gom:["xepthu","Bộ gom",27,99,[[0,640,370]],"Xếp tin theo cụm và chỉ mục sẽ tới, mỗi lô chỉ đi một nơi.","9","Discord, 2025"],
 tim:["timkiem","Tìm kiếm",25,99,[[0,640,370],[26,640,370],[27,890,370]],"Các cụm Elasticsearch nhỏ. Tin trong cộng đồng chia theo cộng đồng, tin riêng chia theo người.","9","Discord, 2025"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[T,0,99,"d"],[C1,1,2,"d"],[C2,1,2,"d"],[G,3,99,"d"],[X1,4,5,"d"],[H,6,99,"d"],[X2,6,11,"d"],[B1,9,11,"b"],[P,12,99,"d"],[X3,12,14,"d"],[B2,12,99,"b"],[NE,15,99,"d"],[NB,15,99,"d"],[K,16,99,"d"],[SO,21,99,"b"],[KN,24,99,"d"],[Q,25,99,"d"],[Q1,25,99,"d"],[Q2,27,99,"d"]],
LOI:{2:[640,620],5:[640,620],8:[1140,620],11:[640,620],14:[1390,620],17:[390,870],20:[390,870],23:[390,870],26:[640,370]},
/* nhịp: [[đường, loại chấm y|g|t|c|x, trễ giây, dừng ở (0..1)]…] */
CHAY:{0:[[A,"y",0],[T,"y",.5]],1:[[A,"y",0],[C1,"c",.3],[T,"y",.5],[C2,"c",.8]],2:[[A,"y",0],[C1,"c",.2],[C2,"x",.6],[T,"x",1.7]],
3:[[A,"y",0],[T,"y",.5],[G,"y",1],[A,"c",.5],[T,"c",1],[G,"c",1.5]],4:[[T,"y",0],[G,"y",.5],[X1,"y",1]],5:[...nhieu(G,"x",9,.18),[X1,"y",.6]],
6:[[T,"y",0],[G,"y",.5],...nhieu(H,"y",5,.12).map(c=>[c[0],c[1],c[2]+1]),...nhieu(X2,"y",4,.12).map(c=>[c[0],c[1],c[2]+1.6])],
7:[[G,"y",0],[H,"y",.5],[X2,"y",1]],8:[[G,"y",0],[H,"y",.5],...nhieu(X2,"x",8,.16).map(c=>[c[0],c[1],c[2]+.9])],9:[[G,"y",0],[H,"y",.5],[X2,"y",1],[B1,"g",1]],
10:[[T,"y",0],[G,"y",.5],[H,"y",1]],11:[...nhieu(T,"x",8,.16),[G,"y",.6],[H,"y",1.1]],12:[[G,"y",0],[G,"y",.15],[H,"y",.6],[H,"y",.75],[P,"y",1.2],[P,"y",1.35],[X3,"y",1.8]],
13:[[P,"y",0],[X3,"y",.5]],14:[[P,"y",0],...nhieu(X3,"x",5,.3).map(c=>[c[0],c[1],c[2]+.4])],15:[[P,"y",0],[NE,"y",.5],[NB,"g",1],[P,"y",.6],[NE,"y",1.1],[NB,"g",1.6]],
16:[[A,"y",0],[K,"y",.5]],17:[[K,"y",0],...nhieu(ng(K),"x",5,.3).map(c=>[c[0],c[1],c[2]+.5])],18:[[K,"y",0],[ng(K),"g",.6]],
19:[[A,"y",0],[K,"y",.5]],20:[...nhieu(K,"x",6,.25)],21:[[SO,"g",0],[ng(SO),"g",.5],[K,"y",1],[ng(K),"g",1.5]],
22:[[K,"y",0],[ng(K),"g",.5]],23:[...nhieu(K,"x",10,.1)],24:[...nhieu(K,"y",6,.1),[KN,"g",.9],[ng(KN),"g",1.5],...nhieu(ng(K),"g",5,.1).map(c=>[c[0],c[1],c[2]+2])],
25:[[Q,"y",0],[Q1,"y",.5]],26:[[Q,"y",0],[Q1,"x",.5,.9],[ng(Q1),"x",1.1],[Q1,"x",1.7,.9]],27:[[Q,"y",0],[Q,"c",.15],[Q1,"y",.5],[Q1,"c",.65],[Q2,"y",1.2],[Q2,"y",1.32],[Q2,"c",2]],
28:[[A,"y",0],[K,"y",.5],[KN,"y",1],[SO,"g",1],[T,"y",.9],[G,"y",1.4],[H,"y",1.9],[P,"y",2.4],[B2,"g",2.9],[NE,"y",2.9],[NB,"g",3.4],[Q,"y",1],[Q1,"y",1.5],[Q2,"y",2]]},
VUNG:[],
KH:{1:[20,470,760,540],3:[20,300,990,640],4:[300,240,760,560],6:[530,240,740,560],9:[530,240,740,780],12:[540,240,970,780],15:[760,240,740,780],16:[10,480,760,540],25:[240,240,760,540]},
KYHIEU:[["nguoi","Người gửi"],["dam","Cả phòng"],["cong","API"],["guild","Guild: xếp thứ tự"],["relay","Trạm phát"],["chia","Bộ chia"],["phien","Phiên"],["nham","Phiên bị động"],["nen","Bộ nén"],["ngan","Kho chia ngăn"],["sotrong","Sổ ngăn trống"],["gop","Lớp gộp câu hỏi"],["hangdoi","Hàng đợi"],["xepthu","Bộ gom"],["timkiem","Tìm kiếm"]],
hinh:({el,C,D,R,tru,luc})=>({
 dam:g=>{[[-34,-8,13],[34,-8,13],[0,-22,17]].forEach(([x,y,r])=>C(g,x,y,r));D(g,"M-58 44C-58 20 -46 12 -34 12S-22 16 -20 22");D(g,"M58 44C58 20 46 12 34 12S22 16 20 22");D(g,"M-28 50C-28 18 -16 4 0 4S28 18 28 50Z")},
 guild:g=>{luc(g);[-24,0,24].forEach((y,i)=>{C(g,-28,y,6,i?"k n2":"d");D(g,`M-12 ${y}H34`,i?"n":"n vg")})},
 relay:g=>{D(g,"M0 -12L-26 54H26Z");D(g,"M-15 26H15M-9 10H9","n");C(g,0,-20,10,"d");D(g,"M-20 -2A26 26 0 0 1 -20 -40M20 -2A26 26 0 0 0 20 -40M-36 8A44 44 0 0 1 -36 -50M36 8A44 44 0 0 0 36 -50","n")},
 chia:g=>{R(g,-54,-16,30,32,5);[-44,-14,16].forEach(y=>R(g,26,y,28,28,5));D(g,"M-24 0H0M0 0V-30H26M0 0H26M0 0V30H26","n");C(g,0,0,6,"d")},
 phien:g=>{C(g,0,0,50);R(g,-32,-14,24,28,5,"k n2");R(g,8,-14,24,28,5,"d");D(g,"M-8 -6H8M-8 6H8","n")},
 nham:g=>{C(g,0,0,50);D(g,"M-32 -4C-16 16 16 16 32 -4","n");D(g,"M-24 8L-32 18M-8 14L-11 26M8 14L11 26M24 8L32 18","n")},
 nen:g=>{R(g,-54,-46,108,92,8);D(g,"M-38 0H-14M-22 -8L-14 0L-22 8M38 0H14M22 -8L14 0L22 8","n");D(g,"M0 -32V32","n vg");D(g,"M-38 -26H-20M20 -26H38M-38 26H-20M20 26H38","n")},
 ngan:g=>{tru(g,0,0,100,108,14);D(g,"M-18 -18V46M18 -18V46","n");[[-34,-6],[-34,14],[0,-4],[0,16],[0,34],[34,6]].forEach(([x,y],i)=>R(g,x-9,y-5,18,10,2,i==2?"d":"k n2"))},
 sotrong:g=>{R(g,-42,-52,84,104,7);D(g,"M-42 -30H42","n");[-12,10,32].forEach((y,i)=>{R(g,-30,y-7,14,14,3,i==1?"d":"k n2");D(g,`M-6 ${y}H28`,"n")})},
 gop:g=>{luc(g);D(g,"M-46 -24L-10 0M-48 0H-10M-46 24L-10 0M-10 0H40M30 -9L40 0L30 9","n");C(g,-10,0,8,"d")},
 xepthu:g=>{R(g,-54,-46,108,92,7);D(g,"M-18 -46V46M18 -46V46M-54 0H54","n");[[-36,-22],[0,24],[36,-22]].forEach(([x,y],i)=>R(g,x-10,y-8,20,16,2,i==1?"d":"k n2"))},
 timkiem:g=>{R(g,-54,-46,72,92,7);D(g,"M-42 -28H4M-42 -10H-14M-42 8H-20M-42 26H-10","n");C(g,16,6,24);D(g,"M33 24L52 46","n vg");C(g,16,6,7,"d")}})
}})();

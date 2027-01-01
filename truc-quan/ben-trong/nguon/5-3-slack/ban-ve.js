/* Bản vẽ bài 5.3 Slack. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const A="M196 620H574",A1="M196 620H324",A2="M456 620H574",W="M706 620H824",S="M956 620H1074",S2="M1206 620H1324";
const MH="M130 556V484",KE="M640 734V870H456",KB="M324 870H130V734",WV="M890 556V484",VB="M824 370H640V556",CX="M1074 370H956",TR="M1390 734V806",CG="M890 806V734";
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
return{
CHON:"bien",TOAN:[-10,225,1530,870],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 khach:["maytinh","Máy Bình",0,99,[[0,130,620]],"App Slack trên laptop. Mở máy là muốn thấy ngay, rớt mạng là tự nối lại.","mọi bài toán","Mô tả chung"],
 man:["manhinh","Đang hiện",3,99,[[0,130,370]],"App chỉ tải và chỉ theo dõi những thứ đang nằm trên màn hình.","1, 5","Slack, 2017"],
 cua:["cua","Cửa vào",24,99,[[0,390,620]],"Chỉ nhận số người phục vụ kịp. Quá thì từ chối ngay, để app lùi bước rồi thử lại.","8","Cách làm chung, mình dựng lại"],
 bien:["bien","Biên",6,99,[[0,640,620]],"Máy đặt gần người dùng: giữ kết nối và giữ trí nhớ về cả công ty. Người cùng công ty vào cùng một máy.","2","Slack, 2017: Flannel"],
 kem:["hoso","Hồ sơ kèm",9,99,[[0,390,870]],"Hồ sơ của người lạ trong tin, được biên gửi đi trước khi tin tới.","3","Slack, 2017"],
 web:["maychu","Webapp",0,99,[[0,640,620],[5,640,620],[6,890,620]],"Code chính của Slack: kiểm quyền, ghi database, rồi báo để phát tin.","mọi bài toán","Mô tả chung"],
 mt:["maytin","Máy của công ty",10,11,[[0,890,370]]],
 vong:["vong","Vòng băm",12,99,[[0,890,370]],"Mỗi kênh thuộc về một máy giữ kênh, vòng băm cho biết máy nào. Giờ cao điểm mỗi máy giữ khoảng 16 triệu kênh.","4","Slack, 2023"],
 cham:["chamxanh","Chấm xanh",15,99,[[0,1140,370]],"Biết ai đang có mặt. Chỉ báo cho những người đang nhìn thấy họ trên màn hình.","5","Slack, 2017 và 2023"],
 db:["shard","Shard công ty",0,17,[[0,890,620],[5,890,620],[6,1140,620]]],
 vt:["vitess","Vitess",18,99,[[0,1140,620]],"Nhận câu SQL, tính xem dữ liệu ở shard nào rồi chuyển tới. Nhìn từ ngoài như một MySQL.","6","Slack, 2020"],
 sh:["shard","Shard kênh",18,99,[[0,1390,620]],"Nhiều cụm MySQL. Tin chia theo kênh nên công ty lớn được trải ra nhiều máy.","6","Slack, 2020"],
 tra:["bangtra","Bảng tra",21,99,[[0,1390,870]],"Chia theo người, cho biết thứ cần tìm nằm ở shard nào. Khỏi phải hỏi tất cả.","7","Tài liệu Vitess"],
 cg:["cogian","Co giãn",27,99,[[0,890,870]],"Nhìn CPU và số luồng đang bận, lấy số lớn hơn rồi thêm bớt máy.","9","Slack, 2021"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,23,"d"],[A1,24,99,"d"],[A2,24,99,"d"],[W,0,99,"d"],[MH,3,99,"b"],[S,6,99,"d"],[KE,9,99,"b"],[KB,9,99,"b"],[WV,10,99,"d"],[VB,10,99,"d"],[CX,15,99,"b"],[S2,18,99,"d"],[TR,21,99,"b"],[CG,27,99,"b"]],
LOI:{2:[130,620],5:[640,620],8:[130,620],11:[890,370],14:[130,620],17:[1140,620],20:[1390,620],23:[640,620],26:[890,620]},
/* nhịp: [[đường, loại chấm y|g|t|c|x, trễ giây, dừng ở (0..1)]…] */
CHAY:{0:[[A,"y",0],[W,"y",.9],[ng(W),"g",1.5],[ng(A),"g",2]],1:[[A,"y",0],[W,"y",.9],...nhieu(ng(W),"g",4,.12,1.5),...nhieu(ng(A),"g",4,.12,2)],2:[...nhieu(ng(A),"x",12,.14)],
3:[[MH,"g",0],[A,"y",.4],[ng(A),"g",1.3]],4:[[A,"y",0],[W,"y",.9],[ng(W),"g",1.4],[ng(A),"g",1.9]],5:[...nhieu(A,"x",10,.12),...nhieu(W,"x",5,.24,.9)],
6:[[A,"y",0],[ng(A),"g",.9],[A,"y",.5],[ng(A),"g",1.4],[W,"y",2],[ng(W),"g",2.5]],7:[[ng(W),"y",0],[ng(A),"y",.5],[A,"c",1.5],[ng(A),"c",2.4]],8:[[ng(A),"y",0],...nhieu(A,"x",6,.12,.9),...nhieu(ng(A),"x",6,.12,1.9)],
9:[[ng(W),"y",0],[KE,"c",.5],[KB,"c",1.4],[ng(A),"y",2]],10:[[WV,"y",0],[VB,"y",.5]],11:[...nhieu(WV,"x",8,.13),[VB,"y",.8]],
12:[[WV,"y",0],[VB,"y",.4],[WV,"c",.3],[VB,"c",.7],[WV,"g",.6],[VB,"g",1]],13:[[VB,"g",0],[ng(A),"g",1.2]],14:[...nhieu(ng(A),"x",14,.1)],15:[[CX,"g",0],[VB,"g",.5]],
16:[[W,"y",0],[S,"y",.5]],17:[...nhieu(S,"x",10,.11)],18:[[S,"y",0],[S2,"y",.5],[S,"c",.25],[S2,"c",.75],[S,"g",.5],[S2,"g",1]],
19:[[S,"y",0],...nhieu(S2,"y",5,.1,.5)],20:[...nhieu(S2,"y",5,.06),[ng(S2),"y",.7],[ng(S2),"y",.8],[ng(S2),"x",2.2]],21:[[S,"y",0],[S2,"y",.5],[TR,"c",1],[ng(TR),"g",1.5],[ng(S2),"g",2]],
22:[[A,"y",0],[ng(A),"g",.9]],23:[...nhieu(A,"x",14,.1)],24:[[A1,"y",0],[A2,"y",.5],[A1,"x",.3],[ng(A1),"x",.75],[A1,"x",.6],[ng(A1),"x",1.05],[A1,"y",2.3],[A2,"y",2.8]],
25:[[W,"y",0],[S,"y",.5]],26:[...nhieu(W,"y",3,.2),...nhieu(S,"x",3,.5,.5,.5)],27:[[CG,"g",0],[CG,"g",.25],[W,"y",.6],[S,"y",1.1],[W,"y",.8],[S,"y",1.3]],
28:[[A1,"y",0],[A2,"y",.5],[W,"y",1],[S,"y",1.5],[S2,"y",2],[TR,"c",2.5],[WV,"y",1.5],[VB,"y",2],[KE,"c",2.8],[KB,"c",3.6],[ng(A2),"y",4.2],[ng(A1),"y",4.7],[CX,"g",1],[CG,"g",.5]]},
VUNG:[],
KH:{1:[10,390,1000,460],3:[10,240,1000,640],9:[10,390,1000,640],10:[520,240,760,540],13:[20,240,1010,540],15:[520,240,760,540],16:[750,390,760,460],19:[750,490,760,540],22:[10,440,760,460],25:[510,440,760,560]},
KYHIEU:[["maytinh","Máy người dùng"],["manhinh","Đang hiện gì"],["cua","Cửa vào"],["bien","Máy ở biên"],["hoso","Hồ sơ kèm"],["maychu","Webapp"],["vong","Vòng băm kênh"],["chamxanh","Chấm xanh"],["vitess","Vitess"],["shard","Shard MySQL"],["bangtra","Bảng tra"],["cogian","Co giãn"]],
hinh:({el,C,D,R,tru,luc})=>({
 maytinh:g=>{R(g,-46,-42,92,60,6);D(g,"M-58 32H58L50 42H-50Z");R(g,-32,-28,34,14,4,"d");R(g,0,-8,32,14,4)},
 manhinh:g=>{R(g,-54,-46,108,92,8);D(g,"M-22 -46V46","n");[-28,-10,8,26].forEach((y,i)=>D(g,`M-44 ${y}H-32`,i==1?"n vg":"n"));D(g,"M-12 20V34H2M44 -20V-34H30M-12 -20V-34H2M44 20V34H30","n vg");C(g,16,0,9,"d")},
 cua:g=>{D(g,"M-46 52V-44Q-46 -52 -38 -52H38Q46 -52 46 -44V52");D(g,"M-58 52H58","n");D(g,"M-26 52V-32H26V52","n");C(g,14,10,5,"d");D(g,"M-16 -42H16","n vg")},
 bien:g=>{luc(g);tru(g,-14,4,44,52,8);D(g,"M18 -16A24 24 0 0 1 18 22M30 -26A40 40 0 0 1 30 32","n vg");C(g,-14,8,6,"d")},
 hoso:g=>{R(g,-54,-38,108,76,8);C(g,-28,-10,11,"d");D(g,"M-46 24C-46 8 -38 6 -28 6S-10 8 -10 24M8 -16H42M8 0H42M8 16H28","n")},
 maytin:g=>{R(g,-50,-50,100,100,8);D(g,"M-50 -24H50","n");C(g,-36,-37,4,"d");D(g,"M-32 -6H32V26H4L-10 40V26H-32Z","n")},
 vong:g=>{C(g,0,0,46);for(let i=0;i<8;i++){const a=i*Math.PI/4+.2;C(g,46*Math.cos(a),46*Math.sin(a),i%3?7:9,i%3?"k n2":"d")}D(g,"M0 0L26 -18","n vg");D(g,"M-16 -12H0M-16 2H-4M-16 16H6","n")},
 chamxanh:g=>{C(g,-8,-16,20);D(g,"M-46 46C-46 18 -28 10 -8 10S30 18 30 46Z");C(g,36,32,18);C(g,36,32,9,"d")},
 vitess:g=>{luc(g);D(g,"M-46 0H-16M-16 0L14 -24H40M-16 0H40M-16 0L14 24H40","n");D(g,"M30 -32L40 -24L30 -16M30 16L40 24L30 32","n");C(g,-16,0,8,"d")},
 bangtra:g=>{R(g,-54,-44,108,88,7);D(g,"M-54 -18H54M-54 8H54M-8 -44V44","n");C(g,-32,-31,6,"d");C(g,-32,-5,6,"k n2");C(g,-32,25,6,"k n2");D(g,"M8 -31H40M8 -5H28M8 25H40","n vg")},
 cogian:g=>{[[-50,30],[-22,50],[6,72]].forEach(([x,h],i)=>R(g,x,48-h,22,h,4,i==2?"d":"k"));D(g,"M44 44V-44M32 -32L44 -46L56 -32","n vg");D(g,"M-56 48H34","n")}})
}})();

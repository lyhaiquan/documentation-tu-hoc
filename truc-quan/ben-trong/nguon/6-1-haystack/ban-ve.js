/* Bản vẽ bài 6.1 Haystack. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const A0="M456 620H574",C0="M706 620H824",A="M196 620H324",CL="M456 620H824",C1="M456 620H574",C2="M706 620H824",T="M956 620H1074",
 ML="M890 734V806",FM="M1074 870H956",DN="M1140 484V556",WB="M130 556V370H324",DB="M456 370H574",DM="M706 370H890V556",KH_="M130 734V806",F4="M1206 620H1324",DL="M1390 734V806";
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
return{
CHON:"tap",TOAN:[-15,230,1540,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 khach:["nguoixem","Máy của Lan",0,99,[[0,390,620],[14,390,620],[15,130,620]],"Người xem ảnh và đăng ảnh. Một trang có thể có hàng chục tấm.","mọi bài toán","Mô tả chung"],
 cdn:["cloud","CDN",0,99,[[0,640,620],[14,640,620],[15,390,620]],"Cache thuê ngoài, ở gần người dùng. Đỡ gần hết lượt xem ảnh hot, nhưng bó tay với ảnh cũ.","mọi bài toán","Facebook, 2010"],
 may:["maychu","Máy lưu",0,99,[[0,890,620]],"Nhìn mục lục trong RAM, đọc đúng một lần từ đĩa, kiểm số bí mật và mã kiểm tra rồi trả ảnh.","1","Facebook, 2010: Haystack Store"],
 nas:["tudia","Tủ đĩa mạng",0,2,[[0,1140,620]]],
 tap:["tap","Tập 100 GB",3,99,[[0,1140,620]],"Một file rất lớn, ảnh nối đuôi nhau. Mỗi máy có khoảng 100 tập như vậy.","1, 4","Facebook, 2010: physical volume"],
 ml:["mucluc","Mục lục RAM",6,99,[[0,890,870]],"Mã ảnh ra chỗ nằm, 10 byte mỗi ảnh. Nhờ nó mà không phải quay đĩa để tìm.","2","Facebook, 2010"],
 fm:["filemuc","File mục lục",9,99,[[0,1140,870]],"Bản chụp của mục lục, ghi trễ. Nhờ nó máy bật lại trong vài chục giây.","3","Facebook, 2010: index file"],
 don:["choi","Dọn tập",12,99,[[0,1140,370]],"Chép ảnh còn sống sang tập mới, bỏ ảnh đã xóa và bản cũ.","4","Facebook, 2010: compaction"],
 web:["maychu","Web server",15,99,[[0,390,370]],"Nhận ảnh đăng lên, cắt bốn cỡ, hỏi danh bạ rồi gửi tới cả ba máy.","5","Facebook, 2010"],
 db:["danhba","Danh bạ",15,99,[[0,640,370]],"Ghi tập nào nằm ở ba máy nào, tập nào còn nhận ảnh. Cũng là nơi ghép ra link của ảnh.","5, 6, 7","Facebook, 2010: Haystack Directory"],
 ca:["ram","Cache",18,99,[[0,640,620]],"Chỉ giữ ảnh lấy từ máy còn đang nhận ảnh. Trúng khoảng 80%.","6","Facebook, 2010: Haystack Cache"],
 bm:["chia","Số bí mật",21,99,[[0,130,870]],"Số ngẫu nhiên nằm trong link và trong phần đầu của ảnh. Không khớp thì coi như không có.","7","Facebook, 2010: cookie"],
 f4:["khoi","f4, ảnh nguội",24,99,[[0,1390,620]],"10 khối thật, 4 khối kiểm, ở 14 tủ máy, cộng XOR ở nơi thứ ba. 2,1 lần thay vì 3,6.","8","Facebook, 2014"],
 dl:["vahinh","Máy dựng lại",27,99,[[0,1390,870]],"Tính lại đúng khúc ảnh đang cần từ 10 khối khác. Một nhóm khác dựng lại cả khối.","9","Facebook, 2014: backoff, rebuilder"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A0,0,14,"d"],[C0,0,14,"d"],[T,0,99,"d"],[ML,6,99,"b"],[FM,9,99,"b"],[DN,12,99,"b"],[A,15,99,"d"],[CL,15,17,"d"],[WB,15,99,"d"],[DB,15,99,"b"],[DM,15,99,"d"],[C1,18,99,"d"],[C2,18,99,"d"],[KH_,21,99,"b"],[F4,24,99,"d"],[DL,27,99,"b"]],
LOI:{2:[1140,620],5:[890,620],8:[890,620],11:[1140,620],14:[890,620],17:[890,620],20:[130,620],23:[1140,620],26:[1390,620]},
/* nhịp: [[đường, loại chấm y|g|t|c|x, trễ giây, dừng ở (0..1)]…] */
CHAY:{0:[[A0,"y",0],[C0,"y",.5],[T,"y",1],[ng(T),"g",1.5],[ng(C0),"g",2],[ng(A0),"g",2.5]],1:[[C0,"y",0],[T,"y",.5],[ng(T),"g",1],[ng(C0),"g",1.5]],2:[[C0,"y",0],[T,"x",.4],[ng(T),"x",.8],[T,"x",1.2],[ng(T),"x",1.6],[T,"x",2],[ng(T),"g",2.4]],
3:[[C0,"y",0],[T,"y",.5],[ng(T),"g",1],[ng(C0),"g",1.5]],4:[[C0,"y",0],[T,"y",.5],[ng(T),"g",1]],5:[...nhieu(C0,"y",4,.2),...nhieu(T,"x",8,.15,.5)],6:[[C0,"y",0],[ML,"c",.5],[ng(ML),"c",.8],[T,"y",1.2],[ng(T),"g",1.7],[ng(C0),"g",2.2]],
7:[...nhieu(ng(T),"c",6,.18),...nhieu(ML,"c",6,.18,.6)],8:[...nhieu(ng(T),"x",14,.12),...nhieu(C0,"x",3,.5)],9:[[FM,"c",0],[FM,"c",.2],[FM,"c",.4],[C0,"y",1],[T,"y",1.5],[ng(T),"g",2]],
10:[[T,"y",0],[T,"y",.3]],11:[...nhieu(T,"x",6,.2)],12:[[DN,"g",0],[T,"y",.3],[DN,"g",.3],[T,"y",.6],[DN,"g",.6]],
13:[[C0,"y",0],[T,"y",.5]],14:[...nhieu(C0,"x",8,.15)],15:[[WB,"y",0],[DB,"c",.8],[ng(DB),"c",1.1],[DB,"y",1.5],[DM,"y",1.9],[DM,"y",2],[DM,"y",2.1],[T,"y",2.6]],
16:[[DM,"y",0],[CL,"y",.4],[T,"y",1]],17:[...nhieu(CL,"x",10,.12),...nhieu(DM,"x",5,.24),...nhieu(T,"x",6,.2,.6)],18:[...nhieu(C1,"y",4,.15),...nhieu(ng(C1),"g",3,.15,.6),[C2,"y",.9],[ng(C2),"g",1.5],[DM,"y",.4]],
19:[[A,"y",0],[C1,"y",.5],[C2,"y",1],[ng(C2),"g",1.5],[ng(C1),"g",2],[ng(A),"g",2.5]],20:[...nhieu(A,"x",8,.14),...nhieu(ng(A),"x",7,.16,1)],21:[[KH_,"g",0],[A,"y",.5],[A,"x",.8],[C1,"y",1],[C1,"x",1.3],[C2,"y",1.5],[C2,"x",1.8],[ng(C2),"g",2.2],[ng(C1),"g",2.7]],
22:[[T,"y",0],[ng(T),"g",.6]],23:[...nhieu(T,"x",9,.14)],24:[...nhieu(F4,"y",5,.15),...nhieu(F4,"c",2,.15,.8)],25:[[F4,"y",0],[ng(F4),"g",.8]],26:[[F4,"y",0],...nhieu(ng(F4),"x",9,.13,.6)],
27:[[F4,"y",0],[DL,"y",.6],...nhieu(DL,"c",3,.1,.9),[ng(DL),"g",1.6],[ng(F4),"g",2]],
28:[[WB,"y",0],[DB,"c",.8],[DM,"y",1.3],[T,"y",2],[A,"y",.3],[C1,"y",.8],[C2,"y",1.3],[ML,"c",1.8],[F4,"y",2.5],[DL,"c",3],[ng(F4),"g",3.5],[ng(T),"g",4],[ng(C2),"g",4.5],[ng(C1),"g",5],[ng(A),"g",5.5],[KH_,"g",0],[FM,"c",1],[DN,"g",2.6]]},
VUNG:[],
KH:{1:[520,390,740,460],6:[520,440,740,560],12:[520,240,740,780],13:[520,240,740,780],15:[10,240,1010,540],16:[270,240,1010,540],19:[10,440,1010,560],22:[715,240,780,780]},
KYHIEU:[["nguoixem","Máy của người dùng"],["cloud","CDN"],["maychu","Máy chủ"],["tudia","Tủ đĩa mạng"],["tap","Tập ảnh"],["mucluc","Mục lục RAM"],["filemuc","File mục lục"],["choi","Dọn tập"],["danhba","Danh bạ"],["ram","Cache"],["chia","Số bí mật"],["khoi","Kho 10+4"],["vahinh","Máy dựng lại"]],
hinh:({el,C,D,R,tru,luc})=>({
 nguoixem:g=>{R(g,-52,-46,104,76,7);D(g,"M-16 48H16M0 30V48","n");R(g,-40,-34,34,24,3,"d");R(g,4,-34,36,24,3);R(g,-40,-4,34,22,3);R(g,4,-4,36,22,3,"d");},
 cloud:g=>{D(g,"M-34 32A22 22 0 0 1 -38 -10A26 26 0 0 1 8 -32A22 22 0 0 1 42 -6A20 20 0 0 1 38 32Z");R(g,-16,-10,30,24,3,"d");D(g,"M-16 22H14","n vg")},
 tudia:g=>{R(g,-46,-52,92,104,7);[-34,-12,10,32].forEach((y,i)=>{R(g,-36,y-7,58,14,3,i%2?"k n2":"d");C(g,33,y,3.5,"d")})},
 tap:g=>{D(g,"M-44 -52H26L44 -34V52H-44Z");[[-34,-38,24],[-6,-38,14],[-34,-18,14],[-16,-18,40],[-34,2,34],[4,2,22],[-34,22,20],[-10,22,30]].forEach(([x,y,w],i)=>R(g,x,y,w,13,2,i%3==1?"k n2":"d"))},
 mucluc:g=>{R(g,-54,-34,108,58,6);D(g,"M-54 -5H54M-18 -34V24M18 -34V24","n");C(g,-36,-19,4,"d");C(g,0,10,4,"d");C(g,36,-19,4,"d");D(g,"M-42 24V40M-22 24V40M-2 24V40M20 24V40M42 24V40","n vg")},
 filemuc:g=>{D(g,"M-38 -50H20L38 -32V50H-38Z");D(g,"M20 -50V-32H38","n");[-16,0,16,32].forEach((y,i)=>{C(g,-24,y,3.5,"d");D(g,`M-12 ${y}H${i==3?8:24}`,i==3?"n vg":"n")})},
 choi:g=>{D(g,"M34 -52L4 2","n");D(g,"M-20 -8L24 16L10 52H-44C-34 36 -30 14 -20 -8Z");D(g,"M-18 50L-8 22M-2 51L8 26","n vg");C(g,-46,-10,5,"d");C(g,-36,-30,4,"d")},
 danhba:g=>{R(g,-44,-52,92,104,8);D(g,"M-28 -52V52","n");D(g,"M-54 -30H-38M-54 0H-38M-54 30H-38","n vg");[-28,-6,16].forEach((y,i)=>{C(g,-10,y,4.5,"d");D(g,`M4 ${y}H${34-i*6}`,"n")})},
 ram:g=>{R(g,-54,-36,108,60,6);[-36,-12,12,36].forEach((x,i)=>R(g,x-9,-24,18,30,3,i%2?"k n2":"d"));D(g,"M-42 24V40M-26 24V40M-10 24V40M10 24V40M26 24V40M42 24V40","n vg")},
 chia:g=>{C(g,-24,0,24);C(g,-24,0,9,"d");D(g,"M0 0H54M38 0V18M52 0V14","n")},
 khoi:g=>{[[-40,-36],[-14,-36],[12,-36],[38,-36],[-40,-10],[-14,-10],[12,-10],[38,-10],[-40,16],[-14,16]].forEach(([x,y])=>R(g,x-10,y-10,20,20,3,"d"));[[12,16],[38,16],[-40,42],[-14,42]].forEach(([x,y])=>R(g,x-10,y-10,20,20,3))},
 vahinh:g=>{R(g,-50,-42,60,60,5);D(g,"M-50 6L-32 -14L-18 0L-8 -10L10 8","n vg");C(g,-34,-26,5,"d");D(g,"M20 50L46 24M14 30L40 56","n");C(g,30,40,17);D(g,"M22 40H38M30 32V48","n vg")}})
}})();

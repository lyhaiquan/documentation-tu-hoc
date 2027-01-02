/* Bản vẽ bài 4.1 DNS. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
/* đảo chiều một đường gấp khúc (M H V L) để chấm trả lời chạy ngược trên đúng dây đó */
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
/* p1, p2: một máy ở giữa */
const J0="M832 620H454",J1="M880 556V370H704",J2="M880 734V870H704",J3="M900 556V370H1076",J4="M900 734V870H1076";
/* máy bạn tự hỏi ba tầng */
const A1="M436 572L1096 170",A2="M450 600L1106 408",A3="M454 624L1106 648";
/* resolver hỏi thẳng, rồi hỏi qua cổng ngẫu nhiên */
const U="M454 620H574",U2="M454 890H640V738",B1="M686 574L1096 178",B2="M698 598L1106 406",B3="M704 622L1106 647",B4="M640 734V800H1450V774";
const P="M704 620H828",C1="M930 568L1104 200",C2="M944 590L1110 416",C3="M954 622L1106 647",C4="M948 652H1012V800H1450V774";
const K="M640 556V488",W="M1234 650H1384",G1="M1170 244V324",G2="M1170 504V584",X1="M954 130H1106",X2="M1386 130H1234",Y="M1234 130H1386";
const M1="M830 890H640V738",M2="M890 824V738",M3="M952 890H1030V650",Q="M640 734V824",I="M456 890H576",S="M1170 844V768",N1="M452 370H515V606",N2="M390 488V554";
const H1="M194 620H326",H2="M454 620H574",V="M130 554V488";
return{
CHON:"re",TOAN:[5,-56,1580,1116],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 may:["maytinh","Máy bạn",0,99,[[0,390,620],[26,390,620],[27,130,620]],"Chỉ chạy một <b>stub resolver</b> rất nhỏ: gửi một câu, chờ một câu. Hệ điều hành và trình duyệt thường nhớ thêm câu trả lời một lúc.","mọi bài toán","RFC 1034, RFC 9499"],
 web0:["maychu","Máy chủ web",0,0,[[0,390,370]]],
 web:["maychu","Máy chủ web",27,99,[[0,130,370]],"Đích thật sự. DNS chỉ cho biết địa chỉ của nó, sau đó máy bạn nói chuyện thẳng với nó.","mọi bài toán","RFC 1034"],
 nic:["danhba","NIC",1,2,[[0,890,620]]],
 mot:["danhba","Một máy chủ",3,5,[[0,890,620]]],
 k1:["maytinh","Máy khác",1,5,[[0,640,370]]],k2:["maytinh","Máy khác",1,5,[[0,640,870]]],k3:["maytinh","Máy khác",1,5,[[0,1140,370]]],k4:["maytinh","Máy khác",1,5,[[0,1140,870]]],
 hx:["maytinh","Hàng xóm",9,12,[[0,390,890]]],
 ham:["ham","Đường hầm TLS",27,99,[[0,390,620]],"DoT chạy trên cổng 853, DoH chạy trong HTTPS. Người đứng trên đường không đọc được tên bạn hỏi, resolver thì vẫn đọc được.","9","RFC 7858, RFC 8484"],
 re:["resolver","Resolver",9,99,[[0,640,620]],"Nhận một câu, đi hết cây, mang về một câu trả lời. Gộp những câu giống nhau đang chờ thành một.","3","RFC 1034 mục 5.3.3, RFC 5452"],
 cache:["redis","Cache",12,99,[[0,640,370]],"Nhớ câu trả lời, nhớ máy giữ từng vùng, và nhớ cả câu không có. Mỗi thứ tự hết hạn theo TTL do chủ vùng đặt.","4","RFC 1034, RFC 2308"],
 kiem:["kiemky","Kiểm chữ ký",24,99,[[0,640,890]],"Đi từ khóa gốc xuống từng vùng, kiểm từng chữ ký. Sai ở đâu là bỏ câu trả lời ở đó.","8","RFC 4033, 4034, 4035"],
 iana:["chungthu","Khóa gốc",24,99,[[0,390,890]],"Mã băm khóa của gốc, IANA công bố, ghi sẵn trong phần mềm resolver. Đây là thứ duy nhất phải tin trước.","8","IANA công bố"],
 cong:["xucxac","Cổng nguồn",21,99,[[0,890,620]],"Mỗi câu gửi đi từ một cổng UDP ngẫu nhiên, ID cũng ngẫu nhiên. Kẻ không nhìn thấy câu hỏi phải đoán trúng cả hai.","7","RFC 5452"],
 ke:["macna","Kẻ giả mạo",19,24,[[0,890,890]]],
 mat:["mat","Kẻ nghe lén",25,27,[[0,390,370]]],
 root:["goc","Gốc",6,99,[[0,1170,130]],"Chỉ nhớ ai giữ từng đuôi tên miền, khoảng 1.435 đuôi. Có 13 tên, từ A tới M, do 12 tổ chức vận hành.","2, 6","IANA và root-servers.org công bố"],
 r1:["resolver","Resolver",16,18,[[0,890,130]]],r2:["resolver","Resolver",16,17,[[0,1450,130]]],
 any:["bando","Anycast",18,99,[[0,1450,130]],"Khoảng 2.060 máy ở nhiều nước cùng nhận 13 địa chỉ. Mạng đưa gói tin tới một máy gần theo đường mạng.","6","root-servers.org công bố, RFC 3258"],
 tld:["nhanh","Máy giữ vn",6,99,[[0,1170,390]],"Chỉ nhớ ai giữ từng tên ngay dưới vn. Trả về bản ghi NS kèm glue, không trả về địa chỉ trang web.","2","RFC 1034, lời chỉ đường đo thật"],
 auth1:["tepvung","Máy vnnic.vn",6,14,[[0,1170,650]]],
 auth:["tepvung","Máy chính",15,99,[[0,1170,650]],"Giữ bản gốc của vùng vnnic.vn và là nơi duy nhất để sửa. Mỗi lần sửa phải tăng SERIAL trong bản ghi SOA.","2, 5","RFC 1034, vai trò chính và phụ là hình minh họa"],
 sec:["tepvung","Máy phụ",15,99,[[0,1450,650]],"Hỏi SERIAL, thấy mới thì chép qua TCP: AXFR chép cả vùng, IXFR chỉ chép phần đổi. Trả lời người hỏi ngang hàng với máy chính.","5","RFC 1034, 1995, 1996"],
 ky:["chiakhoa","Khóa vùng",24,99,[[0,1170,910]],"Ký sẵn mọi bản ghi trong vùng. KSK ký bộ khóa, ZSK ký dữ liệu. Mã băm của KSK nằm ở vùng cha, gọi là DS.","8","RFC 4034"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[["M390 554V488",0,0,"d"],[J0,1,2,"b"],[J1,1,2,"b"],[J2,1,2,"b"],[J3,1,2,"b"],[J4,1,2,"b"],[ng(J0),3,5,"d"],[ng(J1),3,5,"d"],[ng(J2),3,5,"d"],[ng(J3),3,5,"d"],[ng(J4),3,5,"d"],
[A1,6,8,"d"],[A2,6,8,"d"],[A3,6,8,"d"],[G1,6,99,"b"],[G2,6,99,"b"],[U,9,24,"d"],[U,25,26,"t"],[U2,9,12,"d"],[B1,9,20,"d"],[B2,9,20,"d"],[B3,9,20,"d"],[K,12,99,"d"],
[W,15,99,"b"],[B4,15,18,"d"],[X1,16,18,"d"],[X2,16,17,"d"],[Y,18,99,"b"],[M1,19,20,"t"],[M2,21,21,"x"],[M3,22,24,"t"],[P,21,99,"d"],[C1,21,99,"d"],[C2,21,99,"d"],[C3,21,99,"d"],[C4,25,99,"d"],
[Q,24,99,"d"],[I,24,99,"b"],[S,24,99,"b"],[N1,25,26,"t"],[N2,27,27,"x"],[H1,27,99,"c"],[H2,27,99,"c"],[V,27,99,"d"]],
LOI:{2:[890,620],5:[890,620],8:[390,620],11:[1170,130],14:[1170,650],17:[1170,130],20:[640,620],23:[640,620],26:[390,620]},
/* nhịp: [[đường, loại chấm y|g|t|c|x, trễ giây, dừng ở (0..1)]…] */
CHAY:{0:[["M390 554V488","y",0]],1:[[J0,"g",0],[J1,"g",.2],[J2,"g",.4],[J3,"g",.6],[J4,"g",.8]],2:[J0,J1,J2,J3,J4].flatMap((d,i)=>[[d,"g",i*.1],[d,"g",.5+i*.1],[d,"x",1+i*.1,.5]]),
3:[[ng(J0),"y",0],[J0,"g",1]],4:[[ng(J0),"y",0],[J0,"g",1],[ng(J3),"y",.6],[J3,"g",1.3]],5:[J0,J1,J2,J3,J4].flatMap((d,i)=>[[ng(d),"y",i*.1],[ng(d),"x",.4+i*.1,.8],[ng(d),"x",.8+i*.1,.6]]),
6:[[A1,"y",0],[ng(A1),"g",1.7],[A2,"y",3.3],[ng(A2),"g",4.8],[A3,"y",6.3],[ng(A3),"g",7.7]],7:[[A1,"y",0],[ng(A1),"g",1.7]],8:[[A1,"y",0],[ng(A1),"g",1.7],[A2,"y",3.3],[ng(A2),"g",4.8],[A3,"y",6.3],[ng(A3),"g",7.7]],
9:[[U,"y",0],[B1,"y",.5],[ng(B1),"g",1.8],[B2,"y",3],[ng(B2),"g",4],[B3,"y",5],[ng(B3),"g",5.9],[ng(U),"g",6.8]],10:[[U,"y",0],[B1,"y",.5],[ng(B1),"g",1.8],[U2,"y",2.4],[B1,"y",3],[ng(B1),"g",4.3]],
11:[[U,"y",0],[U2,"y",0],[B1,"y",.5],[B1,"y",.8],[B1,"y",1.1],[B1,"x",1.4,.8],[B1,"x",1.7,.7]],12:[[U,"y",0],[K,"y",.5],[ng(K),"g",1],[ng(U),"g",1.5],[U2,"y",2],[K,"y",2.6],[ng(K),"g",3.1],[ng(U2),"g",3.6]],
13:[[B3,"y",0],[ng(B3),"g",1]],14:[[B3,"x",0,.85],[B3,"x",.8,.85]],15:[[B3,"x",0,.85],[B4,"y",1.1],[ng(B4),"g",3.2],[W,"g",.2]],
16:[[X1,"y",0],[ng(X1),"g",.5],[X2,"y",.3],[ng(X2),"g",.8],[B1,"y",.2]],17:[[X1,"y",0],[X1,"y",.3],[X1,"x",.6],[X2,"y",.1],[X2,"x",.4],[X2,"x",.7],[B1,"y",0],[B1,"x",.4]],18:[[B1,"y",0],[Y,"y",1.2],[ng(Y),"g",1.7],[ng(B1),"g",2.2],[X1,"y",.4],[ng(X1),"g",.9]],
19:[[B3,"y",0],[ng(B3),"g",1.1],[M1,"t",.3,.9]],20:[[B3,"y",0],...[0,1,2,3,4,5].map(i=>[M1,"t",.2+i*.16]),[ng(B3),"g",1.7]],21:[[P,"y",0],[C3,"y",.4],...[0,1,2,3].map(i=>[M2,"t",.3+i*.25,.8]),[ng(C3),"g",1.5],[ng(P),"g",1.9]],
22:[[P,"y",0],[C3,"y",.4]],23:[[P,"y",0],[C3,"y",.4,.6],[M3,"t",.9],[ng(P),"t",1.7]],24:[[P,"y",0],[C3,"y",.4],[M3,"t",.6],[S,"g",.2],[ng(C3),"g",1.2],[ng(P),"g",1.6],[Q,"g",2.1],[I,"g",1.9]],
25:[[U,"y",0],[ng(U),"g",.8]],26:[[U,"y",0],[ng(N1),"t",.3],[ng(U),"g",1.3],[ng(N1),"t",1.6]],27:[[H1,"c",0],[H2,"c",.5],[N2,"x",.4,.9],[ng(H2),"c",1.3],[ng(H1),"c",1.8],[V,"y",2.4]],
28:[[H1,"c",0],[H2,"c",.4],[K,"y",.9],[P,"y",1.4],[C1,"y",1.8],[ng(C1),"g",2.8],[C2,"y",3.8],[ng(C2),"g",4.4],[C3,"y",5],[ng(C3),"g",5.5],[ng(P),"g",6],[Q,"g",6.5],[I,"g",6.4],[ng(H2),"c",7.1],[ng(H1),"c",7.5],[V,"y",8],[W,"g",1],[Y,"g",2]]},
VUNG:[["M1066 -26H1564Q1580 -26 1580 -10V1012Q1580 1028 1564 1028H1066Q1050 1028 1050 1012V-10Q1050 -26 1066 -26Z","Cây tên miền",1066,16,6,"coban"]],
KH:{1:[290,270,950,720],6:[289,-40,1000,810],9:[289,-40,1000,1036],13:[539,-40,1012,880],19:[539,270,787,740],22:[289,320,1000,740],25:[290,112,760,700],27:[20,112,760,700]},
KYHIEU:[["maytinh","Máy người dùng"],["maychu","Máy chủ"],["danhba","Danh bạ gộp một chỗ"],["resolver","Resolver"],["redis","Cache"],["goc","Máy gốc"],["nhanh","Máy giữ đuôi tên miền"],["tepvung","Máy giữ một vùng"],["bando","Anycast, nhiều nơi"],["xucxac","Số ngẫu nhiên"],["kiemky","Kiểm chữ ký"],["chungthu","Khóa gốc để tin"],["chiakhoa","Khóa ký của vùng"],["ham","Đường hầm mã hóa"],["macna","Kẻ giả mạo"],["mat","Kẻ nghe lén"]],
hinh:({el,C,D,R,luc})=>({
 maytinh:g=>{R(g,-44,-44,88,62,8);R(g,-34,-34,68,42,3,"k n2");D(g,"M-58 30H58L50 44H-50Z");D(g,"M-22 -18H8M-22 -6H20","n")},
 danhba:g=>{R(g,-44,-54,84,108,8);D(g,"M-28 -54V54","n");C(g,8,-20,11,"k n2");D(g,"M-12 8C-12 -4 28 -4 28 8","n");D(g,"M-12 26H28M-12 38H14","n");[-36,-10,16].forEach((y,i)=>R(g,40,y,14,20,3,i==1?"d":"k n2"))},
 resolver:g=>{luc(g);C(g,-6,-6,20,"k n2");D(g,"M9 9L26 26","n");D(g,"M-15 -6H3M-3 -13L4 -6L-3 1","n")},
 goc:g=>{D(g,"M0 -36L-36 6M0 -36V6M0 -36L36 6M-36 6L-50 42M-36 6L-24 42M0 6V42M36 6L24 42M36 6L50 42","n");C(g,0,-38,18,"d");[-36,0,36].forEach(x=>C(g,x,6,11));[-50,-24,0,24,50].forEach(x=>C(g,x,44,8,"k n2"))},
 nhanh:g=>{D(g,"M0 -40V0M0 -2L-38 36M0 -2V36M0 -2L38 36","n");C(g,0,-42,11,"k n2");C(g,0,-2,18,"d");[-38,0,38].forEach(x=>C(g,x,40,13))},
 tepvung:g=>{D(g,"M-40 -54H18L42 -30V54H-40Z");D(g,"M18 -54V-30H42","n");D(g,"M-26 -14H-8M6 -14H28M-26 4H-8M6 4H28M-26 22H-8M6 22H28","n");C(g,24,44,15,"d");D(g,"M17 44L22 49L31 39","n")},
 bando:g=>{C(g,0,0,54);el("ellipse",{cx:0,cy:0,rx:23,ry:54,class:"n"},g);D(g,"M-54 0H54M-46 -27H46M-46 27H46","n");[[-30,-22],[24,-30],[34,16],[-14,26]].forEach(([x,y])=>{D(g,`M${x} ${y+12}L${x-9} ${y-3}A10 10 0 1 1 ${x+9} ${y-3}Z`,"d")})},
 xucxac:g=>{D(g,"M0 -56L50 -28V28L0 56L-50 28V-28Z");D(g,"M-50 -28L0 0L50 -28M0 0V56","n");[[0,-28],[-34,0],[-16,30],[18,12],[34,24],[18,38],[34,-2]].forEach(([x,y])=>C(g,x,y,6,"d"))},
 macna:g=>{D(g,"M-54 -30C-30 -44 30 -44 54 -30C54 8 36 30 14 24C6 20 -6 20 -14 24C-36 30 -54 8 -54 -30Z");D(g,"M-38 -12C-30 -22 -16 -18 -12 -6C-22 2 -34 0 -38 -12ZM38 -12C30 -22 16 -18 12 -6C22 2 34 0 38 -12Z","d");D(g,"M-22 46C-8 38 8 38 22 46","n")},
 mat:g=>{D(g,"M-58 0C-34 -38 34 -38 58 0C34 38 -34 38 -58 0Z");C(g,0,0,20,"k n2");C(g,0,0,9,"d")},
 ham:g=>{D(g,"M-46 -38H46A13 38 0 0 1 46 38H-46A13 38 0 0 1 -46 -38Z");el("ellipse",{cx:-46,cy:0,rx:12,ry:38,class:"k"},g);D(g,"M-6 -2V-10A12 12 0 0 1 18 -10V-2","n");R(g,-12,-2,36,26,5,"d")},
 kiemky:g=>{R(g,-46,-54,72,96,6);D(g,"M-32 -34H12M-32 -18H12M-32 -2H-6","n");C(g,20,22,26,"k n2");D(g,"M8 22L17 31L33 13","n vg");D(g,"M39 41L54 56","n")},
 chungthu:g=>{R(g,-56,-44,112,76,7);D(g,"M-40 -24H10M-40 -8H-4M-40 8H-12","n");D(g,"M18 20L12 56L28 46L44 56L38 20","k n2");C(g,28,8,20,"d")},
 chiakhoa:g=>{C(g,-28,0,26);C(g,-28,0,9,"d");D(g,"M-2 0H54M34 0V20M50 0V16","n")}})
}})();

/* Bản vẽ bài 4.5 Zanzibar. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const T1="M456 370H574",T2="M456 620H574",T3="M456 870H574",HA="M456 660H515V830H574";
const P1="M456 370H515V620H574",P3="M456 870H515V620H574",PK="M704 620H826";
const A="M196 620H324",KC="M456 620H574",NC="M640 484V556",LU="M390 484V556";
const D1="M456 620H765V370H826",D2="M456 620H765V870H826",ND="M890 234V306",SD="M890 484V806",VE="M130 806V734";
const NH="M390 734V806",LP="M456 870H574",WD="M890 984V1028H640V984",W="M1190 984V1028H640V984";
const E1="M704 620H1040V370H1126",E2="M704 620H1040V870H1126",NE="M1190 234V306",SE="M1190 484V806",MG="M640 484V556";
const KH="M704 620H826",F1="M954 620H1040V370H1126",F2="M954 620H1040V870H1126",HT="M890 806V734";
return{
CHON:"kq",TOAN:[30,40,1260,1020],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 ud:["dichvu","Ứng dụng",0,99,[[0,390,620],[3,390,620],[4,130,620]],"Tài liệu, Lịch, Ảnh... Trước khi hiện gì cũng hỏi Zanzibar, kèm vé của nội dung.","mọi bài toán","Bài báo Zanzibar, 2019"],
 u2:["dichvu","Lịch",1,3,[[0,390,370]]],u3:["dichvu","Ảnh",1,3,[[0,390,870]]],
 q1:["bang","Bảng quyền",0,2,[[0,640,620]]],q2:["bang","Quyền của lịch",1,2,[[0,640,370]]],q3:["bang","Quyền của ảnh",1,2,[[0,640,870]]],
 kq:["khien","Kiểm quyền",3,99,[[3,640,620],[4,390,620]],"Nhận câu hỏi, mở nó ra theo luật và nhóm thành một biểu thức có hoặc không.","1","Bài báo Zanzibar, 2.4 và 3.2"],
 k1:["db","Kho bộ ba",3,99,[[3,890,620],[4,640,620],[9,640,620],[10,890,370],[20,890,370],[21,1190,370]],"Giữ các câu đối tượng # quan hệ @ người, mỗi câu kèm mốc giờ. Trong hệ thống thật là Spanner.","1","Bài báo Zanzibar, 3.1"],
 nhom:["nhomnguoi","Nhóm",6,99,[[6,640,370],[9,640,370],[10,890,120],[20,890,120],[21,1190,120]],"Cũng chỉ là những bộ ba nằm trong kho. Tài liệu trỏ tới nhóm, danh sách người nằm ở một chỗ.","2","Bài báo Zanzibar, 2.1"],
 luat:["sachluat","Luật",9,99,[[0,390,370]],"Mỗi kiểu đối tượng một bản: ai sửa được thì xem được, ai xem được thư mục cha thì xem được tài liệu.","3","Bài báo Zanzibar, 2.3"],
 k2:["db","Bản sao",10,99,[[0,890,870],[20,890,870],[21,1190,870]],"Nằm gần người dùng, trễ hơn bản gốc. Dùng được khi không cũ hơn vé.","4","Bài báo Zanzibar, 3.1.4"],
 ve:["tamve","Vé",12,99,[[0,130,870]],"Tên thật là zookie. Một mốc giờ cất cạnh nội dung, để quyền không bao giờ cũ hơn nội dung.","4","Bài báo Zanzibar, 2.2"],
 nhanh:["nhanhcay","Chia nhánh",15,99,[[0,390,870]],"Mọi nhánh của câu hỏi chạy cùng lúc. Một nhánh đúng là đủ để trả lời.","5","Bài báo Zanzibar, 3.2.3"],
 lp:["chimuc","Chỉ mục phẳng",18,99,[[0,640,870]],"Leopard. Tính sẵn mọi nhóm con cháu của từng nhóm, cập nhật theo dòng thay đổi từ kho.","6","Bài báo Zanzibar, 3.2.4"],
 mg:["dongho","Mốc tròn",21,99,[[0,640,370]],"Làm tròn mốc giờ về bội của 1 hoặc 10 giây để nhiều câu hỏi dùng chung câu trả lời.","7","Bài báo Zanzibar, 3.2.5"],
 ca:["redis","Cache",21,99,[[0,640,620]],"Cất cả câu trả lời con. Khóa có mốc giờ nên không bao giờ lẫn dữ liệu của hai thời điểm.","7","Bài báo Zanzibar, 3.2.5"],
 khoa:["bangkhoa","Bảng khóa",24,99,[[0,890,620]],"Ghi những câu đang được tính dở. Người tới sau đứng chờ và nhận chung kết quả.","8","Bài báo Zanzibar, 3.2.5"],
 hoi:["hoithem","Hỏi thêm",27,99,[[0,890,870]],"Quá ngưỡng mà chưa có trả lời thì gửi cùng câu hỏi tới bản sao khác, lấy câu về trước.","9","Bài báo Zanzibar, 3.2.7"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[T2,0,2,"d"],[T1,1,2,"d"],[T3,1,2,"d"],[HA,2,2,"d"],[P1,3,3,"d"],[T2,3,3,"d"],[P3,3,3,"d"],[PK,3,3,"d"],
[A,4,99,"d"],[KC,4,9,"d"],[NC,6,9,"b"],[LU,9,99,"b"],[D1,10,20,"d"],[D2,10,20,"d"],[ND,10,20,"b"],[SD,10,20,"b"],[VE,12,99,"b"],[NH,15,99,"d"],[LP,18,99,"d"],[WD,18,20,"b"],
[KC,21,99,"d"],[E1,21,23,"d"],[E2,21,23,"d"],[NE,21,99,"b"],[SE,21,99,"b"],[MG,21,99,"b"],[W,21,99,"b"],[KH,24,99,"d"],[F1,24,99,"d"],[F2,24,99,"d"],[HT,27,99,"b"]],
LOI:{2:[640,870],5:[640,620],8:[640,620],11:[890,870],14:[390,620],17:[390,870],20:[390,620],23:[1190,870],26:[1190,870]},
/* nhịp: [[đường, loại chấm y|g|t|c|x, trễ giây, dừng ở (0..1)]…] */
CHAY:{0:[[T2,"y",0],[ng(T2),"g",1.2]],1:[[T1,"y",0],[T2,"y",.3],[T3,"y",.6]],2:[[HA,"x",0],[HA,"x",.5],[T2,"y",.2]],3:[[P1,"y",0],[T2,"y",.3],[P3,"y",.6],[PK,"y",.9],[ng(PK),"g",1.6]],
4:[[A,"y",0],[KC,"y",.5],[ng(KC),"g",1.1]],5:[[A,"y",0],...[0,1,2,3,4,5].map(i=>[KC,"x",.4+i*.18])],6:[[A,"y",0],[KC,"y",.5],[NC,"g",.9]],
7:[[A,"y",0],[KC,"y",.5],[KC,"y",.7],[KC,"y",.9]],8:[[A,"y",0],...[0,1,2,3,4,5].map(i=>[KC,"x",.4+i*.18])],9:[[LU,"g",0],[A,"y",.3],[KC,"y",.8],[ng(KC),"g",1.4]],
10:[[A,"y",0],[D2,"y",.5],[ng(D2),"g",1.5],[SD,"g",.4]],11:[[SD,"g",0,.5],[A,"y",.4],[D2,"x",.9],[ng(D2),"x",1.9]],12:[[VE,"g",0],[A,"y",.5],[D2,"y",1,.7],[D1,"y",1.4],[ng(D1),"g",2.4]],
13:[[A,"y",0],[D2,"y",.5],[ng(D2),"g",1.5]],14:[[A,"y",0],[D2,"x",.4],[ng(D2),"x",1.3],[D2,"x",2.2],[ng(D2),"x",3.1]],15:[[NH,"y",0],[D1,"y",.5],[D2,"y",.5],[D1,"y",.7],[D2,"y",.7],[ng(D1),"g",1.6]],
16:[[NH,"y",0],[D1,"y",.5],[D2,"y",.5]],17:[[NH,"x",0],[NH,"x",.2],[NH,"x",.4],...[0,1,2,3].flatMap(i=>[[D1,"x",.5+i*.2],[D2,"x",.6+i*.2]])],18:[[WD,"g",0],[NH,"y",.4],[LP,"y",.9],[ng(LP),"g",1.5]],
19:[[A,"y",0],[D2,"y",.5],[ng(D2),"g",1.5]],20:[[A,"y",0],[D2,"x",.5],[A,"y",.4],[D2,"x",.9],[A,"y",.8],[D2,"x",1.3]],21:[[MG,"g",0],[KC,"y",.4],[ng(KC),"g",1],[KC,"y",1],[ng(KC),"g",1.6]],
22:[[KC,"y",0],[E2,"y",.5],[ng(E2),"g",1.5]],23:[...[0,1,2,3,4,5,6].flatMap(i=>[[KC,"y",i*.12],[E2,"x",.4+i*.12]])],24:[...[0,1,2,3,4,5].map(i=>[KC,"y",i*.12]),...[0,1,2,3,4].map(i=>[KH,"y",.5+i*.12,.9]),[F2,"y",1.1],[ng(F2),"g",2.1],[ng(KH),"g",2.9]],
25:[[KH,"y",0],[F2,"y",.5],[ng(F2),"g",1.5]],26:[[KH,"y",0],[F2,"x",.5,.9]],27:[[F2,"x",0,.85],[HT,"g",.8],[F1,"y",1.3],[ng(F1),"g",2.2]],
28:[[VE,"g",0],[A,"y",.4],[LU,"g",.5],[NH,"y",1],[LP,"y",1.4],[KC,"y",1.2],[MG,"g",.9],[KH,"y",1.8],[F2,"x",2.4,.85],[HT,"g",3],[F1,"y",3.5],[ng(F1),"g",4.4],[ng(KH),"g",5.2],[ng(KC),"g",5.7],[ng(A),"g",6.2],[W,"g",1],[NE,"g",.6],[SE,"g",1.5]]},
VUNG:[["M306 236H1049Q1065 236 1065 252V990Q1065 1006 1049 1006H306Q290 1006 290 990V252Q290 236 306 236Z","Zanzibar",306,216,21,"coban"]],
KH:{1:[200,250,760,760],4:[20,200,760,700],10:[20,20,1000,1030],13:[270,230,760,830],21:[280,230,1012,830],25:[540,230,760,830]},
KYHIEU:[["dichvu","Ứng dụng"],["khien","Kiểm quyền"],["db","Kho bộ ba, bản sao"],["nhomnguoi","Nhóm"],["sachluat","Luật suy ra"],["tamve","Vé ghi giờ"],["nhanhcay","Chia nhánh"],["chimuc","Chỉ mục phẳng"],["dongho","Mốc giờ tròn"],["redis","Cache"],["bangkhoa","Bảng khóa"],["hoithem","Hỏi thêm"],["bang","Bảng quyền riêng"]],
hinh:({el,C,D,R,luc})=>({
 dichvu:g=>{luc(g);D(g,"M-12 -24C-26 -24 -18 -4 -30 0C-18 4 -26 24 -12 24M12 -24C26 -24 18 -4 30 0C18 4 26 24 12 24","n");C(g,0,0,6,"d")},
 nhomnguoi:g=>{[[-32,-10],[32,-10]].forEach(([x,y])=>{C(g,x,y-16,12);D(g,`M${x-22} ${y+30}C${x-22} ${y+6} ${x+22} ${y+6} ${x+22} ${y+30}Z`)});C(g,0,-20,16);D(g,"M-30 42C-30 8 30 8 30 42Z");C(g,0,-20,5,"d")},
 sachluat:g=>{D(g,"M0 -36C-18 -50 -42 -50 -56 -44V38C-42 32 -18 32 0 46C18 32 42 32 56 38V-44C42 -50 18 -50 0 -36Z");D(g,"M0 -36V46M-42 -24C-32 -27 -22 -26 -14 -22M-42 -4C-32 -7 -22 -6 -14 -2M14 -22C22 -26 32 -27 42 -24M14 -2C22 -6 32 -7 42 -4","n")},
 tamve:g=>{D(g,"M-56 -34H56V-12A12 12 0 0 0 56 12V34H-56V12A12 12 0 0 0 -56 -12Z");D(g,"M24 -34V34","n");C(g,-16,0,20);D(g,"M-16 -12V0L-6 7","n vg")},
 nhanhcay:g=>{D(g,"M0 -32V-8M0 -8H-40V18M0 -8H40V18M0 -8V18","n");C(g,0,-42,13,"d");[-40,0,40].forEach(x=>C(g,x,32,13))},
 chimuc:g=>{[-40,-12,16].forEach((y,i)=>{R(g,-56,y,26,22,4,"d");D(g,`M-30 ${y+11}H-14`,"n");for(let k=0;k<3;k++)R(g,-14+k*24,y,20,22,4)})},
 hoithem:g=>{C(g,-40,0,13,"d");D(g,"M-26 -6L22 -32M-26 6L22 32","n");C(g,38,-34,15);C(g,38,34,15);D(g,"M31 34L36 40L46 28","n vg")}})
}})();

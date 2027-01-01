/* Bản vẽ bài 5.1 WhatsApp. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const T="M456 620H574",TB="M704 620H826",BT="M826 620H704";
const A="M196 620H324",M1="M704 620H826",ZB="M954 620H1126",PC="M954 620H1040V870H1126";
const HU="M640 734V806",BN="M390 806V734",XO="M456 870H574",AN="M196 596H250V370H574",AB="M704 370H1190V556",KD="M130 484V556",KN="M130 806V734";
return{
CHON:"tt",TOAN:[30,230,1260,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 an:["dienthoai","Máy An",0,99,[[0,390,620],[5,390,620],[6,130,620]],"Giữ khóa, giữ lịch sử chat, tự khóa tin trước khi gửi. Gửi lại cho tới khi có biên nhận.","mọi bài toán","Mô tả chung"],
 binh:["dienthoai","Máy Bình",0,99,[[0,890,620],[8,890,620],[9,1190,620]],"Nhận phong bì, mở bằng khóa của mình, lưu xong mới báo biên nhận.","mọi bài toán","Mô tả chung"],
 mc:["maychu","Máy chủ",0,2,[[0,640,620]]],gk:["day","Giữ kết nối",3,5,[[0,640,620]]],
 tt:["tientrinh","Tiến trình An",6,99,[[0,390,620]],"Một tiến trình Erlang nhỏ cho một kết nối, vùng nhớ riêng. Nó chết thì chỉ An bị rớt.","1, 2","Tài liệu Erlang; WhatsApp, 2012"],
 tb:["tientrinh","Tiến trình Bình",6,99,[[6,640,620],[8,640,620],[9,890,620]],"Giữ kết nối tới máy của Bình, có tin thì đẩy xuống ngay.","1, 2","Tài liệu Erlang; WhatsApp, 2012"],
 db:["manh","Danh bạ",9,99,[[0,640,620]],"Cho biết tiến trình nào đang giữ ai. Chia thành nhiều mảnh để các nhân CPU không tranh một ổ khóa.","3","Bài nói của WhatsApp, 2012"],
 hop:["hopthu","Hộp thư",12,99,[[0,640,870]],"Cất mọi tin trước khi đẩy. Mở app thì giao hết, có biên nhận thì xóa.","4","Bài nói của WhatsApp, 2012"],
 bn:["biennhan","Biên nhận",15,99,[[0,390,870]],"Mỗi tin một mã do máy gửi đặt. Chưa có biên nhận thì gửi lại, thấy mã cũ thì bỏ.","5","Cách làm chung, mình dựng lại"],
 kho:["anh","Kho ảnh",18,99,[[0,640,370]],"Ảnh và video đã khóa, tải lên qua HTTP. Tin nhắn chỉ chở đường dẫn và hình thu nhỏ.","6","Bài nói của WhatsApp, 2012"],
 khoa:["banhcoc","Bánh cóc",21,99,[[0,130,370]],"Mỗi tin một khóa, dùng xong hủy. Đổi lượt nói thì trộn thêm bí mật mới.","7","Signal, Double Ratchet"],
 kn:["khoanhom","Khóa nhóm",24,99,[[0,130,870]],"Phát cho cả nhóm một lần, sau đó mỗi tin chỉ phải khóa và tải lên một bản.","8","Meta, 2021: nhóm dùng Sender Key"],
 pc:["maytinh","Máy tính Bình",27,99,[[0,1190,870]],"Một thiết bị có khóa danh tính riêng. Người gửi khóa thêm một bản cho nó, không cần điện thoại.","9","Meta, 2021"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[T,0,5,"d"],[TB,0,0,"d"],[BT,1,2,"d"],[TB,3,5,"d"],[A,6,99,"d"],[T,6,99,"d"],[TB,6,8,"d"],[M1,9,99,"d"],[ZB,9,99,"d"],[HU,12,99,"d"],[BN,15,99,"b"],[XO,15,99,"b"],[AN,18,99,"d"],[AB,18,99,"d"],[KD,21,99,"b"],[KN,24,99,"b"],[PC,27,99,"d"]],
LOI:{2:[890,620],5:[640,620],8:[640,620],11:[1190,620],14:[390,620],17:[130,620],20:[640,620],23:[130,620],26:[130,620]},
/* nhịp: [[đường, loại chấm y|g|t|c|x, trễ giây, dừng ở (0..1)]…] */
CHAY:{0:[[T,"y",0],[TB,"y",.6]],1:[[BT,"y",0],[ng(BT),"y",.6],[T,"y",.3],[BT,"y",1.4],[ng(BT),"g",2]],2:[...[0,1,2,3].flatMap(i=>[[BT,"x",i*.7],[ng(BT),"x",i*.7+.4]])],3:[[T,"y",0],[TB,"y",.5]],
4:[[T,"y",0],[TB,"y",.5]],5:[...[0,1,2,3,4,5].map(i=>[T,"x",i*.15]),...[0,1,2,3,4,5].map(i=>[BT,"x",i*.15])],6:[[A,"y",0],[T,"y",.5],[TB,"y",1]],
7:[[A,"y",0],[T,"y",.5],[TB,"y",1]],8:[...[0,1,2,3,4,5,6].map(i=>[T,"x",i*.13,.95])],9:[[T,"y",0],[M1,"y",.5],[ZB,"y",1]],
10:[[T,"y",0],[M1,"y",.5],[ZB,"y",1]],11:[[T,"y",0],[M1,"y",.5],[ZB,"x",1,.6]],12:[[T,"y",0],[HU,"y",.5],[ng(HU),"y",2],[M1,"y",2.5],[ZB,"y",3]],
13:[[T,"y",0],[HU,"y",.5],[M1,"y",.6],[ZB,"y",1.1]],14:[[T,"y",0],[M1,"y",.5],[ZB,"y",1],[ng(ZB),"x",1.6,.5],[T,"x",2.4],[M1,"x",2.9],[ZB,"x",3.4]],15:[[T,"y",0],[M1,"y",.5],[ZB,"y",1],[ng(ZB),"g",1.6],[ng(M1),"g",2.1],[ng(T),"g",2.6],[BN,"g",3],[XO,"g",3.2]],
16:[[A,"y",0],[T,"y",.5]],17:[...[0,1,2,3,4,5].map(i=>[A,"x",i*.15]),[A,"y",1]],18:[[AN,"y",0],[AN,"y",.15],[AN,"y",.3],[A,"g",.5],[T,"g",1]],
19:[[A,"y",0],[T,"y",.5]],20:[[A,"y",0],[T,"x",.5],[A,"y",.4],[T,"x",.9]],21:[[KD,"g",0],[A,"g",.5],[T,"g",1],[KD,"g",1.2],[A,"g",1.7],[T,"g",2.2]],
22:[[A,"y",0],[A,"y",.2],[A,"y",.4]],23:[...[0,1,2,3,4,5,6,7].map(i=>[A,"x",i*.12])],24:[[KN,"g",0],[A,"g",.5],[T,"g",1]],
25:[[M1,"y",0],[ZB,"y",.5]],26:[[M1,"y",0],[ZB,"x",.5,.7]],27:[[M1,"y",0],[M1,"g",.15],[ZB,"y",.5],[PC,"g",.65]],
28:[[KD,"g",0],[A,"g",.5],[T,"g",1],[HU,"g",1.5],[M1,"g",1.5],[ZB,"g",2],[PC,"g",2],[ng(ZB),"g",3],[ng(M1),"g",3.5],[BN,"g",4],[XO,"g",4.3],[ng(T),"g",4],[ng(A),"g",4.5],[AN,"y",.8],[AB,"y",2.2],[KN,"g",1]]},
VUNG:[["M306 510H999Q1015 510 1015 526V990Q1015 1006 999 1006H306Q290 1006 290 990V526Q290 510 306 510Z","Máy chủ: chỉ thấy phong bì",306,1048,6,"coban"]],
KH:{1:[260,250,760,760],6:[20,230,1000,830],9:[280,230,1012,840],16:[20,230,760,840],25:[540,230,760,840]},
KYHIEU:[["dienthoai","Điện thoại"],["maychu","Máy chủ"],["day","Giữ kết nối"],["tientrinh","Tiến trình nhỏ"],["manh","Danh bạ chia mảnh"],["hopthu","Hộp thư"],["biennhan","Biên nhận"],["anh","Kho ảnh"],["banhcoc","Khóa bánh cóc"],["khoanhom","Khóa nhóm"],["maytinh","Thiết bị kèm"]],
hinh:({el,C,D,R,luc})=>({
 dienthoai:g=>{R(g,-30,-54,60,108,10);D(g,"M-10 -44H10","n");R(g,-20,-28,30,16,5,"d");R(g,-10,-4,30,16,5);C(g,0,40,4,"d")},
 maytinh:g=>{R(g,-46,-42,92,60,6);D(g,"M-58 32H58L50 42H-50Z");R(g,-32,-28,34,14,4,"d");R(g,0,-8,32,14,4)},
 day:g=>{R(g,-58,-24,40,48,7);R(g,18,-24,40,48,7);D(g,"M-18 0H18","n vg");D(g,"M-46 -8H-30M-46 8H-30M30 -8H46M30 8H46","n")},
 tientrinh:g=>{C(g,0,0,44);C(g,0,0,10,"d");D(g,"M0 -28A28 28 0 0 1 28 0M0 28A28 28 0 0 1 -28 0","n")},
 manh:g=>{[[-48,-44],[4,-44],[-48,4],[4,4]].forEach(([x,y],i)=>{R(g,x,y,44,40,5);C(g,x+13,y+20,5,"d");D(g,`M${x+24} ${y+20}H${x+36}`,"n")})},
 hopthu:g=>{D(g,"M-54 40V-10C-54 -48 2 -48 2 -10V40Z");D(g,"M-26 -38H28C54 -38 56 -24 56 -6V40H2","n");R(g,-42,-2,30,18,3,"d");D(g,"M30 -38V-58H48","n vg")},
 biennhan:g=>{D(g,"M-38 -52H38V48L26 38L13 48L0 38L-13 48L-26 38L-38 48Z");D(g,"M-24 -30H24M-24 -14H8","n");D(g,"M-22 12L-12 22L4 2M0 20L4 22L22 2","n vg")},
 anh:g=>{R(g,-54,-42,108,84,8);C(g,-26,-16,9,"d");D(g,"M-54 30L-14 -6L10 18L26 4L54 30","n")},
 banhcoc:g=>{D(g,Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,b=a+Math.PI/4,p=(r,t)=>(r*Math.cos(t)).toFixed(1)+" "+(r*Math.sin(t)).toFixed(1);return(i?"L":"M")+p(34,a)+"L"+p(54,b-.12)}).join("")+"Z");C(g,0,-5,11,"d");D(g,"M0 4V20","n")},
 khoanhom:g=>{C(g,-28,0,20);C(g,-28,0,6,"d");D(g,"M-8 0H30M18 0V14M30 0V14","n");[-32,0,32].forEach(y=>C(g,48,y,8,"d"))}})
}})();

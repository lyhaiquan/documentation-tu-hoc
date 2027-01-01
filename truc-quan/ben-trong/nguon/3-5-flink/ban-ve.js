/* Bản vẽ bài 3.5 Flink. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const A="M196 620H324",L="M456 620H824",B="M456 620H574",C="M706 620H824",NM="M130 484V556",CS="M390 484V556",NR="M456 370H574",TT="M390 734V806",AN="M456 870H574",HD="M130 806V734",NK="M706 870H824";
return{
CHON:"tho",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 nguon:["nguonlai","Nguồn",0,99,[[0,130,620]],"Kafka chẳng hạn. Điều bắt buộc: đọc lại được từ một vị trí cũ.","mọi bài toán","Tài liệu Flink 1.20"],
 noi:["noinhan","Nơi nhận",0,99,[[0,890,620]],"Chỗ kết quả đi ra: một topic, một bảng, một màn hình.","mọi bài toán","Tài liệu Flink 1.20"],
 lo:["chaylo","Chạy lô",0,2,[[0,390,620]]],
 tho:["thotinh","Các thợ",3,99,[[3,390,620]],"Chạy mãi không nghỉ. Sự kiện tới là tính ngay.","1","Tài liệu Flink 1.20, tự làm"],
 cua:["cuaso","Cửa sổ",6,99,[[0,390,370]],"Gom theo giờ ghi trên sự kiện, không theo giờ nó tới.","2","Tài liệu Flink 1.20, tự làm"],
 wm:["moccuoi","Watermark",9,99,[[0,130,370]],"Lời hứa: sẽ không còn sự kiện nào cũ hơn giờ này.","3","Tài liệu Flink 1.20, tự làm"],
 re:["ngare","Ngã rẽ muộn",12,99,[[0,640,370]],"Kẻ tới sau khi cửa đã đóng. Giữ lại, không âm thầm vứt.","4","Tài liệu Flink 1.20, tự làm"],
 tt:["trangthai","Trạng thái",15,99,[[0,390,870]],"Con số đang đếm dở, nằm ngay trong máy của thợ.","5","Tài liệu Flink 1.20, tự làm"],
 anh:["khoanh","Ảnh chụp",18,99,[[0,640,870]],"Ảnh của mọi thợ, cắt ở cùng một chỗ trên dòng dữ liệu.","6","Bài báo 2015, tự làm"],
 hai:["haipha","Ghi hai pha",21,99,[[0,640,620]],"Gửi trước, chốt sau. Chưa chốt thì chưa ai thấy.","7","Tài liệu Flink 1.20, tự làm"],
 hd:["hangdoi","Hàng có hạn",24,99,[[0,130,870]],"Hàng đầy thì người gửi phải đứng lại.","8","Tài liệu Flink 1.20, tự làm"],
 nk:["nhomkhoa","Nhóm khóa",27,99,[[0,890,870]],"Trạng thái chia sẵn thành nhiều hộc nhỏ, dễ chuyển chủ.","9","Tài liệu Flink 1.20, tự làm"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[L,0,20,"d"],[B,21,99,"d"],[C,21,99,"d"],[CS,6,99,"b"],[NM,9,99,"b"],[NR,12,99,"d"],[TT,15,99,"d"],[AN,18,99,"b"],[HD,24,99,"b"],[NK,27,99,"b"]],
LOI:{2:[390,620],5:[390,620],8:[390,370],11:[130,370],14:[390,620],17:[390,870],20:[890,620],23:[390,620],26:[640,870]},
CHAY:{0:[...nhieu(A,"c",8,.2),[L,"g",1.2]],1:[...nhieu(A,"c",10,.1),[L,"g",1.9]],2:[...nhieu(A,"x",10,.15),[L,"x",2]],3:[...nhieu(A,"c",6,.25),...nhieu(L,"g",6,.25,.5)],
4:[...nhieu(A,"c",6,.25),[L,"g",1],[L,"g",1.6]],5:[...nhieu(A,"x",3,.2),...nhieu(A,"c",12,.06,.8),[L,"x",1.8]],6:[[CS,"y",0],...nhieu(A,"c",6,.2),[CS,"y",.8],[L,"g",1.5]],
7:[...nhieu(A,"c",6,.2),[CS,"y",.5],[L,"g",1.4]],8:[...nhieu(A,"c",5,.15),[L,"x",.7],...nhieu(A,"x",3,.2,1.1)],9:[[NM,"y",0],...nhieu(A,"c",4,.2,.2),[A,"y",1.1],[CS,"y",1.5],[L,"g",1.9]],
10:[...nhieu(A,"c",5,.2),[A,"y",1.1],[L,"g",1.6]],11:[...nhieu(A,"c",3,.2),[A,"y",.7],[L,"g",1],...nhieu(A,"x",3,.25,1.3)],12:[...nhieu(A,"c",3,.2),[CS,"y",.5],[NR,"x",.9],[NR,"x",1.2],[L,"g",1.1],[L,"g",1.7]],
13:[...nhieu(A,"c",6,.2),...nhieu(L,"g",3,.3,.6)],14:[...nhieu(A,"x",14,.08),[L,"g",1]],15:[...nhieu(A,"c",6,.15),...nhieu(TT,"g",6,.15,.4),[L,"g",1.5]],
16:[...nhieu(A,"c",5,.2),...nhieu(TT,"g",5,.2,.3)],17:[...nhieu(A,"c",4,.15),...nhieu(TT,"x",5,.15,.5),[L,"x",1.4]],18:[...nhieu(A,"c",3,.15),[A,"y",.5],[TT,"y",.9],[AN,"y",1.3],...nhieu(A,"c",4,.15,.7),[L,"g",1.6]],
19:[...nhieu(A,"c",5,.2),...nhieu(L,"g",3,.3,.5)],20:[...nhieu(A,"c",4,.2),[L,"g",.5],[L,"g",.8],[L,"x",1.3],[L,"x",1.6]],21:[...nhieu(B,"y",3,.2),[A,"y",.4],[TT,"y",.7],[AN,"y",1],...nhieu(C,"g",3,.15,1.5)],
22:[...nhieu(A,"c",6,.15),[B,"g",.8],[C,"g",1.3]],23:[...nhieu(A,"x",16,.07),[B,"g",1],[C,"g",1.5]],24:[...nhieu(A,"c",4,.3),[HD,"y",.2],[HD,"y",.7],[HD,"y",1.2],[B,"g",1],[C,"g",1.5]],
25:[...nhieu(TT,"y",3,.2),...nhieu(AN,"y",3,.2,.4)],26:[...nhieu(TT,"x",6,.1),...nhieu(AN,"x",10,.1,.4)],27:[[TT,"y",0],[AN,"y",.4],[NK,"y",.8],[NK,"y",1],[NK,"y",1.2],...nhieu(A,"c",4,.2,.3)],
28:[...nhieu(A,"c",6,.25),[NM,"y",.2],[CS,"y",.7],[NR,"x",1.1],...nhieu(TT,"g",3,.25,.5),[AN,"y",1.2],[NK,"y",1.6],[HD,"y",.6],[B,"g",1.2],[C,"g",1.7]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["nguonlai","Nguồn"],["noinhan","Nơi nhận"],["chaylo","Chạy lô"],["thotinh","Các thợ"],["cuaso","Cửa sổ"],["moccuoi","Watermark"],["ngare","Ngã rẽ muộn"],["trangthai","Trạng thái"],["khoanh","Ảnh chụp"],["haipha","Ghi hai pha"],["hangdoi","Hàng có hạn"],["nhomkhoa","Nhóm khóa"]],
hinh:({el,C,D,R,tru,luc})=>({
 nguonlai:g=>{for(let y=0;y<3;y++){R(g,-50,-38+y*27,100,20,3);for(let x=0;x<4;x++)D(g,`M${-30+x*20} ${-38+y*27}V${-18+y*27}`,"n vg")}},
 noinhan:g=>{R(g,-44,-42,88,84,6);D(g,"M-28 -16H28M-28 4H28M-28 24H6","n");D(g,"M14 24L21 31L33 17","n vg")},
 chaylo:g=>{C(g,0,0,42);D(g,"M12 -28C-6 -24 -14 -8 -8 8C-2 22 14 26 26 18C6 34 -24 24 -28 0C-30 -18 -14 -32 12 -28Z","n vg")},
 thotinh:g=>{for(const[x,y]of[[-28,-24],[28,-24],[-28,28],[28,28]]){C(g,x,y,18,"n");D(g,`M${x-7} ${y-8}L${x+9} ${y}L${x-7} ${y+8}Z`,"n vg")}},
 cuaso:g=>{for(let i=0;i<3;i++)R(g,-52+i*36,-30,32,48,3,i==1?"d":"k");D(g,"M-52 32H50M43 25L50 32L43 39","n vg");for(const x of[-44,-30,-8,2,8,30])C(g,x,-6+(x%3)*4,4,"n")},
 moccuoi:g=>{D(g,"M-50 20H50","n");for(const x of[-38,-22,-8])C(g,x,20,6,"d");for(const x of[24,40])C(g,x,20,6,"k");D(g,"M8 -40V40","n vg");D(g,"M8 -40H38L30 -29L38 -18H8","n vg")},
 ngare:g=>{D(g,"M-50 12H46M37 3L46 12L37 21","n");D(g,"M-22 12C-4 12 0 -28 22 -28H38M29 -37L38 -28L29 -19","n vg");C(g,-38,12,7,"d")},
 trangthai:g=>{tru(g,0,-4,76,76,12);D(g,"M-20 8H20M-20 22H8","n vg")},
 khoanh:g=>{R(g,-48,-28,96,64,8);D(g,"M-20 -28L-12 -42H12L20 -28","n");C(g,0,4,20);C(g,0,4,9,"d");C(g,35,-14,4,"k")},
 haipha:g=>{R(g,-50,-30,40,60,5);R(g,10,-30,40,60,5);D(g,"M-40 -8H-20M-40 8H-20","n vg");D(g,"M20 0L28 9L42 -9","n vg");D(g,"M-8 0H8","n")},
 hangdoi:g=>{D(g,"M-46 -22H46M-46 22H46","n");for(let i=0;i<4;i++)R(g,-34+i*20,-14,14,28,2,"d");D(g,"M50 -34V34","n vg")},
 nhomkhoa:g=>{for(let y=0;y<3;y++)for(let x=0;x<4;x++)R(g,-48+x*25,-38+y*27,19,21,2,x<2?"d":"k");D(g,"M1 -48V48","n vg")}})
}})();

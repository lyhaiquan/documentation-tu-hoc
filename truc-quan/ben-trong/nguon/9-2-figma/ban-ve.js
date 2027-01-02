/* Bản vẽ bài 9.2 Figma. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const K="M196 620H324",KH_="M456 620H574",MI="M390 806V734",
 BQ="M130 484V556",BA="M390 484V556",PS="M574 370H456",CA="M824 370H706",LU="M130 806V734",MA="M574 870H456",NK="M824 620H706",MN="M890 806V768H640V734";
return{
CHON:"tien",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 lan:["manhinh","Lan",0,99,[[0,130,620]],"Trình duyệt của Lan, giữ cả file trong máy.","mọi bài toán","Figma, 2019"],
 web:["maychu","Máy chủ",0,2,[[0,390,620]]],
 tien:["tientrinh","Một tiến trình",3,99,[[0,390,620]],"Cả file nằm trong RAM của đúng một tiến trình. Ai mở file này cũng nối vào đây.","1","Figma, 2019"],
 minh:["manhinhhai","Minh",0,99,[[0,390,870]],"Trình duyệt của Minh, mở cùng file đó.","mọi bài toán","Figma, 2019"],
 kho:["tru","Kho file",0,99,[[0,640,620]],"File đầy đủ nằm ở S3. Thông tin quanh file nằm ở Postgres.","mọi bài toán","Figma, 2022 và 2024"],
 bang:["bang","Bảng thuộc tính",6,99,[[0,390,370]],"File là các dòng: hình nào, thuộc tính nào, giá trị gì.","2","Figma, 2019"],
 boqua:["khien","Tin tay mình",9,99,[[0,130,370]],"Bỏ qua tin của người khác về thứ mình đang kéo.","3","Figma, 2019"],
 ma:["the","Mã tự sinh",12,99,[[0,640,870]],"Mã máy cộng số đếm. Không cần hỏi ai.","4","Figma, 2019"],
 ps:["thuoc","Phân số",15,99,[[0,640,370]],"Vị trí của lớp là một số giữa 0 và 1. Chèn vào giữa là lấy số ở giữa.","5","Figma, 2017"],
 cay:["cay","Cây",18,99,[[0,890,370]],"Hình nhớ cha của nó. Máy chủ từ chối lần kéo nào tạo ra vòng.","6","Figma, 2019"],
 lui:["hoantac","Lùi và tới",21,99,[[0,130,870]],"Lùi hết rồi tới hết thì file phải y như cũ.","7","Figma, 2019"],
 nk:["nhatky","Nhật ký",24,99,[[0,890,620]],"Ghi từng thay đổi nửa giây một lần, giữa hai lần chụp cả file.","8","Figma, 2022"],
 manh:["manh","Tách bảng",27,99,[[0,890,870]],"Chia bảng lớn ra nhiều máy, tập chia trước khi chia thật.","9","Figma, 2024"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[K,0,99,"d"],[KH_,0,99,"d"],[MI,0,99,"d"],[BA,6,99,"b"],[BQ,9,99,"b"],[MA,12,99,"b"],[PS,15,99,"b"],[CA,18,99,"b"],[LU,21,99,"b"],[NK,24,99,"b"],[MN,27,99,"b"]],
LOI:{2:[390,620],5:[390,620],8:[130,620],11:[390,870],14:[390,620],17:[390,620],20:[390,870],23:[390,620],26:[640,620]},
CHAY:{0:[[K,"g",0],[MI,"c",.2],[KH_,"g",.7],[ng(K),"c",1.2],[ng(MI),"g",1.2]],1:[[K,"g",0],[KH_,"g",.6],[ng(KH_),"g",1.3]],2:[...nhieu(K,"x",7,.12),...nhieu(KH_,"x",5,.25,.3),...nhieu(MI,"x",5,.18)],3:[[K,"g",0],[ng(MI),"g",.4],[MI,"c",.7],[ng(K),"c",1.1],[KH_,"y",1.8]],
4:[[K,"g",0],[MI,"c",.1],[ng(K),"c",.8],[ng(MI),"g",.8]],5:[[K,"x",0],[MI,"x",.1],[K,"x",.5],[MI,"x",.6],[K,"x",1],[MI,"x",1.1]],6:[[K,"g",0],[MI,"c",.1],[BA,"g",.6],[ng(MI),"g",1.1],[ng(K),"c",1.1]],
7:[[K,"g",0],[MI,"c",.3],[ng(K),"g",.8],[ng(K),"c",1.1]],8:[[K,"g",0],[K,"g",.3],[ng(K),"x",.5],[ng(K),"x",.8],[ng(K),"x",1.1]],9:[[BQ,"g",0],[K,"g",.3],[K,"g",.6],[ng(MI),"g",1]],
10:[[MI,"c",0],[ng(MI),"y",.7]],11:[[MI,"x",0],[MI,"x",.8],[MI,"x",1.6]],12:[[MA,"y",0],[MI,"c",.7],[ng(K),"c",1.3]],13:[[K,"g",0],[ng(MI),"g",.7]],14:[...nhieu(K,"x",9,.1),...nhieu(ng(MI),"x",9,.1,.4)],15:[[PS,"g",0],[K,"g",.4],[ng(MI),"g",1]],
16:[[K,"g",0],[MI,"c",0],[ng(K),"c",.8],[ng(MI),"g",.8]],17:[[K,"x",0],[MI,"x",0],[ng(K),"x",.7],[ng(MI),"x",.7]],18:[[CA,"g",0],[K,"g",.3],[ng(MI),"g",.9],[MI,"x",.4],[ng(MI),"y",1.3]],
19:[[K,"g",0],[K,"g",.5],[ng(MI),"g",.8]],20:[[K,"x",0],[ng(MI),"x",.7]],21:[[LU,"g",0],[K,"g",.5],[ng(MI),"g",1.1]],22:[[K,"g",0],[K,"g",.3],[K,"g",.6],[KH_,"y",1.4]],23:[[K,"x",0],[K,"x",.3],[MI,"x",.2]],24:[[K,"g",0],[K,"g",.4],[ng(NK),"g",.7],[ng(NK),"g",1.2],[KH_,"y",1.9]],
25:[[KH_,"g",0],[KH_,"c",.4],[KH_,"y",.8]],26:nhieu(KH_,"x",9,.12),27:[[KH_,"g",0],[ng(MN),"g",.7],[KH_,"c",.5],[ng(MN),"c",1.2]],
28:[[LU,"g",0],[BQ,"g",.1],[K,"g",.3],[MA,"y",.1],[MI,"c",.4],[BA,"g",.9],[PS,"g",.6],[CA,"g",.4],[ng(K),"c",1.5],[ng(MI),"g",1.5],[ng(NK),"g",1.7],[KH_,"y",1.3],[ng(MN),"c",2]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["manhinh","Lan"],["manhinhhai","Minh"],["maychu","Máy chủ"],["tientrinh","Một tiến trình"],["tru","Kho file"],["bang","Bảng thuộc tính"],["khien","Tin tay mình"],["the","Mã tự sinh"],["thuoc","Phân số"],["cay","Cây"],["hoantac","Lùi và tới"],["nhatky","Nhật ký"],["manh","Tách bảng"]],
hinh:({el,C,D,R,tru,luc})=>({
 manhinh:g=>{R(g,-52,-44,104,72,7);D(g,"M-18 46H18M0 28V46","n");R(g,-34,-28,26,22,3,"d");C(g,18,-4,12);D(g,"M-6 -2L8 12L2 12L-2 18Z","n vg")},
 manhinhhai:g=>{R(g,-52,-44,104,72,7);D(g,"M-18 46H18M0 28V46","n");R(g,-34,-28,26,22,3);C(g,18,-4,12,"d");D(g,"M30 -34L40 -22L34 -22L32 -16Z","n vg")},
 maychu:g=>{[-46,-14,18].forEach((y,i)=>{R(g,-50,y,100,28,6);C(g,-36,y+14,4,"d");D(g,`M2 ${y+14}H36`,i==1?"n vg":"n")})},
 tientrinh:g=>{R(g,-38,-38,76,76,8);R(g,-18,-18,36,36,4,"d");for(const t of[-22,0,22]){D(g,`M${t} -38V-52M${t} 38V52M-38 ${t}H-52M38 ${t}H52`,"n")}D(g,"M-28 -28H-20","n vg")},
 tru:g=>tru(g,0,0,100,108,14),
 bang:g=>{R(g,-50,-42,100,84,6);D(g,"M-50 -18H50M-50 2H50M-50 22H50M-18 -42V42M18 -42V42","n");R(g,-16,4,32,16,2,"d");D(g,"M26 32H42","n vg")},
 khien:g=>{D(g,"M0 -48L40 -34V-4C40 24 20 40 0 50C-20 40 -40 24 -40 -4V-34Z");D(g,"M-16 0L-4 13L18 -14","n vg")},
 the:g=>{R(g,-50,-32,100,64,8);C(g,-32,0,8,"d");D(g,"M-12 -10H36","n");D(g,"M-12 10H20","n vg")},
 thuoc:g=>{D(g,"M-50 14H50M-50 0V28M50 0V28","n");D(g,"M-25 6V22M25 6V22","n");C(g,0,14,8,"d");D(g,"M0 -40V-8M-9 -18L0 -7L9 -18","n vg")},
 cay:g=>{R(g,-14,-48,28,24,4,"d");R(g,-48,18,28,24,4);R(g,-14,18,28,24,4);R(g,20,18,28,24,4);D(g,"M0 -24V18M-34 18V-4H34V18","n")},
 hoantac:g=>{D(g,"M-46 -12H-4C22 -12 22 20 -4 20H-20","n");D(g,"M-32 -26L-46 -12L-32 2","n vg");D(g,"M50 -12H34","n");D(g,"M38 -24L50 -12L38 0","n vg");C(g,14,38,6,"d")},
 nhatky:g=>{R(g,-36,-50,72,100,5);[-34,-16,2,20].forEach((y,i)=>{C(g,-24,y,4,"d");D(g,`M-14 ${y}H${i%2?14:24}`,i==2?"n vg":"n")});D(g,"M-24 38H24","n vg")},
 manh:g=>{tru(g,-32,16,40,48,7);tru(g,32,16,40,48,7);D(g,"M0 -46V-30M-32 -14V-30H32V-14","n");C(g,0,-46,7,"d");D(g,"M-8 16H8","n vg")}})
}})();

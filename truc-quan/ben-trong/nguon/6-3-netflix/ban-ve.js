/* Bản vẽ bài 6.3 Netflix. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const KI="M824 620H706",C0="M574 620H196",IO="M574 620H456",OT="M324 620H196",AW="M130 556V235H1140V556",AD="M130 556V235H1140V306",DA="M1140 484V556",DV="M1206 370H1324",AS="M1206 620H1324",
 ND="M640 806V734",XP="M390 806V734",CM="M130 734V806",SF="M390 484V556",NG="M1140 806V734",CH="M1390 556V484",PH="M1390 806V734";
return{
CHON:"oca",TOAN:[-15,215,1540,870],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 tv:["tivi","TV của Lan",0,99,[[0,130,620]],"Trình phát có sẵn vài chục giây video và một danh sách vài máy để lấy.","mọi bài toán","Mô tả chung"],
 cdn:["cloud","CDN đi thuê",0,2,[[0,640,620]]],
 kho:["kho","Kho phim",0,99,[[0,890,620]],"Bản gốc của mọi phim, đã mã hóa sẵn thành nhiều mức chất lượng.","mọi bài toán","Mô tả chung"],
 app:["maychu","App trên AWS",0,99,[[0,1140,620]],"Mọi thứ trước khi bấm Play: đăng nhập, gợi ý, quyền xem. Netflix gọi là control plane.","mọi bài toán","Netflix, 2016"],
 oca:["tuphim","Open Connect",3,99,[[0,390,620]],"Máy của Netflix đặt ngay trong nhà mạng. Chỉ làm hai việc: gửi file, và báo cáo tình trạng.","1","Netflix, Open Connect Overview"],
 ix:["tram","Trạm IXP",3,99,[[0,640,620]],"Máy lớn đặt ở nơi các nhà mạng nối vào nhau. Giữ cả những phim ít người xem.","1","Netflix, Open Connect Overview"],
 nap:["dem","Nạp ban đêm",6,99,[[0,640,870]],"Đoán ngày mai người ta xem gì, chép sẵn lúc mạng vắng.","2","Netflix, Open Connect Overview"],
 xep:["xepo","Xếp phim",9,99,[[0,390,870]],"Quyết định phim nào nằm ở máy nào, mấy bản.","3","Netflix có nói là tính tập trung; cách tính là mình dựng lại"],
 chon:["bando","Chọn máy",12,99,[[0,130,870]],"Biết máy nào có file, máy nào khỏe, đường nào gần. Trả về vài link.","4","Netflix, Open Connect Overview"],
 sf:["chip","sendfile",15,99,[[0,390,370]],"Hệ điều hành đưa thẳng file ra card mạng, không chép qua chương trình.","5","Netflix và FreeBSD, 2015 tới 2022"],
 sv:["nhieumay","Các service",16,99,[[0,1390,620]],"Hàng trăm service nhỏ: gợi ý, xem tiếp, xếp hạng. Hỏng lúc nào không biết.","6","Netflix, 2016"],
 ngat:["cauchi","Ngắt mạch",18,99,[[0,1140,870]],"Service hỏng thì thôi không gọi, dùng đường lui.","6","Netflix, 2016"],
 vung:["vungmien","Vùng thứ hai",21,99,[[0,1390,370]],"Cả hệ thống chạy thêm ở nơi khác, cùng nhận khách thật, dữ liệu chép qua lại.","7","Netflix, 2016"],
 don:["canbang","Dồn khách",24,99,[[0,1140,370]],"Đưa khách từ vùng hỏng sang vùng lành, từng phần một.","8","Netflix, 2018"],
 khi:["bua","Cố tình phá",27,99,[[0,1390,870]],"Chaos Monkey tắt máy bất kỳ trong giờ làm. Chaos Kong giả như mất cả vùng, mỗi tháng một lần.","9","Netflix, 2016"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[KI,0,99,"d"],[C0,0,2,"d"],[AW,0,23,"b"],[IO,3,99,"d"],[OT,3,99,"d"],[ND,6,99,"b"],[XP,9,99,"b"],[CM,12,99,"b"],[SF,15,99,"b"],[AS,16,99,"b"],[NG,18,99,"b"],[CH,21,99,"b"],[AD,24,99,"b"],[DA,24,99,"b"],[DV,24,99,"b"],[PH,27,99,"b"]],
LOI:{2:[640,620],5:[390,620],8:[390,620],11:[130,620],14:[390,620],17:[1140,620],20:[1140,620],23:[1390,370],26:[1390,620]},
CHAY:{0:[[AW,"y",0],[KI,"g",1],[C0,"g",1.5]],1:[[KI,"g",0],[C0,"g",.5],[C0,"g",.8]],2:[...nhieu(KI,"x",9,.12),...nhieu(C0,"x",8,.14,.4)],3:[[KI,"g",0],[IO,"g",.5],...nhieu(OT,"g",8,.13,1)],
4:[[OT,"g",0],[IO,"g",.8],[OT,"g",1.4]],5:[...nhieu(IO,"x",10,.11),...nhieu(OT,"x",3,.5,.4)],6:[[ND,"c",0],...nhieu(KI,"g",5,.15,.4),...nhieu(IO,"g",5,.15,.8)],7:[...nhieu(OT,"g",5,.2)],8:[...nhieu(OT,"x",9,.12),[IO,"x",.6],[IO,"x",1]],
9:[[XP,"c",0],[XP,"c",.2],[XP,"c",.4],...nhieu(OT,"g",7,.13,.8)],10:[[OT,"g",0],[OT,"g",.4]],11:[[OT,"g",0],[OT,"x",.6],[OT,"x",1.8]],12:[[CM,"c",0],[ng(CM),"c",.5],[OT,"g",1],[OT,"g",1.2],[OT,"g",1.4]],
13:[...nhieu(OT,"g",4,.3)],14:[...nhieu(OT,"x",4,.5)],15:[...nhieu(SF,"c",4,.2),...nhieu(OT,"g",12,.09,.3)],16:[[AW,"y",0],[AS,"c",1],[AS,"c",1.2],[AS,"c",1.4],[ng(AS),"c",1.8]],17:[[AS,"c",0],[AS,"x",.5],[AS,"x",.8],[AS,"x",1.1],[AS,"x",1.4]],
18:[[AS,"x",0],[NG,"c",.5],[ng(NG),"c",.9],[NG,"g",1.3],[NG,"g",1.6]],19:[[AS,"c",0],[ng(AS),"c",.5]],20:[...nhieu(AS,"x",8,.13)],21:[...nhieu(CH,"c",4,.25),[AS,"c",.3],[ng(CH),"c",1.3]],
22:[[CH,"c",0],[AS,"x",.3]],23:[...nhieu(CH,"x",11,.1)],24:[[AD,"y",0],[DA,"x",1.2],[DV,"y",1.4],[DV,"y",1.8],[DV,"y",2.2]],25:[[DV,"y",0],[AS,"c",.4]],26:[...nhieu(AS,"x",7,.15)],27:[[PH,"x",0],[AS,"x",.5],[DV,"y",.9],[DV,"y",1.1],[NG,"c",1.2],[PH,"x",1.8]],
28:[[AD,"y",0],[DA,"y",.9],[AS,"c",1.3],[NG,"c",1.3],[CM,"c",1.6],[ng(CM),"c",2],[ND,"c",0],[KI,"g",.4],[IO,"g",.8],[XP,"c",1],[SF,"c",2.3],[OT,"g",2.6],[OT,"g",2.8],[OT,"g",3],[CH,"c",2],[PH,"x",3],[DV,"y",3.4]]},
VUNG:[],
KH:{1:[10,440,1010,560],15:[10,240,1010,790],16:[750,440,760,560],21:[750,240,760,790]},
KYHIEU:[["tivi","Máy người xem"],["cloud","CDN"],["kho","Kho phim"],["maychu","App"],["tuphim","Open Connect"],["tram","Trạm IXP"],["dem","Nạp ban đêm"],["xepo","Xếp phim"],["bando","Chọn máy"],["chip","Phần cứng, nhân"],["nhieumay","Các service"],["cauchi","Ngắt mạch"],["vungmien","Vùng"],["canbang","Dồn khách"],["bua","Cố tình phá"]],
hinh:({el,C,D,R,tru,luc})=>({
 tivi:g=>{R(g,-54,-44,108,72,6);D(g,"M-12 -24L18 -8L-12 8Z");D(g,"M-26 46H26M0 28V46","n")},
 cloud:g=>{D(g,"M-34 32A22 22 0 0 1 -38 -10A26 26 0 0 1 8 -32A22 22 0 0 1 42 -6A20 20 0 0 1 38 32Z");D(g,"M-8 -10L14 3L-8 16Z")},
 kho:g=>{D(g,"M-54 -22L0 -52L54 -22V52H-54Z");[[-38,-8],[-10,-8],[18,-8],[-38,20],[-10,20],[18,20]].forEach(([x,y],i)=>R(g,x,y,22,20,3,i%3==1?"k n2":"d"))},
 tuphim:g=>{R(g,-50,-50,100,100,7);[-36,-14,8].forEach((y,i)=>[0,1,2,3,4].forEach(j=>R(g,-38+j*16,y,11,16,2,(i+j)%3?"d":"k n2")));D(g,"M-38 38H10","n vg");C(g,33,38,4,"d")},
 tram:g=>{C(g,0,0,20);[[-42,-32],[42,-32],[-42,32],[42,32]].forEach(([x,y])=>{D(g,`M${x*.42} ${y*.42}L${x*.78} ${y*.78}`,"n");C(g,x,y,11)});C(g,0,0,7,"d")},
 dem:g=>{D(g,"M10 -50A50 50 0 1 0 46 18A40 40 0 0 1 10 -50Z");D(g,"M26 -40V-8M14 -20L26 -6L38 -20","n vg")},
 xepo:g=>{[[-50,-46],[-14,-46],[22,-46],[-50,-10],[-14,-10],[22,-10],[-50,26],[-14,26],[22,26]].forEach(([x,y],i)=>R(g,x,y,28,28,3,[0,1,2,4,6].includes(i)?"d":"k"))},
 bando:g=>{D(g,"M-52 -36L-18 -48L18 -36L52 -48V36L18 48L-18 36L-52 48Z");D(g,"M-18 -48V36M18 -36V48","n");D(g,"M-38 18L-6 -6L34 8","n vg");C(g,34,8,6,"d")},
 chip:g=>{R(g,-34,-34,68,68,6);R(g,-18,-18,36,36,3,"d");[-20,0,20].forEach(x=>D(g,`M${x} -34V-50M${x} 34V50M-34 ${x}H-50M34 ${x}H50`,"n vg"))},
 nhieumay:g=>{[[-52,-46],[-16,-46],[20,-46],[-52,-10],[-16,-10],[20,-10],[-52,26],[-16,26],[20,26]].forEach(([x,y],i)=>{R(g,x,y,30,24,4);C(g,x+8,y+12,3,"d")})},
 cauchi:g=>{D(g,"M-56 0H-32M32 0H56","n");C(g,-26,0,7,"d");C(g,26,0,7,"d");D(g,"M-20 -5L18 -34","n");D(g,"M-34 40H34","n vg")},
 vungmien:g=>{luc(g);D(g,"M-28 20L-32 -14L-12 2L0 -24L12 2L32 -14L28 20Z","n");D(g,"M-26 30H26","n vg");C(g,0,10,5,"d")},
 canbang:g=>{C(g,-30,0,14);[[36,-36],[36,0],[36,36]].forEach(([x,y],i)=>{D(g,`M-16 0L22 ${y}`,i==1?"n vg":"n");C(g,x,y,10,i==1?"k":"d")})},
 bua:g=>{D(g,"M-46 -24L-6 -50L18 -14L-22 12Z");D(g,"M2 -2L44 46","n");D(g,"M-46 30L-34 22M-36 46L-26 34M-16 46V32","n vg")}})
}})();

/* Bản vẽ bài 2.5 DynamoDB. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const A="M196 620H324",B="M456 620H574",C="M706 620H824",XP="M640 484V556",XC="M390 484V556",GA="M196 370H324",TC="M640 806V734",LG="M890 484V556",HX="M890 806V734",BD="M390 806V734",S3="M824 370H706";
return{
CHON:"phan",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 app:["khach","Các khách",0,99,[[0,130,620]],"Hàng trăm nghìn công ty, mỗi nơi vài bảng, dùng chung một dàn máy.","mọi bài toán","Bài báo ATC 2022"],
 cua:["cuavao","Cửa vào",0,99,[[0,390,620]],"Kiểm quyền, kiểm suất, rồi chuyển lệnh tới đúng máy.","mọi bài toán","Bài báo ATC 2022"],
 to:["maytohon","Một máy to",0,2,[[0,640,620]]],
 phan:["catphan","Các phần",3,99,[[0,640,620]],"Bảng cắt thành nhiều đoạn, mỗi đoạn nằm ở một nhóm máy.","1","Bài báo ATC 2022"],
 nhom:["nhomba","Nhóm ba máy",6,99,[[0,890,620]],"Một máy chính, hai máy phụ, ở ba tòa nhà. Đủ hai máy viết sổ thì báo xong.","2","Bài báo ATC 2022"],
 xo:["xosuat","Xô suất",9,99,[[9,640,370],[11,640,370],[12,390,370]],"Mỗi lệnh múc một suất. Hết suất thì từ chối, không để lan sang khách khác.","3","Bài báo ATC 2022"],
 gac:["suatchung","Suất chung",12,99,[[0,130,370]],"Đếm suất cho cả bảng, rồi phát dần cho từng cửa vào.","4","Bài báo ATC 2022"],
 tach:["tachdoi","Tách đôi",15,99,[[0,640,870]],"Phần nào quá nóng thì cắt ra, cắt đúng chỗ đông.","5","Bài báo ATC 2022"],
 so:["bannhatky","Bản nhật ký",18,99,[[0,890,370]],"Bản sao chỉ giữ sổ, không giữ cây. Thêm vào nhóm trong vài giây.","6","Bài báo ATC 2022"],
 hoi:["hoilai","Hỏi hàng xóm",21,99,[[0,890,870]],"Không nghe thấy máy chính thì hỏi máy phụ kia trước khi đòi bầu lại.","7","Bài báo ATC 2022"],
 bando:["bando","Bản đồ",24,99,[[0,390,870]],"Khóa nào ở máy nào. Nằm hết trong RAM của cả một dàn máy.","8","Bài báo ATC 2022"],
 s3:["khos3","Kho đối chiếu",27,99,[[0,640,370]],"Sổ cũ cất ở S3. Dựng lại bảng từ sổ rồi so với bản đang chạy.","9","Bài báo ATC 2022"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[B,0,99,"d"],[C,6,99,"d"],[XP,9,11,"b"],[XC,12,99,"b"],[GA,12,99,"b"],[TC,15,99,"b"],[LG,18,99,"d"],[HX,21,99,"b"],[BD,24,99,"b"],[S3,27,99,"d"]],
LOI:{2:[640,620],5:[640,620],8:[640,620],11:[640,620],14:[640,620],17:[890,620],20:[890,620],23:[390,620],26:[890,620]},
CHAY:{0:[...nhieu(A,"g",3,.3),...nhieu(B,"g",3,.3,.5)],1:[...nhieu(A,"g",3,.3),...nhieu(B,"g",3,.3,.5)],2:[...nhieu(A,"g",6,.12),...nhieu(B,"x",9,.14,.3)],3:[...nhieu(A,"g",4,.2),...nhieu(B,"g",4,.2,.5)],
4:[[A,"g",0],[B,"g",.5]],5:[[A,"c",0],[B,"c",.5],[ng(B),"x",1],[ng(A),"x",1.5]],6:[[A,"g",0],[B,"g",.4],[C,"g",.8],[C,"g",.95],[ng(C),"g",1.3],[ng(B),"g",1.7]],
7:[...nhieu(A,"g",4,.3),...nhieu(B,"g",4,.3,.5)],8:[...nhieu(A,"x",10,.1),...nhieu(B,"x",10,.1,.4)],9:[[XP,"y",0],[XP,"y",.7],...nhieu(A,"x",5,.15),...nhieu(ng(B),"x",3,.2,.8),[A,"g",.2],[B,"g",.7],[C,"g",1.2]],
10:[[XP,"y",0],[A,"g",.1],[B,"g",.6],[C,"g",1]],11:[...nhieu(A,"g",6,.12),...nhieu(B,"g",6,.12,.4),...nhieu(ng(B),"x",4,.2,1)],12:[[GA,"y",0],[GA,"y",.9],[XC,"y",.5],[XC,"y",1.4],...nhieu(A,"g",4,.2,.3),...nhieu(B,"g",4,.2,.8)],
13:[...nhieu(A,"g",5,.15),...nhieu(B,"g",5,.15,.5)],14:[...nhieu(A,"g",7,.1),...nhieu(B,"x",10,.1,.4)],15:[[TC,"y",0],[TC,"y",.5],...nhieu(B,"g",6,.15,.5),...nhieu(C,"g",4,.2,.9)],
16:[[C,"g",0],[C,"g",.4]],17:[[B,"g",0],[C,"g",.4],[ng(C),"x",.9],[C,"g",1.1],[ng(C),"x",1.6]],18:[[LG,"y",0],[LG,"y",.3],[B,"g",.5],[C,"g",.9],[ng(C),"g",1.4]],
19:[[C,"c",0],[ng(C),"c",.6]],20:[[C,"x",0],[C,"x",.4],[B,"x",.8],[ng(B),"x",1.3]],21:[[HX,"y",0],[HX,"y",.6],[B,"g",.5],[C,"g",1]],
22:[[A,"g",0],[B,"g",.5]],23:[...nhieu(A,"x",9,.1),...nhieu(ng(A),"x",5,.2,.6)],24:[...nhieu(BD,"y",4,.35),...nhieu(A,"g",4,.3),...nhieu(B,"g",4,.3,.5)],
25:[[B,"g",0],[C,"g",.5],[LG,"y",.9]],26:[[B,"c",0],[C,"c",.4],[ng(C),"x",.9],[ng(B),"x",1.4]],27:[[S3,"y",0],[S3,"y",.4],[LG,"y",.9],[C,"g",.5]],
28:[[GA,"y",0],[XC,"y",.4],[BD,"y",.3],[A,"g",.2],[B,"g",.7],[TC,"y",.8],[C,"g",1.1],[C,"g",1.2],[HX,"y",1],[LG,"y",1.1],[S3,"y",1.5],[ng(C),"g",1.5],[ng(B),"g",1.8]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["khach","Các khách"],["cuavao","Cửa vào"],["maytohon","Một máy to"],["catphan","Các phần"],["nhomba","Nhóm ba máy"],["xosuat","Xô suất"],["suatchung","Suất chung"],["tachdoi","Tách đôi"],["bannhatky","Bản nhật ký"],["hoilai","Hỏi hàng xóm"],["bando","Bản đồ"],["khos3","Kho đối chiếu"]],
hinh:({el,C,D,R,tru,luc})=>({
 khach:g=>{for(const[x,y]of[[-32,-10],[32,-10],[0,-24]]){C(g,x,y,12,y<-20?"d":"k");D(g,`M${x-20} ${y+40}C${x-20} ${y+12} ${x+20} ${y+12} ${x+20} ${y+40}`,"n")}},
 cuavao:g=>{D(g,"M0 -46L42 0L0 46L-42 0Z","n");D(g,"M-20 0H18M8 -10L18 0L8 10","n vg");C(g,0,-28,4,"d");C(g,0,28,4,"d")},
 maytohon:g=>{tru(g,0,0,100,108,14)},
 catphan:g=>{for(let i=0;i<4;i++){R(g,-50,-44+i*23,100,18,3,i==1?"d":"k");D(g,`M-40 ${-35+i*23}H${i%2?10:24}`,"n")}},
 nhomba:g=>{for(const[x,y]of[[0,-24],[-32,22],[32,22]]){R(g,x-20,y-16,40,32,4,y<0?"d":"k");D(g,`M${x-11} ${y}H${x+11}`,"n")}D(g,"M-10 -6L-26 6M10 -6L26 6","n vg")},
 xosuat:g=>{D(g,"M-38 -22L-28 42H28L38 -22Z","n");D(g,"M-34 2C-18 -6 -6 10 8 2S24 -2 34 2","n vg");C(g,-10,20,5,"d");C(g,10,24,5,"d");C(g,0,-38,5,"d")},
 suatchung:g=>{C(g,0,0,42);D(g,"M0 0L26 -24","n vg");for(const a of[-150,-90,-30,30,150]){const r=a*Math.PI/180;D(g,`M${Math.round(33*Math.cos(r))} ${Math.round(33*Math.sin(r))}L${Math.round(40*Math.cos(r))} ${Math.round(40*Math.sin(r))}`,"n")}C(g,0,0,6,"d")},
 tachdoi:g=>{R(g,-52,-20,30,40,4);R(g,14,-44,38,32,4,"d");R(g,14,12,38,32,4,"k");D(g,"M-18 -4L8 -24M-18 4L8 24M0 -28L9 -25L5 -16M5 16L9 25L0 28","n vg")},
 bannhatky:g=>{R(g,-38,-46,76,92,5);for(let y=0;y<4;y++){C(g,-24,-30+y*20,4,y==3?"d":"k");D(g,`M-12 ${-30+y*20}H24`,y==3?"n vg":"n")}},
 hoilai:g=>{D(g,"M-50 -38H18V4H-22L-36 18V4H-50Z","n");D(g,"M26 -12H50V28H40V40L26 28H-6V14","n");D(g,"M-28 -24C-28 -34 -6 -34 -8 -22C-9 -15 -17 -16 -17 -10","n vg");C(g,-17,-3,2,"d")},
 bando:g=>{D(g,"M-48 -30L-16 -42L16 -30L48 -42V30L16 42L-16 30L-48 42Z","n");D(g,"M-16 -42V30M16 -30V42","n");D(g,"M-34 14C-20 -14 -4 20 8 0S26 -10 34 -14","n vg");C(g,34,-14,6,"d")},
 khos3:g=>{D(g,"M-38 -36L-28 38H28L38 -36","n");D(g,"M-38 -36C-38 -46 38 -46 38 -36C38 -26 -38 -26 -38 -36Z","n");D(g,"M-16 8L-4 20L18 -6","n vg")}})
}})();

/* Bản vẽ bài 4.3 Maglev. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
/* đầu bài: khách 390, web 890 */
const T1="M454 620H515V370H826",T2="M454 620H826",T3="M454 620H515V870H826",DN="M390 556V488";
const A="M454 620H574",B1="M704 620H765V370H826",B2="M704 620H826",B3="M704 620H765V870H826",PH="M640 806V734";
/* từ bài toán 2: khách 130, router 390, bộ cân bằng 890, web 1400 */
const K="M194 620H326",R="M454 620H826",R2="M390 734V806",C="M576 370H515V600H454",CP="M704 370H765V600H826";
const W1="M954 620H1270V370H1334",W2="M954 620H1334",W3="M954 620H1270V870H1334",N="M890 556V488",H="M1206 890H1334",HP="M1074 870H1015V640H954";
const X="M454 890H500V1020H1400V984",V="M954 600H1015V370H1074";
const G="M954 620H1074",G1="M1206 620H1270V370H1334",G2="M1206 620H1334",G3="M1206 620H1270V870H1334",D="M1400 306V150H390V556",DK="M326 600H194";
const S="M454 620H574",SP="M706 620H826",KH="M640 806V734",MA="M454 870H515V640H574",BM="M890 806V734";
const web=y=>[[0,890,y],[5,890,y],[6,1400,y]];
return{
CHON:"px",TOAN:[5,90,1500,970],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 khach:["maytinh","Khách",0,99,[[0,390,620],[5,390,620],[6,130,620]],"Gửi gói tới địa chỉ ảo và nhận câu trả lời cũng từ địa chỉ đó. Không biết phía sau có bao nhiêu máy.","mọi bài toán","Bài báo Maglev, mục 2.1"],
 dns:["danhba","DNS",1,2,[[0,390,370]]],
 w1:["maychu","Web 1",1,99,web(370),"Mở gói bọc, xử lý, rồi trả lời thẳng cho khách với địa chỉ nguồn là địa chỉ ảo.","1, 7","Bài báo Maglev, mục 2.1"],
 w2:["maychu","Web 2",0,99,web(620),"Giống hệt các máy web khác. Thêm hay bớt một máy chỉ làm đổi một phần nhỏ của bảng Maglev.","1, 5","Bài báo Maglev, mục 3.4"],
 w3:["maychu","Web 3",1,99,web(870),"Bị thử sức khỏe đều đặn. Hỏng vài lần liên tiếp thì bị bỏ ra khỏi danh sách.","1","Bài báo Maglev, mục 2.2"],
 px:["lb","Cân bằng tải",3,99,[[0,640,620],[5,640,620],[6,890,620]],"Luồng xử lý gói: khớp địa chỉ ảo, tra bảng nối, không có thì tra bảng Maglev. Khoảng 350 nano giây mỗi gói.","1, 3","Bài báo Maglev, mục 3"],
 phu:["lb","Dự phòng",4,5,[[0,640,870]]],
 rt:["router","Router",6,99,[[0,390,620]],"Thấy nhiều Maglev cùng nhận một địa chỉ thì chia gói cho chúng. Việc này gọi là ECMP.","2","Bài báo Maglev, RFC 2992"],
 ml2:["lb","Maglev khác",6,99,[[0,390,870]],"Giống hệt máy đang vẽ. Hai máy không nói chuyện với nhau mà vẫn chọn cùng một máy web.","2, 4","Bài báo Maglev, mục 2 và 3.3"],
 dk:["worker","Điều khiển",6,99,[[0,640,370]],"Canh bộ chuyển gói. Khỏe thì báo router gửi gói tới, hỏng thì rút lại, bằng giao thức BGP.","2","Bài báo Maglev, mục 2.2"],
 sk:["nhiptim","Thử sức khỏe",6,99,[[0,1140,870]],"Gọi thử từng máy web. Một máy phục vụ nhiều dịch vụ cũng chỉ bị thử một lần.","1","Bài báo Maglev, mục 2.2"],
 noi:["bang","Bảng nối",9,99,[[0,890,370]],"Kết nối nào đang ở máy web nào. Mỗi luồng một bảng riêng, đầy thì thôi ghi.","3","Bài báo Maglev, mục 3.3"],
 vong:["vong","Vòng băm",15,17,[[0,1140,370]]],
 bm:["bangbam","Bảng Maglev",18,99,[[0,1140,370]],"65.537 ô, mỗi ô ghi một máy web. Các máy lần lượt chọn ô nên ai cũng có phần bằng nhau.","4, 5, 6","Bài báo Maglev, mục 3.4"],
 gre:["boc","Bọc gói",21,99,[[0,1140,620]],"Thêm 24 byte ở phía trước, gói gốc giữ nguyên, nên máy web vẫn thấy địa chỉ thật của khách.","7","Bài báo Maglev, mục 2.1"],
 chia:["chiahang","Chia hàng",24,99,[[0,640,620]],"Băm năm số của gói, đưa cho đúng một luồng. Gói của một kết nối luôn vào cùng luồng.","8","Bài báo Maglev, mục 3.1"],
 kho:["hangdoi","Kho gói",24,99,[[0,640,870]],"Vùng nhớ chung giữa card mạng và chương trình. Gói nằm yên, chỉ con trỏ được chuyền đi.","8","Bài báo Maglev, mục 3.2"],
 manh:["manh","Bảng mảnh",27,99,[[0,890,870]],"Ghi lại mảnh đầu của một gói đã đi tới máy web nào, để các mảnh sau đi theo.","9","Bài báo Maglev, mục 4.3"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[T2,0,2,"d"],[T1,1,2,"d"],[T3,1,2,"d"],[DN,1,2,"d"],[A,3,5,"d"],[B1,3,5,"d"],[B2,3,5,"d"],[B3,3,5,"d"],[PH,4,5,"b"],
[K,6,99,"d"],[R,6,23,"d"],[R2,6,99,"d"],[C,6,99,"b"],[CP,6,99,"b"],[W1,6,20,"d"],[W2,6,20,"d"],[W3,6,20,"d"],[H,6,99,"b"],[HP,6,99,"b"],[N,9,99,"d"],
[X,10,99,"d"],[V,15,99,"d"],[G,21,99,"d"],[G1,21,99,"d"],[G2,21,99,"d"],[G3,21,99,"d"],[D,21,99,"c"],[DK,21,99,"c"],[S,24,99,"d"],[SP,24,99,"d"],[KH,24,99,"b"],[MA,27,99,"b"],[BM,27,99,"d"]],
LOI:{2:[890,370],5:[640,620],8:[890,620],11:[390,870],14:[890,620],17:[1140,370],20:[890,620],23:[890,620],26:[890,620]},
/* nhịp: [[đường, loại chấm y|g|t|c|x, trễ giây, dừng ở (0..1)]…] */
CHAY:{0:[[T2,"y",0]],1:[[DN,"y",0],[ng(DN),"g",.5],[T1,"y",1.1],[T2,"y",1.5],[T3,"y",1.9]],2:[[T1,"x",0],[T2,"y",.3],[T1,"x",.9],[T3,"y",1.1]],
3:[[A,"y",0],[B2,"y",.5],[A,"y",.9],[B3,"y",1.4],[A,"y",1.8],[B1,"y",2.3]],4:[[A,"y",0],[B1,"y",.5],[PH,"g",.8]],5:[...[0,1,2,3,4].map(i=>[A,i>1?"x":"y",i*.2]),[B2,"y",.6]],
6:[[C,"g",0],[K,"y",.6],[R,"y",1.1],[K,"y",1],[R2,"y",1.5]],7:[[W1,"y",0],[W2,"y",.4],[W3,"y",.8]],8:[[W1,"y",0],[W2,"x",.3],[W3,"x",.6],[W1,"x",1],[W2,"x",1.3]],9:[[N,"y",0],[ng(N),"g",.4],[W2,"y",.9],[N,"y",1],[ng(N),"g",1.4],[W2,"y",1.9]],
10:[[K,"y",0],[R,"y",.5],[N,"g",1.3]],11:[[K,"y",0],[R2,"x",.5],[X,"x",.9],[R2,"x",1],[X,"x",1.5]],12:[[K,"y",0],[R2,"y",.5],[X,"y",.9],[R,"y",.6],[N,"g",1.3]],
13:[[W1,"y",0],[W2,"y",.3],[W3,"y",.6]],14:[[W1,"x",0],[W2,"x",.2],[W3,"x",.4],[W1,"x",.8],[W2,"x",1]],15:[[V,"y",0],[ng(V),"g",.8],[W2,"y",1.6]],
16:[[V,"y",0],[ng(V),"g",.8],[W1,"y",1.6]],17:[[V,"y",0],[W1,"x",.5],[W1,"x",.7],[W1,"x",.9],[W1,"x",1.1],[W3,"y",1]],18:[[V,"y",0],[ng(V),"g",.8],[W1,"y",1.6],[W2,"y",1.8],[W3,"y",2]],
19:[[W2,"y",0],[ng(W2),"g",.9]],20:[[W2,"y",0],...[0,1,2,3,4,5].map(i=>[ng(W2),"x",.7+i*.2])],21:[[G,"y",0],[G1,"y",.4],[D,"c",1.2],[D,"c",1.5],[D,"c",1.8]],
22:[[R,"y",0],[G,"y",.9]],23:[...[0,1,2,3,4].map(i=>[R,i%3?"x":"y",i*.2]),[G,"y",1]],24:[[S,"y",0],[KH,"g",.3],[SP,"y",.5],[N,"y",1],[G,"y",1.4],[S,"y",.2],[SP,"y",.7],[S,"y",.4],[SP,"y",.9]],
25:[[S,"y",0],[SP,"y",.5]],26:[[S,"y",0],[SP,"y",.5],[R2,"x",.2],[X,"x",.7]],27:[[R2,"y",0],[MA,"g",.5],[S,"y",.3],[SP,"y",1.3],[BM,"g",1.8],[ng(BM),"g",2.2]],
28:[[C,"g",0],[K,"y",.3],[S,"y",.8],[KH,"g",.9],[SP,"y",1.3],[N,"y",1.8],[V,"y",2.2],[ng(V),"g",3],[G,"y",3.8],[G1,"y",4.2],[D,"c",4.9],[DK,"c",7.2],[H,"g",1],[HP,"g",1.5],[R2,"y",.8],[X,"y",1.3]]},
VUNG:[["M556 230H1224Q1240 230 1240 246V988Q1240 1004 1224 1004H556Q540 1004 540 988V246Q540 230 556 230Z","Một máy Maglev",556,272,6,"coban"]],
KH:{1:[270,250,760,760],6:[20,210,980,830],7:[790,210,720,830],10:[290,210,720,830],13:[790,210,720,830],21:[790,110,720,920],22:[540,210,720,830],25:[290,210,720,830]},
KYHIEU:[["maytinh","Máy người dùng"],["danhba","DNS"],["router","Router"],["lb","Cân bằng tải"],["maychu","Máy web"],["worker","Điều khiển"],["nhiptim","Thử sức khỏe"],["bang","Bảng nối"],["vong","Vòng băm"],["bangbam","Bảng Maglev"],["boc","Gói bọc trong gói"],["chiahang","Chia hàng chờ"],["hangdoi","Kho gói"],["manh","Gói bị cắt"]],
hinh:({el,C,D,R,luc})=>({
 maytinh:g=>{R(g,-44,-44,88,62,8);R(g,-34,-34,68,42,3,"k n2");D(g,"M-58 30H58L50 44H-50Z");D(g,"M-22 -18H8M-22 -6H20","n")},
 danhba:g=>{R(g,-44,-54,84,108,8);D(g,"M-28 -54V54","n");C(g,8,-20,11,"k n2");D(g,"M-12 8C-12 -4 28 -4 28 8","n");D(g,"M-12 26H28M-12 38H14","n");[-36,-10,16].forEach((y,i)=>R(g,40,y,14,20,3,i==1?"d":"k n2"))},
 router:g=>{D(g,"M-56 -14V18A56 30 0 0 0 56 18V-14");el("ellipse",{cx:0,cy:-14,rx:56,ry:30,class:"k"},g);D(g,"M-34 -14H-10M-26 -20L-34 -14L-26 -8M34 -14H10M26 -20L34 -14L26 -8M0 -36V-20M-7 -28L0 -20L7 -28M0 8V-8M-7 0L0 -8L7 0","n")},
 nhiptim:g=>{D(g,"M0 48C-70 2 -52 -46 -22 -46C-8 -46 0 -34 0 -28C0 -34 8 -46 22 -46C52 -46 70 2 0 48Z");D(g,"M-46 0H-18L-8 -20L6 18L16 0H46","n vg")},
 vong:g=>{C(g,0,0,48);C(g,0,0,30,"k n2");for(let i=0;i<8;i++){const a=i*.785+[0,.2,-.1,.25,0,-.2,.1,-.15][i];C(g,48*Math.cos(a),48*Math.sin(a),8,i%3?"k n2":"d")}},
 bangbam:g=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)R(g,-50+j*25,-50+i*25,25,25,2,(i*3+j)%3==0?"d":(i*3+j)%3==1?"k n2":"k")},
 boc:g=>{R(g,-56,-38,112,76,8);R(g,-20,-22,64,44,5,"d");D(g,"M-44 -20H-32M-44 0H-32M-44 20H-32","n")},
 chiahang:g=>{D(g,"M-54 0H-24M-24 0L2 -34M-24 0H2M-24 0L2 34","n");C(g,-24,0,9,"d");[-34,0,34].forEach(y=>{R(g,4,y-12,50,24,5);D(g,`M20 ${y-12}V${y+12}M37 ${y-12}V${y+12}`,"n")})},
 manh:g=>{D(g,"M-50 -44H-6L-14 -22L-2 0L-14 22L-6 44H-50Z");D(g,"M14 -44H50V44H14L6 22L18 0L6 -22Z","k n2");D(g,"M-40 -24H-24M-40 -6H-20","n");D(g,"M28 -6H42M28 10H42","n")}})
}})();

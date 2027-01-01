/* Bản vẽ bài 4.4 Envoy. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const T1="M456 370H765V620H826",T2="M456 620H826",T3="M456 870H765V620H826";
const P1="M456 370H515V620H574",P2="M456 620H574",P3="M456 870H515V620H574",PB="M704 620H826";
const L="M456 620H574",L1="M704 620H765V370H826",L2="M704 620H826",L3="M704 620H765V870H826";
const A="M196 620H324",CX="M456 620H574",B1="M704 620H1040V370H1126",B2="M704 620H1126",B3="M704 620H1040V870H1126";
const C="M196 370H574",C1="M196 370H324",C2="M456 370H574",CF="M640 484V556",S="M704 620H826",S1="M954 620H1040V370H1126",S2="M954 620H1126",S3="M954 620H1040V870H1126";
const HT="M390 984V1028H1190V984",DU="M890 484V556",NG="M890 234V306",TL="M640 734V806",NM="M890 806V734";
const may=y=>[[0,890,y],[5,890,y],[6,1190,y]];
return{
CHON:"px",TOAN:[30,-30,1260,1080],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 a:["dichvu","Dịch vụ A",0,99,[[0,390,620],[5,390,620],[6,130,620]],"Chỉ gọi 127.0.0.1. Không biết máy B nằm ở đâu, không tự thử lại, không tự mã hóa.","mọi bài toán","Mô tả chung"],
 a1:["dichvu","Dịch vụ C",1,3,[[0,390,370]]],a3:["dichvu","Dịch vụ D",1,3,[[0,390,870]]],
 b1:["maychu","Máy B1",4,99,may(370),"Một trong các máy của cụm B. Trả lỗi 5 lần liên tiếp thì bị đuổi 30 giây.","5, 6","Tài liệu Envoy"],
 b2:["maychu","Máy B2",0,99,may(620),"Một trong các máy của cụm B. Đang ít việc thì dễ được chọn.","2, 5","Tài liệu Envoy"],
 b3:["maychu","Máy B3",4,99,may(870),"Một trong các máy của cụm B. Máy mới phải qua lần kiểm tra đầu tiên mới được nhận khách.","4, 6","Tài liệu Envoy"],
 p0:["proxy","Proxy",3,3,[[0,640,620]]],l4:["lb","Tầng 4",4,5,[[0,640,620]]],
 tach:["chiahang","Bộ tách",6,99,[[0,390,620]],"Kết nối kết thúc ở đây. Codec HTTP/2 gom các khung theo số luồng để dựng lại từng yêu cầu.","2","Tài liệu Envoy, Life of a Request"],
 px:["proxy","Định tuyến",6,99,[[0,640,620]],"Mắt xích cuối của chuỗi bộ lọc. Xem đường dẫn, tìm ra cụm đích, giữ giờ chờ cho cả yêu cầu.","1","Tài liệu Envoy, router filter"],
 dk:["bangdk","Điều khiển",9,99,[[0,130,370]],"Biết mọi máy đang sống và mọi luật, đẩy thay đổi xuống từng proxy. Nó chết thì proxy vẫn chạy với bản cuối cùng.","3","Tài liệu xDS"],
 nap:["kiemhang","Làm nóng",12,99,[[0,390,370]],"Cụm mới phải có danh sách máy rồi mới được dùng. Thứ tự: cụm, máy, cổng nghe, đường đi, rồi mới xóa cái cũ.","4","Tài liệu xDS"],
 ch:["bang","Cấu hình",9,99,[[0,640,370]],"Một bộ đường đi và cụm, thay nguyên bộ trong một bước. Yêu cầu đang chạy giữ bản cũ.","3","Tài liệu Envoy, threading model"],
 chon:["xucxac","Chọn máy",15,99,[[0,890,620]],"Bốc ngẫu nhiên hai máy, lấy máy đang giữ ít yêu cầu hơn.","5","Tài liệu Envoy, load balancers"],
 hoi:["nhiptim","Hỏi thăm",16,99,[[0,390,870]],"Gọi trang kiểm tra của từng máy theo chu kỳ. Thấy máy chết, không thấy máy khỏe giả.","6","Tài liệu Envoy, health checking"],
 duoi:["duoi","Đuổi máy",18,99,[[0,890,370]],"Nhìn câu trả lời thật. 5 lỗi 5xx liên tiếp thì đuổi 30 giây, tái phạm thì lâu hơn.","6","Tài liệu Envoy, outlier detection"],
 ng:["nguong","Ngưỡng",21,99,[[0,890,120]],"Đuổi tối đa 10% số máy. Còn dưới 50% máy khỏe thì chia cho tất cả.","7","Tài liệu Envoy, panic threshold"],
 tl:["thulai","Thử lại",24,99,[[0,640,870]],"Chờ ngẫu nhiên rồi gọi lại, nhưng không quá 20% số yêu cầu đang chạy.","8","Tài liệu Envoy, sách SRE của Google"],
 nm:["cauchi","Ngắt mạch",27,99,[[0,890,870]],"Trần cho số kết nối, số đang chạy, số đang chờ. Vượt thì trả 503 ngay.","9","Tài liệu Envoy, circuit breaking"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[T2,0,2,"d"],[T1,1,2,"d"],[T3,1,2,"d"],[P1,3,3,"d"],[P2,3,3,"d"],[P3,3,3,"d"],[PB,3,3,"d"],[L,4,5,"d"],[L1,4,5,"d"],[L2,4,5,"d"],[L3,4,5,"d"],
[A,6,99,"d"],[CX,6,99,"d"],[B1,6,14,"d"],[B2,6,14,"d"],[B3,6,14,"d"],[C,9,11,"b"],[C1,12,99,"b"],[C2,12,99,"b"],[CF,9,99,"b"],
[S,15,99,"d"],[S1,15,99,"d"],[S2,15,99,"d"],[S3,15,99,"d"],[HT,16,99,"b"],[DU,18,99,"b"],[NG,21,99,"b"],[TL,24,99,"d"],[NM,27,99,"b"]],
LOI:{2:[390,620],5:[640,620],8:[640,620],11:[640,620],14:[1190,370],17:[1190,370],20:[890,620],23:[1190,620],26:[640,620]},
/* nhịp: [[đường, loại chấm y|g|t|c|x, trễ giây, dừng ở (0..1)]…] */
CHAY:{0:[[T2,"y",0],[ng(T2),"g",1.2]],1:[[T1,"y",0],[T2,"y",.3],[T3,"y",.6]],2:[[T2,"x",0,.8],[T2,"x",.5,.7],[T2,"x",1,.6],[T1,"y",.2]],3:[[P1,"y",0],[P2,"y",.3],[P3,"y",.6],[PB,"y",.7],[PB,"y",1],[PB,"y",1.3],[ng(PB),"g",1.9]],
4:[[L,"y",0],[L2,"y",.5]],5:[...[0,1,2,3,4,5].map(i=>[L,"y",i*.2]),...[0,1,2,3,4,5].map(i=>[L2,"x",.5+i*.2])],6:[[A,"y",0],[CX,"y",.5],[B1,"y",1],[CX,"y",.7],[B2,"y",1.2],[CX,"y",.9],[B3,"y",1.4]],
7:[[A,"y",0],[CX,"y",.5]],8:[[A,"x",0,.8],[A,"x",.5,.8],[CX,"x",.3]],9:[[C,"g",0],[CF,"g",.8],[A,"y",.2],[CX,"y",.7],[A,"y",1.2],[CX,"y",1.7]],
10:[[C,"g",0],[C,"g",.3],[CF,"g",.9]],11:[[C,"g",0],[CF,"g",.8],[A,"y",.6],[CX,"x",1.1]],12:[[C1,"g",0],[C1,"g",.3],[C1,"g",.6],[C2,"g",1.3],[CF,"g",1.8],[A,"y",1.5],[CX,"y",2]],
13:[[B1,"y",0],[B2,"y",.4],[B3,"y",.8]],14:[[B1,"x",0],[ng(B1),"x",2.4],[B2,"y",.2],[ng(B2),"g",.8],[B3,"y",.4],[ng(B3),"g",1.2]],15:[[S,"y",0],[S2,"y",.5],[S,"y",.3],[S3,"y",.8],[S,"y",.6],[S2,"y",1.1],[ng(S2),"g",1.6]],
16:[[HT,"g",0],[ng(HT),"g",1.8]],17:[[HT,"g",0],[S,"y",0],[S1,"y",.5],[ng(S1),"x",1],[S,"y",.6],[S1,"y",1.1],[ng(S1),"x",1.6]],18:[[S1,"x",0],[DU,"g",.9],[S,"y",1],[S2,"y",1.5],[S3,"y",1.7]],
19:[[DU,"g",0],[S2,"y",.3]],20:[[DU,"g",0],[DU,"g",.3],[DU,"g",.6],...[0,1,2,3,4,5].map(i=>[S2,"x",.4+i*.15])],21:[[NG,"g",0],[DU,"g",.5],[S1,"y",1],[S2,"y",1.1],[S3,"y",1.2]],
22:[[S,"y",0],[S2,"y",.4],[ng(S2),"x",.8],[S,"y",1.5],[S3,"y",1.9],[ng(S3),"g",2.5]],23:[...[0,1,2,3,4,5,6,7].flatMap(i=>[[S,"x",i*.15],[S2,"x",.4+i*.15]])],24:[[S,"y",0],[S2,"y",.4],[ng(S2),"x",.8],[TL,"y",1.5],[S,"y",2.1],[S3,"y",2.5],[ng(S3),"g",3.1]],
25:[[S,"y",0],[S2,"y",.5]],26:[[S,"x",0,.9],[S,"x",.3,.7],[S,"x",.6,.5],[S,"x",.9,.3]],27:[[NM,"g",0],[S,"y",.3],[S2,"y",.8],[S,"x",1,.4],[ng(S2),"g",1.6]],
28:[[C1,"g",0],[C2,"g",.5],[CF,"g",1],[A,"y",.3],[CX,"y",.8],[S,"y",1.4],[S2,"y",1.9],[ng(S2),"x",2.5],[TL,"y",3.2],[S,"y",3.8],[S3,"y",4.3],[ng(S3),"g",5],[ng(S),"g",5.6],[ng(CX),"g",6],[ng(A),"g",6.5],[HT,"g",1],[NG,"g",2],[DU,"g",2.6],[NM,"g",.8]]},
VUNG:[["M306 -6H1049Q1065 -6 1065 10V990Q1065 1006 1049 1006H306Q290 1006 290 990V10Q290 -6 306 -6Z","Proxy của A",306,36,6,"coban"]],
KH:{1:[270,250,760,760],6:[20,230,760,800],13:[540,230,760,810],16:[290,230,1000,830],19:[540,0,760,760],22:[540,230,760,810]},
KYHIEU:[["dichvu","Dịch vụ"],["maychu","Máy của cụm B"],["proxy","Proxy"],["chiahang","Tách yêu cầu"],["bangdk","Bảng điều khiển"],["kiemhang","Làm nóng cấu hình"],["bang","Cấu hình đang dùng"],["xucxac","Chọn máy"],["nhiptim","Hỏi thăm"],["duoi","Đuổi máy"],["nguong","Ngưỡng an toàn"],["thulai","Thử lại"],["cauchi","Ngắt mạch"],["lb","Cân bằng tầng 4"]],
hinh:({el,C,D,R,luc})=>({
 dichvu:g=>{luc(g);D(g,"M-12 -24C-26 -24 -18 -4 -30 0C-18 4 -26 24 -12 24M12 -24C26 -24 18 -4 30 0C18 4 26 24 12 24","n");C(g,0,0,6,"d")},
 chiahang:g=>{D(g,"M-54 0H-24M-24 0L2 -34M-24 0H2M-24 0L2 34","n");C(g,-24,0,9,"d");[-34,0,34].forEach(y=>{R(g,4,y-12,50,24,5);D(g,`M20 ${y-12}V${y+12}M37 ${y-12}V${y+12}`,"n")})},
 bangdk:g=>{R(g,-56,-46,112,92,8);[[-30,10],[0,-16],[30,4]].forEach(([x,y])=>{D(g,`M${x} -30V30`,"n");R(g,x-10,y-7,20,14,3,"d")})},
 kiemhang:g=>{R(g,-42,-50,84,104,7);R(g,-18,-58,36,16,4,"k n2");[-24,4,32].forEach((y,i)=>{D(g,`M-30 ${y}L-23 ${y+7}L-12 ${y-7}`,"n");D(g,`M0 ${y}H28`,"n")})},
 xucxac:g=>{D(g,"M0 -56L50 -28V28L0 56L-50 28V-28Z");D(g,"M-50 -28L0 0L50 -28M0 0V56","n");[[0,-28],[-34,0],[-16,30],[18,12],[34,24]].forEach(([x,y])=>C(g,x,y,6,"d"))},
 nhiptim:g=>{D(g,"M0 48C-70 2 -52 -46 -22 -46C-8 -46 0 -34 0 -28C0 -34 8 -46 22 -46C52 -46 70 2 0 48Z");D(g,"M-46 0H-18L-8 -20L6 18L16 0H46","n vg")},
 duoi:g=>{[-44,-12,20].forEach(y=>{R(g,-52,y,64,26,5);C(g,-40,y+13,3,"d");D(g,`M-22 ${y+13}H2`,"n")});D(g,"M20 1H52M42 -10L54 1L42 12","n")},
 nguong:g=>{D(g,"M-54 26A54 54 0 0 1 54 26Z");D(g,"M-38 22A38 38 0 0 1 -12 -12M12 -12A38 38 0 0 1 38 22","n");D(g,"M0 22L22 -14","n vg");C(g,0,22,7,"d")},
 thulai:g=>{C(g,0,0,54);D(g,"M26 -14A30 30 0 1 0 30 8M28 -32V-12H8","n");C(g,0,0,10,"d")},
 cauchi:g=>{R(g,-56,-36,112,72,8);D(g,"M-56 10H-26M26 10H56M-22 8L18 -20","n vg");C(g,-24,10,7,"d");C(g,24,10,7,"d")}})
}})();

# bash qa/chup.sh <thư_mục_ảnh> <bài có 29 nhịp>: 4 cấu hình x 2 nửa, chạy song song
A=0,1,2,3,4,5,6,7,8,9,10,11,12,13; B=14,15,16,17,18,19,20,21,22,23,24,25,26,27,28
for m in 1440,860,toi 1440,860,sang 390,844,toi 390,844,sang; do o=$1/${m//,/-}; rm -rf $o $o-b; node qa/kiem-hanh-trinh.mjs bai/$2.html $o $A $m > $1/log-${m//,/-}.txt 2>&1 & node qa/kiem-hanh-trinh.mjs bai/$2.html $o-b $B $m > $1/logb-${m//,/-}.txt 2>&1 & done; wait
for m in 1440-860-toi 1440-860-sang 390-844-toi 390-844-sang; do mv -f $1/$m-b/* $1/$m/; done; for f in $1/log-* $1/logb-*; do tail -c 12 $f; done; $(command -v python3 || echo python) qa/ghep-anh.py $1 >/dev/null

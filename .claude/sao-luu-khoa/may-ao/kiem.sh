D=$(dirname "$0"); K=$1; T=~/ht-p8/lam-thu-$K; rm -rf $T; cp -r $D/thu-mod $T; bash $D/mod.sh -k $K $T 2>&1 | tail -3; time bash $D/chay.sh -k $K -t 100 $T; rm -rf $T

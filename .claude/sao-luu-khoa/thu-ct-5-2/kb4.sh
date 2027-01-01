mkdir -p ~/ct-5-2; sed "s#~/thu-ca#~/ct-5-2/thu-ca#g" "$(dirname "$0")/lam-lai.sh" > ~/ct-5-2/k.sh
while IFS= read -r l; do case $l in "openssl verify"*) echo "\$ ${l}";; esac; eval "$l"; done < ~/ct-5-2/k.sh 2>&1
cd ~; rm -rf ~/ct-5-2

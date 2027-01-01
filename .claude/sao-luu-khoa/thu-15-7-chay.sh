set -e
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 FILTER_BRANCH_SQUELCH_WARNING=1
base=/d/Temp/claude/s/808512082245/scratchpad/thu-15-7
rm -rf "$base/shop" "$base/ban-sao"
run(){ echo "\$ $*"; eval "$*" 2>&1 || echo "(exit $?)"; }
ngay(){ export GIT_AUTHOR_DATE="2026-12-01T$1:00+07:00" GIT_COMMITTER_DATE="2026-12-01T$1:00+07:00"; }
git init -q -b main "$base/shop"; cd "$base/shop"
[ "$(basename "$(git rev-parse --show-toplevel)")" = shop ]
git config user.name "Dev Mẫu"; git config user.email dev@example.com; git config core.autocrlf false
echo 'const PORT = 8080;' > app.js
ngay 09:00; git add app.js; git commit -qm "khung dich vu thanh toan"
printf 'PAY_KEY=shopk_gia_9QfT2mXa7LpRw4ZcN8vKd3Hs\n' > pay.env
ngay 09:05; git add pay.env; git commit -qm "them cau hinh cong thanh toan"
ngay 09:12; git rm -q pay.env; git commit -qm "xoa pay.env"
run "git log --oneline"
run "ls"
run "git log --all --oneline -S 'shopk_gia_'"
run "git log -p --all -S 'shopk_gia_' --format='== %h %s' -- pay.env"
A=$(git log --format=%h --grep='them cau hinh')
run "git show $A:pay.env"
run "git rev-list --objects --all | grep pay.env"
B=$(git rev-parse --short $A:pay.env)
run "git cat-file -p $B"
cd "$base"; run "git clone -q --no-local shop ban-sao"; cd shop
echo "--- viet lai lich su"
run "git filter-branch --index-filter 'git rm -q --cached --ignore-unmatch pay.env' --prune-empty -- --all >/dev/null"
run "git log --oneline main"
run "git log --all --oneline -S 'shopk_gia_'"
run "git for-each-ref --format='%(refname)'"
run "git update-ref -d refs/original/refs/heads/main"
run "git log --all --oneline -S 'shopk_gia_'"
run "git cat-file -p $B"
run "git reflog --format='%h %gs'"
run "git reflog expire --expire=now --all"
run "git gc -q --prune=now"
run "git cat-file -p $B"
cd ../ban-sao
echo "--- ban sao clone truoc khi viet lai"
run "git show $A:pay.env"

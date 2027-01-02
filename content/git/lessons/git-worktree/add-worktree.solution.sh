git worktree add ../hotfix -b fix-phone main
cd ../hotfix
echo "22-22" > phone.txt
git commit -am "Исправить телефон"

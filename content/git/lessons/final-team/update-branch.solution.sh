git fetch
git rebase origin/main
printf 'телефон 33-33\nдоставка до 3 км\n' > info.txt
git add info.txt
git rebase --continue
git push --force-with-lease

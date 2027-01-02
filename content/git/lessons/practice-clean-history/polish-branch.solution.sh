git fetch
git rebase -i HEAD~3 <<'PLAN'
pick 1
fixup 2
pick 3
PLAN
git rebase origin/main
git push --force-with-lease

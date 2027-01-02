git rebase -i main <<'PLAN'
pick 1
fixup 2
fixup 4
pick 3
PLAN
git push --force-with-lease

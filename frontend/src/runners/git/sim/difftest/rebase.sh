#### simple
git init
echo a > a
git add .
git commit -m one
git switch -c f
echo b > b
git add .
git commit -m two
echo c > c
git add .
git commit -m three
git switch main
echo d > d
git add .
git commit -m four
git switch f
git rebase main
git log --oneline --graph --all
git rebase main
git reflog
git switch main
git rebase f
git log --oneline
#### conflict
git init
echo a > a
git add .
git commit -m one
git switch -c f
echo b > a
git commit -am two
echo c > c
git add .
git commit -m three
git switch main
echo d > a
git commit -am four
git switch f
git rebase main
git status
git diff
git rebase --continue
git rebase main
echo bd > a
git add a
git status
git rebase --continue
git log --graph --oneline --all
git reset --hard ORIG_HEAD
git rebase main
git rebase --abort
git status
git log --oneline
git rebase main
git rebase --skip
git log --oneline
#### interactive
git init
for i in 1 2 3 4 5; do echo $i > f$i; git add .; git commit -q -m "c$i"; done
git rebase -i HEAD~4 <<'P'
pick 1
squash 2
pick 3
fixup 4
P
git log
git status
git rebase -i HEAD~2 <<'P'
pick 2
drop 1
P
git log --oneline
ls
git reflog
#### edit
git init
for i in 1 2 3; do echo $i > f$i; git add .; git commit -q -m "c$i"; done
git rebase -i HEAD~2 <<'P'
edit 1
pick 2
P
git status
echo more >> f2
git add f2
git commit --amend --no-edit
git rebase --continue
git log --stat --oneline
#### onto
git init
echo a > a
git add .
git commit -m one
git switch -c topic
echo t > t
git add .
git commit -m t1
git switch -c sub
echo s > s
git add .
git commit -m s1
git switch main
echo m > m
git add .
git commit -m m1
git rebase --onto main topic sub
git log --graph --oneline --all
git cherry-pick topic
git switch topic
git rebase main
git status
echo zz > t
git rebase main
git rebase --autostash main
git stash
git switch main
git rebase topic
#### autosquash
git init
echo a > a
git add .
git commit -m one
echo b > b
git add .
git commit -m two
echo c > c
git add .
git commit -m three
echo b2 > b
git commit -a --fixup HEAD~1
git log --oneline
git rebase --autosquash HEAD~3
git log --oneline
git show --stat HEAD~1

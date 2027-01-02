#### ff
git init
echo a > a
git add .
git commit -m one
git branch feature
git branch
git switch feature
echo b > b
git add .
git commit -m two
git switch main
git merge feature
git log --oneline --graph
git branch -d feature
git branch -v
git merge feature
git switch nope
git checkout nope
git switch -c x
git switch -c x
git switch -
git switch main
git checkout -b y HEAD~1
git checkout -
git branch -D y
git branch -m x z
git branch
#### noff
git init
echo a > a
git add .
git commit -m one
git switch -c feature
echo b > b
git add .
git commit -m two
echo b2 > b
git commit -am three
git switch main
git merge --no-ff feature
git log --graph
git log --oneline --graph --all
git show
git log --merges --oneline
git log --no-merges --oneline
git log --first-parent --oneline
git branch --merged
git revert HEAD
git revert -m 1 HEAD
git log -1
git status
#### merge3
git init
printf 'a\nb\nc\nd\ne\nf\ng\nh\n' > f
git add .
git commit -m base
git switch -c left
printf 'A\nb\nc\nd\ne\nf\ng\nh\n' > f
git commit -am left
git switch main
printf 'a\nb\nc\nd\ne\nf\ng\nH\n' > f
git commit -am right
git merge left -m "Слили left"
cat f
git log --graph --oneline
git diff HEAD^1 HEAD
git diff HEAD^2 HEAD
git merge --ff-only left
git merge-base main left
#### conflict
git init
printf 'a\nb\nc\n' > f
echo k > keep
git add .
git commit -m base
git switch -c feature
printf 'a\nB1\nc\n' > f
echo k2 > keep
git commit -am f1
git switch main
printf 'a\nB2\nc\n' > f
git commit -am m1
git merge feature
git status
git status -s
git diff
git ls-files -u
git commit -m x
git switch feature
git merge feature
git merge --abort
git status
git merge feature
printf 'a\nB3\nc\n' > f
git diff
git add f
git status
git commit --no-edit
git log --graph --oneline --all
git show
git merge --abort
git reset --hard HEAD~1
git merge feature -X theirs
cat f
git reset --hard HEAD~1
git merge feature -X ours
cat f
git reset --hard HEAD~1
git merge feature
git checkout --ours f
git add f
git merge --continue
#### moddel
git init
echo a > a
echo b > b
git add .
git commit -m base
git switch -c f
git rm a
echo n > new
git add new
git commit -m del
git switch main
echo a2 > a
echo n2 > new
git add .
git commit -m mod
git merge f
git status
git diff
git rm a
echo nn > new
git add new
git commit -m merged
git log --graph --oneline
#### rename
git init
printf '1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n' > old.txt
git add .
git commit -m base
git switch -c f
git mv old.txt new.txt
git commit -m rename
git switch main
printf '1\n2\n3\n4\n5\n6\n7\n8\n9\nTEN\n' > old.txt
git commit -am edit
git merge f
cat new.txt
git show --stat
git log --oneline --follow new.txt
git diff HEAD~1 HEAD
#### squash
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
git merge --squash f
git status
git commit -m "squashed"
git log --oneline --all --graph
git branch -d f
echo d > d
git add .
git commit -m d
git merge --squash f
#### dirty
git init
echo a > a
echo b > b
git add .
git commit -m one
git switch -c f
echo a2 > a
git commit -am two
git switch main
echo local > a
git switch f
git merge f
echo b3 > b
git restore a
git switch f
git status
git switch main
git merge f
git stash
echo u > u
git switch -c g
git add u
git commit -m u
git switch main
echo mine > u
git switch g
git merge g
#### detached
git init
echo a > a
git add .
git commit -m one
echo b > a
git commit -am two
git checkout HEAD~1
git status
git branch
echo c > c
git add c
git commit -m lost
git switch main
git log --oneline --all
git reflog
git checkout HEAD@{1}
git switch -c rescue
git log --oneline --graph --all
git switch --detach main
git switch main
git switch HEAD~1
#### cherry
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
echo d > a
git commit -am four
git switch main
git cherry-pick f~1
git cherry-pick -x f~2
git log
echo e > a
git commit -am five
git cherry-pick f
git status
git cherry-pick --abort
git status
git cherry-pick f
echo de > a
git add a
git cherry-pick --continue
git log --oneline
git cherry-pick f~1
git status
git cherry-pick --skip
git revert HEAD~1
git status
git revert --abort
git revert HEAD --no-edit
git revert HEAD
git show
git cherry-pick main~5..main~3
git log --oneline
#### graph
git init
echo 0 > z
git add .
git commit -q -m c0
git switch -q -c a
echo 1 > a
git add .
git commit -q -m a1
git switch -q -c b main
echo 1 > b
git add .
git commit -q -m b1
git switch -q -c c main
echo 1 > c
git add .
git commit -q -m c1
git switch -q main
git merge -q --no-ff a -m "merge a"
git merge -q --no-ff b -m "merge b"
git switch -q c
echo 2 > c
git commit -q -am c2
git merge -q main -m "main into c"
git switch -q a
echo 2 > a
git commit -q -am a2
git switch -q main
git merge -q --no-ff c -m "merge c"
git merge -q a -m "merge a again"
git log --graph --oneline --all
git log --graph --all
git log --oneline
git log main~2..main --oneline
git log --oneline a...c
git log --graph --oneline -- a
git log --graph --oneline -3
git log --oneline --no-merges main ^b --
#### bisect
git init
for i in 1 2 3 4 5 6 7 8 9 10; do echo $i >> f; if [ $i -ge 7 ]; then echo bug > bug; else echo ok > bug; fi; git add .; git commit -q -m "c$i"; done
git bisect start
git bisect bad
git bisect good HEAD~9
git status
git bisect good
git bisect bad
git bisect log
git bisect good
git bisect good
git bisect reset
git bisect start HEAD HEAD~9
git bisect run grep -q ok bug
git bisect reset
git bisect reset

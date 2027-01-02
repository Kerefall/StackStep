#### start
git init
git status
echo "привет" > файл.txt
echo one > a.txt
git status
git status -s
git add a.txt
git status
git commit -m "Первый коммит"
git status
git add .
git commit -m "Второй" -m "Подробности"
git log
git log --oneline
git show
git show --stat HEAD~1
git log -p
#### statusmix
git init
mkdir -p src/lib docs
echo a > src/lib/a.js
echo b > src/b.js
echo c > docs/c.md
git status
git add src
git status
git status --short
git commit -m base
echo x >> src/b.js
rm src/lib/a.js
git status
git diff
git diff --stat
git add -u
git status
git diff --staged
git diff --cached --name-status
echo y >> src/b.js
git status -sb
git commit -am "all"
git restore --staged .
git status
git log --stat
#### amend
git init
echo a > a
git add a
git commit -m "Frist"
git commit --amend -m "First"
echo b > b
git add b
git commit --amend --no-edit
git log
git commit
git commit -m "nothing"
git commit --allow-empty -m "empty"
git reflog
git show HEAD@{1}
git commit --amend --author="Anna <anna@example.com>" --no-edit
git log --format="%h %an %s"
git log --pretty=fuller
#### restore
git init
printf 'one\ntwo\nthree\n' > f
git add f
git commit -m base
printf 'one\nTWO\nthree\n' > f
git diff
git restore f
git status
echo z >> f
git add f
git restore --staged f
git status
git checkout -- f
cat f
echo q > f
git commit -am second
git restore --source=HEAD~1 f
git status
git checkout HEAD f
git checkout HEAD~1 -- f
git status
git restore nofile
git add nofile
git rm f
git rm -f f
git status
git reset --hard
#### reset
git init
for i in 1 2 3 4 5; do echo $i >> f; git add f; git commit -q -m "c$i"; done
git log --oneline
git reset --soft HEAD~1
git status
git reset HEAD~1
git status
git reset --hard HEAD~1
git reset --hard HEAD@{2}
git log --oneline
git reflog
echo n > n
git add n
git reset n
git reset HEAD~9
git reset --hard ORIG_HEAD
#### rmmv
git init
mkdir d
echo 1 > d/a
echo 2 > b
echo 3 > c
git add .
git commit -m base
git mv b d/b2
git status
git mv c e
git mv nope x
git commit -m "moves"
git show --stat
git log --follow --oneline d/b2
git rm --cached e
git status
git rm -r d
git status
git rm d
git rm nope
git reset --hard
git rm d
echo t > t
mkdir tmp
echo u > tmp/u
git clean
git clean -n
git clean -nd
git clean -fd
git status
#### ignore
git init
printf '*.log\nbuild/\n!keep.log\n/root.txt\n# c\n' > .gitignore
mkdir -p build src/build
echo a > a.log
echo b > keep.log
echo c > build/x
echo d > src/build/y
echo e > root.txt
echo f > src/root.txt
git status
git status --ignored
git add .
git status -s
git add a.log
git add -f a.log
git status -s
git check-ignore -v a.log build/x keep.log src/root.txt root.txt
git commit -m ig
git ls-files
git clean -ndx
git clean -ndX
#### config
git config user.name
git config --global user.name "Иван"
git init
git config user.name
git config user.email "local@example.com"
git config --local --list
git config --get user.email
git config nokey.x
git config --global alias.st "status -s"
git config --global alias.lg "log --oneline --graph"
echo a > a
git st
git add a
git commit -m one
git lg
git config --unset user.email
git config user.email
git foo
git comit
git config bad
#### diffs
git init
printf 'function a() {\n  return 1\n}\n\nfunction b() {\n  return 2\n}\n' > f.js
printf '1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n11\n12\n13\n14\n15\n16\n17\n18\n19\n20\n' > nums
git add .
git commit -m base
printf 'function a() {\n  return 1\n}\n\nfunction c() {\n  return 3\n}\n\nfunction b() {\n  return 2\n}\n' > f.js
printf '1\n2\nx\n4\n5\n6\n7\n8\n9\n10\n11\n12\n13\n14\n15\n16\n17\n18\n20\n21' > nums
git diff
git diff --stat
git diff --numstat
git diff --shortstat
git diff -U1 nums
git diff HEAD -- f.js
git commit -am two
git diff HEAD~1 HEAD
git diff HEAD~1..HEAD --name-only
chmod +x nums
git diff
git status
git commit -am mode
git diff HEAD~1 -- nope
git show HEAD:f.js
git show HEAD:nope
#### blamelog
git init
printf 'a\nb\nc\n' > f
git add f
git commit -m "Add f"
printf 'a\nB\nc\nd\n' > f
git -c user.name=Anna -c user.email=anna@example.com commit -am "Change b"
git blame f
git blame -L 2,3 f
echo zz >> f
git blame f
git commit -am "Fix #1: zz"
git log --author=Anna --oneline
git log --grep=Fix --oneline
git log -S B --oneline
git log -2 --oneline
git log -n 1
git log --oneline -- f
git log --since="2026-01-15 10:03:30" --oneline
git log --reverse --oneline
git shortlog -sn HEAD
git shortlog HEAD
git log --format="%H|%an|%ae|%ad|%s|%b" --date=short
git log --date=iso -1
git log --name-status --oneline
git log --oneline --stat
git log nope
git show nope
#### tags
git init
echo a > a
git add a
git commit -m one
git tag v1.0
git tag -a v1.1 -m "Версия 1.1"
echo b > b
git add b
git commit -m two
git tag v1.10
git tag v1.9 HEAD~1
git tag
git tag -l "v1.1*"
git tag --sort=-v:refname
git tag -n
git show v1.1
git tag v1.0
git tag -d v1.9
git tag -d nope
git log --oneline --decorate
git describe
git describe --tags
git rev-parse v1.1 v1.1^{commit}
git checkout v1.0
git status
git cat-file -p v1.1
git cat-file -t HEAD
git cat-file -p HEAD
git cat-file -p HEAD^{tree}
git ls-tree HEAD
git tag "bad name"
#### stash
git init
printf '1\n2\n3\n' > f
git add f
git commit -m base
echo 4 >> f
git stash
git status
git stash list
git stash show
git stash show -p
git stash pop
git stash push -m "моя правка"
echo new > n
git stash
git stash -u
git stash list
git stash apply
git stash drop
git stash pop
git stash list
git stash pop
git add f
git stash
git stash pop --index
git commit -am next
printf '0\n1\n2\n3\n4\n' > f
git stash
printf 'zero\n1\n2\n3\n4\n' > f
git commit -am conflict
git stash pop
git status
git diff
git checkout --theirs f
git add f
git status
git stash list
git stash drop
git stash clear
#### stashbranch
git init
echo a > a
git add .
git commit -m one
echo b >> a
echo c > c
git add c
git stash
echo z > z
git add z
git commit -m z
git stash branch work
git status
git log --oneline --all --graph
#### worktree
git init
echo a > a
git add .
git commit -m one
git worktree add ../hotfix -b hotfix
git worktree list
cd ../hotfix
echo b > b
git add b
git commit -m hot
cd ../project
git log --oneline --all
git branch
git branch -d hotfix
git switch hotfix
git merge hotfix
echo dirty > ../hotfix/x
git worktree remove ../hotfix
git worktree remove --force ../hotfix
git worktree list
git branch -d hotfix
#### hooks
git init
printf '#!/bin/sh\nif grep -q TODO *.txt; then\n  echo "Найден TODO"\n  exit 1\nfi\n' > .git/hooks/pre-commit
echo TODO > a.txt
git add .
git commit -m one
chmod +x .git/hooks/pre-commit
git commit -m one
echo TODO2 > b.txt
git add .
git commit -m two
echo ok > a.txt
echo ok > b.txt
git commit -am two
printf '#!/bin/sh\ngrep -qE "^(feat|fix): " "$1" || { echo "bad message" >&2; exit 1; }\n' > .git/hooks/commit-msg
chmod +x .git/hooks/commit-msg
echo 1 > c.txt
git add .
git commit -m three
git commit -m "feat: three"
echo 2 > c.txt
git commit -am bad --no-verify
git log --oneline

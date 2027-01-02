#### clone
git init --bare /remotes/app.git
git clone /remotes/app.git .
echo a > a
git add .
git commit -m one
git status
git push
git status
git remote -v
git branch -a
git push
git branch -vv
git switch -c feature
echo b > b
git add .
git commit -m two
git push
git push -u origin feature
git log --oneline --decorate
git clone /remotes/app.git ../other
cd ../other
git branch -a
git switch feature
git log --oneline
echo c > c
git add .
git commit -m "other"
git push
cd ../project
git status
git fetch
git status
git log --oneline --all --graph
git pull
git push origin --delete feature
git branch -a
cd ../other
git fetch
git fetch --prune
git status
git branch -vv
#### reject
git init --bare /remotes/app.git
git clone /remotes/app.git .
echo a > a
git add .
git commit -m one
git push -u origin main
git clone /remotes/app.git ../other
echo b > b
git add .
git commit -m two
git push
cd ../other
echo c > c
git add .
git commit -m three
git push
git fetch
git status
git push
git pull
git pull --no-rebase
git log --graph --oneline --all
git push
cd ../project
echo d > d
git add .
git commit -m four
git pull --rebase
git log --graph --oneline --all
git push
git commit --amend -m "four!"
git push
git push --force-with-lease
cd ../other
git pull --ff-only
git log --oneline
echo zz > a
git commit -am zz
cd ../project
git pull
echo yy > a
git commit -am yy
git push
cd ../other
git pull --rebase
git status
git rebase --abort
git config pull.rebase false
git pull
git status
echo zy > a
git commit -am "merge"
git push --force-with-lease
git log --graph --oneline
#### tagsremote
git init --bare /remotes/app.git
git init
git remote add origin /remotes/app.git
git remote
git remote add origin x
echo a > a
git add .
git commit -m one
git push
git push origin main
git push -u origin main
git tag v1
git tag -a v2 -m two
git push origin v1
git push --tags
git push origin v1
git remote show origin
git clone /remotes/app.git ../o
cd ../o
git tag
git log --oneline
git remote rename origin upstream
git branch -vv
git remote remove upstream
git branch -a
git fetch
git pull
git remote get-url upstream
git push origin main
git push nope
#### branchtrack
git init --bare /remotes/app.git
git clone /remotes/app.git .
echo a > a
git add .
git commit -m one
git push
git branch dev
git push origin dev
git branch -u origin/dev dev
git branch --unset-upstream dev
git push origin main:release
git branch -r
git switch release
git status
git push origin :dev
git fetch -p
git switch main
git branch -d release
git push origin nope
git pull origin release
git fetch origin main
git switch -c local --track origin/main
git push origin HEAD
#### submodule
git init --bare /remotes/lib.git
git clone /remotes/lib.git ../lib
cd ../lib
echo l > l
git add .
git commit -q -m lib
git push -q
cd ../project
git init
git submodule add /remotes/lib.git vendor/lib
git status
git commit -m "add lib"
cat .gitmodules
git submodule status
git ls-files -s

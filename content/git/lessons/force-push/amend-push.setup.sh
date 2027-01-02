git init --bare /remotes/github.com/team/app.git
git init
git remote add origin https://github.com/team/app.git
echo "app" > app.js && git add . && git commit -m "Начало" && git push -u origin main
git switch -c feature
echo "поиск" > search.js && git add . && git commit -m "Добвить поиск" && git push -u origin feature

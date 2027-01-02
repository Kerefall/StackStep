git init --bare /remotes/github.com/team/app.git
git init
git remote add origin https://github.com/team/app.git
echo 1 > app.js && git add . && git commit -m "Начало" && git push -u origin main
git tag -a v1.0.0 -m "Первый выпуск"
git tag temp

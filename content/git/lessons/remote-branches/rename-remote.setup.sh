git init --bare /remotes/github.com/team/app.git
git init
git remote add origin https://github.com/team/app.git
echo "app" > app.js && git add . && git commit -m "Начало" && git push -u origin main
git switch -c meun
echo "меню" > menu.html && git add . && git commit -m "Добавить меню" && git push -u origin meun

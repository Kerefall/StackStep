git init --bare /remotes/github.com/team/site.git
git init
git remote add origin https://github.com/team/site.git
echo "сайт" > index.html && git add . && git commit -m "Создать сайт" && git push -u origin main
echo "поиск" > search.js && git add . && git commit -m "Добавить поиск"

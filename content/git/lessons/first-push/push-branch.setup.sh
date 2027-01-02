git init --bare /remotes/github.com/student/cafe.git
git init
git remote add origin https://github.com/student/cafe.git
echo "Кафе" > index.html && git add . && git commit -m "Создать сайт"
git switch -c menu
echo "кофе" > menu.html && git add . && git commit -m "Добавить меню"
git switch main

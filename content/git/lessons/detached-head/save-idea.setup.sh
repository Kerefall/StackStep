git init
echo "поиск" > search.js && git add . && git commit -m "Добавить поиск"
echo "меню" > menu.js && git add . && git commit -m "Добавить меню"
git switch --detach HEAD~1
echo "быстрый поиск" > search.js && git commit -am "Ускорить поиск"

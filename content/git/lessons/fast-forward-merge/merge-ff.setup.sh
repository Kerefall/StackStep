git init
echo "Кафе" > index.html && git add . && git commit -m "Создать сайт"
git switch -c menu
echo "кофе" > menu.html && git add . && git commit -m "Добавить меню"
echo "чай" >> menu.html && git commit -am "Дополнить меню"

git init
echo "Кафе" > index.html && git add . && git commit -m "Создать сайт"
git switch -c menu
echo "суп" > menu.txt && git add . && git commit -m "Добавить меню"
git switch main
echo "телефон 22-22" >> index.html

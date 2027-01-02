git init
echo "Кафе" > index.html && git add . && git commit -m "Создать сайт"
echo "суп" > menu.txt && git add . && git commit -m "Добавить меню"
git switch --detach HEAD
echo "Уютное кафе" > about.txt && git add . && git commit -m "Исправить опечатку"
git switch main
echo "суп 150" > prices.txt && git add . && git commit -m "Обновить цены"

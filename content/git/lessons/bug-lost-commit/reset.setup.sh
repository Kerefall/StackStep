git init
echo "Кафе" > index.html && git add . && git commit -m "Создать сайт"
echo "суп" > menu.txt && git add . && git commit -m "Добавить меню"
echo "суп 150" > prices.txt && git add . && git commit -m "Добавить цены"
git reset --hard HEAD~2

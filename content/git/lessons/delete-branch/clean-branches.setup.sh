git init
echo "Кафе" > index.html && git add . && git commit -m "Создать сайт"
git switch -c menu
echo "кофе" > menu.html && git add . && git commit -m "Добавить меню"
git switch main
git merge menu
git switch -c experiment
echo "проба" > test.txt && git add . && git commit -m "Попробовать анимацию"

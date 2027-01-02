git init
echo "Кафе" > index.html && git add . && git commit -m "Создать сайт"
git switch -c idea
echo "скидка по утрам" > idea.txt && git add . && git commit -m "Записать идею"
git switch main
git branch -D idea

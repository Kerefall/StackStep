git init
echo "кофе 150" > menu.txt && git add . && git commit -m "Добавить меню"
git switch -c promo
echo "кофе 120" > menu.txt && git commit -am "Добавить акцию"
echo "плакат" > poster.txt && git add . && git commit -m "Добавить плакат"
git switch main
echo "кофе 180" > menu.txt && git commit -am "Поднять цену"
git switch promo

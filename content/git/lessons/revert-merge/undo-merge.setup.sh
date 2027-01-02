git init
echo "Кафе" > index.html && git add . && git commit -m "Создать сайт"
git switch -c promo
echo "Акция" > promo.html && git add . && git commit -m "Добавить акцию"
git switch main
echo "22-22" > phone.txt && git add . && git commit -m "Добавить телефон"
git merge promo -m "Слить ветку promo"

git init
echo "доставка 300" > delivery.txt && git add . && git commit -m "Задать стоимость доставки"
echo "суп" > menu.txt && git add . && git commit -m "Добавить меню"
git switch -c sale
echo "доставка 0" > delivery.txt && git add . && git commit -m "Акция выходного дня"
git switch main
echo "22-22" > phone.txt && git add . && git commit -m "Добавить телефон"
git merge sale -m "Слить ветку sale"
echo "с 9 до 21" > hours.txt && git add . && git commit -m "Добавить часы работы"
echo "Садовая, 5" > address.txt && git add . && git commit -m "Добавить адрес"

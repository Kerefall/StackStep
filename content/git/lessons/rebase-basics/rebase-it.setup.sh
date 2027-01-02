git init
echo "магазин" > app.js && git add . && git commit -m "Начать магазин"
git switch -c cart
echo "корзина" > cart.js && git add . && git commit -m "Добавить корзину"
git switch main
echo "22-22" > phone.txt && git add . && git commit -m "Добавить телефон"
git switch cart

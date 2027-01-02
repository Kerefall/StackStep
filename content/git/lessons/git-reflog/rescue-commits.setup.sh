git init
echo "app" > app.js && git add . && git commit -m "Начать магазин"
echo "корзина" > cart.js && git add . && git commit -m "Добавить корзину"
echo "оплата" > pay.js && git add . && git commit -m "Добавить оплату"
git reset --hard HEAD~2

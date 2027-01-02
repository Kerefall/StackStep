git init
echo "app" > app.js && git add . && git commit -m "Начало"
echo "оплата" > pay.js && echo "KEY=secret" > .env && git add . && git commit -m "Добавить оплату"

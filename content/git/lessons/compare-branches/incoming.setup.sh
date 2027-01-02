git init
echo "app" > app.js && echo "css" > style.css && git add . && git commit -m "Начало"
git switch -c search
echo "поиск" > search.js && git add . && git commit -m "Добавить поиск"
echo "app + поиск" > app.js && git commit -am "Подключить поиск"
git switch main
echo "новый css" > style.css && git commit -am "Обновить стили"

git init
echo 1 > app.js && echo 1 > style.css && echo 1 > readme.txt && git add . && git commit -m "Начало"
echo 2 > app.js && git commit -am "Правка приложения"
echo 2 > style.css && git commit -am "Правка стилей"
echo 3 > app.js && git commit -am "Ещё одна правка приложения"

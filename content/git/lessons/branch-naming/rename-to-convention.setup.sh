git init
echo "сайт" > index.html && git add . && git commit -m "Создать сайт"
git switch -c menu2
echo "меню" > menu.html && git add . && git commit -m "Добавить меню"
git switch main
git switch -c phonebug
echo "22-22" > phone.txt && git add . && git commit -m "Исправить телефон"
git switch main

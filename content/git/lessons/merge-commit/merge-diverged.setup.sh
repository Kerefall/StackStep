git init
echo "Кафе" > index.html && git add . && git commit -m "Создать сайт"
git switch -c delivery
echo "доставка" > delivery.html && git add . && git commit -m "Добавить доставку"
git switch main
echo "22-22" > phone.txt && git add . && git commit -m "Добавить телефон"
git switch delivery

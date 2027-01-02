git init
echo "22-22" > contacts.txt && echo "Кафе" > index.html && git add . && git commit -m "Создать сайт"
git rm contacts.txt && git commit -m "Удалить контакты"
echo "Кафе «Лист»" > index.html && git commit -am "Уточнить название"

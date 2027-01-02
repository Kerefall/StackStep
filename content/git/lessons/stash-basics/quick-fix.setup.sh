git init
echo "22-22" > phone.txt && echo "кофе" > menu.txt && git add . && git commit -m "Начало"
git switch -c menu
echo "чай" >> menu.txt && git commit -am "Добавить чай"
echo "недописанн" >> menu.txt

git init
echo "суп" > menu.txt && git add . && git commit -m "Создать файл"
git switch -c bakery
printf "суп\nпирог\n" > menu.txt && git add . && git commit -m "Правка в ветке bakery"
git switch main
printf "суп\nсалат\n" > menu.txt && git add . && git commit -m "Правка в main"
git merge bakery || true
printf "суп\nсалат\n" > menu.txt
git add .
git commit -m "Слить ветку bakery"

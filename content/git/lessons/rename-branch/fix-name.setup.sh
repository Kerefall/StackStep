git init
echo 1 > a.txt && git add . && git commit -m "Начало"
git switch -c fetaure-login
echo 2 > login.js && git add . && git commit -m "Добавить вход"
git switch main

git stash push -m "меню"
git switch main
echo "33-33" > phone.txt
git commit -am "Исправить телефон"
git switch menu
git stash pop

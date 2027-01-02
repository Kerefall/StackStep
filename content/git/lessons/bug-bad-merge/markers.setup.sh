git init
echo "кофе 180" > prices.txt && git add . && git commit -m "Создать файл"
git switch -c autumn
echo "кофе 220" > prices.txt && git add . && git commit -m "Правка в ветке autumn"
git switch main
echo "кофе 200" > prices.txt && git add . && git commit -m "Правка в main"
git merge autumn || true
git add .
git commit -m "Слить ветку autumn"

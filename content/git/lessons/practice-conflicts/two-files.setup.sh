git init
echo "кофе 150" > price.txt && echo "Анна" > staff.txt && git add . && git commit -m "Начало"
git switch -c team
echo "кофе 170" > price.txt && printf 'Анна\nВера\n' > staff.txt && echo "график" > plan.txt && git add . && git commit -m "Нанять Веру"
git switch main
echo "кофе 200" > price.txt && printf 'Анна\nБорис\n' > staff.txt && git add . && git commit -m "Нанять Бориса"

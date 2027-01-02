git init
echo "мука, вода, соль" > recipe.txt && git add . && git commit -m "Записать рецепт"
echo "мука, молоко, соль" > recipe.txt && git commit -am "Заменить воду молоком"
echo "мука, молоко, сахар" > recipe.txt && git commit -am "Сделать сладким"

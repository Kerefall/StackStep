git init
echo "100" > price.txt && git add . && git commit -m "Добавить цены"
echo "о нас" > about.txt && git add . && git commit -m "Добавить описание" --author "Boris <boris@example.com>"
echo "120" > price.txt && git commit -am "Поднять цены на 20%" --author "Boris <boris@example.com>"
echo "125" > price.txt && git commit -am "Округлить цены"

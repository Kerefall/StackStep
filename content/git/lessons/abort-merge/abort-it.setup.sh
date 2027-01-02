git init
echo "синий" > theme.txt && git add . && git commit -m "Выбрать тему"
git switch -c old-design
echo "серый" > theme.txt && git commit -am "Серая тема"
git switch main
git switch -c new-design
echo "логотип" > logo.txt && git add . && git commit -m "Добавить логотип"
git switch main
echo "зелёный" > theme.txt && git commit -am "Зелёная тема"
git merge old-design || true

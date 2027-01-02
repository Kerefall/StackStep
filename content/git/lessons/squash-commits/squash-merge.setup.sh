git init
echo "app" > app.js && git add . && git commit -m "Начало"
git switch -c search
echo "1" > search.js && git add . && git commit -m "wip"
echo "2" > search.js && git commit -am "wip 2"
echo "поиск" > search.js && git commit -am "работает"
git switch main

git init
echo "app" > app.js && echo "форма" > form.html && git add . && git commit -m "Начало"
echo "форма поиска готова" > form.html && git stash push -m "форма поиска"
echo "опыт" > app.js && git stash push -m "старый опыт"

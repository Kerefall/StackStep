git init --bare /remotes/github.com/student/bakery.git
git init
git remote add origin https://github.com/student/bakery.git
echo "<h1>Пекарня</h1>" > index.html && git add . && git commit -m "Создать сайт пекарни" && git push -u origin main
git switch -c orders
echo "фрма" > order.html && git add . && git commit -m "форма"
echo "форма" > order.html && git commit -am "опечатка"

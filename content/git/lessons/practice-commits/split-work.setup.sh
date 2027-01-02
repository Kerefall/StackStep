git init
echo "sum = a - b" > app.js
echo "старое" > old.js
git add .
git commit -m "Начать проект"
echo "sum = a + b" > app.js
rm old.js
echo "Как пользоваться" > help.md
echo "KEY=abc" > .env

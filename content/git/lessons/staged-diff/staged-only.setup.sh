git init
echo "function price(x) { return x }" > app.js
git add .
git commit -m "Добавить расчёт цены"
printf 'function price(x) { return x }\nconsole.log("DEBUG")\nfunction sale(x) { return x * 0.9 }\n' > app.js
git add app.js

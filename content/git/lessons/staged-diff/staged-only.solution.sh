git diff --staged
printf 'function price(x) { return x }\nfunction sale(x) { return x * 0.9 }\n' > app.js
git add app.js
git commit -m "Добавить расчёт скидки"

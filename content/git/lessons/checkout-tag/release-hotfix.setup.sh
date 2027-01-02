git init
echo "sum=a-b" > price.txt && git add . && git commit -m "Выпустить расчёт"
git tag -a v1.0.0 -m "Первый выпуск"
echo "новый расчёт" > v2.txt && git add . && git commit -m "Начать вторую версию"

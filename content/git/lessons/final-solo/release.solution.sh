git switch main
git merge --squash orders
git commit -m "Добавить форму заказа"
git tag -a v1.0.0 -m "Первая версия"
git push origin main v1.0.0

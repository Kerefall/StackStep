git init --bare /remotes/github.com/team/shop.git
git clone https://github.com/team/shop.git /home/student/project
cd /home/student/project
echo "магазин" > app.js && git add . && git commit -m "Начать магазин" && git push -u origin main
git switch -c cart
echo "корзина" > cart.js && git add . && git commit -m "Добавить корзину" && git push -u origin cart
git clone https://github.com/team/shop.git /home/student/colleague
cd /home/student/colleague
git switch main
echo "оплата" > pay.js && git add . && git commit -m "Добавить оплату" && git push
cd /home/student/project

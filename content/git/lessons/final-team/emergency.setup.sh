git init --bare /remotes/github.com/team/bakery.git
git init
git remote add origin https://github.com/team/bakery.git
echo "pay=ok" > pay.conf && git add . && git commit -m "Добавить оплату"
echo "pay=fast" > pay.conf && git commit -am "Ускорить оплату"
echo "хлеб" > menu.txt && git add . && git commit -m "Добавить меню" && git push -u origin main

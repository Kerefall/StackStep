git init --bare /remotes/github.com/team/site.git
git clone https://github.com/team/site.git /home/student/project
cd /home/student/project
echo "сайт" > index.html && git add . && git commit -m "Создать сайт" && git push -u origin main
git switch -c reviews
echo "отзвы" > reviews.html && git add . && git commit -m "Добавить отзывы"
echo "отзывы" > reviews.html && git commit -am "опечатка"
echo "5 звёзд" > rating.html && git add . && git commit -m "Показать рейтинг"
git push -u origin reviews
git clone https://github.com/team/site.git /home/student/colleague
cd /home/student/colleague
git switch main
echo "22-22" > phone.txt && git add . && git commit -m "Добавить телефон" && git push
cd /home/student/project

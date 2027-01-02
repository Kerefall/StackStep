git init --bare /remotes/github.com/cafe/site.git
git init --bare /remotes/github.com/student/site.git
git init
echo "Кофе" > title.txt && git add . && git commit -m "Создать сайт"
git push https://github.com/cafe/site.git main
git push https://github.com/student/site.git main
echo "22-22" > phone.txt && git add . && git commit -m "Добавить телефон"
git push https://github.com/cafe/site.git main
git clone https://github.com/student/site.git /home/student/site
cd /home/student/site

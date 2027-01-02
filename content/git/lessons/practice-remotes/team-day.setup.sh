git init --bare /remotes/github.com/team/site.git
git clone https://github.com/team/site.git /home/student/project
cd /home/student/project
echo "сайт" > index.html && git add . && git commit -m "Создать сайт" && git push -u origin main
git clone https://github.com/team/site.git /home/student/colleague
cd /home/student/colleague
echo "шапка" > header.html && git add . && git commit -m "Добавить шапку" && git push
cd /home/student/project

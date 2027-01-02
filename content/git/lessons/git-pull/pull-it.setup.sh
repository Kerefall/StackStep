git init --bare /remotes/github.com/team/app.git
git clone https://github.com/team/app.git /home/student/project
cd /home/student/project
echo "app" > app.js && git add . && git commit -m "Начало" && git push -u origin main
git switch -c task
git clone https://github.com/team/app.git /home/student/colleague
cd /home/student/colleague
echo "тёмная тема" > theme.css && git add . && git commit -m "Добавить тему" && git push
cd /home/student/project

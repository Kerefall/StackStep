git init --bare /remotes/github.com/team/app.git
git clone https://github.com/team/app.git /home/student/project
cd /home/student/project
echo "app" > app.js && git add . && git commit -m "Начало" && git push -u origin main
git clone https://github.com/team/app.git /home/student/colleague
cd /home/student/colleague
echo "быстрее" > app.js && git commit -am "Ускорить загрузку" && git push
cd /home/student/project

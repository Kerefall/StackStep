git init --bare /remotes/github.com/team/lib.git
git clone https://github.com/team/lib.git /tmp/lib
cd /tmp/lib
echo "lib 1" > lib.js && git add . && git commit -m "Версия 1" && git push -u origin main
cd /home/student/project
git init
echo "app" > app.js && git add . && git commit -m "Начало"

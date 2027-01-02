git init --bare /remotes/github.com/team/lib.git
git init --bare /remotes/github.com/team/app.git
git clone https://github.com/team/lib.git /tmp/lib
cd /tmp/lib
echo "lib 1" > lib.js && git add . && git commit -m "Версия 1" && git push -u origin main
git clone https://github.com/team/app.git /tmp/app
cd /tmp/app
git submodule add https://github.com/team/lib.git lib
git commit -m "Подключить библиотеку" && git push -u origin main
cd /tmp/lib
echo "lib 2" > lib.js && git commit -am "Версия 2" && git push
git clone https://github.com/team/app.git /home/student/app
cd /home/student/app

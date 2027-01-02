git init --bare /remotes/github.com/team/site.git
git clone https://github.com/team/site.git /home/student/project
cd /home/student/project
echo "ежедневно 9-20" > hours.txt && git add . && git commit -m "Добавить часы" && git push -u origin main
git switch -c feature/hours
echo "ежедневно 8-22" > hours.txt && git commit -am "Продлить часы работы" && git push -u origin feature/hours
git clone https://github.com/team/site.git /home/student/colleague
cd /home/student/colleague
git switch main
echo "пн-пт 9-20" > hours.txt && git commit -am "Закрыть выходные" && git push
cd /home/student/project

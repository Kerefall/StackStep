git init --bare /remotes/github.com/team/bakery.git
git clone https://github.com/team/bakery.git /home/student/project
cd /home/student/project
echo "телефон 22-22" > info.txt && git add . && git commit -m "Создать сайт" && git push -u origin main
git switch -c delivery
printf 'телефон 22-22\nдоставка до 3 км\n' > info.txt && git commit -am "Добавить доставку" && git push -u origin delivery
git clone https://github.com/team/bakery.git /home/student/colleague
cd /home/student/colleague
git switch main
echo "телефон 33-33" > info.txt && git commit -am "Сменить телефон" && git push
cd /home/student/project

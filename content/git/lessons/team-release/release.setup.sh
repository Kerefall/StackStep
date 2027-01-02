git init --bare /remotes/github.com/team/tourclub.git
git clone https://github.com/team/tourclub.git /home/student/project
cd /home/student/project
printf '# Турклуб\n' > README.md
printf 'Сбор: суббота 9:00\nМесто: вокзал\n' > trip.txt
git add . && git commit -m "Создать сайт турклуба" && git push -u origin main
git switch -c feature/equipment
printf 'палатка\nспальник\nфонарь\n' > equipment.txt && git add . && git commit -m "Добавить список снаряжения"
git push -u origin feature/equipment
git switch main

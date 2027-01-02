git init --bare /remotes/github.com/team/tourclub.git
git clone https://github.com/team/tourclub.git /home/student/project
cd /home/student/project
printf '# Турклуб\n' > README.md
printf 'Сбор: суббота 9:00\nМесто: вокзал\n' > trip.txt
git add . && git commit -m "Создать сайт турклуба" && git push -u origin main
git switch -c feature/equipment
printf 'Сбор: суббота 9:00\nМесто: вокзал, взять палатку\n' > trip.txt
git commit -am "Напомнить про палатку"
git push -u origin feature/equipment
git clone https://github.com/team/tourclub.git /home/student/colleague
cd /home/student/colleague
printf 'Сбор: суббота 9:00\nМесто: автостанция\n' > trip.txt
git commit -am "Перенести место сбора" && git push
cd /home/student/project

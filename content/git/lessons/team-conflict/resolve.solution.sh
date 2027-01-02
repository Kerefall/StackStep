git fetch
git merge origin/main
printf 'Сбор: суббота 9:00\nМесто: автостанция, взять палатку\n' > trip.txt
git add trip.txt
git commit --no-edit
git push

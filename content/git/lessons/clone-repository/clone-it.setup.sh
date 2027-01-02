git init --bare /remotes/github.com/team/weather.git
git clone https://github.com/team/weather.git /tmp/seed
cd /tmp/seed
echo "погода" > app.js && git add . && git commit -m "Начать проект" && git push -u origin main
cd /home/student/project

git init
echo "11-11" > phone.txt && git add . && git commit -m "Начать сайт"
git switch -c redesign
echo "новый вид" > style.css && git add . && git commit -m "Начать редизайн"

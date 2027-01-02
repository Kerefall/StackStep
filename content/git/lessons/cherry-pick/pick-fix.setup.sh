git init
echo "check=off" > auth.conf && echo "старый" > style.css && git add . && git commit -m "Создать сайт"
git switch -c redesign
echo "новый" > style.css && git commit -am "Начать редизайн"
echo "check=on" > auth.conf && git commit -am "Закрыть уязвимость"
echo "новее" > style.css && git commit -am "Продолжить редизайн"
git switch main

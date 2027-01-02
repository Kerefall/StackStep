git init
echo "check=on" > auth.conf && git add . && git commit -m "Добавить вход"
echo "check=off" > auth.conf && git commit -am "Отключить проверку пароля"
echo "меню" > menu.html && git add . && git commit -m "Добавить меню"

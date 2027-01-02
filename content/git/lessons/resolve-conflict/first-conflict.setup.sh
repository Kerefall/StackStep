git init
echo "будни 9-20, выходные 10-20" > hours.txt && git add . && git commit -m "Добавить часы работы"
git switch -c summer
echo "будни 9-20, выходные 10-23" > hours.txt && git commit -am "Продлить выходные летом"
git switch main
echo "будни 8-20, выходные 10-20" > hours.txt && git commit -am "Открываться раньше"

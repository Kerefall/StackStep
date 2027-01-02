git init
printf 'lib 1.0\nhash aaa\n' > lock.txt && git add . && git commit -m "Добавить зависимости"
git switch -c deps
printf 'lib 2.0\nhash ccc\n' > lock.txt && git commit -am "Обновить lib до 2.0"
git switch main
printf 'lib 1.1\nhash bbb\n' > lock.txt && git commit -am "Обновить lib до 1.1"

git init
git config user.name "Olga"
printf 'name=Лист\nsale=10\n' > shop.txt && git add . && git commit -m "Добавить настройки магазина"
git config user.name "Ivan"
printf 'name=Кафе Лист\nsale=10\n' > shop.txt && git commit -am "Уточнить название"
git config user.name "Maria"
printf 'name=Кафе Лист\nsale=0\n' > shop.txt && git commit -am "Почистить настройки"
git config user.name "Ivan"
printf 'name=Кафе Лист\nsale=0\nphone=22\n' > shop.txt && git commit -am "Добавить телефон"
git config --unset user.name

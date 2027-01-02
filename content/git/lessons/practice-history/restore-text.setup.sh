git init
printf 'name=Лист\nsale=10\n' > shop.txt && git add . && git commit -m "Добавить настройки магазина"
printf 'name=Кафе Лист\nsale=10\n' > shop.txt && git commit -am "Уточнить название"
printf 'name=Кафе Лист\nsale=0\n' > shop.txt && git commit -am "Почистить настройки"
printf 'name=Кафе Лист\nsale=0\nphone=22\n' > shop.txt && git commit -am "Добавить телефон"

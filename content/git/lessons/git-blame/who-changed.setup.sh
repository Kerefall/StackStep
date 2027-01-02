git init
printf 'host=main\nlimit=100\ncolor=dark\n' > config.txt && git add . && git commit -m "Добавить настройки"
printf 'host=main\nlimit=50\ncolor=dark\n' > config.txt && git commit -am "Снизить лимит: сервер не справлялся"
printf 'host=main\nlimit=50\ncolor=light\n' > config.txt && git commit -am "Включить светлую тему"

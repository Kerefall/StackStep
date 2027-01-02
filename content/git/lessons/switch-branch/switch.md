`git switch` переносит HEAD на другую ветку и приводит рабочую папку к её состоянию:

```text
$ ls
index.html
$ git switch menu
Switched to branch 'menu'
$ ls
index.html
menu.html
```

Файл `menu.html` не пропадал: он хранится в коммите ветки `menu`. Вернуться на предыдущую ветку можно коротко: `git switch -`.

`--hard` переставляет ветку и приводит индекс и рабочую папку к выбранному коммиту:

```text
$ git status -s
 M index.html
$ git reset --hard HEAD~1
HEAD is now at dcd2903 Создать главную страницу
$ git status
On branch main
nothing to commit, working tree clean
$ cat index.html
Кафе
```

Исчезли две вещи: коммит с экспериментом и **незакоммиченная** правка в `index.html`. Судьба у них разная. Коммит ещё можно вернуть через `git reflog`, несохранённую правку — нет.

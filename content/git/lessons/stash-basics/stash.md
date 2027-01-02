Посреди работы просят срочно исправить другое. Коммитить недоделанное рано, терять жалко. `git stash` убирает правки на «полку», и рабочая папка становится чистой:

```text
$ git stash push -m "дополняю меню"
Saved working directory and index state On main: дополняю меню
$ git status -s
$ git stash list
stash@{0}: On main: дополняю меню
$ git stash pop
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   menu.txt

no changes added to commit (use "git add" and/or "git commit -a")
Dropped refs/stash@{0} (c602c67742aaa940b92c389071bcb972a5473f2e)
$ cat menu.txt
кофе 150, чай
```

`pop` возвращает правки и убирает запись с полки. Сделать это можно и в другой ветке.

Новые, ещё не отслеживаемые файлы по умолчанию остаются в папке. Чтобы спрятать и их, добавьте `-u`.

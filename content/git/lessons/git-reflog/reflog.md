Ошиблись с `reset --hard` или удалили не ту ветку? Git записывает каждое перемещение HEAD в **reflog**:

```text
$ git reset --hard HEAD~2
HEAD is now at dcd2903 Создать главную страницу
$ git log --oneline
dcd2903 Создать главную страницу
$ git reflog
dcd2903 HEAD@{0}: reset: moving to HEAD~2
f2c259e HEAD@{1}: commit: Дополнить меню
2291302 HEAD@{2}: commit: Добавить меню
dcd2903 HEAD@{3}: commit (initial): Создать главную страницу
```

В `git log` двух коммитов уже нет, а в reflog они видны. `HEAD@{1}` — место, где HEAD был одно перемещение назад.

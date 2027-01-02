Обычно HEAD указывает на ветку. Но можно перейти прямо на коммит, например чтобы запустить старую версию:

```text
$ git switch --detach HEAD~2
HEAD is now at dcd2903 Создать главную страницу
$ ls
index.html
$ git status
HEAD detached at dcd2903
nothing to commit, working tree clean
```

Это состояние называется **отсоединённый HEAD** (detached HEAD). Смотреть и запускать код в нём безопасно. Вернуться: `git switch main`. Старый вариант команды — `git checkout хеш`, он выводит длинное предупреждение о том же самом.

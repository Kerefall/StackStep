Тег указывает на коммит, поэтому переход на него даёт отсоединённый HEAD:

```text
$ git switch --detach v1.0.0
HEAD is now at 0c52c18 Первая версия
$ cat app.js
версия 1
$ git switch main
Previous HEAD position was 0c52c18 Первая версия
Switched to branch 'main'
```

В старых инструкциях это `git checkout v1.0.0`. Сравнить версии можно и не переходя: `git diff v1.0.0 main`, `git log --oneline v1.0.0..main`.

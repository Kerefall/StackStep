`git pull` выполняет `git fetch`, а затем объединяет `origin/main` с вашей веткой:

```text
$ git pull
From github.com:cafe-team/site
   dcd2903..d94d15f  main       -> origin/main
Updating dcd2903..d94d15f
Fast-forward
 menu.html | 1 +
 1 file changed, 1 insertion(+)
 create mode 100644 menu.html
```

Если своих новых коммитов нет, получится перемотка. Перед началом новой задачи обычно делают именно это: переходят на `main` и выполняют `git pull`.

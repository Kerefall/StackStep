Подмодуль сам не обновляется. Новую версию берут осознанно:

```text
$ git submodule update --remote theme
From github.com:cafe-team/theme
   577f18d..d97bf1d  main       -> origin/main
Submodule path 'theme': checked out 'd97bf1d38f00c1f1723efabeb5160da22a8cc540'
$ git add theme
$ git commit -m "Обновить тему"
[main ad69807] Обновить тему
 1 file changed, 1 insertion(+), 1 deletion(-)
```

Без этого коммита коллеги останутся на прежней версии.

Внутри подмодуля после `update` отсоединённый HEAD. Если хотите менять его код, сначала перейдите там на ветку. И отправляйте **сначала подмодуль**, потом основной проект: иначе основной сошлётся на коммит, которого нет на сервере.

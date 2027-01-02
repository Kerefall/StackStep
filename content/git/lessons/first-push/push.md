`git push` передаёт коммиты ветки на сервер. В первый раз укажите, куда, и добавьте `-u`:

```text
$ git push -u origin main
To github.com:anna-dev/cafe.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
$ echo "Кафе «Лист»" > index.html
$ git commit -qam "Уточнить название"
$ git push
To github.com:anna-dev/cafe.git
   dcd2903..11d6201  main -> main
```

`-u` запоминает, что локальная `main` связана с `main` на `origin`. После этого хватает короткого `git push`.

Отправляются только **коммиты**. Несохранённые правки и файлы из индекса остаются у вас.

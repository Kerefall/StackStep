В другом репозитории коммит восстанавливает `git am`:

```text
$ git am ~/price.patch
Applying: Raise coffee price
$ git log --oneline
3f888ae Raise coffee price
545ca8c Добавить меню
```

Если вместо письма у вас обычный вывод `git diff`, используйте `git apply`:

```text
git diff > fix.patch        # сохранить несохранённые правки
git apply --check fix.patch # проверить, ляжет ли
git apply fix.patch         # применить
```

`apply` меняет только файлы, коммит делаете вы. При конфликте `am` останавливается, дальше `git am --continue` или `git am --abort`.

Терминал курса этих команд не поддерживает, попробуйте их у себя в двух копиях одного репозитория.

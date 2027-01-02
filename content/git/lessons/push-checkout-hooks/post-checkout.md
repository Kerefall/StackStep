`post-checkout` запускается, когда рабочая папка уже обновлена после `switch`, `checkout` или `clone`. Отменить переход он не может, зато способен напомнить:

```text
$ cat .git/hooks/post-checkout
#!/bin/sh
# $1 - откуда, $2 - куда, $3 = 1 при смене ветки
if [ "$3" = "1" ] && ! git diff --quiet "$1" "$2" -- package.json; then
  echo "Зависимости изменились: выполните npm install"
fi
$ git switch update
Switched to branch 'update'
Зависимости изменились: выполните npm install
```

Три аргумента — прежний коммит, новый коммит и признак смены ветки.

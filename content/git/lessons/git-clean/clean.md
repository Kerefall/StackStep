`git restore` не трогает неотслеживаемые файлы. Если сборка или эксперимент наплодили мусора, его убирает `git clean`. Сначала **всегда** запускайте пробный режим `-n`:

```text
$ git clean -n -d
Would remove out/
Would remove tmp1.txt
Would remove tmp2.txt
$ git clean -f -d
Removing out/
Removing tmp1.txt
Removing tmp2.txt
$ git status -s
```

`-f` подтверждает удаление, `-d` включает папки. Файлы из `.gitignore` не удаляются, пока не добавлен `-x`. С `-x` можно лишиться `.env` с настройками, поэтому проверяйте список внимательно.

Файлы удаляются мимо корзины, Git вернуть их не сможет.

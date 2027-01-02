`.gitignore` действует только на **неотслеживаемые** файлы. Если файл уже был в коммите, Git продолжит следить за ним, несмотря на новое правило.

Чтобы перестать отслеживать файл, но оставить его на диске, нужен `git rm --cached`:

```text
$ echo "settings.local" > .gitignore
$ git rm --cached settings.local
rm 'settings.local'
$ git add .gitignore
$ git commit -m "Не хранить личные настройки"
[main 46bc969] Не хранить личные настройки
 2 files changed, 1 insertion(+), 1 deletion(-)
 create mode 100644 .gitignore
 delete mode 100644 settings.local
$ ls
app.js
settings.local
```

Без `--cached` команда удалила бы файл и с диска. Для папки добавьте `-r`.

Учтите: когда коллеги получат этот коммит, у них файл исчезнет из рабочей папки. Предупредите их заранее.
